import type { InspectPickSession } from '@/dev/shell-debug/inspect/inspectTypes';

let currentSession: InspectPickSession | null = null;

export function setInspectPickSession(session: InspectPickSession | null) {
  currentSession = session;
}

export function getInspectPickSession(): InspectPickSession | null {
  return currentSession;
}
