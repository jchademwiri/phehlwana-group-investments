import type { APIRoute } from 'astro';

export const prerender = false;

export const GET: APIRoute = ({ site, url }) => {
  const requestHost = url?.hostname?.toLowerCase() ?? '';
  const fallbackBase = site ?? new URL('https://phehlwanagroup.co.za');
  const host = requestHost || fallbackBase.hostname.toLowerCase();
  const vercelEnv = process.env.VERCEL_ENV?.toLowerCase();

  const isStaging =
    (vercelEnv !== undefined && vercelEnv !== 'production') ||
    host.startsWith('dev.') ||
    host.startsWith('dev-') ||
    host.endsWith('.workers.dev') ||
    host.endsWith('.pages.dev') ||
    host.endsWith('.vercel.app');

  if (isStaging) {
    return new Response('User-agent: *\nDisallow: /\n', {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const sitemapUrl = new URL('sitemap-index.xml', fallbackBase).href;

  return new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
