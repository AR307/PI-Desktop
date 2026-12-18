import { IPC, type VoiceInputSettings } from "@pi-desktop/shared";
import type { IpcRegistrar } from "./types";
import type { VoiceService } from "../voice-service";

function modelId(input: unknown): string {
  if (!input || typeof input !== "object" || !("modelId" in input) || typeof input.modelId !== "string") {
    throw new Error("Expected a voice model ID");
  }
  return input.modelId;
}

function parseSettings(input: unknown): Partial<VoiceInputSettings> {
  if (!input || typeof input !== "object") throw new Error("Invalid voice settings");
  const { deviceId, chineseVariant, languages, enabled } = input as Partial<VoiceInputSettings>;
  if (
    (deviceId != null && (typeof deviceId !== "string" || !/^\d+$/.test(deviceId))) ||
    (chineseVariant !== undefined && !["simplified", "traditional-taiwan", "traditional-hong-kong"].includes(chineseVariant)) ||
    (languages !== undefined && (!Array.isArray(languages) || !languages.every(code => typeof code === "string"))) ||
    (enabled !== undefined && typeof enabled !== "boolean")
  ) throw new Error("Invalid voice settings");
  return {
    ...("modelId" in input && { modelId: modelId(input) }),
    ...(deviceId !== undefined && { deviceId }),
    ...(chineseVariant !== undefined && { chineseVariant }),
    ...(languages && { languages }),
    ...(enabled !== undefined && { enabled }),
  };
}

export function registerVoiceIpc({ registrar, voiceService }: {
  registrar: IpcRegistrar;
  voiceService: VoiceService;
}): void {
  const handle = (channel: string, handler: (input: unknown) => Promise<unknown>) => {
    registrar.handleWithEvent(channel, async (event, input: unknown) => {
      registrar.assertMainWindowSender(event);
      return handler(input);
    });
  };

  handle(IPC.invoke.voiceStart, (input) => voiceService.start(parseSettings(input)));
  handle(IPC.invoke.voiceStop, () => voiceService.stop());
  handle(IPC.invoke.voiceCancel, async () => voiceService.cancel());
  handle(IPC.invoke.voiceGetState, async () => voiceService.getState());
  handle(IPC.invoke.voiceGetDevices, () => voiceService.getDevices());
  handle(IPC.invoke.voiceGetModels, () => voiceService.getModels());
  handle(IPC.invoke.voiceDownloadModel, (input) => voiceService.downloadModel(modelId(input)));
  handle(IPC.invoke.voiceCancelDownload, async (input) => voiceService.cancelDownload(modelId(input)));
  handle(IPC.invoke.voiceDeleteModel, (input) => voiceService.deleteModel(modelId(input)));
  handle(IPC.invoke.voiceUpdateSettings, async (input) => voiceService.updateSettings(parseSettings(input)));
  handle(IPC.invoke.voiceCheckPermission, () => voiceService.checkPermission());
  handle(IPC.invoke.voiceRequestPermission, () => voiceService.requestPermission());
}
