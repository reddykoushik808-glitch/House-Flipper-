import type { PlanningSession } from "./types";

const KEY = "planmyhome.session";

export function readSession(): PlanningSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as PlanningSession;
  } catch {
    return null;
  }
}

export function writeSession(session: PlanningSession) {
  window.sessionStorage.setItem(KEY, JSON.stringify(session));
}

export function patchSession(patch: Partial<PlanningSession>) {
  const next = { ...(readSession() ?? {}), ...patch } as PlanningSession;
  writeSession(next);
  return next;
}
