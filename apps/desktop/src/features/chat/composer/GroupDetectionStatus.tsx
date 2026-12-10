import type { TFunction } from "i18next";
import type { MirrorCodingGroupDetectionState } from "@pi-desktop/shared";

export function GroupDetectionStatus({ t, groupId, state }: {
  t: TFunction;
  groupId: string;
  state: MirrorCodingGroupDetectionState;
}) {
  const row = state.status === "ready" ? state.data.groups.find((group) => group.id === groupId) : undefined;
  const status = state.status === "error" ? t(`mirrorCoding.${state.error}`)
    : state.status === "loading" || state.status === "idle" ? t("common.loading")
    : t("mirrorCoding.detectionEmpty");
  const number = (value: number | null, suffix: string) => value === null ? "—" : `${value.toFixed(1)}${suffix}`;
  const points = row?.series.slice(-60) ?? Array.from({ length: 60 }, () => ({ at: 0, successRate: null }));
  return <span className="mirrorcoding-group-detection" data-status={state.status}>
    <span className="mirrorcoding-group-metrics">
      <span title={state.status === "ready" ? `${state.data.cacheWindowMinutes} min` : status}>
        <span>{t("mirrorCoding.detectionCache")}</span><b>{number(row?.cacheRate ?? null, "%")}</b>
      </span>
      <span title="1h"><span>{t("mirrorCoding.detectionSpeed")}</span><b>{number(row?.avgTokensPerSecond ?? null, " tok/s")}</b></span>
      <span title="1h"><span>{t("mirrorCoding.detectionTtft")}</span><b>{number(row?.avgTtftMs == null ? null : row.avgTtftMs / 1000, "s")}</b></span>
    </span>
    <span className="mirrorcoding-group-availability" role="group" aria-label={t("mirrorCoding.detection")} title={row ? undefined : status}>
      {points.map((point, index) => <span
        key={point.at || index}
        className="mirrorcoding-group-availability-point"
        role="img"
        data-quality={point.successRate === null ? "unknown" : point.successRate === 100 ? "available" : point.successRate === 0 ? "unavailable" : "partial"}
        aria-label={point.at ? `${new Date(point.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ${number(point.successRate, "%")}` : status}
        title={point.at ? `${new Date(point.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · ${number(point.successRate, "%")}` : status}
      />)}
    </span>
  </span>;
}
