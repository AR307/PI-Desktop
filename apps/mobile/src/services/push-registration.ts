import { Capacitor, type PluginListenerHandle } from "@capacitor/core";
import { mobileNotifications } from "./notifications";
import type { MobileAccount } from "./account";
import type { NotificationPreferences } from "../state/attention";
import type { NotificationSettingsView } from "../state/notification-runtime";

export interface PushPlugin {
  bindPush(options: NotificationPreferences & { deviceId: string }): Promise<{ configured?: boolean; token?: string }>;
  addListener(name: "pushTokenChanged", listener: () => void): Promise<PluginListenerHandle>;
}

const plugin = Capacitor.getPlatform() === "android" ? mobileNotifications : undefined;

/** Serialize registration changes so a slow token refresh cannot undo a later opt-out. */
export class PushRegistration {
  private applied?: string;
  private pending?: string;
  private chain = Promise.resolve();
  private readonly listener?: Promise<PluginListenerHandle>;
  private disposed = false;

  constructor(
    private readonly account: Pick<MobileAccount, "session" | "request">,
    private readonly state: () => Pick<NotificationSettingsView, "permission" | "preferences"> | undefined,
    private readonly native: PushPlugin | undefined = plugin,
  ) {
    this.listener = native?.addListener("pushTokenChanged", () => {
      this.applied = undefined;
      void this.sync();
    });
  }

  sync() {
    const session = this.account.session;
    const state = this.state();
    if (!this.native || !session?.deviceId || !state || state.permission === "unsupported" || this.disposed) return this.chain;
    const { permission, preferences } = state;
    const deviceId = session.deviceId;
    const options = { deviceId, ...preferences, enabled: preferences.enabled && permission === "granted" };
    const key = JSON.stringify(options);
    if (key === this.pending || (!this.pending && key === this.applied)) return this.chain;
    this.pending = key;
    const native = this.native;
    this.chain = this.chain.then(async () => {
      if (this.pending !== key || this.account.session?.deviceId !== deviceId) return;
      const { configured, token } = await native.bindPush(options);
      if (this.pending !== key || this.account.session?.deviceId !== deviceId) return;
      if (configured) {
        await this.account.request("/api/pi-sync/push/fcm", {
          deviceId, token, preferences: { ...preferences, enabled: Boolean(options.enabled && token) },
        });
      }
      this.applied = key;
    }).catch(() => {
      this.applied = undefined;
      console.warn("Mobile push registration unavailable");
    }).finally(() => { if (this.pending === key) this.pending = undefined; });
    return this.chain;
  }

  async signOut() {
    this.pending = this.applied = undefined;
    // Immediately suppress in-flight messages, even if server logout is offline.
    await this.native?.bindPush({ deviceId: "", enabled: false, needsAction: false, completed: false, failed: false })
      .catch(() => console.warn("Mobile push deactivation unavailable"));
  }

  dispose() {
    this.disposed = true;
    this.pending = undefined;
    void this.listener?.then(handle => handle.remove());
  }
}
