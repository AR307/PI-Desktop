import { useSyncExternalStore } from "react";
import type { MirrorCodingBenefitsState } from "@pi-desktop/shared";
import { api } from "../../lib/api";
import { useMirrorCoding } from "./state";

const idle: MirrorCodingBenefitsState = { status: "idle" };
let snapshot = { identity: "", state: idle };
const listeners = new Set<() => void>();
let stop: (() => void) | undefined;

function publish(identity: string, state: MirrorCodingBenefitsState) {
  snapshot = { identity, state };
  for (const listener of listeners) listener();
}

async function refresh(checkIn = false) {
  const { identity, state } = snapshot;
  if (!identity || state.status === "loading") return;
  const loading: MirrorCodingBenefitsState = { ...state, status: "loading", error: undefined };
  publish(identity, loading);
  let next: MirrorCodingBenefitsState;
  try {
    next = checkIn ? await api.mirrorCodingCheckIn() : await api.mirrorCodingBenefits();
  } catch {
    next = { status: "error", error: "request_failed" };
  }
  if (snapshot.state !== loading) return;
  publish(identity, next);
  return next;
}

// Sidebar, composer and settings share one account snapshot and refresh timer.
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    const syncAccount = () => {
      const { account } = useMirrorCoding.getState();
      const identity = account?.status === "connected"
        ? `${account.account?.id}:${account.authorizationExpiresAt}` : "";
      if (identity === snapshot.identity) return;
      publish(identity, idle);
      if (identity) void refresh();
    };
    const unsubscribe = useMirrorCoding.subscribe(syncAccount);
    syncAccount();
    const visibleRefresh = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener("focus", visibleRefresh);
    document.addEventListener("visibilitychange", visibleRefresh);
    const timer = window.setInterval(visibleRefresh, 60_000);
    stop = () => {
      unsubscribe();
      window.clearInterval(timer);
      window.removeEventListener("focus", visibleRefresh);
      document.removeEventListener("visibilitychange", visibleRefresh);
      snapshot = { identity: "", state: idle };
    };
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      stop?.();
      stop = undefined;
    }
  };
}

const getSnapshot = () => snapshot;

export function useAccountBenefits() {
  const { identity, state } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { connected: !!identity, identity, state, refresh };
}
