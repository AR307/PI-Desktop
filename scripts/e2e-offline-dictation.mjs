// Offline acceptance with the built desktop, an isolated host and installed GGUFs.
// Only the hardware microphone and the model CDN are replaced. No account or provider.
import assert from "node:assert/strict";
import { existsSync, linkSync, mkdirSync, mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { disableFixtureAutoTitles, repositoryRoot, resolveElectronBinary } from "./e2e/boot.mjs";
import { Host, resolveHostBinary } from "./e2e/host.mjs";
import { waitFor } from "./e2e/wait.mjs";

const root = repositoryRoot();
const { appDir, electronBinary } = resolveElectronBinary(root);
const { _electron } = createRequire(import.meta.url)(process.env.PI_TEST_PLAYWRIGHT || "playwright");
const inputs = process.env.PI_DICTATION_FIXTURES || join(root, ".artifacts");
const chinese = join(inputs, "voice-zh.pcm");
const english = join(inputs, "voice-en.pcm");
const tiny = join(inputs, "offline-models/whisper-tiny/whisper-tiny-Q8_0.gguf");
const sense = "sensevoice-small/SenseVoiceSmall-Q8_0.gguf";
const installed = join(inputs, "offline-models", sense);
for (const file of [chinese, english, tiny, installed]) assert.ok(existsSync(file), "Missing test input: " + file);
const scratch = mkdtempSync(join(inputs, "dictation-"));
const dataDir = join(scratch, "data");
const home = join(scratch, "home");
mkdirSync(home);
mkdirSync(join(dataDir, "voice-models/sensevoice-small"), { recursive: true });
linkSync(installed, join(dataDir, "voice-models", sense));
disableFixtureAutoTitles(dataDir);
const env = { ...process.env };
for (const key of Object.keys(env)) {
  if (/TOKEN|API_KEY|SECRET|PASSWORD|^NODE_OPTIONS$|ELECTRON_RUN_AS_NODE|PROXY|^DEBUG_HOST$/i.test(key)) delete env[key];
}
Object.assign(env, {
  HOME: home, USERPROFILE: home, PI_DESKTOP_DATA_DIR: dataDir, PI_DESKTOP_START_MAXIMIZED: "0",
  PI_DESKTOP_MIRRORCODING_TEST_ORIGIN: "http://127.0.0.1:1", ELECTRON_RENDERER_URL: "",
});
console.log("Isolated artifacts:", scratch);
const host = new Host(resolveHostBinary(), dataDir, { quiet: true });
await host.start();
try {
  await host.call("settings.set", {
    language: "zh-CN", theme: "dark", mirrorCodingWelcomeCompleted: true,
    onboardingDismissed: true, liveVoice: { enabled: false, bindings: [] },
  });
} finally {
  await host.stop();
}
const desktop = await _electron.launch({
  executablePath: electronBinary, args: ["--user-data-dir=" + join(scratch, "profile"), "."],
  cwd: appDir, env, timeout: 30000,
});
let page;
try {
  const installFixtures = () => desktop.evaluate(({ systemPreferences }, { appDir, tiny, chinese, english }) => {
    const require = process.getBuiltinModule("module").createRequire(appDir + "/package.json");
    const fs = require("node:fs");
    const { Readable } = require("node:stream");
    const device = globalThis.fixtureDevice = { captures: 0, language: "zh", cdn: "fail", requests: 0 };
    if (process.platform === "darwin") systemPreferences.askForMediaAccess = async () => true;
    require("@picovoice/pvrecorder-node").PvRecorder = class {
      sampleRate = 16000;
      start() { device.captures++; this.isRecording = true; }
      read() {
        if (this.sent) return new Promise(resolve => { this.end = resolve; });
        this.sent = true;
        if (device.language === "silence") return Promise.resolve(new Int16Array(512));
        const bytes = fs.readFileSync(device.language === "zh" ? chinese : english);
        return Promise.resolve(new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2));
      }
      stop() { this.isRecording = false; this.end?.(new Int16Array()); }
      release() {}
    };
    globalThis.fetch = async (input, init) => {
      if (!String(input).endsWith("/whisper-tiny-Q8_0.gguf") || device.cdn === "offline") {
        throw new Error("Network unavailable");
      }
      device.requests++;
      if (device.cdn === "fail") throw new Error("Download interrupted");
      if (device.cdn === "hold") return new Promise((_, reject) => {
        init.signal.addEventListener("abort", () => reject(init.signal.reason), { once: true });
      });
      const size = fs.statSync(tiny).size;
      if (new Headers(init.headers).get("Range") === "bytes=0-0") {
        return new Response(null, { status: 206, headers: { "Content-Range": "bytes 0-0/" + size, ETag: "fixture" } });
      }
      return new Response(Readable.toWeb(fs.createReadStream(tiny)), { headers: { "Content-Length": String(size) } });
    };
  }, { appDir, tiny, chinese, english });
  await waitFor(() => {
    page = desktop.windows().find(w => w.url().includes("/renderer/index.html") && !w.url().includes("surface="));
    return !!page;
  }, 30000, "main window");
  page.setDefaultTimeout(15000);
  const editor = page.locator('.composer-input[contenteditable="true"]').first();
  const button = name => page.getByRole("button", { name, exact: true });
  const mic = button("离线听写");
  const stop = button("停止并转写");
  const models = page.locator(".dictation-popup");
  const tinyRow = models.locator(".settings-row").filter({ hasText: "Whisper Tiny" });
  const cdn = state => desktop.evaluate((_, state) => { globalThis.fixtureDevice.cdn = state; }, state);
  const inspect = () => desktop.evaluate(() => globalThis.fixtureDevice);
  const audio = language => desktop.evaluate((_, language) => { globalThis.fixtureDevice.language = language; }, language);
  const settings = () => page.evaluate(async () => {
    const { invoke, channels } = window.piDesktop;
    return (await invoke(channels.invoke.settingsGet)).data;
  });
  await editor.waitFor();
  await page.evaluate(() => window.__PI_DESKTOP__?.skipStartupOverlays());
  // Main installs Electron's network proxy during boot; supply the fixture
  // only after bootstrap so it owns the model requests throughout this run.
  await installFixtures();
  const catalog = await page.evaluate(async () => {
    const { invoke, channels } = window.piDesktop;
    return (await invoke(channels.invoke.voiceGetModels)).data;
  });
  assert.equal(catalog.length, 3);
  assert(catalog.every(m => !("localPath" in m)));
  await editor.fill("检查：");
  await mic.click();
  await tinyRow.waitFor();
  await page.screenshot({ path: join(scratch, "models.png") });
  assert.equal((await inspect()).captures, 0);
  await tinyRow.getByRole("button", { name: "下载" }).click();
  await models.getByRole("alert").waitFor();
  await cdn("hold");
  await tinyRow.getByRole("button", { name: "重试" }).click();
  await waitFor(async () => (await inspect()).requests >= 2, 5000, "request started");
  await tinyRow.getByRole("button", { name: "取消" }).click();
  await cdn("ready");
  await tinyRow.getByRole("button", { name: "下载" }).click();
  await models.waitFor({ state: "hidden" });
  assert.equal((await settings()).voice.modelId, "whisper-tiny");
  assert.equal((await inspect()).captures, 0, "installation must not start recording");
  console.log("PASS install, failure, cancel, retry, selection and host persistence");
  await cdn("offline");
  await mic.click();
  await stop.waitFor();
  await page.locator(".dictation-active").getByRole("button", { name: "取消" }).click();
  assert.equal(await editor.innerText(), "检查：");
  await mic.click();
  await stop.waitFor();
  await page.screenshot({ path: join(scratch, "recording.png") });
  await stop.click();
  await waitFor(async () => (await editor.innerText()).includes("检查这段代码"), 30000, "local transcript");
  assert.match(await editor.innerText(), /^检查： 你好/);
  await page.screenshot({ path: join(scratch, "draft.png") });
  console.log("PASS offline Whisper Tiny, cancel then record again, editable unsent draft:", await editor.innerText());
  await page.locator('[data-nav="settings"]').click();
  await page.locator(".settings-nav-label").filter({ hasText: /语音/ }).first().click();
  const card = page.locator(".settings-card-block").filter({ hasText: "SenseVoice Small" });
  await card.getByRole("button", { name: "使用", exact: true }).click();
  await waitFor(async () => (await settings()).voice.modelId === "sensevoice-small", 5000, "switch model");
  assert.equal((await settings()).liveVoice.enabled, false);
  await page.screenshot({ path: join(scratch, "settings.png") });
  await page.keyboard.press("Escape");
  await card.waitFor({ state: "hidden" });
  await mic.click();
  await stop.click();
  await waitFor(async () => (await editor.innerText()).split("检查这段代码").length === 3, 30000, "second transcript");
  console.log("PASS local SenseVoice Small, settings switch, Live Voice unchanged:", await editor.innerText());
  const before = await editor.innerText();
  await audio("silence");
  await mic.click();
  await stop.click();
  await page.getByText("未识别到语音，请再试一次。").first().waitFor();
  assert.equal(await editor.innerText(), before);
  await audio("en");
  await mic.click();
  await stop.click();
  await waitFor(async () => /please check this code/i.test(await editor.innerText()), 30000, "English transcript");
  console.log("PASS silent recording preserved the draft; automatic English recognition succeeded");
} catch (error) {
  if (page && !page.isClosed()) await page.screenshot({ path: join(scratch, "failure.png") });
  throw error;
} finally {
  await desktop.evaluate(({ app }) => { setImmediate(() => app.exit(0)); });
}
