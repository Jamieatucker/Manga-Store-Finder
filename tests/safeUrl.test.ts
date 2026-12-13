import { describe, expect, it } from 'vitest';
import { sanitizeHttpUrl } from '../src/utils/safeUrl';

describe('sanitizeHttpUrl', () => {
  it('allows http and https URLs', () => {
    expect(sanitizeHttpUrl('https://example.com/shop')).toBe('https://example.com/shop');
    expect(sanitizeHttpUrl('http://example.com')).toBe('http://example.com/');
  });

  it('normalizes protocol-relative URLs to https', () => {
    expect(sanitizeHttpUrl('//cdn.example.com/x')).toBe('https://cdn.example.com/x');
  });

  it('rejects dangerous schemes', () => {
    expect(sanitizeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeHttpUrl('vbscript:msgbox(1)')).toBeNull();
  });

  it('rejects empty or invalid values', () => {
    expect(sanitizeHttpUrl(null)).toBeNull();
    expect(sanitizeHttpUrl('   ')).toBeNull();
    expect(sanitizeHttpUrl('not a url')).toBeNull();
  });
});
