import { useCallback, useEffect, useRef, useState } from "react";
import type { TFunction } from "i18next";
import type { VoiceState } from "@pi-desktop/voice-runtime";
import { useAppStore } from "../../stores/app-store";
import { voiceIpc } from "./voice-ipc";

const idle: VoiceState = { phase: "idle", durationSeconds: 0, volumeLevel: 0 };

/** The button is keyed to one draft. Only its stop request may insert text. */
export function useVoiceInput(t: TFunction, insert: (text: string) => void) {
  const [state, setState] = useState(idle);
  const [open, setOpen] = useState(false);
  const current = useRef<AbortController | null>(null);
  const showToast = useAppStore(s => s.showToast);
  const close = useCallback(() => setOpen(false), []);

  const cancel = useCallback(() => {
    if (!current.current) return;
    current.current.abort();
    current.current = null;
    setState(idle);
    void voiceIpc.cancel().catch(() => showToast(t("dictation.failed"), { variant: "error" }));
  }, [showToast, t]);

  useEffect(() => {
    const unsubscribe = voiceIpc.onStateChanged(next => {
      if (!current.current) return;
      if (next.phase === "idle") {
        current.current.abort();
        current.current = null;
      }
      if (next.phase !== "done" && next.phase !== "error") setState(next);
    });
    return () => {
      unsubscribe?.();
      cancel();
    };
  }, [cancel]);

  async function toggle() {
    if (open) return close();
    if (current.current) {
      if (state.phase !== "listening") return;
      const { signal } = current.current;
      setState({ ...state, phase: "transcribing" });
      try {
        const { text } = await voiceIpc.stop();
        if (signal.aborted) return;
        if (text) insert(text);
        else showToast(t("dictation.empty"));
      } catch {
        if (!signal.aborted) showToast(t("dictation.failed"), { variant: "error" });
      } finally {
        if (!signal.aborted) {
          current.current = null;
          setState(idle);
        }
      }
      return;
    }

    const settings = useAppStore.getState().settings?.voice;
    if (!settings?.enabled || !settings.modelId) return setOpen(true);
    current.current = new AbortController();
    const { signal } = current.current;
    setState({ ...idle, phase: "preparing" });
    try {
      const models = await voiceIpc.getModels();
      if (signal.aborted) return;
      if (!models.some(m => m.id === settings.modelId && m.installed)) {
        current.current = null;
        setState(idle);
        setOpen(true);
        return;
      }
      const granted = await voiceIpc.requestPermission();
      if (signal.aborted) return;
      if (!granted) {
        current.current = null;
        setState(idle);
        showToast(t("settings.voiceMicDeniedDesc"), { variant: "error" });
        return;
      }
      await voiceIpc.start(settings);
    } catch (error) {
      if (signal.aborted) return;
      current.current = null;
      setState(idle);
      const busy = error instanceof Error && "code" in error && error.code === "LIVE_MICROPHONE_BUSY";
      showToast(t(busy ? "liveVoice.microphoneBusy" : "dictation.failed"), { variant: "error" });
    }
  }

  return { state, open, toggle, cancel, close };
}
