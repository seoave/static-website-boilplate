import { existsSync } from 'node:fs';
import { z } from 'astro/zod';

// Pages CMS keeps cleared fields as "" or null and can leave empty objects behind.
function withoutBlanks(value: unknown): unknown {
  if (value === null || (typeof value === 'string' && !value.trim())) return undefined;
  if (Array.isArray(value)) return value.map(withoutBlanks).filter((item) => item !== undefined);
  if (typeof value !== 'object' || value instanceof Date) return value;
  const filled = Object.entries(value).map(([key, item]) => [key, withoutBlanks(item)]).filter(([, item]) => item !== undefined);
  return filled.length ? Object.fromEntries(filled) : undefined;
}
export const entry = <T extends z.ZodRawShape>(shape: T) => z.preprocess((value) => withoutBlanks(value) ?? {}, z.object(shape));

// The same formats are checked in .pages.yml, so editors see a mistake before saving.
export const text = z.string().trim().min(1);
export const optionalText = text.optional();
export const date = z.union([z.iso.date(), z.date().transform((value) => value.toISOString().slice(0, 10))]);
export const webUrl = z.url({ protocol: /^https?$/ });
export const optionalUrl = webUrl.optional();
export const sortOrder = z.number().optional();
export const year = z.number().min(1000).max(9999).transform(Math.trunc);
export const doi = z.string().trim().transform((value) => value.replace(/^https?:\/\/(dx\.)?doi\.org\//i, ''))
  .pipe(z.string().regex(/^10\.\d{4,9}\/\S+$/)).optional();
const email = z.string().trim().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
const color = z.string().trim().regex(/^#([0-9a-f]{3}){1,2}$/i).optional();

function imagePath(src: string) {
  if (existsSync(`public${src}`)) return src;
  try { return decodeURI(src); } catch { return src; }
}
export const optionalPicture = z.object({ src: z.string().optional(), alt: z.string().default('') }).transform(({ src, alt }) => {
  if (!src) return undefined;
  const path = imagePath(src);
  if (/^\/images\/(?!.*\.\.\/).+\.(?:avif|jpe?g|png|webp)$/i.test(path) && existsSync(`public${path}`)) {
    return { src: encodeURI(path).replace(/[?#]/g, encodeURIComponent), alt };
  }
  console.warn(`[content] Image "${src}" is missing from public/images. The page is built without it.`);
  return undefined;
}).optional();

const section = z.object({ intro: optionalText, seoDescription: optionalText }).optional();
const enabled = z.boolean().default(false);

export const settingsSchema = entry({
  name: text,
  demoNotice: text,
  siteUrl: webUrl,
  language: z.literal('en'),
  logo: optionalPicture,
  colors: z.object({ primary: color, accent: color, background: color, text: color }).optional(),
  socialLinks: z.array(z.object({ label: text, url: webUrl })).default([]),
  defaultSeoDescription: text,
  shareImage: optionalPicture,
  sections: z.object({ pipeline: section, team: section, publications: section, news: section, partners: section }).default({}),
  legal: z.object({ noticeEnabled: enabled, termsEnabled: enabled }).prefault({}),
  cookies: z.object({ bannerEnabled: enabled, policyEnabled: enabled }).prefault({}),
});

export const homeSchema = entry({
  heading: text,
  headingEmphasis: optionalText,
  description: text,
  mission: text,
  heroImage: optionalPicture,
  heroCaption: optionalText,
  metrics: z.array(z.object({ source: z.enum(['pipeline', 'team', 'publications']), label: text })).min(3).max(4),
});

export const contactSchema = entry({
  heading: text,
  intro: text,
  publicEmails: z.array(z.object({ label: text, email })).default([]),
  phone: optionalText,
  addresses: z.array(z.object({ label: text, address: text, mapUrl: optionalUrl })).default([]),
});
