const STORAGE_KEY = 'xbrain-state';

export type ClientState = {
  auth?: {
    name?: string;
    email?: string;
    userId?: string;
    token?: string;
  };
  latestOrderId?: string;
};

export function readClientState(): ClientState {
  if (typeof window === 'undefined') {
    return {};
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return {};
  }

  try {
    return JSON.parse(raw) as ClientState;
  } catch {
    return {};
  }
}

export function writeClientState(state: ClientState): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
