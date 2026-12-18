import { EventEmitter } from "node:events";
import type { TranscriptionEngine } from "./transcription-engine.js";
import type { AudioCapture, AudioCaptureFactory, VoiceResult, VoiceSettings, VoiceState } from "./types.js";

const idle: VoiceState = { phase: "idle", durationSeconds: 0, volumeLevel: 0 };

export class VoiceController extends EventEmitter {
  private _state = idle;
  private capture: AudioCapture | null = null;
  private abort?: AbortController;
  private startedAt = 0;
  private disposed = false;

  constructor(
    private readonly engine: TranscriptionEngine,
    private readonly captureFactory: AudioCaptureFactory,
    private readonly getSettings: () => VoiceSettings,
  ) {
    super();
  }

  get state(): VoiceState {
    return this._state;
  }

  async prepare(signal?: AbortSignal): Promise<void> {
    if (this.disposed) return;
    const { modelId } = this.getSettings();
    if (!modelId) throw new Error("No model selected");
    this.setState({ ...idle, phase: "preparing" });
    try {
      await this.engine.modelManager.ensureLoaded(modelId, signal);
      if (!signal?.aborted && !this.disposed) this.setState({ ...idle, phase: "ready" });
    } catch (error) {
      if (signal?.aborted) return;
      this.fail(error);
    }
  }

  async start(): Promise<void> {
    if (this.disposed) throw new Error("Controller is disposed");
    const { phase } = this.state;
    if (!["idle", "ready", "done", "error"].includes(phase)) {
      throw new Error(`Cannot start from phase: ${phase}`);
    }
    const settings = this.getSettings();
    this.abort = new AbortController();
    const { signal } = this.abort;
    await this.prepare(signal);
    if (signal.aborted) return;
    this.setState({ ...idle, phase: "starting" });
    try {
      const capture = this.captureFactory.create(settings.deviceId);
      this.capture = capture;
      capture.onFrame((frame) => {
        if (signal.aborted || this.state.phase !== "listening") return;
        const durationSeconds = (performance.now() - this.startedAt) / 1000;
        if (durationSeconds - this.state.durationSeconds < 0.06) return;
        let sum = 0;
        for (const sample of frame) sum += (sample / 32768) ** 2;
        const volumeLevel = frame.length ? Math.sqrt(sum / frame.length) : 0;
        this.setState({ phase: "listening", durationSeconds, volumeLevel });
        this.emit("volumeLevel", volumeLevel);
      });
      await capture.start();
      if (signal.aborted) {
        if (capture.isActive) capture.cancel();
        return;
      }
      this.startedAt = performance.now();
      this.setState({ ...idle, phase: "listening" });
    } catch (error) {
      if (!signal.aborted) this.fail(error);
    }
  }

  async stop(): Promise<VoiceResult> {
    if (this.state.phase !== "listening" || !this.capture || !this.abort) {
      throw new Error(`Cannot stop from phase: ${this.state.phase}`);
    }
    const { signal } = this.abort;
    const settings = this.getSettings();
    const speechSeconds = (performance.now() - this.startedAt) / 1000;
    this.setState({ ...idle, phase: "transcribing", durationSeconds: speechSeconds });
    try {
      const pcm = await this.capture.stop();
      signal.throwIfAborted();
      this.capture = null;
      const started = performance.now();
      const language = settings.languages.length === 1 ? settings.languages[0] : undefined;
      const text = await this.engine.transcribe(pcm, { language, chineseVariant: settings.chineseVariant }, signal);
      signal.throwIfAborted();
      const result = { text, speechSeconds, transcribeSeconds: (performance.now() - started) / 1000, language: language ?? "auto" };
      this.abort = undefined;
      this.setState({ ...idle, phase: "done", durationSeconds: speechSeconds, result });
      return result;
    } catch (error) {
      if (signal.aborted) throw signal.reason;
      this.fail(error);
    }
  }

  cancel(): void {
    if (this.state.phase === "idle") return;
    this.abort?.abort();
    if (this.capture?.isActive) this.capture.cancel();
    this.capture = null;
    this.abort = undefined;
    this.setState(idle);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.cancel();
    this.removeAllListeners();
  }

  private fail(error: unknown): never {
    if (this.capture?.isActive) this.capture.cancel();
    this.capture = null;
    this.abort = undefined;
    this.setState({ ...idle, phase: "error", error: error instanceof Error ? error.message : String(error) });
    throw error;
  }

  private setState(state: VoiceState): void {
    this._state = state;
    this.emit("stateChange", state);
  }
}
