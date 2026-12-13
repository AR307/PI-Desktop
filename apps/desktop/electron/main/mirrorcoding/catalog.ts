import { nativeWebSearchSupportedOn, THINKING_LEVELS, type MirrorCodingChatCapabilities } from "@pi-desktop/shared";
import type {
  ImageGenerationCapability, MirrorCodingCatalog, MirrorCodingEndpoint,
  MirrorCodingImageRoutes, MirrorCodingProvider, MirrorCodingProviderSync, ModelBinding,
} from "@pi-desktop/shared";
import { genericModelConfig, type ModelConfig } from "@pi-desktop/agent-runtime";
import { modelConfigFromModelsDev, type ModelsDevCatalog } from "../models-dev-catalog";
import { isMirrorCodingEndpointPath, mirrorCodingChatRoute } from "./chat-route";

export const ENDPOINTS = {
  "openai-response": { api: "openai-responses", style: "responses", path: "/v1/responses", prefix: "/v1" },
  openai: { api: "openai-completions", style: "chat_completions", path: "/v1/chat/completions", prefix: "/v1" },
  anthropic: { api: "anthropic-messages", style: "anthropic_messages", path: "/v1/messages", prefix: "" },
  gemini: { api: "google-generative-ai", style: "google_generative_ai", path: "/v1beta/models/{model}:generateContent", prefix: "/v1beta" },
} as const;

export const IMAGE_ENDPOINTS = {
  "image-generation": { path: "/v1/images/generations", prefix: "/v1" },
  "image-edit": { path: "/v1/images/edits", prefix: "/v1" },
} as const;

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid_catalog");
  return value as Record<string, unknown>;
}
function string(value: unknown): string {
  if (typeof value !== "string") throw new Error("invalid_catalog");
  return value;
}

function optionalStringArray(value: unknown): string[] | undefined {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || !item.trim())) {
    throw new Error("invalid_catalog");
  }
  return value.map((item) => item.trim());
}

function parseChatCapabilities(value: unknown): MirrorCodingChatCapabilities | undefined {
  if (value == null) return undefined;
  const data = record(value);
  const levels = optionalStringArray(data.thinking_levels);
  const maxTokens = data.max_output_tokens;
  if (!levels || levels.some(level => !THINKING_LEVELS.some(item => item === level)) ||
      typeof maxTokens !== "number" || !Number.isInteger(maxTokens) || maxTokens < 1 || maxTokens > 0xffffffff ||
      typeof data.supports_images !== "boolean" || typeof data.supports_pdf !== "boolean" ||
      typeof data.native_web_search !== "boolean") throw new Error("invalid_catalog");
  return {
    maxTokens,
    thinkingLevels: levels.length ? THINKING_LEVELS.filter(level => levels.includes(level)) : ["off"],
    supportsImages: data.supports_images,
    supportsDocuments: data.supports_pdf,
    nativeWebSearch: data.native_web_search,
  };
}

function parseImageCapability(value: unknown): NonNullable<MirrorCodingCatalog["groups"][number]["models"][number]["image"]> | undefined {
  if (value === undefined || value === null) return undefined;
  const image = record(value);
  const maxCount = image.max_count ?? image.maxCount;
  if (maxCount !== undefined && (!Number.isInteger(maxCount) || (maxCount as number) < 1 || (maxCount as number) > 10)) {
    throw new Error("invalid_catalog");
  }
  const supportsChat = image.supports_chat ?? image.supportsChat;
  if (supportsChat !== undefined && typeof supportsChat !== "boolean") throw new Error("invalid_catalog");
  const generationPath = image.generation_path ?? image.generationPath;
  const referencePath = image.reference_path ?? image.referencePath;
  if (generationPath !== "/v1/images/generations" ||
      (referencePath !== undefined && referencePath !== "/v1/images/generations" && referencePath !== "/v1/images/edits") ||
      maxCount === undefined || supportsChat === undefined) throw new Error("invalid_catalog");
  const sizes = optionalStringArray(image.sizes);
  const qualities = optionalStringArray(image.qualities);
  const aspectRatios = optionalStringArray(image.aspect_ratios ?? image.aspectRatios);
  return {
    generationPath,
    ...(referencePath === undefined ? {} : { referencePath }),
    ...(sizes ? { sizes } : {}),
    ...(qualities ? { qualities } : {}),
    ...(aspectRatios ? { aspectRatios } : {}),
    maxCount: maxCount as number,
    supportsChat: supportsChat as boolean,
  };
}

export function parseCatalog(value: unknown): MirrorCodingCatalog {
  const envelope = record(value);
  if (envelope.success !== true) throw new Error("catalog_failed");
  const data = record(envelope.data);
  const user = record(data.user);
  if (!Number.isSafeInteger(user.id) || !Array.isArray(data.groups)) throw new Error("invalid_catalog");
  const supported = record(data.supported_endpoints ?? data.supportedEndpoints);
  const supportedEndpoints: MirrorCodingCatalog["supportedEndpoints"] = {};
  for (const [key, raw] of Object.entries(supported)) {
    const endpoint = record(raw);
    const path = string(endpoint.path);
    if (!isMirrorCodingEndpointPath(path)) throw new Error("invalid_catalog");
    supportedEndpoints[key] = { path, method: string(endpoint.method) };
  }
  const groupIds = new Set<string>();
  const groups = data.groups.map((raw) => {
    const group = record(raw);
    const id = string(group.id);
    const dynamicBilling = group.dynamic_billing ?? group.dynamicBilling;
    if (!id || groupIds.has(id) || !Array.isArray(group.models) ||
        typeof dynamicBilling !== "boolean" ||
        (group.ratio !== null && (typeof group.ratio !== "number" || !Number.isFinite(group.ratio) || group.ratio < 0))) {
      throw new Error("invalid_catalog");
    }
    groupIds.add(id);
    const seen = new Set<string>();
    const models = group.models.map((rawModel) => {
      const model = record(rawModel);
      const modelId = string(model.id);
      const endpointTypes = model.supported_endpoint_types ?? model.supportedEndpointTypes;
      if (!modelId || seen.has(modelId) || !Array.isArray(endpointTypes)) throw new Error("invalid_catalog");
      seen.add(modelId);
      const modes = optionalStringArray(model.modes);
      if (!modes) throw new Error("invalid_catalog");
      const fast = model.fast === undefined ? undefined : record(model.fast);
      if (fast && typeof fast.enabled !== "boolean") throw new Error("invalid_catalog");
      const fastEndpoints = fast ? optionalStringArray(fast.supported_endpoint_types) : undefined;
      if (fast && !fastEndpoints) throw new Error("invalid_catalog");
      return { id: modelId, modes, supportedEndpointTypes: endpointTypes.map(string),
        ...(fast ? { fast: { enabled: fast.enabled as boolean, supportedEndpointTypes: fastEndpoints! } } : {}),
        capabilities: parseChatCapabilities(model.capabilities),
        image: parseImageCapability(model.image) };
    });
    return {
      id, name: string(group.name), description: string(group.description ?? ""),
      ratio: group.ratio as number | null, dynamicBilling, models,
      candidateGroups: optionalStringArray(group.candidate_groups),
    };
  });
  return { user: { id: user.id as number, displayName: string(user.display_name ?? user.displayName) }, groups, supportedEndpoints };
}

export function modelMetadata(catalog: ModelsDevCatalog, modelId: string): ModelConfig {
  // Prefer an actual native catalog record over a reseller's same-name entry.
  // Capability lookup never changes the catalog's original request model ID.
  for (const [vendorKey, api] of [
    ["openai", "openai-responses"],
    ["anthropic", "anthropic-messages"],
    ["google", "google-generative-ai"],
  ] as const) {
    const native = catalog.findModel({ vendorKey, modelId });
    if (native?.providerKey === vendorKey) return { ...modelConfigFromModelsDev(native), api };
  }
  const known = catalog.findModel({ modelId });
  return known ? modelConfigFromModelsDev(known) : genericModelConfig(modelId, "");
}

function preferredEndpoint(config: ModelConfig): MirrorCodingEndpoint | undefined {
  if (config.api) {
    const entry = Object.entries(ENDPOINTS).find(([, value]) => value.api === config.api);
    if (entry) return entry[0] as MirrorCodingEndpoint;
  }
  // Published native endpoint metadata, never a model-name heuristic.
  const url = config.baseUrl;
  if (url.includes("api.anthropic.com")) return "anthropic";
  if (url.includes("generativelanguage.googleapis.com")) return "gemini";
  if (url.includes("api.openai.com")) return "openai-response";
  return undefined;
}

export function compileCatalog(catalog: MirrorCodingCatalog, modelsDev: ModelsDevCatalog): MirrorCodingProviderSync {
  return {
    accountId: catalog.user.id,
    groups: catalog.groups.map((group) => {
      const routes: Record<string, MirrorCodingEndpoint> = {};
      const modelCapabilities: NonNullable<MirrorCodingProvider["modelCapabilities"]> = {};
      const imageRoutes: Record<string, MirrorCodingImageRoutes> = {};
      const imageCapabilities: NonNullable<MirrorCodingProviderSync["groups"][number]["metadata"]["imageCapabilities"]> = {};
      const imageModels: Record<string, ImageGenerationCapability> = {};
      const models: ModelBinding[] = [];
      for (const model of group.models) {
        const config = modelMetadata(modelsDev, model.id);
        const native = preferredEndpoint(config);
        const endpoint = mirrorCodingChatRoute(model, catalog.supportedEndpoints, native);
        // Image routes are only usable when the server supplied the image
        // capability object. Endpoint type names alone are not sufficient:
        // the capability carries the generation/reference path contract.
        const imageGeneration = model.modes.includes("image") && model.image?.generationPath === IMAGE_ENDPOINTS["image-generation"].path &&
          model.supportedEndpointTypes.includes("image-generation") &&
          catalog.supportedEndpoints["image-generation"]?.method === "POST" &&
          catalog.supportedEndpoints["image-generation"]?.path === IMAGE_ENDPOINTS["image-generation"].path;
        const imageReferenceKind = model.image?.referencePath === IMAGE_ENDPOINTS["image-edit"].path
          ? "image-edit"
          : model.image?.referencePath === IMAGE_ENDPOINTS["image-generation"].path
            ? "image-generation"
            : undefined;
        const imageReference = imageGeneration && imageReferenceKind &&
          model.supportedEndpointTypes.includes(imageReferenceKind) &&
          catalog.supportedEndpoints[imageReferenceKind]?.method === "POST" &&
          catalog.supportedEndpoints[imageReferenceKind]?.path === IMAGE_ENDPOINTS[imageReferenceKind].path;
        if (!endpoint && !imageGeneration) continue;
        const capabilities = endpoint && model.capabilities ? {
          ...model.capabilities,
          nativeWebSearch: model.capabilities.nativeWebSearch && nativeWebSearchSupportedOn(ENDPOINTS[endpoint].api),
        } : undefined;
        modelCapabilities[model.id] = {
          modes: model.modes, ...(model.fast ? { fast: model.fast } : {}), ...(capabilities && { capabilities }),
        };
        if (endpoint) routes[model.id] = endpoint;
        if (imageGeneration && model.image) {
          imageRoutes[model.id] = {
            generation: "image-generation",
            ...(imageReference ? { reference: imageReferenceKind } : {}),
          };
          imageCapabilities[model.id] = model.image;
          imageModels[model.id] = {
            generation_path: "/v1/images/generations",
            ...(imageReference && model.image.referencePath ? {
              reference_path: model.image.referencePath as "/v1/images/generations" | "/v1/images/edits",
            } : {}),
            ...(model.image.sizes ? { sizes: model.image.sizes } : {}),
            ...(model.image.qualities ? { qualities: model.image.qualities } : {}),
            ...(model.image.aspectRatios ? { aspect_ratios: model.image.aspectRatios } : {}),
            max_count: model.image.maxCount ?? 1,
            supports_chat: model.image.supportsChat ?? false,
          };
        }
        const thinkingLevels = capabilities?.thinkingLevels ?? config.supportedThinkingLevels ?? [];
        models.push({
          id: model.id, contextWindow: config.contextWindow, contextWindowSource: "catalog",
          maxTokens: capabilities?.maxTokens ?? config.maxTokens,
          ...(capabilities && { maxTokensSource: "catalog", nativeWebSearch: capabilities.nativeWebSearch }),
          thinkingLevels: [...thinkingLevels],
          defaultThinkingLevel: capabilities || config.reasoning ? (thinkingLevels.includes("medium") ? "medium" : thinkingLevels[0] ?? "off") : "off",
          supportsImages: capabilities?.supportsImages ?? config.input.includes("image"),
          supportsDocuments: capabilities?.supportsDocuments ?? config.modalities?.input.includes("pdf") ?? false,
          mirrorCodingGroupId: group.id,
        });
      }
      return {
        metadata: {
          scope: "group",
          accountId: catalog.user.id, groupId: group.id, groupName: group.name,
          description: group.description, ratio: group.dynamicBilling ? null : group.ratio,
          dynamicBilling: group.dynamicBilling, routes, modelCapabilities,
          supportedEndpoints: catalog.supportedEndpoints, candidateGroups: group.candidateGroups,
          ...(Object.keys(imageRoutes).length ? { imageRoutes, imageCapabilities, imageModels } : {}),
        }, models,
      };
    }),
  };
}

