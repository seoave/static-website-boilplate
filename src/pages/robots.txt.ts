import { settings } from '../lib/site';

export function GET() {
  return new Response(`User-agent: *\nSitemap: ${new URL('/sitemap.xml', settings.siteUrl)}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
