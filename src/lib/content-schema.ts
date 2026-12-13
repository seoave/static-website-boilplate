import { existsSync } from 'node:fs';
import { z } from 'astro/zod';

export const text = z.string().trim().min(1);
export const date = z.union([z.iso.date(), z.date().transform((value) => value.toISOString().slice(0, 10))]);
const blankAsUndefined = (value: unknown) => typeof value === 'string' && value.trim() === '' ? undefined : value;
export const optionalText = z.preprocess(blankAsUndefined, text.optional());
export const optionalDate = z.preprocess(blankAsUndefined, date.optional());
export const webUrl = z.url({ protocol: /^https?$/ });
export const optionalUrl = z.preprocess(blankAsUndefined, webUrl.optional());
export const sortOrder = z.number().int().optional();
const color = z.preprocess(blankAsUndefined, z.string().regex(/^#[0-9a-f]{6}$/i).optional());

const picture = z.object({
  src: z.string().regex(/^\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:avif|jpe?g|png|webp)$/i)
    .refine((path) => existsSync(`public${path}`), 'Image is missing from public/images'),
  alt: z.string().default(''),
});
export const optionalPicture = z.preprocess((value) => {
  if (value && typeof value === 'object' && (!('src' in value) || blankAsUndefined(value.src) === undefined)) {
    return undefined;
  }
  return value;
}, picture.optional());

const section = z.object({ intro: optionalText, seoDescription: optionalText }).optional();

export const settingsSchema = z.object({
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
  legal: z.object({ noticeEnabled: z.boolean().default(false), termsEnabled: z.boolean().default(false) }),
  cookies: z.object({ bannerEnabled: z.boolean().default(false), policyEnabled: z.boolean().default(false) }),
});

export const homeSchema = z.object({
  heading: text,
  headingEmphasis: optionalText,
  description: text,
  mission: text,
  heroImage: optionalPicture,
  heroCaption: optionalText,
  metrics: z.array(z.object({ source: z.enum(['pipeline', 'team', 'publications']), label: text })).min(3).max(4),
});

export const contactSchema = z.object({
  heading: text,
  intro: text,
  publicEmails: z.array(z.object({ label: text, email: z.email() })).default([]),
  phone: optionalText,
  addresses: z.array(z.object({ label: text, address: text, mapUrl: optionalUrl })).default([]),
});
