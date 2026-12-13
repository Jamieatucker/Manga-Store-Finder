import { describe, expect, it } from 'vitest';
import { resolveUsState } from '../src/services/usStates';

describe('resolveUsState', () => {
  it('resolves abbreviations and full names', () => {
    expect(resolveUsState('oh')).toEqual({ code: 'OH', name: 'Ohio' });
    expect(resolveUsState('Georgia')).toEqual({ code: 'GA', name: 'Georgia' });
  });

  it('returns null for unknown values', () => {
    expect(resolveUsState('Atlantis')).toBeNull();
  });
});
