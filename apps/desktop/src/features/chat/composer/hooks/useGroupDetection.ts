import { useEffect, useState } from "react";
import type { MirrorCodingGroupDetectionState } from "@pi-desktop/shared";
import { api } from "../../../../lib/api";
import { useMirrorCoding } from "../../../account/state";

export function useGroupDetection(enabled: boolean) {
  const account = useMirrorCoding((state) => state.account);
  const identity = account?.status === "connected" ? `${account.account?.id}:${account.authorizationExpiresAt}` : "";
  const [snapshot, setSnapshot] = useState<{ identity: string; state: MirrorCodingGroupDetectionState }>({ identity: "", state: { status: "idle" } });
  useEffect(() => {
    if (!enabled || !identity) return;
    let active = true;
    let busy = false;
    const refresh = async () => {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      try {
        const state = await api.mirrorCodingGroupDetection();
        if (active) setSnapshot({ identity, state });
      } catch {
        if (active) setSnapshot({ identity, state: { status: "error", error: "requestFailed" } });
      } finally {
        busy = false;
      }
    };
    setSnapshot({ identity, state: { status: "loading" } });
    void refresh();
    const timer = window.setInterval(() => void refresh(), 60_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [enabled, identity]);
  return snapshot.identity === identity ? snapshot.state : { status: "idle" as const };
}
