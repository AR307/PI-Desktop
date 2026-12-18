import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

test("Voice settings expose offline models alongside Live Voice without rewriting old preferences", async (t) => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      location: { origin: "http://localhost" },
      addEventListener() {},
      removeEventListener() {},
      piDesktop: {
        on: () => () => undefined,
        invoke: async () => ({ ok: true, data: { voice: { enabled: true } } }),
      },
    },
  });
  t.after(() => {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else delete globalThis.window;
  });

  const server = await createServer({
    root: fileURLToPath(new URL("..", import.meta.url)),
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: "custom",
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  t.after(() => server.close());

  const React = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { VoiceSettingsSection } = await server.ssrLoadModule(
    "/src/features/settings/voice/VoiceSettingsSection.tsx",
  );
  let savedPatch;
  const html = renderToStaticMarkup(
    React.createElement(VoiceSettingsSection, {
      t: (key) => key,
      settings: {
        voice: {
          enabled: true,
          deviceId: "legacy-microphone",
          languages: ["zh"],
          chineseVariant: "simplified",
          modelId: "legacy-transcription-model",
        },
        liveVoice: { enabled: false, bindings: [] },
      },
      saveSettings: async (patch) => {
        savedPatch = patch;
      },
    }),
  );

  assert.match(html, /liveVoice\.title/);
  assert.match(html, /liveVoice\.enable/);
  assert.match(html, /dictation\.title/);
  for (const legacyLabel of [
    "settings.voiceEnable",
    "settings.voiceMicrophone",
    "settings.voiceLanguages",
    "settings.voiceChineseVariant",
    "settings.voiceModel",
    "legacy-microphone",
    "legacy-transcription-model",
  ]) {
    assert.equal(html.includes(legacyLabel), false, `legacy UI leaked: ${legacyLabel}`);
  }
  assert.equal(savedPatch, undefined);
});

test("Composer offers local dictation separately from Live Voice", async () => {
  const composer = await readFile(
    new URL("../src/components/Composer.tsx", import.meta.url),
    "utf8",
  );
  const toolbar = await readFile(
    new URL("../src/features/chat/composer/ComposerToolbar.tsx", import.meta.url),
    "utf8",
  );

  assert.match(composer, /insertDictation=/);
  assert.doesNotMatch(composer, /import\.meta\.env\.DEV && !!settings\?\.voice/);
  assert.match(toolbar, /<LiveVoiceControls\b/);
  assert.match(toolbar, /<DictationButton\b/);
});
