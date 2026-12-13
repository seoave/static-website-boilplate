import { navigation, settings } from '../lib/site';

export function GET() {
  const pages = navigation.filter(({ href }) => href !== '/contact/');
  const entries = pages.map(({ href }) => `<url><loc>${new URL(href, settings.siteUrl)}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
