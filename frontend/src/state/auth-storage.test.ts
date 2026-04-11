import { afterEach, describe, expect, it } from 'vitest';

import { readClientState, writeClientState } from './auth-storage';

describe('auth storage', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('persists only safe client state fields', () => {
    writeClientState({
      auth: {
        name: 'Demo User',
        email: 'john@example.com'
      },
      latestOrderId: 'ord-1'
    });

    expect(window.localStorage.getItem('xbrain-state')).toBe(
      JSON.stringify({
        auth: {
          name: 'Demo User',
          email: 'john@example.com'
        },
        latestOrderId: 'ord-1'
      })
    );
  });

  it('returns an empty state when storage is missing or invalid', () => {
    expect(readClientState()).toEqual({});
    window.localStorage.setItem('xbrain-state', '{bad-json');
    expect(readClientState()).toEqual({});
  });
});
