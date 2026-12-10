import assert from "node:assert/strict";
import test from "node:test";
import { loadGroupDetection, parseGroupDetection } from "../electron/main/mirrorcoding/group-detection.ts";

const response = () => ({ success: true, data: {
  end_ts: 1796889600, cache_rate_window_minutes: 120,
  groups: [{ name: "group-a", success_rate: 0, avg_ttft_ms: null, avg_tokens_per_second: 31.5, cache_rate: 75, series: [{ ts: 1796889540, success_rate: 0 }] }],
} });
const account = (request) => ({ initialize: async () => {}, authorizationId: "fixture-account", snapshot: () => ({ status: "connected" }), request });

test("group observations preserve server units, zero and missing samples", () => {
  const data = parseGroupDetection(response());
  assert.equal(data.observedAt, 1796889600000);
  assert.equal(data.cacheWindowMinutes, 120);
  assert.deepEqual(data.groups, [{ id: "group-a", avgTtftMs: null, avgTokensPerSecond: 31.5, cacheRate: 75, series: [{ at: 1796889540000, successRate: 0 }] }]);
});

test("reads the Pi OAuth endpoint without changing provider state", async () => {
  const source = account(async (path, init) => {
    assert.equal(path, "/api/pi-desktop/group-detection");
    assert.ok(init.signal instanceof AbortSignal);
    return Response.json(response());
  });
  assert.equal((await loadGroupDetection(source)).status, "ready");
});

test("failed, malformed and out-of-range responses never become healthy observations", async () => {
  for (const status of [401, 403, 404, 500]) {
    const state = await loadGroupDetection(account(async () => new Response("private upstream detail", { status })));
    assert.deepEqual(state, { status: "error", error: status === 401 ? "reauthorization_required" : "requestFailed" });
  }
  for (const value of [null, { success: false }, { success: true, data: {} }]) assert.throws(() => parseGroupDetection(value));
  const invalid = response();
  invalid.data.groups[0].series[0].success_rate = 101;
  assert.equal((await loadGroupDetection(account(async () => Response.json(invalid)))).status, "error");
});

test("an account switch while loading discards the previous account's observation", async () => {
  const source = account(async () => {
    source.authorizationId = "next-account";
    return Response.json(response());
  });
  assert.deepEqual(await loadGroupDetection(source), { status: "error", error: "reauthorization_required" });
});
