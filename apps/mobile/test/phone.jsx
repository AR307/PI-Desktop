// Local component fixture. The controller boundary replaces paired hardware.
import { createRoot } from "react-dom/client";
import { App } from "../src/app/App";
import "../src/i18n";
import "../src/styles.css";

const at = minutes => new Date(Date.now() - minutes * 60000).toISOString();
const sessions = ["优化移动端导航", "同步模型配置", "整理更新记录", "修复图片加载", "会话历史分页", "夜间配色", "新建项目模板", "长消息排版", "键盘快捷键", "项目列表排序", "应用设置", "消息通知"].map((title, index) => ({
  id: String(index), projectId: "pi", title, providerId: "local", modelId: index % 2 ? "Gemini Pro" : "GPT-5",
  taskMode: index === 2 ? "plan" : "agent", permissionMode: "ask", capabilities: { canPrompt: true },
  status: ["waiting_permission", "running"][index] ?? "idle", queuedTurnIds: [], updatedAt: at(index * 6 + 1),
}));
const directories = ["MacBook Pro", "Studio"].map((name, id) => ({
  desktopDeviceId: String(id), device: { name, online: true }, connection: "connected", grants: [],
  sessions: sessions.filter((_, index) => index % 2 === id), projects: [{ id: "pi", label: "Pi Mobile" }],
}));
const messages = [
  { role: "user", content: "手机上打开会话，怎么能更快看到进度？" },
  { role: "assistant", content: "我先看了会话列表和对话页。状态在标题旁边，长标题容易挤掉设备名称。" },
  { role: "tool", toolName: "Read", toolArgs: { path: "src/screens/SessionsScreen.tsx" }, toolStatus: "completed" },
  { role: "assistant", content: "可以把 **待审批** 的会话放在顶部，其余按更新时间排列。\n\n- 查看进度时保留当前阅读位置。\n- 回复和审批放在输入框附近。" },
  { role: "user", content: "好，先改这两个页面。" },
  { role: "assistant", content: "导航已经调整好了。接下来会用窄屏检查长标题和代码块。\n\n```sh\npnpm --filter @pi-desktop/mobile test --run\n```" },
].map((message, index) => ({ id: String(index), status: "completed", ...message }));
const approval = { id: "test", kind: "tool", title: "运行移动端测试", summary: "检查会话导航和消息布局。", allowedDecisions: ["deny", "allow-once", "allow-session"] };
const items = sessions.map((session, i) => ({
  kind: i ? "completed" : "approval", key: session.id, desktopDeviceId: String(i % 2), desktopName: directories[i % 2].device.name,
  sessionId: session.id, sessionTitle: session.title, preview: i === 1 ? "mobile/".repeat(60) : "检查会话导航和消息布局。",
  read: i > 0, receivedAt: session.updatedAt,
}));
let view = {
  signedIn: true, loading: false, directories, messages: [], grants: [], connection: "connected",
  catalog: {
    chat: ["GPT-5", "Gemini Pro", "Claude Sonnet"].map(modelId => ({
      modelId, displayName: modelId, providerId: "local", providerName: "MirrorCoding",
      source: "mirrorcoding", groupName: "Studio", supportedThinkingLevels: ["off", "high"], fastAvailable: true,
    })),
    image: [],
  },
  notifications: { permission: "granted", preferences: { enabled: true }, keepAliveMode: "auto", vendor: "other" },
};
const listeners = new Set();
const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
function update(fields) {
  view = { ...view, ...fields };
  listeners.forEach(fn => fn());
}

const controller = {
  getSnapshot: () => view, subscribe, files: new Map(), drafts: new Map(), draftKey: id => id,
  account: { session: { account: { name: "Pi Mobile", id: "local" } }, async balance() { return { walletRead: true, walletBalance: 1280, quotaPerYuan: 100 }; } },
  attention: { items, unread: 1, version: 1, subscribe }, notifications: { configure() {} },
  async start() {}, async dispose() {}, setForeground() {}, async resume() {},
  async openSession(desktopId, selectedId) {
    const session = sessions[Number(selectedId)];
    const snapshot = { session, pendingApprovals: session.status === "waiting_permission" ? [approval] : [],
      pendingInputs: [], queuedTurns: [], imageJobs: [], activeTurn: session.status === "running" ? { id: "turn" } : undefined };
    update({ desktopId, selectedId, snapshot, messages });
  },
  async approve(id, decision) {
    update({ snapshot: { ...view.snapshot, pendingApprovals: [] },
      messages: [...view.messages, { id, role: "assistant", content: decision }] });
  },
  async configure(next) {
    update({ snapshot: { ...view.snapshot, session: { ...view.snapshot.session, ...next } } });
    return true;
  },
  async send(content) {
    update({ messages: [...view.messages, { id: String(view.messages.length), role: "user", content }] });
    return true;
  },
  async closeSession() { update({ desktopId: undefined, selectedId: undefined, snapshot: undefined, messages: [] }); },
};
createRoot(document.getElementById("root")).render(<App controller={controller}/>);
