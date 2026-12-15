import { expect, it } from "vitest";
import { PushRegistration, type PushPlugin } from "../src/services/push-registration";
import { DEFAULT_NOTIFICATION_PREFERENCES } from "../src/state/attention";
import type { MobileAuthSession } from "../src/services/account";

function setup() {
  const session: MobileAuthSession = {
    accessToken: "fixture", refreshToken: "fixture", expiresAt: "", account: { id: "1", name: "test" }, deviceId: "one",
  };
  const sent: unknown[] = [];
  const nativeCalls: string[] = [];
  let rotate: () => void = () => {};
  let token = "initial";
  const plugin: PushPlugin = {
    async addListener(_, listener) { rotate = listener; return { async remove() { rotate = () => {}; } }; },
    async bindPush(options) {
      nativeCalls.push(options.deviceId);
      return { configured: true, ...(options.enabled ? { token } : {}) };
    },
  };
  const state = { permission: "granted" as const, preferences: { ...DEFAULT_NOTIFICATION_PREFERENCES } };
  const registration = new PushRegistration({
    session, async request<T>(path: string, body?: unknown): Promise<T> { sent.push({ path, body }); return {} as T; },
  }, () => state, plugin);
  return { registration, state, sent, nativeCalls, session, plugin, rotate: () => { token = "next"; rotate(); } };
}

it("registers once, replaces the token, applies preferences and detaches after sign-out", async () => {
  const { registration, sent, state, nativeCalls, rotate } = setup();
  await registration.sync();
  await registration.sync();
  expect(sent).toEqual([{ path: "/api/pi-sync/push/fcm", body: { deviceId: "one", token: "initial", preferences: state.preferences } }]);
  rotate();
  await registration.sync();
  expect(sent[1]).toMatchObject({ body: { token: "next" } });
  state.preferences = { ...state.preferences, enabled: false };
  await registration.sync();
  expect(sent[2]).toMatchObject({ body: { preferences: { enabled: false } } });
  await registration.signOut();
  expect(nativeCalls.at(-1)).toBe("");
  registration.dispose();
  rotate();
  expect(sent).toHaveLength(3);
});

it("does not bind an earlier device after switching accounts during SDK registration", async () => {
  const { registration, sent, session, plugin } = setup();
  plugin.bindPush = async () => {
    session.deviceId = "two";
    return { configured: true, token: "old" };
  };
  await registration.sync();
  expect(sent).toEqual([]);
  registration.dispose();
});

it("leaves notifications local when Firebase has not been configured", async () => {
  const { registration, sent, plugin } = setup();
  plugin.bindPush = async () => ({});
  await registration.sync();
  expect(sent).toEqual([]);
  registration.dispose();
});
