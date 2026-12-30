import { mergeProviderHeaders, capabilitiesFromModelConfig, clampThinkingLevel, modelConfigWithBinding, modelConfigWithContextPercent, optionalProviderHeaders } from "@pi-desktop/agent-runtime";
import { highestThinkingLevel, ErrorCodes, imageGenerationBindings, isImageOnlyChatModel, OAUTH_AUTH_KIND, resolveBindingLimits, trustedExtensionAgentKeyFromProviderId, type SessionSummary, type SessionThinkingLevel, type AppSettings } from "@pi-desktop/shared";
import { catalogModelConfigFor } from "../models-dev-catalog";
import type { SessionLaunchRuntimeDependencies } from "./session-launch";
import type { RuntimeProvider } from "./provider-catalog";

export type SessionModelResolver = (sessionId: string, session: Pick<SessionSummary, "providerId" | "modelId" | "thinkingLevel" | "fastMode">,
  settings: AppSettings, overrides?: { providerId?: string; modelId?: string; thinkingLevel?: SessionThinkingLevel; ultra?: boolean }) => Promise<Awaited<ReturnType<ReturnType<typeof createSessionModelResolver>>>>;

export function createSessionModelResolver({ runtimeState, modelsDevCatalog, vendorOAuth, mirrorCodingBindingFor, bindingForModel, normalizeThinkingLevel,
  discoveredContextWindow }: Pick<SessionLaunchRuntimeDependencies, "runtimeState" | "modelsDevCatalog" | "vendorOAuth" | "mirrorCodingBindingFor" | "bindingForModel" | "normalizeThinkingLevel"> & {
    discoveredContextWindow: (provider: RuntimeProvider, modelId: string, credential?: { apiKey?: string }) => Promise<number | undefined>;
  }) {
  return async (sessionId: string, session: Pick<SessionSummary, "providerId" | "modelId" | "thinkingLevel" | "fastMode">,
    settings: AppSettings, overrides: { providerId?: string; modelId?: string; thinkingLevel?: SessionThinkingLevel; ultra?: boolean } = {}) => {
    if (!runtimeState.host) throw new Error("host unavailable");
    await modelsDevCatalog.ensureLoaded();
    const providers = await runtimeState.host!.call<{ providers: RuntimeProvider[] }>(
      "providers.list",
      { includeDisabled: true },
    );
    for (const row of providers.providers) modelsDevCatalog.configureAccount(row);
    const requestedProviderId = overrides.providerId ?? session.providerId;
    const savedProvider = providers.providers.find((item) => item.id === requestedProviderId);
    if (savedProvider?.authKind === "mirrorcoding" && !savedProvider.enabled) throw new Error("model_or_group_unavailable");
    providers.providers = providers.providers.filter((item) => item.enabled !== false);
    const extensionAgentKey = requestedProviderId
      ? trustedExtensionAgentKeyFromProviderId(requestedProviderId)
      : undefined;
    const provider: RuntimeProvider = extensionAgentKey
      ? {
          id: requestedProviderId!,
          name: "Plugin agent",
          modelId: overrides.modelId ?? session.modelId,
          authKind: "none",
          extensionAgentKey,
        }
      : requestedProviderId
        ? providers.providers.find((item) => item.id === requestedProviderId && item.enabled !== false)!
        :
        providers.providers.find((item) => item.id === settings.defaultProviderId) ||
        providers.providers.find(
          (item) => item.hasSecret || item.hasOauth || item.authKind === "none" || item.authKind === "mirrorcoding",
        ) ||
        providers.providers[0];
    if (!provider) {
      throw Object.assign(new Error("No provider configured"), {
        errorCode: ErrorCodes.MODEL_NOT_CONFIGURED,
      });
    }
    modelsDevCatalog.configureAccount(provider);
    // Plugin-owned agents resolve credentials and transport inside the trusted
    // extension; the host never reads or injects a secret for them.
    const isExtensionAgent = Boolean(extensionAgentKey);
    const isVendorAccount = !isExtensionAgent && provider.authKind === OAUTH_AUTH_KIND;
    const isMirrorCodingAccount = !isExtensionAgent && provider.authKind === "mirrorcoding";
    const secret = isExtensionAgent || isVendorAccount || isMirrorCodingAccount
      ? { value: undefined }
      : await runtimeState.host!.call<{ value?: string }>("providers.getSecret", {
          id: provider.id,
        });
    if (!secret.value && !isExtensionAgent && !isVendorAccount && !isMirrorCodingAccount && provider.authKind !== "none") {
      throw Object.assign(new Error("Provider API key missing"), {
        errorCode: ErrorCodes.PROVIDER_SECRET_MISSING,
      });
    }
    const modelId = isExtensionAgent
      ? overrides.modelId ?? session.modelId
      : (provider.id === requestedProviderId
        ? overrides.modelId ?? session.modelId
        : undefined) ||
      (provider.id === settings.defaultProviderId
        ? settings.defaultModelId
        : undefined) ||
      provider.models?.[0]?.id ||
      provider.defaultModelId;
    if (!modelId) {
      throw Object.assign(new Error("No model selected for provider"), {
        errorCode: ErrorCodes.MODEL_NOT_CONFIGURED,
      });
    }
    const mirrorCodingBinding = isMirrorCodingAccount
      ? await mirrorCodingBindingFor?.(provider.id, modelId, sessionId)
      : undefined;
    if (isMirrorCodingAccount && !mirrorCodingBinding) {
      throw Object.assign(new Error("MirrorCoding account is not ready"), {
        errorCode: ErrorCodes.MODEL_NOT_CONFIGURED,
      });
    }
    // The authenticated collection owns a vendor account's available model IDs
    // and wire endpoint. models.dev owns metadata; one account can span multiple
    // wire APIs and gateway catalogs.
    const vendorBinding = isVendorAccount
      ? await vendorOAuth
          .bindingFor(provider.id, modelId)
          .catch(() => undefined)
      : undefined;
    if (isVendorAccount && !vendorBinding) {
      throw Object.assign(
        new Error(`Vendor account does not offer model "${modelId}"`),
        { errorCode: ErrorCodes.MODEL_NOT_CONFIGURED },
      );
    }
    // MirrorCoding model settings are owned by the account-level projection;
    // group rows only select the historical route and must not override them.
    const storedModel = isMirrorCodingAccount
      ? (providers.providers.find((candidate) => candidate.mirrorCoding?.scope === "account" && candidate.mirrorCoding.accountId === provider.mirrorCoding?.accountId)?.models?.find((entry) => entry.id === modelId) ?? undefined)
      : bindingForModel(provider, modelId);
    const apiStyle = mirrorCodingBinding?.apiStyle ?? vendorBinding?.apiStyle ?? provider.apiStyle;
    const baseUrl = mirrorCodingBinding?.baseUrl ?? vendorBinding?.baseUrl ?? provider.baseUrl;
    const catalogModelConfig = mirrorCodingBinding?.modelConfig ?? vendorBinding?.modelConfig ??
      catalogModelConfigFor(modelsDevCatalog, {
        providerId: provider.id,
        vendorKey: provider.vendorKey,
        baseUrl,
        apiStyle,
        modelId,
      });
    // The stored binding owns the model's effective capabilities: an explicit
    // supportsImages/supportsDocuments pin must reach the send path even when
    // the catalog row (or a catalog miss on a custom provider) disagrees, and
    // the alias/id spelling a custom endpoint serves must not pick a catalog
    // row that would undo it (#2120). The subagent path and enrichProvider
    // already apply the binding; the main session was the one path that
    // dropped it. Without a stored binding the catalog answer stands.
    // Resolve the binding's limits against the catalog first: a catalog-sourced
    // window or output cap must follow the published record, otherwise the send
    // path keeps a stale 8.2k seed that settings already displays as the
    // published value.
    const resolvedLimits = storedModel
      ? resolveBindingLimits(catalogModelConfig, storedModel)
      : undefined;
    const boundModelConfig = resolvedLimits
      ? modelConfigWithBinding(resolvedLimits.catalogConfig, resolvedLimits.binding)
      : catalogModelConfig;
    // Precedence: a manual override ("user") always wins. Only a catalog-owned
    // binding ("auto") follows the live probe, so a 1M setting does not hide
    // an 800K engine start.
    const discoveredWindow = !isVendorAccount && !isMirrorCodingAccount && storedModel?.contextWindowSource === "catalog"
      ? await discoveredContextWindow(provider, modelId, { apiKey: secret.value })
      : undefined;
    const ceilingConfig = discoveredWindow === undefined ? boundModelConfig : {
      ...boundModelConfig,
      contextWindow: discoveredWindow,
      catalogContextWindow: discoveredWindow,
      limit: { ...boundModelConfig.limit, context: discoveredWindow },
    };
    const modelConfig = modelConfigWithContextPercent(ceilingConfig, storedModel?.contextWindowPercent);
    // Only a pure image-generation endpoint is rejected: a model the user
    // marked for image generation that also supports conversation keeps its
    // chat eligibility (#2253). The catalog row (or a catalog miss on a custom
    // provider) owns the modalities answer; an unknown custom model stays
    // chat-eligible.
    if (isImageOnlyChatModel(
      imageGenerationBindings(settings.imageGenerationModels, settings.imageGeneration),
      provider.id,
      modelId,
      modelConfig,
    )) {
      throw Object.assign(new Error("The image model cannot be used for conversation; select a chat model"), {
        errorCode: ErrorCodes.MODEL_NOT_CONFIGURED,
      });
    }
    const thinkingCapabilities = capabilitiesFromModelConfig(modelConfig);
    const ultra = overrides.ultra === true;
    const thinkingLevel = ultra ? highestThinkingLevel(thinkingCapabilities) : clampThinkingLevel(
      thinkingCapabilities,
      normalizeThinkingLevel(
        overrides.thinkingLevel ??
        (provider.id === requestedProviderId ? session.thinkingLevel : undefined) ??
        mirrorCodingBinding?.defaultThinkingLevel ??
        storedModel?.defaultThinkingLevel,
      ),
    );
    return { provider, providers, mirrorCodingBinding, isMirrorCodingAccount, ultra, secret, modelId, baseUrl, apiStyle, storedModel, modelConfig, thinkingCapabilities, thinkingLevel,
      binding: { id: provider.id, name: provider.name, vendorKey: provider.vendorKey, baseUrl, modelId,
        ...mirrorCodingBinding, apiKey: mirrorCodingBinding?.apiKey || secret.value || "", authKind: provider.authKind, extensionAgentKey: provider.extensionAgentKey, apiStyle,
        ...optionalProviderHeaders(mergeProviderHeaders(provider.headers, mirrorCodingBinding?.headers)), ...thinkingCapabilities, modelConfig },
      fastMode: session.fastMode === true && storedModel?.fastModeAllowed === true };
  };
}
