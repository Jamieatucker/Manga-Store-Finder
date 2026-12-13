import { describe, expect, it } from 'vitest';
import { MAX_RETRY_DELAY_MS, computeRetryDelayMs } from '../src/services/overpassService';

describe('computeRetryDelayMs', () => {
  it('caps oversized Retry-After values', () => {
    expect(computeRetryDelayMs('3600', 0)).toBe(MAX_RETRY_DELAY_MS);
  });

  it('uses exponential backoff when Retry-After is missing', () => {
    expect(computeRetryDelayMs(null, 0)).toBe(400);
    expect(computeRetryDelayMs(null, 1)).toBe(800);
  });
});
