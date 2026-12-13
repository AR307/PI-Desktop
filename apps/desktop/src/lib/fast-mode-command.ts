import i18n from "i18next";
import { fastModeBillingOn, mirrorCodingFastAvailable, type ProviderPublic } from "@pi-desktop/shared";
import { useAppStore } from "../stores/app-store";
import { composerModelBinding } from "./composer-models";
import { isRemoteSession } from "./remote-session-safety";
import { inheritedSessionModelBinding } from "./session-model";

/**
 * Model settings allow `/fast`. MirrorCoding uses its own session switch
 * and group grant, not OpenAI's priority service tier (ADR 0334).
 */

/** Whether the Composer should mark the selected model as running in Fast mode. */
export function sessionFastModeActive(
  provider: ProviderPublic | undefined | null,
  modelId: string | undefined,
  target: { fastMode?: boolean } | null | undefined,
): boolean {
  return !!provider && !provider.mirrorCoding && !!modelId && target?.fastMode === true &&
    !!fastModeBillingOn(provider.apiStyle) && composerModelBinding(provider, modelId)?.fastModeAllowed === true;
}

export async function toggleSessionFastMode(): Promise<void> {
  const store = useAppStore.getState();
  const activeSession = store.sessions.find((session) => session.id === store.activeSessionId);
  if (store.activeSessionId && !activeSession) return;
  if (activeSession && isRemoteSession(activeSession)) {
    store.showToast(i18n.t("chat.fastModeRemote"), { variant: "warning" });
    return;
  }
  const target = activeSession ?? store.draftConfiguration;
  const selected = inheritedSessionModelBinding({
    draft: target,
    settings: store.settings,
    providers: store.providers,
    recentModels: store.recentModels,
    discovered: store.providers.flatMap((candidate) => store.providerModels[candidate.id] ?? []),
  });
  const provider = store.providers.find((candidate) => candidate.id === selected.providerId);
  const mirror = provider?.mirrorCoding;
  const field = mirror ? "fast" : "fastMode";
  const enabled = target?.[field] !== true;
  const billing = mirror ? undefined : fastModeBillingOn(provider?.apiStyle);
  const binding = provider && selected.modelId ? composerModelBinding(provider, selected.modelId) : undefined;
  const supported = mirror
    ? provider.enabled && binding && mirrorCodingFastAvailable(mirror, binding.id, binding.mirrorCodingGroupId)
    : !!billing;
  // A revoked grant must not prevent turning off an existing request.
  if (!mirror || enabled) {
    if (!supported) {
      store.showToast(i18n.t(mirror ? "mirrorCoding.fastUnavailable" : "chat.fastModeUnsupported"), { variant: "warning" });
      return;
    }
    if (!binding?.fastModeAllowed) {
      store.showToast(i18n.t("chat.fastModeNotAllowed"), { variant: "warning" });
      return;
    }
  }

  if (activeSession) {
    await store.configureActiveSession({
      mode: activeSession.mode,
      providerId: activeSession.providerId,
      modelId: activeSession.modelId,
      thinkingLevel: activeSession.thinkingLevel,
      [field]: enabled,
    });
    // A pending plan review or a read-only session leaves the switch as is.
    const after = useAppStore.getState().sessions.find((session) => session.id === activeSession.id);
    if ((after?.[field] === true) !== enabled) return;
  } else {
    useAppStore.setState((state) => ({
      draftConfiguration: { ...state.draftConfiguration, ...(mirror ? selected : {}), [field]: enabled },
    }));
  }
  const message = !enabled ? "chat.fastModeOff" : mirror ? "mirrorCoding.fastRequested"
    : billing === "usage" ? "chat.fastModeOnUsage" : "chat.fastModeOn";
  store.showToast(i18n.t(message), { variant: "info" });
}
