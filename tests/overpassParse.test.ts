import { describe, expect, it } from 'vitest';
import { parseOverpassPayload } from '../src/services/overpassService';

describe('parseOverpassPayload', () => {
  it('accepts a normal elements payload', () => {
    const data = parseOverpassPayload(JSON.stringify({ elements: [] }));
    expect(data.elements).toEqual([]);
  });

  it('rejects ban JSON and HTML error pages', () => {
    expect(() =>
      parseOverpassPayload(
        JSON.stringify({ error: 'Your queries are permanently banned from overpass-api.de.' }),
      ),
    ).toThrow(/banned/i);

    expect(() =>
      parseOverpassPayload('<html><body><strong>Error</strong>: runtime error</body></html>'),
    ).toThrow(/error page|busy/i);
  });
});
