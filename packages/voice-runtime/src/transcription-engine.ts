import { convertChineseOutput, isChineseLanguage } from "./chinese.js";
import type { ModelManager } from "./model-manager.js";
import type { TranscribeOptions } from "./types.js";

/** The installed GGUF models transcribe one complete 16 kHz utterance locally. */
export class TranscriptionEngine {
  constructor(readonly modelManager: ModelManager) {}

  async transcribe(pcm: Float32Array, options: TranscribeOptions, signal?: AbortSignal): Promise<string> {
    const model = this.modelManager.getLoadedModel();
    if (!model) throw new Error("No model loaded");
    signal?.throwIfAborted();
    if (!pcm.some(sample => sample !== 0)) return "";
    const result = await model.transcribe(pcm, { language: options.language, signal });
    signal?.throwIfAborted();
    const text = result.text.trim();
    if (text && options.chineseVariant && isChineseLanguage(result.language || options.language || "")) {
      return convertChineseOutput(text, options.chineseVariant);
    }
    return text;
  }

  async shutdown(): Promise<void> {
    this.modelManager.unload();
  }
}
