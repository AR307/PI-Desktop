import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { setImmediate as nextTurn } from "node:timers/promises";
import { createServer as createViteServer } from "vite";
import { RACP_PROTOCOL_VERSION } from "@pi-desktop/shared";

const vite = await createViteServer({
  ssr: { noExternal: ["electron"] },
  root: resolve(import.meta.dirname, ".."), configFile: false,
  plugins: [{
    name: "push-test-native-boundary", enforce: "pre",
    resolveId(id) { if (id === "electron") return "\0push-test-electron"; },
    load(id) {
      if (id === "\0push-test-electron") return 'export const session = { defaultSession: { resolveProxy() { throw new Error("Unexpected native relay access"); } } }; export const safeStorage = {};';
    },
  }],
  server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
});
const { MobilePushPublisher } = await vite.ssrLoadModule("/electron/main/mobile-sync/push-publisher.ts");
const { MobileScopeAccess } = await vite.ssrLoadModule("/electron/main/mobile-sync/scope.ts");
const { MobileSyncService } = await vite.ssrLoadModule("/electron/main/mobile-sync/service.ts");
const { MobileActivityBroadcaster } = await vite.ssrLoadModule("/electron/main/mobile-sync/activity-broadcaster.ts");
const { MobilePeer } = await vite.ssrLoadModule("/electron/main/mobile-sync/peer.ts");
test.after(() => vite.close());

const now = Date.parse("2026-10-26T12:00:00.000Z");
const at = () => new Date(Date.now()).toISOString();
const ok = (data) => Response.json({ success: true, data });
const accepted = () => ok({ accepted: true });
const action = (kind = "completed", id = `event:${kind}`) => ({ id, kind, occurredAt: at(), turnId: "turn-1" });
const grant = (id = "g-session", kind = "session", scopeId = "s1", device = "phone-1", extra = {}) => ({
  id, accountId: "1", ...(kind === "account" ? {} : { desktopDeviceId: "desktop-1" }),
  mobileDeviceId: device, mobileDeviceName: "Android or PWA", createdAt: at(),
  scope: { kind, id: scopeId, label: "Private share label" }, ...extra,
});
const envelope = (kind = "turn.completed", payload = {}, extra = {}) => ({
  eventId: `e:${kind}`, scope: "session", sessionId: "s1", turnId: "turn-1",
  epoch: "ep", revision: 1, kind, occurredAt: at(), payload, ...extra,
});
function clock(t) { t.mock.timers.enable({ apis: ["Date", "setTimeout"], now }); }
function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
}
function environment() {
  const calls = [], logged = [], posts = [], listeners = new Set();
  const session = {
    id: "s1", projectPath: "D:/work", title: "Private session title", mode: "agent",
    permissionMode: "ask", source: "desktop", createdAt: at(), updatedAt: at(),
    messages: [{ id: "m1", role: "assistant", content: "Private final reply", createdAt: at() }],
  };
  const state = { status: "connected", account: { id: 1 } };
  const control = { beforeSession: undefined, request: async () => accepted() };
  const account = {
    authorizationId: "auth-1", origin: "https://fixture.invalid", initialize: async () => {}, snapshot: () => state,
    request: async (path, init) => {
      if (path === "/api/pi-sync/push/events") posts.push({ path, init, body: JSON.parse(init.body) });
      return control.request(path, init);
    },
  };
  const host = { call: async (method, params) => {
    calls.push([method, params]);
    if (method === "session.get") {
      await control.beforeSession?.(params);
      return { session: params.id === session.id ? structuredClone(session) : undefined };
    }
    if (method === "project.groups.list") return { groups: [{ id: "p1", name: "Private project", roots: [{ path: "D:/work" }] }] };
    if (method === "settings.get" || method === "providers.get") return {};
    throw new Error(`unexpected host call: ${method}`);
  } };
  const agent = {
    pendingApprovals: () => [], pendingInputRequests: () => [], getTurn: () => ({}),
    describeSession: (summary) => ({
      id: summary.id, title: summary.title, status: "idle", planningState: "inactive",
      queuedTurnIds: [], permissionMode: "ask", revision: 1, createdAt: at(), updatedAt: at(),
    }),
  };
  const images = {
    states: () => [], subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener); },
    subscribeConfiguration: () => () => {},
  };
  const scope = new MobileScopeAccess(() => host);
  const log = (message, error) => logged.push([message, error]);
  return { calls, logged, posts, session, state, control, account, host, agent, images, scope, log,
    image: (value) => { for (const listener of listeners) listener(value); } };
}
function publisher(t, grants = [grant()]) {
  const env = environment();
  const context = { accountId: "1", desktopDeviceId: "desktop-1", grants };
  const instance = new MobilePushPublisher({ account: env.account, scope: env.scope, context: () => context, log: env.log });
  t.after(() => instance.dispose());
  return { ...env, instance, context };
}
async function service(t, { grants = [grant()], accountSharing = false, scopes = grants.filter((g) => g.scope.kind !== "account").map((g) => g.scope), revoked = [] } = {}) {
  const env = environment();
  let saved = { accountId: "1", deviceId: "desktop-1", scopes, revokedGrantIds: revoked, accountSyncEnabled: accountSharing };
  const call = env.host.call;
  env.host.call = async (method, params) => {
    if (method === "settings.get") return { mobileSync: structuredClone(saved) };
    if (method === "settings.set") { saved = structuredClone(params.mobileSync); return {}; }
    return call(method, params);
  };
  const remote = { grants, push: async () => accepted() };
  env.control.request = async (path, init) => {
    if (path === "/api/pi-sync/push/events") return remote.push(path, init);
    if (path.startsWith("/api/pi-sync/grants?")) return ok({ grants: remote.grants });
    if (path.endsWith("/revoke") || path.endsWith("/sharing")) return ok({});
    // No relay connection and zero peers; push must not depend on either.
    if (path === "/api/pi-sync/relay/ticket") return new Response(null, { status: 404 });
    throw new Error(`unexpected native request: ${path}`);
  };
  const instance = new MobileSyncService({
    dataDir: "unused", account: env.account, images: env.images, host: () => env.host, agent: () => env.agent,
    log: env.log, send: () => {},
    credentials: {
      load: async () => ({ accountId: "1", authorizationId: "auth-1", deviceId: "desktop-1", deviceSecret: "fixture-only" }),
      save: async () => {}, clear: async () => {},
    },
  });
  t.after(() => instance.dispose());
  await instance.start();
  await instance.refresh();
  return { ...env, instance, remote };
}

test("public service publishes with zero peers and sends only the metadata allowlist", async (t) => {
  clock(t);
  const env = await service(t);
  env.instance.agentEvent(envelope("approval.requested", {
    id: "approval-1", sessionId: "s1", turnId: "turn-1", kind: "tool", summary: "Private tool command", allowedDecisions: ["allow-once"],
  }));
  await nextTurn();
  assert.equal(env.posts.length, 1);
  const { path, init, body } = env.posts[0];
  assert.equal(path, "/api/pi-sync/push/events");
  assert.equal(init.method, "POST");
  assert.deepEqual(body, {
    desktopDeviceId: "desktop-1", sessionId: "s1", recipients: [{ mobileDeviceId: "phone-1", grantIds: ["g-session"] }],
    attention: { id: "approval:approval-1", kind: "approval", occurredAt: at(), requestId: "approval-1", requestKind: "tool", turnId: "turn-1" },
  });
  t.mock.timers.tick(250);
  await nextTurn();
  assert.ok(env.calls.filter(([method]) => method === "session.get").every(([, params]) => params.messageLimit === 1 && params.contentLimit === 1));
  assert.ok(!JSON.stringify(body).includes("Private"));
  assert.ok(!env.calls.some(([method]) => method === "providers.get"), "no live projection for push-only activity");
});

test("closed phone still receives a completion publication through actual HTTP", async (t) => {
  const delivered = deferred();
  const server = createServer(async (request, response) => {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString());
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ success: true, data: { accepted: true } }));
    delivered.resolve({ method: request.method, path: request.url, body });
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const env = await service(t);
  env.remote.push = (path, init) => fetch(`http://127.0.0.1:${server.address().port}${path}`, init);
  env.instance.agentEvent(envelope("turn.completed"));
  const publication = await delivered.promise;
  assert.equal(publication.method, "POST");
  assert.equal(publication.path, "/api/pi-sync/push/events");
  assert.equal(publication.body.attention.kind, "completed");
  assert.deepEqual(publication.body.recipients, [{ mobileDeviceId: "phone-1", grantIds: ["g-session"] }]);
  assert.ok(!JSON.stringify(publication.body).includes("Private"));
  assert.equal(env.instance.status().grants.length, 1);
});

test("public service enforces session/project/account scopes and accepts policy per grant", async (t) => {
  clock(t);
  const grants = [
    grant(), grant("g-project", "project", "p1", "phone-1"), grant("g-account", "account", "1", "phone-2"),
    grant("g-other-session", "session", "s2"), grant("g-other-project", "project", "p2", "phone-3"),
    grant("g-wrong-account", "session", "s1", "phone-4", { accountId: "2" }),
    grant("g-wrong-desktop", "session", "s1", "phone-5", { desktopDeviceId: "other-desktop" }),
    grant("g-disabled-scope", "project", "p-disabled", "phone-6"),
    grant("g-revoked", "session", "s1", "phone-7"),
  ];
  const env = await service(t, { grants, accountSharing: true, revoked: ["g-revoked"], scopes: [grants[0].scope, grants[1].scope, grants[3].scope, grants[4].scope] });
  // A successful revoke response removes the local pending marker; MC must omit it thereafter.
  env.remote.grants = grants.filter((g) => g.id !== "g-revoked");
  await env.instance.refresh();
  env.instance.agentEvent(envelope());
  await nextTurn();
  assert.deepEqual(env.posts[0].body.recipients, [
    { mobileDeviceId: "phone-1", grantIds: ["g-session", "g-project"] },
    { mobileDeviceId: "phone-2", grantIds: ["g-account"] },
  ]);
  await env.instance.setAccountSharing(false);
  env.session.projectPath = "D:/not-shared";
  env.instance.agentEvent(envelope("turn.completed", {}, { turnId: "turn-2" }));
  await nextTurn();
  assert.deepEqual(env.posts[1].body.recipients, [{ mobileDeviceId: "phone-1", grantIds: ["g-session"] }]);
  await env.instance.revoke("g-session");
  env.instance.agentEvent(envelope("turn.completed", {}, { turnId: "turn-3" }));
  env.instance.agentEvent(envelope("turn.completed", {}, { sessionId: "side-temporary" }));
  await nextTurn();
  assert.equal(env.posts.length, 2, "unshared and temporary sessions never leave desktop");
});

test("revocation during a host await removes the recipient before native HTTP", async (t) => {
  clock(t);
  const env = await service(t);
  const reading = deferred(), release = deferred();
  env.control.beforeSession = async () => { reading.resolve(); await release.promise; };
  env.instance.agentEvent(envelope());
  await reading.promise;
  await env.instance.revoke("g-session");
  release.resolve();
  await nextTurn();
  assert.equal(env.posts.length, 0);
});

test("native HTTP wait is aborted immediately by public revocation", async (t) => {
  clock(t);
  const env = await service(t);
  const entered = deferred(), release = deferred();
  env.remote.push = async (_path, init) => { entered.resolve(init.signal); await release.promise; init.signal.throwIfAborted(); return accepted(); };
  env.instance.agentEvent(envelope());
  const signal = await entered.promise;
  await env.instance.revoke("g-session");
  assert.equal(signal.aborted, true);
  release.resolve();
  await nextTurn();
  t.mock.timers.tick(60_000);
  await nextTurn();
  assert.equal(env.posts.length, 1);
});

test("failed push neither blocks nor suppresses the real online peer attention", async (t) => {
  clock(t);
  const env = publisher(t);
  const sent = [];
  const peer = new MobilePeer({
    peerId: "peer-1", deviceId: "phone-1", desktopDeviceId: "desktop-1", dataDir: "unused",
    host: () => env.host, agent: () => env.agent, images: env.images, account: env.account, scope: env.scope,
    grants: () => env.context.grants, send: (frame) => sent.push(JSON.parse(frame)), close: () => {},
  });
  t.after(() => peer.dispose());
  await peer.frame(JSON.stringify({ jsonrpc: "2.0", id: "init", method: "connection/initialize", params: { protocolVersion: RACP_PROTOCOL_VERSION, client: { name: "test", version: "0" }, bindings: ["RACP-WS"], capabilities: {} } }));
  await peer.frame(JSON.stringify({ jsonrpc: "2.0", id: "subscribe", method: "directory/subscribe", params: { activity: true } }));
  assert.ok(peer.wantsActivity);
  const broadcaster = new MobileActivityBroadcaster({
    host: () => env.host, agent: () => env.agent, images: env.images, targets: () => [peer], log: env.log,
    publishAttention: (id, attention) => env.instance.publish(id, attention),
  });
  t.after(() => broadcaster.dispose());
  const pending = deferred();
  env.control.request = async () => pending.promise;
  broadcaster.agentEvent(envelope());
  t.mock.timers.tick(250);
  await nextTurn();
  const live = sent.find((frame) => frame.method === "mobile.sessionActivity");
  assert.equal(live.params.attention.preview, "Private final reply");
  assert.equal(live.params.session.title, "Private session title");
  pending.resolve(new Response(null, { status: 503, headers: { "Retry-After": "10" } }));
  await nextTurn();
  assert.ok(env.logged.some(([message]) => message === "mobile push publication failed"));
  assert.ok(!JSON.stringify(env.posts[0].body).includes("Private"));
});

test("publisher allowlist drops content for failed/image events and forwards resolved", async (t) => {
  clock(t);
  const env = publisher(t);
  env.instance.publish("s1", { ...action("failed"), image: true, title: "Private", preview: "Private error", errorCode: "PRIVATE", attachments: ["Private"] });
  await nextTurn();
  assert.deepEqual(Object.keys(env.posts[0].body.attention).sort(), ["id", "image", "kind", "occurredAt", "turnId"]);
  env.instance.publish("s1", action("resolved"));
  await nextTurn();
  assert.equal(env.posts[1].body.attention.kind, "resolved");
});

test("Retry-After applies across events; bounded retries retain the same event ID", async (t) => {
  clock(t);
  const env = publisher(t);
  env.control.request = async () => new Response(null, { status: 429, headers: { "Retry-After": "12" } });
  const attention = action();
  env.instance.publish("s1", attention);
  await nextTurn();
  env.instance.publish("s1", attention);
  assert.equal(env.posts.length, 1, "in-flight duplicate is not sent");
  t.mock.timers.tick(11_999);
  await nextTurn();
  assert.equal(env.posts.length, 1);
  t.mock.timers.tick(1);
  await nextTurn();
  assert.equal(env.posts.length, 2);
  t.mock.timers.tick(12_000);
  await nextTurn();
  assert.equal(env.posts.length, 3);
  t.mock.timers.tick(60_000);
  await nextTurn();
  assert.equal(env.posts.length, 3, "three attempts maximum");
  assert.deepEqual(env.posts.map((post) => post.body.attention.id), [attention.id, attention.id, attention.id]);
  assert.equal(env.logged.length, 3);
});

test("retry rechecks membership and never expands recipients to newly added grants", async (t) => {
  clock(t);
  const env = publisher(t, [grant("g-project", "project", "p1")]);
  env.control.request = async () => { throw new TypeError("Private network error"); };
  env.instance.publish("s1", action());
  await nextTurn();
  env.session.projectPath = "D:/elsewhere";
  env.context.grants.push(grant("new-account", "account", "1", "new-phone"));
  t.mock.timers.tick(5_000);
  await nextTurn();
  assert.equal(env.posts.length, 1);
  assert.ok(!JSON.stringify(env.logged).includes("Private"));
});

test("expiry and permanent errors do not retry; transient network failure can recover", async (t) => {
  clock(t);
  const env = publisher(t);
  env.instance.publish("s1", { ...action(), occurredAt: new Date(now - 3_600_000).toISOString() });
  await nextTurn();
  assert.equal(env.posts.length, 0);
  env.control.request = async () => new Response(null, { status: 403 });
  env.instance.publish("s1", action("failed"));
  await nextTurn();
  t.mock.timers.tick(60_000);
  await nextTurn();
  assert.equal(env.posts.length, 1);
  env.control.request = async () => new Response(null, { status: 503, headers: { "Retry-After": "3600" } });
  env.instance.publish("s1", action("completed", "expiring"));
  await nextTurn();
  t.mock.timers.tick(3_600_000);
  await nextTurn();
  assert.equal(env.posts.length, 2);
  env.control.request = async () => { throw new TypeError("network unavailable"); };
  env.instance.publish("s1", action("completed", "recovered"));
  await nextTurn();
  env.control.request = async () => accepted();
  t.mock.timers.tick(5_000);
  await nextTurn();
  assert.deepEqual(env.posts.slice(-2).map((post) => post.body.attention.id), ["recovered", "recovered"]);
});

test("resolved cancels pending action retry and still reaches server for cancellation", async (t) => {
  clock(t);
  const env = publisher(t);
  env.control.request = async () => { throw new TypeError("offline"); };
  env.instance.publish("s1", action("approval"));
  await nextTurn();
  env.control.request = async () => accepted();
  env.instance.publish("s1", action("resolved"));
  await nextTurn();
  t.mock.timers.tick(5_000);
  await nextTurn();
  assert.deepEqual(env.posts.map((post) => post.body.attention.kind), ["approval", "resolved"]);
});

for (const change of ["dispose", "account", "authorization", "forget"]) {
  test(`public service drops host-await results after ${change}`, async (t) => {
    clock(t);
    const env = await service(t);
    const entered = deferred(), release = deferred();
    env.control.beforeSession = async () => { entered.resolve(); await release.promise; };
    env.instance.agentEvent(envelope());
    await entered.promise;
    if (change === "dispose") env.instance.dispose();
    else if (change === "forget") await env.instance.forgetDevice();
    else {
      if (change === "account") { env.state.status = "signed_out"; env.state.account = undefined; }
      else env.account.authorizationId = "auth-2";
      env.instance.accountChanged();
    }
    release.resolve();
    await nextTurn();
    assert.equal(env.posts.length, 0);
  });
}

test("dispose and authorization changes abort in-flight HTTP and clear retry cooldown", async (t) => {
  clock(t);
  const env = publisher(t);
  const release = deferred();
  env.control.request = async () => release.promise;
  env.instance.publish("s1", action());
  await nextTurn();
  const signal = env.posts[0].init.signal;
  env.account.authorizationId = "auth-2";
  env.instance.accountChanged();
  assert.equal(signal.aborted, true);
  release.resolve(new Response(null, { status: 429, headers: { "Retry-After": "300" } }));
  await nextTurn();
  env.control.request = async () => accepted();
  env.instance.publish("s1", action("completed", "new-authorization"));
  await nextTurn();
  assert.equal(env.posts.length, 2, "stale response cannot cool down the new authorization");
  env.control.request = async () => { throw new TypeError("offline"); };
  env.instance.publish("s1", action("completed", "dispose-retry"));
  await nextTurn();
  env.instance.dispose();
  t.mock.timers.tick(10_000);
  await nextTurn();
  assert.equal(env.posts.length, 3);
});

test("public image outcomes publish without peers and stop after service disposal", async (t) => {
  clock(t);
  const env = await service(t);
  env.image({ sessionId: "s1", jobId: "job-1", status: "running" });
  env.image({ sessionId: "s1", jobId: "job-1", status: "error", error: "Private upstream error" });
  await nextTurn();
  assert.equal(env.posts[0].body.attention.image, true);
  assert.equal(env.posts[0].body.attention.kind, "failed");
  assert.ok(!JSON.stringify(env.posts[0].body).includes("Private"));
  env.instance.dispose();
  env.image({ sessionId: "s1", jobId: "job-2", status: "complete" });
  env.instance.agentEvent(envelope());
  await nextTurn();
  assert.equal(env.posts.length, 1);
});
