import type { ModelInfo } from "./types.js";

const whisperLanguages = ["zh", "en", "ja", "ko", "de", "fr", "es", "pt", "ru", "ar"];

// Single-file GGUF builds for transcribe-cpp. Only catalog entries can be installed.
const CATALOG: ModelInfo[] = [
  {
    id: "sensevoice-small",
    name: "SenseVoice Small",
    languages: ["zh", "en", "ja", "ko", "yue"],
    sizeBytes: 252_684_608,
    hfRepo: "handy-computer/SenseVoiceSmall-gguf",
    hfRevision: "4a08b8e900b38a977e32eb08d5d0697d6e72ba04",
    hfFilename: "SenseVoiceSmall-Q8_0.gguf",
    recommended: true,
  },
  {
    id: "whisper-tiny",
    name: "Whisper Tiny",
    languages: whisperLanguages,
    sizeBytes: 45_981_088,
    hfRepo: "handy-computer/whisper-tiny-gguf",
    hfRevision: "6687f30c99641ee265df421e582354adbc8848fc",
    hfFilename: "whisper-tiny-Q8_0.gguf",
    recommended: false,
  },
  {
    id: "whisper-large-v3-turbo",
    name: "Whisper Large V3 Turbo",
    languages: whisperLanguages,
    sizeBytes: 886_381_760,
    hfRepo: "handy-computer/whisper-large-v3-turbo-gguf",
    hfRevision: "5eaf945c7978e564bae5b28a5b1639dd93c2bfb1",
    hfFilename: "whisper-large-v3-turbo-Q8_0.gguf",
    recommended: false,
  },
];

export function getCatalog(): readonly ModelInfo[] {
  return CATALOG;
}

export function findModel(modelId: string): ModelInfo | undefined {
  return CATALOG.find((m) => m.id === modelId);
}

export function getRecommendedModel(languages: string[]): ModelInfo {
  return CATALOG.find((m) => languages.every((l) => m.languages.includes(l))) ?? CATALOG[0]!;
}
