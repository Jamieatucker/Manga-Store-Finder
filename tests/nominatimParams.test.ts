import { describe, expect, it } from 'vitest';
import { buildNominatimSearchParams } from '../src/services/nominatimService';

describe('buildNominatimSearchParams', () => {
  it('restricts ZIP lookups to the United States via structured postalcode', () => {
    const params = buildNominatimSearchParams({ kind: 'zip', value: '97205' });
    expect(params.get('countrycodes')).toBe('us');
    expect(params.get('postalcode')).toBe('97205');
    expect(params.get('country')).toBe('United States');
    expect(params.get('q')).toBeNull();
  });

  it('restricts city lookups to the United States', () => {
    const params = buildNominatimSearchParams({ kind: 'city', value: 'Portland' });
    expect(params.get('countrycodes')).toBe('us');
    expect(params.get('q')).toBe('Portland');
    expect(params.get('postalcode')).toBeNull();
  });

  it('uses structured city + state for City, State queries', () => {
    const params = buildNominatimSearchParams({
      kind: 'city_state',
      value: 'Columbus, OH',
      city: 'Columbus',
      stateName: 'Ohio',
    });
    expect(params.get('countrycodes')).toBe('us');
    expect(params.get('city')).toBe('Columbus');
    expect(params.get('state')).toBe('Ohio');
    expect(params.get('country')).toBe('United States');
    expect(params.get('q')).toBeNull();
  });
});
