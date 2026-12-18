import { IPC, type DictationDownloadEvent, type DictationModel, type VoiceInputSettings } from "@pi-desktop/shared";
import type { VoiceResult, VoiceState } from "@pi-desktop/voice-runtime";
import { invoke } from "../../lib/api";

export const voiceIpc = {
  start: (settings: VoiceInputSettings) => invoke<void>(IPC.invoke.voiceStart, settings),
  stop: () => invoke<VoiceResult>(IPC.invoke.voiceStop),
  cancel: () => invoke<void>(IPC.invoke.voiceCancel),
  getModels: () => invoke<DictationModel[]>(IPC.invoke.voiceGetModels),
  downloadModel: (modelId: string) => invoke<boolean>(IPC.invoke.voiceDownloadModel, { modelId }),
  cancelDownload: (modelId: string) => invoke<void>(IPC.invoke.voiceCancelDownload, { modelId }),
  requestPermission: () => invoke<boolean>(IPC.invoke.voiceRequestPermission),
  onStateChanged: (listener: (state: VoiceState) => void) =>
    window.piDesktop?.on(IPC.event.voiceStateChanged, (value) => listener(value as VoiceState)),
  onModelProgress: (listener: (data: DictationDownloadEvent) => void) =>
    window.piDesktop?.on(IPC.event.voiceModelProgress, (value) => listener(value as DictationDownloadEvent)),
};
