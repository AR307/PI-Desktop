import { RacpError } from "@pi-desktop/agent-host";
import { MobileRequestCooldown, MobileServiceError, type MobileAttention, type MobileGrant } from "@pi-desktop/shared";
import type { MirrorCodingAccount } from "../mirrorcoding/account";
import type { MobileScopeAccess } from "./scope";

type PushAttention = Pick<MobileAttention, "id" | "kind" | "occurredAt" | "requestId" | "requestKind" | "turnId" | "image">;
type PushContext = { accountId: string; desktopDeviceId: string; grants: MobileGrant[] };
type Dependencies = {
  account: Pick<MirrorCodingAccount, "snapshot" | "authorizationId" | "request">;
  scope: Pick<MobileScopeAccess, "require">;
  /** Current grants filtered through the service's local accepts(grant) policy. */
  context(): PushContext | undefined;
  log(message: string, error?: unknown): void;
};
type PendingPush = {
  key: string; identity: string; context: PushContext; sessionId: string; attention: PushAttention;
  expiresAt: number; attempts: number; controller: AbortController; timer?: ReturnType<typeof setTimeout>;
  sendingGrants?: MobileGrant[];
};
const LIFETIME_MS = 60 * 60 * 1000;
const MAX_PENDING = 128;
const MAX_ATTEMPTS = 3;
const RETRY_MS = 5_000;

/** Best-effort metadata publication, independent of live peers and Agent execution. */
export class MobilePushPublisher {
  private readonly pending = new Map<string, PendingPush>();
  private cooldown = new MobileRequestCooldown();
  private identity?: string;
  private disposed = false;
  constructor(private readonly deps: Dependencies) {}

  publish(sessionId: string, attention: MobileAttention): void {
    this.accountChanged();
    const context = this.deps.context();
    if (this.disposed || !this.identity || !context?.grants.length) return;
    const expiresAt = Math.min(Date.parse(attention.occurredAt) + LIFETIME_MS, Date.now() + LIFETIME_MS);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return;
    // A late retry must not recreate an action notification after its resolution.
    if (attention.kind === "resolved") {
      for (const item of this.pending.values()) {
        if (item.sessionId === sessionId && (item.attention.kind === "approval" || item.attention.kind === "input")) this.finish(item);
      }
    }
    const key = JSON.stringify([sessionId, attention.id]);
    if (this.pending.has(key)) return;
    if (this.pending.size >= MAX_PENDING) {
      this.deps.log("mobile push publication skipped", { code: "PUSH_CAPACITY" });
      return;
    }
    const { id, kind, occurredAt, requestId, requestKind, turnId, image } = attention;
    const item: PendingPush = {
      key, identity: this.identity, context: structuredClone(context), sessionId,
      attention: { id, kind, occurredAt, requestId, requestKind, turnId, image },
      expiresAt, attempts: 0, controller: new AbortController(),
    };
    this.pending.set(key, item);
    void this.attempt(item);
  }

  /** Also called on logout/reauthorization, before native HTTP can change owners. */
  accountChanged(): void {
    const identity = this.currentIdentity();
    if (identity === this.identity) return;
    for (const item of this.pending.values()) this.finish(item);
    this.cooldown = new MobileRequestCooldown();
    this.identity = identity;
  }

  /** Abort HTTP/authentication waits if their recipient authorization was withdrawn. */
  grantsChanged(): void {
    for (const item of this.pending.values()) {
      if (item.sendingGrants?.some((grant) => !this.accepted(item, grant))) this.finish(item);
    }
  }

  private currentIdentity(): string | undefined {
    const context = this.deps.context();
    const account = this.deps.account.snapshot();
    const authorizationId = this.deps.account.authorizationId;
    if (this.disposed || !context || !authorizationId || account.status !== "connected" || String(account.account?.id ?? "") !== context.accountId) return;
    return JSON.stringify([context.accountId, context.desktopDeviceId, authorizationId]);
  }
  private current(item: PendingPush): boolean {
    return !this.disposed && !item.controller.signal.aborted && this.pending.get(item.key) === item
      && this.currentIdentity() === item.identity && Date.now() < item.expiresAt;
  }
  private accepted(item: PendingPush, grant: MobileGrant): boolean {
    return this.current(item) && !!this.deps.context()?.grants.some((current) => current.id === grant.id
      && current.accountId === grant.accountId && current.desktopDeviceId === grant.desktopDeviceId
      && current.mobileDeviceId === grant.mobileDeviceId && current.scope.kind === grant.scope.kind && current.scope.id === grant.scope.id);
  }
  private async eligibleGrants(item: PendingPush): Promise<(MobileGrant | undefined)[]> {
    return Promise.all(item.context.grants.map(async (grant) => {
      if (!this.accepted(item, grant)) return undefined;
      try {
        // Check each grant independently: an account grant must not bless an unrelated project grant.
        await this.deps.scope.require(item.sessionId, [grant]);
        return grant;
      } catch (error) {
        if (error instanceof RacpError && error.code === "FORBIDDEN") return undefined;
        throw error;
      }
    }));
  }
  private recipients(item: PendingPush, eligible: (MobileGrant | undefined)[]): { mobileDeviceId: string; grantIds: string[] }[] {
    item.sendingGrants = [];
    const recipients = new Map<string, Set<string>>();
    for (const grant of eligible) {
      // Another recipient's metadata read may have yielded while this grant was revoked.
      if (!grant || !this.accepted(item, grant)) continue;
      item.sendingGrants.push(grant);
      const ids = recipients.get(grant.mobileDeviceId) ?? new Set<string>();
      ids.add(grant.id);
      recipients.set(grant.mobileDeviceId, ids);
    }
    return [...recipients].map(([mobileDeviceId, ids]) => ({ mobileDeviceId, grantIds: [...ids] }));
  }
  private async attempt(item: PendingPush): Promise<void> {
    item.timer = undefined;
    const cooldown = this.cooldown;
    try {
      if (!this.current(item)) { this.finish(item); return; }
      item.attempts += 1;
      cooldown.check();
      const eligible = await this.eligibleGrants(item);
      const recipients = this.recipients(item, eligible);
      if (!this.current(item) || !recipients.length) { this.finish(item); return; }
      const response = await this.deps.account.request("/api/pi-sync/push/events", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ desktopDeviceId: item.context.desktopDeviceId, sessionId: item.sessionId, recipients, attention: item.attention }),
        signal: AbortSignal.any([item.controller.signal, AbortSignal.timeout(Math.min(20_000, item.expiresAt - Date.now()))]),
      });
      if (!this.current(item)) { await response.body?.cancel(); this.finish(item); return; }
      const result = await cooldown.read<{ accepted?: boolean } | null>(response);
      if (!this.current(item)) { this.finish(item); return; }
      if (result?.accepted !== true) throw new MobileServiceError("INVALID_RESPONSE", response.status);
      this.finish(item);
    } catch (error) {
      if (!this.current(item)) { this.finish(item); return; }
      const retryAt = error instanceof MobileServiceError ? error.retryAt : undefined;
      // Do not log payloads, native credentials or response/error text.
      this.deps.log("mobile push publication failed", {
        code: error instanceof MobileServiceError ? error.code : error instanceof Error ? error.name : "UNKNOWN",
        ...(error instanceof MobileServiceError ? { status: error.status, retryAt } : {}),
      });
      const transient = error instanceof MobileServiceError ? error.status === 429 || error.status >= 500
        : error instanceof TypeError || (error instanceof Error && error.name === "TimeoutError");
      const delay = Math.max(RETRY_MS, (retryAt ?? 0) - Date.now());
      if (!transient || item.attempts >= MAX_ATTEMPTS || Date.now() + delay >= item.expiresAt) { this.finish(item); return; }
      item.timer = setTimeout(() => { void this.attempt(item); }, delay);
      item.timer.unref?.();
    }
  }
  private finish(item: PendingPush): void {
    if (item.timer) clearTimeout(item.timer);
    item.controller.abort();
    if (this.pending.get(item.key) === item) this.pending.delete(item.key);
  }
  dispose(): void {
    this.disposed = true;
    this.accountChanged();
  }
}
