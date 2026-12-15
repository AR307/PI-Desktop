import { hostname } from "node:os";
import WebSocket from "ws";
import { IPC, type AppSettings, type MobileGrant, type MobilePairing, type MobileRelayEnvelope, type RacpEventEnvelope, type MobileRelayTicket, type MobileSyncScope, type MobileSyncScopeInput, type MobileSyncSettings, type MobileSyncStatus } from "@pi-desktop/shared";
import type { AgentHost } from "@pi-desktop/agent-host";
import type { HostRpc } from "@pi-desktop/host-runtime";
import type { MirrorCodingAccount } from "../mirrorcoding/account";
import type { ImageService } from "../images/service";
import { onSessionConfigured } from "../services/session-configuration";
import { MobileActivityBroadcaster } from "./activity-broadcaster";
import { MobilePeer } from "./peer";
import { MobileScopeAccess } from "./scope";
import { openMobileRelay } from "./transport";
import { object, string } from "./validation";
import { MobileRequestCooldown, MobileServiceError } from "@pi-desktop/shared";
import type { MobileDeviceCredentials } from "./device-credentials";
import { registerMobileDevice } from "./device-registration";
import { MobilePushPublisher } from "./push-publisher";

type Dependencies = {
  dataDir: string; account: MirrorCodingAccount; images: ImageService;
  credentials: MobileDeviceCredentials;
  host(): HostRpc; agent(): AgentHost;
  send(channel: string, state: unknown): void;
  log(message: string, error?: unknown): void;
};

/** Owns one outbound account connection and its explicitly authorized phone peers. */
export class MobileSyncService {
  private state: MobileSyncStatus = { status: "signed_out", pairings: [], grants: [] };
  private settings?: MobileSyncSettings;
  private scope: MobileScopeAccess;
  private socket?: WebSocket;
  private peers = new Map<string, { deviceId: string; peer: MobilePeer }>();
  private timer?: ReturnType<typeof setTimeout>;
  private heartbeat?: ReturnType<typeof setInterval>;
  private disposed = false;
  private started = false;
  private active = false;
  private epoch = 0;
  private refreshTask?: Promise<MobileSyncStatus>;
  private writes: Promise<unknown> = Promise.resolve();
  private incoming: Promise<void> = Promise.resolve();
  private receivedAt = Date.now();
  private stopConfiguration: () => void;
  private readonly cooldown = new MobileRequestCooldown();
  private readonly activity: MobileActivityBroadcaster;
  private readonly push: MobilePushPublisher;
  constructor(private deps: Dependencies) {
    this.scope = new MobileScopeAccess(deps.host);
    this.push = new MobilePushPublisher({
      account: deps.account, scope: this.scope, log: deps.log,
      context: () => !this.disposed && this.active && this.settings ? {
        accountId: this.settings.accountId, desktopDeviceId: this.settings.deviceId,
        grants: this.state.grants.filter((grant) => this.accepts(grant)),
      } : undefined,
    });
    this.activity = new MobileActivityBroadcaster({
      host: deps.host, agent: deps.agent, images: deps.images, log: deps.log,
      targets: () => [...this.peers.values()].map(({ peer }) => peer).filter((peer) => peer.wantsActivity),
      publishAttention: (sessionId, attention) => this.push.publish(sessionId, attention),
    });
    this.stopConfiguration = onSessionConfigured(() => {
      deps.send(IPC.event.sessionsChanged, { reason: "session.configure" });
      for (const { peer } of this.peers.values()) peer.desktopChanged();
    });
  }
  /** Every Agent Host envelope, observed in publish order; phones receive only their shared sessions. */
  agentEvent(envelope: RacpEventEnvelope) { if (!this.disposed) this.activity.agentEvent(envelope); }
  status(): MobileSyncStatus { return structuredClone({ ...this.state, pairings: this.state.pairings.filter((pairing) => Date.parse(pairing.expiresAt) > Date.now()) }); }
  observeInvoke(channel: string) {
    if ([IPC.invoke.sessionCreate, IPC.invoke.sessionDelete, IPC.invoke.sessionRename, IPC.invoke.sessionMoveProject,
      IPC.invoke.projectGroupCreate, IPC.invoke.projectGroupUpdate, IPC.invoke.projectGroupRename].some((value) => value === channel)) {
      for (const { peer } of this.peers.values()) peer.desktopChanged();
    }
  }
  private publish(patch: Partial<MobileSyncStatus> = {}) {
    this.state = { ...this.state, ...patch };
    if (patch.grants) this.push.grantsChanged();
    this.deps.send(IPC.event.mobileSyncChanged, this.status());
  }
  async start() {
    this.started = true;
    const saved = (await this.deps.host().call<AppSettings>("settings.get")).mobileSync;
    this.active = !!saved?.scopes.length || saved?.accountSyncEnabled === true || saved?.accountSharingPending === true;
    this.publish({ accountSyncEnabled: saved?.accountSyncEnabled === true, accountSharingPending: saved?.accountSharingPending === true });
    if (this.active) void this.refresh(false);
    else this.publish({ status: this.deps.account.snapshot().status === "connected" ? "offline" : "signed_out" });
  }
  accountChanged() {
    this.push.accountChanged();
    if (!this.started || this.disposed) return;
    const account = this.deps.account.snapshot();
    if (account.status !== "connected" || String(account.account?.id ?? "") !== this.settings?.accountId) {
      this.epoch += 1; this.disconnect(); this.settings = undefined;
      this.publish({ status: "signed_out", deviceId: undefined, grants: [], pairings: [], accountSyncEnabled: false, accountSharingPending: false, error: undefined, retryAt: undefined });
    }
    if (account.status === "connected" && account.account && this.active) void this.refresh(false);
  }
  async createPairing(input: MobileSyncScopeInput): Promise<MobilePairing> {
    const state = await this.refresh();
    if (state.error) throw new Error(state.error);
    if (!this.settings || this.deps.account.snapshot().status !== "connected") throw new Error("mobile_login_required");
    if (input.kind === "account" && !this.settings.accountSyncEnabled) throw new Error("mobile_account_sharing_disabled");
    const scope = input.kind === "account"
      ? { kind: "account" as const, id: this.settings.accountId, label: "All projects and sessions" }
      : await this.scope.resolve(input);
    await this.write(async () => {
      const settings = this.settings!;
      if (!settings.scopes.some((item) => sameScope(item, scope))) settings.scopes.push(scope);
      await this.persist();
    });
    const raw = await this.request("/pairings", { deviceId: this.settings.deviceId, scope });
    const row = object(object(raw).pairing);
    const pairing: MobilePairing = { id: string(row.id, "pairing_id"), code: string(row.code, "pairing_code"), expiresAt: string(row.expiresAt, "expires_at"), scope };
    this.publish({ pairings: [...this.state.pairings.filter((item) => !sameScope(item.scope, scope)), pairing] });
    return pairing;
  }
  async cancelPairing(id: string): Promise<MobileSyncStatus> {
    await this.request(`/pairings/${encodeURIComponent(id)}/cancel`, {});
    this.publish({ pairings: this.state.pairings.filter((item) => item.id !== id) });
    return this.status();
  }
  async revoke(id: string): Promise<MobileSyncStatus> {
    if (!this.settings || !this.state.grants.some((grant) => grant.id === id)) throw new Error("mobile_grant_not_found");
    await this.write(async () => { this.settings!.revokedGrantIds.push(id); this.push.grantsChanged(); await this.persist(); });
    this.publish({ grants: this.state.grants.filter((grant) => grant.id !== id) });
    this.reconcilePeers();
    try {
      await this.request(`/grants/${encodeURIComponent(id)}/revoke`, {});
      await this.write(async () => { if (this.settings) { this.settings.revokedGrantIds = this.settings.revokedGrantIds.filter((item) => item !== id); await this.persist(); } });
    } catch { this.publish({ error: "mobile_revoke_pending" }); }
    return this.status();
  }
  async setAccountSharing(enabled: boolean): Promise<MobileSyncStatus> {
    if (!this.settings) {
      await this.refresh();
      if (!this.settings) throw new Error("mobile_login_required");
    }
    const epoch = this.epoch;
    await this.write(async () => {
      if (!this.settings) throw new Error("mobile_login_required");
      this.settings.accountSyncEnabled = enabled;
      this.settings.accountSharingPending = true;
      this.push.grantsChanged();
      await this.persist();
    });
    this.publish({ accountSyncEnabled: enabled, accountSharingPending: true, error: undefined });
    this.reconcilePeers();
    for (const { peer } of this.peers.values()) peer.directoryChanged();
    try {
      await this.publishSharing();
    } catch (error) {
      if (epoch === this.epoch && !this.disposed) {
        this.publish({ error: error instanceof Error ? error.message : "mobile_connection_failed", retryAt: error instanceof MobileServiceError ? error.retryAt : undefined });
        if (isTransientFailure(error)) this.schedule();
      }
    }
    return this.status();
  }
  refresh(activate = true): Promise<MobileSyncStatus> {
    if (this.disposed) return Promise.resolve(this.status());
    this.active ||= activate;
    if (!this.active) return Promise.resolve(this.status());
    const epoch = this.epoch;
    return this.refreshTask ??= this.refreshOnce().finally(() => {
      this.refreshTask = undefined;
      if (epoch !== this.epoch && !this.disposed && this.active && this.deps.account.snapshot().status === "connected") void this.refresh(false);
    });
  }
  private async refreshOnce(): Promise<MobileSyncStatus> {
    const epoch = this.epoch;
    try {
      await this.deps.account.initialize();
      const account = this.deps.account.snapshot();
      if (account.status !== "connected" || !account.account) { this.publish({ status: "signed_out" }); return this.status(); }
      const accountId = String(account.account.id);
      const authorizationId = this.deps.account.authorizationId;
      if (!authorizationId) throw new Error("mobile_login_required");
      const deviceId = await registerMobileDevice(this.deps.credentials, accountId, authorizationId, hostname(), (path, body) => this.request(path, body));
      if (epoch !== this.epoch || this.disposed) return this.status();
      if (!this.settings) {
        const saved = (await this.deps.host().call<AppSettings>("settings.get")).mobileSync;
        if (epoch !== this.epoch || this.disposed) return this.status();
        this.settings = saved?.accountId === accountId ? { ...saved, deviceId } : { deviceId, accountId, scopes: [], revokedGrantIds: [], accountSyncEnabled: false };
        await this.persist();
      }
      this.publish({ status: this.socket?.readyState === WebSocket.OPEN ? "online" : "connecting", deviceId: this.settings.deviceId, accountSyncEnabled: this.settings.accountSyncEnabled === true, accountSharingPending: this.settings.accountSharingPending === true, error: undefined, retryAt: undefined });
      if (deviceId !== this.settings.deviceId) { this.settings.deviceId = deviceId; await this.persist(); }
      if (this.settings.accountSharingPending) await this.publishSharing();
      for (const id of [...this.settings.revokedGrantIds]) {
        try { await this.request(`/grants/${encodeURIComponent(id)}/revoke`, {}); this.settings.revokedGrantIds = this.settings.revokedGrantIds.filter((item) => item !== id); await this.persist(); }
        catch { /* Keep the local denial and retry on the next connection. */ }
      }
      const result = object(await this.request(`/grants?deviceId=${encodeURIComponent(deviceId)}`));
      if (!Array.isArray(result.grants)) throw new Error("invalid_mobile_grants");
      const grants = result.grants.map(parseGrant).filter((grant) => this.accepts(grant));
      if (epoch !== this.epoch) return this.status();
      const priorIds = new Set(this.state.grants.map((grant) => grant.id));
      const consumed = grants.filter((grant) => !priorIds.has(grant.id));
      this.publish({ grants, pairings: this.state.pairings.filter((pairing) => !consumed.some((grant) => sameScope(grant.scope, pairing.scope))) }); this.reconcilePeers();
      for (const { peer } of this.peers.values()) peer.directoryChanged();
      if (!this.socket) {
        const data = object(await this.request("/relay/ticket", { deviceId }));
        const ticket: MobileRelayTicket = { ticket: string(data.ticket, "ticket"), url: string(data.url, "url"), expiresAt: string(data.expiresAt, "expires_at") };
        const socket = await openMobileRelay(ticket, this.deps.account.origin);
        if (epoch !== this.epoch || this.disposed) { socket.close(); return this.status(); }
        this.socket = socket;
        socket.on("open", () => { this.receivedAt = Date.now(); if (socket === this.socket) this.publish({ status: "online", deviceId, error: undefined }); });
        socket.on("message", (frame) => { this.receivedAt = Date.now(); this.incoming = this.incoming.then(async () => { if (socket === this.socket) await this.receive(frame.toString()); }).catch((error) => this.deps.log("mobile relay receive failed", error)); });
        socket.on("error", () => { if (socket === this.socket) this.publish({ status: "offline", error: "mobile_connection_failed" }); });
        socket.on("close", () => {
          if (socket !== this.socket) return;
          this.socket = undefined; this.closePeers(); this.publish({ status: "offline" }); this.schedule();
        });
        this.heartbeat ??= setInterval(() => {
          if (this.socket?.readyState === WebSocket.OPEN) {
            if (Date.now() - this.receivedAt > 60_000) this.socket.terminate();
            else this.socket.send(JSON.stringify({ type: "ping" }));
          }
        }, 20_000);
        this.heartbeat.unref();
      }
    } catch (error) {
      if (epoch === this.epoch) {
        const code = error instanceof Error ? error.message : "mobile_connection_failed";
        this.publish({ status: "error", error: code, retryAt: error instanceof MobileServiceError ? error.retryAt : undefined });
        if (isTransientFailure(error)) this.schedule();
      }
    }
    return this.status();
  }
  private async receive(frame: string) {
    try {
      const message = object(JSON.parse(frame));
      if (message.type === "ping") { this.send({ type: "pong" }); return; }
      if (message.type === "pong") return;
      if (message.type === "grants.changed") { await this.refresh(); return; }
      const peerId = string(message.peerId, "peer_id");
      if (message.type === "peer.close") { this.removePeer(peerId); return; }
      if (message.type === "peer.frame") { void this.peers.get(peerId)?.peer.frame(string(message.frame, "frame")); return; }
      if (message.type !== "peer.open") return;
      const accountId = string(message.accountId, "account_id");
      const deviceId = string(message.deviceId, "device_id");
      await this.refresh();
      if (accountId !== this.settings?.accountId || !this.grantsFor(deviceId).length) { this.send({ type: "peer.close", peerId, reason: "share_not_authorized" }); return; }
      this.removePeer(peerId);
      const peer = new MobilePeer({ ...this.deps, peerId, deviceId, desktopDeviceId: this.settings.deviceId, scope: this.scope,
        grants: () => this.grantsFor(deviceId), send: (value) => this.send({ type: "peer.frame", peerId, frame: value }),
        close: (reason) => { this.send({ type: "peer.close", peerId, reason }); this.removePeer(peerId); } });
      this.peers.set(peerId, { deviceId, peer });
    } catch (error) { this.deps.log("mobile relay frame rejected", error); }
  }
  private grantsFor(deviceId: string) { return this.state.grants.filter((grant) => grant.mobileDeviceId === deviceId && this.accepts(grant)); }
  private accepts(grant: MobileGrant) {
    if (!this.settings || grant.accountId !== this.settings.accountId || this.settings.revokedGrantIds.includes(grant.id)) return false;
    if (grant.scope.kind === "account") return this.settings.accountSyncEnabled === true && grant.scope.id === this.settings.accountId;
    return grant.desktopDeviceId === this.settings.deviceId && this.settings.scopes.some((scope) => sameScope(scope, grant.scope));
  }
  private reconcilePeers() { for (const [id, entry] of this.peers) if (!this.grantsFor(entry.deviceId).length) { this.send({ type: "peer.close", peerId: id, reason: "share_revoked" }); this.removePeer(id); } }
  private removePeer(id: string) { this.peers.get(id)?.peer.dispose(); this.peers.delete(id); }
  private closePeers() { for (const id of this.peers.keys()) this.removePeer(id); }
  private send(frame: MobileRelayEnvelope) {
    if (this.socket?.readyState !== WebSocket.OPEN) return;
    if (this.socket.bufferedAmount > 8 * 1024 * 1024) { this.socket.close(1013, "resync_required"); return; }
    this.socket.send(JSON.stringify(frame));
  }
  private schedule() {
    if (this.disposed || this.timer || this.deps.account.snapshot().status !== "connected") return;
    this.timer = setTimeout(() => { this.timer = undefined; void this.refresh(); }, Math.max(5_000, (this.state.retryAt ?? 0) - Date.now())); this.timer.unref();
  }
  private async request(path: string, data?: unknown): Promise<unknown> {
    const epoch = this.epoch;
    this.cooldown.check();
    const response = await this.deps.account.request(`/api/pi-sync${path}`, { ...(data !== undefined ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : {}), signal: AbortSignal.timeout(20_000) });
    if (response.status === 404 || response.status === 501) throw new Error("mobile_service_unavailable");
    let result: unknown;
    try { result = await this.cooldown.read<unknown>(response); }
    catch (error) {
      if (epoch === this.epoch && error instanceof MobileServiceError) this.publish({ error: error.code, retryAt: error.retryAt });
      throw error;
    }
    if (epoch !== this.epoch || this.disposed) throw new Error("mobile_account_changed");
    return result;
  }
  private async publishSharing(): Promise<void> {
    if (!this.settings) return;
    const deviceId = this.settings.deviceId;
    const enabled = this.settings.accountSyncEnabled === true;
    await this.request(`/devices/${encodeURIComponent(deviceId)}/sharing`, { accountSyncEnabled: enabled });
    await this.write(async () => {
      if (!this.settings || this.settings.deviceId !== deviceId || (this.settings.accountSyncEnabled === true) !== enabled) return;
      this.settings.accountSharingPending = false;
      await this.persist();
      this.publish({ accountSharingPending: false, error: undefined, retryAt: undefined });
    });
  }
  private persist() { return this.deps.host().call("settings.set", { mobileSync: this.settings }); }
  private write(operation: () => Promise<void>) { const task = this.writes.then(operation); this.writes = task.catch(() => undefined); return task; }
  private disconnect() {
    if (this.timer) clearTimeout(this.timer); this.timer = undefined;
    if (this.heartbeat) clearInterval(this.heartbeat); this.heartbeat = undefined;
    const socket = this.socket; this.socket = undefined; socket?.close(); this.closePeers();
  }
  async forgetDevice(): Promise<void> {
    this.active = false;
    this.push.accountChanged();
    this.epoch += 1;
    this.disconnect();
    await this.refreshTask;
    await this.deps.credentials.clear();
    this.settings = undefined;
    await this.deps.host().call("settings.set", { mobileSync: null });
    this.publish({ status: "signed_out", deviceId: undefined, grants: [], pairings: [], accountSyncEnabled: false, accountSharingPending: false, error: undefined, retryAt: undefined });
  }
  dispose() { this.stopConfiguration(); this.activity.dispose(); this.push.dispose(); this.disposed = true; this.epoch += 1; this.disconnect(); }
}

const sameScope = (left: MobileSyncScope, right: MobileSyncScope) => left.kind === right.kind && left.id === right.id;
function isTransientFailure(error: unknown): boolean {
  return error instanceof MobileServiceError ? error.status === 429 || error.status >= 500
    : error instanceof TypeError || (error instanceof Error && error.name === "TimeoutError");
}
function parseGrant(value: unknown): MobileGrant {
  const row = object(value); const scope = object(row.scope);
  if (scope.kind !== "account" && scope.kind !== "project" && scope.kind !== "session") throw new Error("invalid_mobile_scope");
  return { id: string(row.id, "grant_id"), accountId: string(row.accountId, "account_id"), ...(scope.kind === "account" ? {} : { desktopDeviceId: string(row.desktopDeviceId, "desktop_device_id") }), mobileDeviceId: string(row.mobileDeviceId, "mobile_device_id"), mobileDeviceName: string(row.mobileDeviceName, "mobile_device_name"), createdAt: string(row.createdAt, "created_at"), scope: { kind: scope.kind, id: string(scope.id, "scope_id"), label: string(scope.label, "scope_label") } };
}
