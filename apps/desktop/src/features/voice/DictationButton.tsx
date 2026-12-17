import type { TFunction } from "i18next";
import { IconMic, IconStop, IconX } from "../../components/icons";
import { AnchoredMenu } from "../../components/settings/AnchoredMenu";
import { TooltipButton } from "../../components/ui";
import { DictationModels } from "./DictationModels";
import { useVoiceInput } from "./useVoiceInput";

export function DictationButton({ t, insert }: { t: TFunction; insert: (text: string) => void }) {
  const { state, open, close, toggle, cancel } = useVoiceInput(t, insert);
  const recording = state.phase === "listening";
  const seconds = Math.floor(state.durationSeconds);
  const duration = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  if (state.phase !== "idle") {
    return (
      <div className="dictation-active">
        {recording ? (
          <TooltipButton type="button" className="icon-btn icon-btn-square dictation-stop" tooltip={t("dictation.stop")}
            onClick={() => void toggle()}>
            <IconStop size={13} aria-hidden />
          </TooltipButton>
        ) : <span className="voice-spinner" aria-hidden />}
        {recording ? (
          <span className="dictation-meter" aria-label={t("settings.voiceRecording")}>
            <span style={{ transform: `scaleY(${Math.min(1, 0.15 + state.volumeLevel * 8)})` }} />
            {duration}
          </span>
        ) : <span role="status">{t(state.phase === "transcribing" ? "settings.voiceTranscribing" : "common.loading")}</span>}
        <TooltipButton type="button" className="icon-btn icon-btn-square" tooltip={t("settings.voiceCancel")} onClick={cancel}>
          <IconX size={14} aria-hidden />
        </TooltipButton>
      </div>
    );
  }

  return (
    <AnchoredMenu
      open={open}
      onClose={close}
      role="dialog"
      label={t("dictation.title")}
      side="top"
      className="dictation-control"
      menuClassName="live-voice-popup dictation-popup voice-settings"
      trigger={ref => (
        <TooltipButton ref={ref} type="button" className="icon-btn icon-btn-square"
          tooltip={t("dictation.title")} aria-expanded={open} aria-haspopup="dialog" onClick={() => void toggle()}>
          <IconMic size={15} aria-hidden />
        </TooltipButton>
      )}
    >
      <DictationModels t={t} onSelected={close} />
    </AnchoredMenu>
  );
}
