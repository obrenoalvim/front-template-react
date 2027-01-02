import { describe, expect, it } from 'vitest';
import { envSchema } from '../../env.schema.ts';

describe('env schema', () => {
  it('uses the defaults when the variables are empty', () => {
    expect(envSchema.parse({})).toEqual({
      VITE_API_URL: 'http://localhost:8082',
      VITE_SITE_URL: 'http://localhost:5173',
    });
  });

  it('rejects an address that is not a URL', () => {
    expect(() => envSchema.parse({ VITE_API_URL: 'not a url' })).toThrow();
  });
});
