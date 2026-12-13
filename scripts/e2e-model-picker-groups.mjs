import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveElectronBinary } from "./e2e/boot.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scratch = join(root, ".artifacts/model-picker-groups");
await mkdir(scratch, { recursive: true });
const { build } = createRequire(join(root, "packages/agent-runtime/package.json"))("esbuild");
const aliases = Object.fromEntries(["shared", "i18n", "plugin-sdk"].map(name => [`@pi-desktop/${name}`, join(root, `packages/${name}/src/index.ts`)]));
await build({
  entryPoints: [join(root, "scripts/e2e/model-picker-groups.tsx")], outfile: join(scratch, "renderer.js"),
  bundle: true, platform: "browser", format: "iife", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.MODE": '"test"' },
  alias: { ...aliases, react: join(root, "apps/desktop/node_modules/react"), "react-dom": join(root, "apps/desktop/node_modules/react-dom") },
  nodePaths: [join(root, "apps/desktop/node_modules")],
});
const styles = join(root, "apps/desktop/src/styles");
const { compile } = createRequire(join(root, "package.json"))("@tailwindcss/node");
const stylesheet = await compile(await readFile(join(styles, "globals.css"), "utf8"), { base: styles, onDependency() {} });
const css = stylesheet.build([]);
await writeFile(join(scratch, "style.css"), css);
await writeFile(join(scratch, "index.html"), '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; style-src \'self\' \'unsafe-inline\'; font-src \'self\' data:"><link rel="stylesheet" href="style.css"><body><div id="root"></div><script src="renderer.js"></script></body></html>');
await writeFile(join(scratch, "preload.cjs"), `const {contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('piDesktop',{platform:process.platform,invoke:(channel,...args)=>ipcRenderer.invoke(channel,...args),on:()=>()=>{}});`);
await build({
  stdin: { resolveDir: root, loader: "js", contents: `
import { app, BrowserWindow, ipcMain } from "electron";
import { createServer } from "node:http";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { registerMirrorCodingIpc } from "./apps/desktop/electron/main/mirrorcoding/ipc.ts";
(async () => {
const scratch = ${JSON.stringify(scratch)};
app.disableHardwareAcceleration();
app.setPath("userData", path.join(scratch, "profile"));
let failed = false, rate = 98.5;
const server = createServer((request, response) => {
  if(request.url !== "/api/pi-desktop/group-detection") { response.writeHead(404).end(); return; }
  if(failed) {response.writeHead(503).end();return;}
  response.setHeader("Content-Type", "application/json");
  response.end(JSON.stringify({ success: true, data: { end_ts: 1796889600, cache_rate_window_minutes: 120, groups: [
    {name:"alpha",success_rate:rate,avg_ttft_ms:1250,avg_tokens_per_second:42.5,cache_rate:67.2,
      series:Array.from({length:60},(_,i)=>({ts:1796886000+i*60,success_rate:i===59?(rate===88?0:100):i===51?50:i===55?null:100}))},
    {name:"beta",success_rate:0,avg_ttft_ms:null,avg_tokens_per_second:null,cache_rate:0,
      series:Array.from({length:60},(_,i)=>({ts:1796886000+i*60,success_rate:i<52?100:0}))}
  ]}}));
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const origin="http://127.0.0.1:"+server.address().port;
let window;
const account = { initialize:async()=>{}, authorizationId:"fixture", snapshot:()=>({status:"connected"}), request:(endpoint,init)=>fetch(origin+endpoint,init) };
registerMirrorCodingIpc({ registrar: {
  assertMainWindowSender(event){if(event.sender!==window.webContents)throw new Error("unexpected sender");},
  handleWithEvent(channel,handler){ipcMain.handle(channel,async(event,...args)=>({ok:true,data:await handler(event,...args)}));}
}, runtime:{account}, activeTurns:new Map(), abort:async()=>{}, forgetMobileDevice:async()=>{} });
ipcMain.handle("pi-desktop/providers/listModels",async()=>({ok:true,data:{models:[]}}));
await app.whenReady();
window = new BrowserWindow({show:false,width:900,height:740,webPreferences:{preload:path.join(scratch,"preload.cjs"),sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
window.webContents.on("console-message",event=>{if(event.level==="error")console.error(event.message);});
try {
  await window.loadFile(path.join(scratch,"index.html"));
  window.showInactive();
  const result=await window.webContents.executeJavaScript("pickerProbe()");
  failed=true;
  await window.webContents.executeJavaScript("pickerRefreshProbe(true)");
  failed=false;rate=88;
  await window.webContents.executeJavaScript("pickerRefreshProbe(false)");
  const visuals=[];
  for(const [width,locale,theme] of [[900,"zh-CN","light"],[480,"zh-CN","dark"],[900,"en","dark"]]){
    window.setSize(width,740);
    const bounds=await window.webContents.executeJavaScript("pickerVisual("+JSON.stringify(locale)+","+JSON.stringify(theme)+")");
    const image=await window.webContents.capturePage({x:Math.floor(bounds.left),y:Math.floor(bounds.top),width:Math.ceil(bounds.width),height:Math.ceil(bounds.height)});
    await writeFile(path.join(scratch,width+"-"+locale+"-"+theme+".png"),image.toPNG());
    visuals.push({width,locale,theme,bounds});
  }
  const settings=await window.webContents.executeJavaScript("modelSettingsProbe()");
  await writeFile(path.join(scratch,"result.json"),JSON.stringify({result,visuals,settings},null,2));
  console.log("MODEL_PICKER_GROUPS "+JSON.stringify({result,visuals,settings}));
  server.close();app.quit();
}catch(error){console.error(error?.stack ?? String(error));server.close();app.exit(1);}
})().catch(error => { console.error(error); process.exit(1); });
` }, outfile: join(scratch, "main.cjs"), bundle: true, platform: "node", format: "cjs",
  external: ["electron"], alias: aliases,
});
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;
const child = spawn(resolveElectronBinary(root).electronBinary, [join(scratch, "main.cjs")], { env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
let output = "";
for (const stream of [child.stdout, child.stderr]) stream.on("data", data => { output += data; });
const timer = setTimeout(() => child.kill(), 60_000);
const code = await new Promise((resolve, reject) => { child.once("error", reject); child.once("close", resolve); });
clearTimeout(timer);
assert.equal(code, 0, output.slice(-6000));
assert.match(output, /MODEL_PICKER_GROUPS/);
console.log(output.slice(-4000));
