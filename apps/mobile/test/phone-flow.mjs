// Run against the local Vite server; no desktop, account or relay is needed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { createServer } from "vite";

const { chromium, webkit } = createRequire(import.meta.url)(process.env.PI_TEST_PLAYWRIGHT ?? "playwright");
const engine = process.env.PI_TEST_BROWSER === "webkit" ? webkit : chromium;
const output = ".artifacts/phone";
await mkdir(output, { recursive: true });
const server = await createServer({
  configLoader: "runner", mode: "acceptance", cacheDir: output + "/vite",
  server: { host: "127.0.0.1", port: 0 },
});
await server.listen();
const browser = await engine.launch();
try {
  for (const [width, height, locale, colorScheme, reducedMotion] of [
    [320, 660, "zh-CN", "dark", "reduce"],
    [390, 844, "zh-CN", "light", "no-preference"],
    [430, 850, "en-US", "dark", "no-preference"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true, locale, colorScheme, reducedMotion });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const ui = selector => page.locator(selector);
    const settled = () => page.waitForFunction(() => !document.documentElement.dataset.nav);
    const shot = async screen => {
      await settled();
      await page.evaluate(() => Promise.all(document.getAnimations().filter(a =>
        a.effect.getComputedTiming().iterations === 1).map(a => a.finished)));
      await page.screenshot({ path: `${output}/${width}-${screen}.png` });
    };
    const fits = async selector => assert(await ui(selector).evaluate(el => el.scrollWidth <= el.clientWidth + 1), selector);
    const atTail = () => page.waitForFunction(() => {
      const el = document.querySelector(".transcript");
      return el.scrollHeight - el.scrollTop - el.clientHeight <= 1;
    });
    await page.goto(new URL("test/phone.html", server.resolvedUrls.local[0]).href);
    const first = ui(".session-card").first();
    await first.waitFor();
    assert.match(await first.innerText(), /优化移动端导航/);
    await fits(".screen-scroll");
    await shot("sessions");
    await ui(".grant-open").first().tap();
    await ui(".project-heading").first().waitFor();
    await page.getByRole("searchbox").fill("导航");
    assert.equal(await ui(".session-card").count(), 1);
    await first.tap();
    await ui(".pending-dock-body").waitFor();
    await atTail();
    await fits(".transcript");
    await shot("conversation");

    // Typing contracts the dock; a shorter keyboard viewport keeps the live tail.
    const input = ui(".composer textarea");
    await input.focus();
    await page.setViewportSize({ width: 360, height: 402 });
    const before = await ui(".message-user").count();
    await input.fill("先检查两处布局");
    await input.press("Enter");
    await page.keyboard.insertText("再继续");
    assert.equal(await input.inputValue(), "先检查两处布局\n再继续");
    assert.equal(await ui(".message-user").count(), before);
    await ui(".pending-dock-body").waitFor({ state: "hidden" });
    await page.waitForFunction(() => window.innerHeight === 402 && document.querySelector(".conversation").clientHeight === 402);
    await atTail();
    const send = await ui(".send-button").boundingBox();
    assert(send.y + send.height <= 402, JSON.stringify(send));
    assert(await ui(".transcript").evaluate(el => el.clientHeight > 96));
    await shot("reply");
    await page.setViewportSize({ width, height });
    await ui(".pending-dock-header").tap();
    const decisions = ui(".pending-dock-body button");
    assert.equal(await decisions.count(), 3);
    const grant = width === 430 ? "allow-once" : width === 320 ? "deny" : "allow-session";
    await decisions.nth(["deny", "allow-once", "allow-session"].indexOf(grant)).tap();
    await ui(".pending-dock").waitFor({ state: "hidden" });
    await page.getByText(grant, { exact: true }).waitFor();
    assert.equal(await input.inputValue(), "先检查两处布局\n再继续");
    await ui(".send-button").tap();
    await ui(".message-user").filter({ hasText: "再继续" }).waitFor();
    assert.equal(await input.inputValue(), "");

    assert.equal(await ui(".message-user").count(), before + 1);
    const chip = ui(".permission-chip");
    for (const option of [1, 2, 0]) {
      await chip.tap();
      const choice = page.getByRole("radio").nth(option);
      await choice.tap();
      assert.equal(await choice.getAttribute("aria-checked"), "true");
      const label = await choice.locator("strong").innerText();
      if (option === 1) await shot("permissions");
      await ui(".surface-footer .button-primary").tap();
      await ui("dialog").waitFor({ state: "hidden" });
      assert.equal((await chip.innerText()).trim(), label);
    }
    await ui(".model-chip").tap();
    await ui(".model-row").first().waitFor();
    await shot("models");
    await ui(".model-row").filter({ hasText: "Gemini Pro" }).tap();
    await ui(".surface-footer .primary").tap();
    await ui("dialog").waitFor({ state: "hidden" });
    await ui(".model-chip").filter({ hasText: "Gemini Pro" }).waitFor();
    await ui(".transcript").evaluate(el => { el.scrollTop = 0; });
    await ui(".back-latest").waitFor();
    await page.setViewportSize({ width, height: height - 90 });
    await ui(".back-latest").tap();
    await atTail();
    await ui(".conversation-header button").tap();
    await first.waitFor();
    await settled();
    assert.equal(await page.getByRole("searchbox").inputValue(), "导航");
    assert.equal(await ui(".grant-open").first().getAttribute("aria-pressed"), "true");
    await ui(".search-field button").tap();
    assert(await page.getByRole("searchbox").evaluate(el => el === document.activeElement));
    await ui(".chip").first().tap();
    const list = ui(".screen-scroll:visible");
    await list.evaluate(el => { el.scrollTop = el.scrollHeight; });
    const position = await list.evaluate(el => el.scrollTop);
    assert(position > 0);
    await ui(".session-card").last().tap();
    await ui(".conversation-header button").waitFor();
    await settled();
    await ui(".conversation-header button").tap();
    await settled();
    await list.waitFor();
    assert(Math.abs(position - await list.evaluate(el => el.scrollTop)) <= 1);

    await ui(".tab-item").nth(1).tap();
    await ui(".activity-row").first().waitFor();
    await fits(".screen-scroll:visible");
    await shot("activity");
    await ui(".activity-row").nth(1).tap();
    await ui(".stop-button").waitFor();
    await settled();
    await input.fill("继续检查进度");
    assert(await ui(".send-button").isEnabled());
    await ui(".conversation-header button").tap();
    await ui(".activity-row").nth(1).tap();
    await input.waitFor();
    assert.equal(await input.inputValue(), "继续检查进度");
    await ui(".conversation-header button").tap();
    await ui(".tab-item").last().tap();
    await ui(".account-card").waitFor();
    await fits(".screen-scroll:visible");
    await ui(".tab-item").first().tap();
    await ui(".screen-header:visible button").last().tap();
    await ui(".pair-code").fill("12345678");
    assert(await ui("button[form=pair-form]").isEnabled());
    await shot("pair");
    const handle = await ui(".surface-handle").boundingBox();
    await page.mouse.move(width / 2, handle.y + 8);
    await page.mouse.down();
    await page.mouse.move(width / 2, handle.y + 140, { steps: 6 });
    await page.mouse.up();
    await ui("dialog").waitFor({ state: "hidden" });
    assert.deepEqual(errors, []);
    await page.close();
    console.log("PASS", engine.name(), width, locale, colorScheme, reducedMotion);
  }
} finally {
  await browser.close();
  await server.close();
}
