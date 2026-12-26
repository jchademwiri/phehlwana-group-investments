import { describe, expect, it, afterEach } from 'vitest';
import { GET } from '../pages/robots.txt';

const originalVercelEnv = process.env.VERCEL_ENV;

afterEach(() => {
  if (originalVercelEnv === undefined) {
    delete process.env.VERCEL_ENV;
  } else {
    process.env.VERCEL_ENV = originalVercelEnv;
  }
});

describe('robots.txt dynamic route', () => {
  it('allows crawling and exposes sitemap on production domain', async () => {
    process.env.VERCEL_ENV = 'production';
    const res = await GET({
      site: new URL('https://phehlwanagroup.co.za'),
      url: new URL('https://phehlwanagroup.co.za/robots.txt'),
    } as any);
    const body = await res.text();
    expect(body).toContain('Allow: /');
    expect(body).toContain('Sitemap: https://phehlwanagroup.co.za/sitemap-index.xml');
  });

  it('disallows crawling on dev, workers.dev, and vercel.app preview hosts', async () => {
    delete process.env.VERCEL_ENV;
    for (const host of [
      'https://dev.phehlwanagroup.co.za/robots.txt',
      'https://phehlwana-preview.example.workers.dev/robots.txt',
      'https://phehlwana-group-investments.vercel.app/robots.txt',
    ]) {
      const res = await GET({
        site: new URL('https://phehlwanagroup.co.za'),
        url: new URL(host),
      } as any);
      expect(await res.text()).toBe('User-agent: *\nDisallow: /\n');
      expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    }
  });
});
