import type { MirrorCodingGroupDetection, MirrorCodingGroupDetectionState } from "@pi-desktop/shared";
import type { MirrorCodingAccount } from "./account";

export function parseGroupDetection(value: unknown): MirrorCodingGroupDetection {
  if (!value || typeof value !== "object" || !("success" in value) || value.success !== true ||
      !("data" in value) || !value.data || typeof value.data !== "object") throw new Error("invalid_group_detection");
  const data = value.data as Record<string, unknown>;
  if (typeof data.end_ts !== "number" || !Number.isFinite(data.end_ts) || data.end_ts <= 0 ||
      typeof data.cache_rate_window_minutes !== "number" || !Number.isFinite(data.cache_rate_window_minutes) || data.cache_rate_window_minutes <= 0 ||
      !Array.isArray(data.groups)) throw new Error("invalid_group_detection");
  const groups = data.groups.map((entry: unknown) => {
    if (!entry || typeof entry !== "object") throw new Error("invalid_group_detection");
    const row = entry as Record<string, unknown>;
    if (typeof row.name !== "string" || !row.name || !Array.isArray(row.series)) throw new Error("invalid_group_detection");
    for (const key of ["avg_ttft_ms", "avg_tokens_per_second", "cache_rate"]) {
      const metric = row[key];
      if (metric !== null && (typeof metric !== "number" || !Number.isFinite(metric) || metric < 0 ||
          (key === "cache_rate" && metric > 100))) throw new Error("invalid_group_detection");
    }
    return {
      id: row.name,
      avgTtftMs: row.avg_ttft_ms as number | null,
      avgTokensPerSecond: row.avg_tokens_per_second as number | null,
      cacheRate: row.cache_rate as number | null,
      series: row.series.map((point: unknown) => {
        if (!point || typeof point !== "object") throw new Error("invalid_group_detection");
        const item = point as Record<string, unknown>;
        if (typeof item.ts !== "number" || !Number.isFinite(item.ts) || item.ts <= 0 ||
            (item.success_rate !== null && (typeof item.success_rate !== "number" || !Number.isFinite(item.success_rate) || item.success_rate < 0 || item.success_rate > 100)))
          throw new Error("invalid_group_detection");
        return { at: item.ts * 1000, successRate: item.success_rate as number | null };
      }),
    };
  });
  return { observedAt: data.end_ts * 1000, cacheWindowMinutes: data.cache_rate_window_minutes, groups };
}

/** Reuse the account transport without touching credentials, catalog or sessions. */
export async function loadGroupDetection(
  account: Pick<MirrorCodingAccount, "initialize" | "snapshot" | "authorizationId" | "request">,
): Promise<MirrorCodingGroupDetectionState> {
  await account.initialize();
  const identity = account.authorizationId;
  if (!identity || account.snapshot().status !== "connected") return { status: "error", error: "reauthorization_required" };
  try {
    const response = await account.request("/api/pi-desktop/group-detection", { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) {
      await response.body?.cancel();
      return { status: "error", error: response.status === 401 ? "reauthorization_required" : "requestFailed" };
    }
    const data = parseGroupDetection(await response.json());
    if (account.authorizationId !== identity || account.snapshot().status !== "connected")
      return { status: "error", error: "reauthorization_required" };
    return { status: "ready", data };
  } catch {
    return { status: "error", error: "requestFailed" };
  }
}
