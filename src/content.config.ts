import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { date, optionalDate, optionalPicture, optionalText, optionalUrl, sortOrder, text } from './lib/content-schema';

const json = (folder: string) => glob({ base: `./src/content/${folder}`, pattern: '*.json' });
const markdown = (folder: string) => glob({ base: `./src/content/${folder}`, pattern: '*.md' });

export const collections = {
  pipeline: defineCollection({
    loader: json('pipeline'),
    schema: z.object({
      code: text, name: text, indication: optionalText, modality: optionalText,
      stage: z.enum(['discovery', 'preclinical', 'phase-1', 'phase-2', 'phase-3']),
      description: text, sortOrder,
    }),
  }),
  team: defineCollection({
    loader: json('team'),
    schema: z.object({
      name: text, role: text, group: z.enum(['leadership', 'board', 'scientific-advisors']),
      bio: text, photo: optionalPicture, linkedinUrl: optionalUrl, sortOrder,
    }),
  }),
  publications: defineCollection({
    loader: json('publications'),
    schema: z.object({
      title: text, authors: z.array(text).min(1), year: z.number().int().min(1000).max(9999),
      journal: optionalText, summary: optionalText, doi: z.string().trim().regex(/^10\.\d{4,9}\/\S+$/).or(z.literal('')).optional(), url: optionalUrl,
    }),
  }),
  news: defineCollection({
    loader: markdown('news'),
    schema: z.object({ title: text, date, type: z.enum(['press-release', 'news']), summary: optionalText }),
  }),
  partners: defineCollection({
    loader: json('partners'),
    schema: z.object({ name: text, type: z.enum(['investor', 'partner']), logo: optionalPicture, url: optionalUrl, sortOrder }),
  }),
  legal: defineCollection({
    loader: markdown('legal'),
    schema: z.object({ title: text, description: optionalText, updatedOn: optionalDate }),
  }),
};
