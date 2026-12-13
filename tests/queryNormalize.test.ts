import { describe, expect, it } from 'vitest';
import { normalizeSearchInput } from '../src/services/queryNormalize';

describe('normalizeSearchInput', () => {
  it('normalizes ZIP codes to US-scoped zip query keys', () => {
    expect(normalizeSearchInput(' 97205 ')).toEqual({
      kind: 'zip',
      value: '97205',
      queryKey: 'us:zip:97205',
    });
  });

  it('accepts ZIP+4 and keys on the five-digit ZIP', () => {
    expect(normalizeSearchInput('97205-1234')).toEqual({
      kind: 'zip',
      value: '97205',
      queryKey: 'us:zip:97205',
    });
  });

  it('normalizes city names to US-scoped lowercase city keys', () => {
    expect(normalizeSearchInput('  Portland  ')).toEqual({
      kind: 'city',
      value: 'portland',
      queryKey: 'us:city:portland',
    });
  });

  it('parses City, State with abbreviation or full name into distinct keys', () => {
    expect(normalizeSearchInput('Columbus, OH')).toMatchObject({
      kind: 'city_state',
      value: 'Columbus, OH',
      queryKey: 'us:city_state:columbus,oh',
      city: 'Columbus',
      stateCode: 'OH',
      stateName: 'Ohio',
    });

    expect(normalizeSearchInput('Columbus, Georgia')).toMatchObject({
      kind: 'city_state',
      value: 'Columbus, GA',
      queryKey: 'us:city_state:columbus,ga',
      city: 'Columbus',
      stateCode: 'GA',
      stateName: 'Georgia',
    });
  });

  it('rejects unknown states in City, State queries', () => {
    expect(() => normalizeSearchInput('Columbus, ZZ')).toThrow(/Unrecognized U\.S\. state/i);
  });

  it('rejects empty input', () => {
    expect(() => normalizeSearchInput('   ')).toThrow(/city|ZIP/i);
  });
});
