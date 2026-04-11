import { describe, expect, it } from 'vitest';

import { createApiError, formatTokenPreview } from './api';

describe('api helpers', () => {
  it('normalizes backend errors into a safe customer-facing message', () => {
    const error = createApiError({
      isAxiosError: true,
      code: 'ERR_BAD_REQUEST',
      response: {
        status: 400,
        data: {
          message: ['Email must be a valid email']
        }
      }
    });

    expect(error.message).toBe('Email must be a valid email');
    expect(error.statusCode).toBe(400);
  });

  it('does not expose the full token when building a preview', () => {
    expect(formatTokenPreview('abcdefghijklmnopqrstuvwxyz')).toBe('abcd...wxyz');
    expect(formatTokenPreview('')).toBe('No active token');
  });
});
