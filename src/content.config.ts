import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { date, doi, entry, optionalPicture, optionalText, optionalUrl, sortOrder, text, year } from './lib/content-schema';

const json = (folder: string) => glob({ base: `./src/content/${folder}`, pattern: '*.json' });
const markdown = (folder: string) => glob({ base: `./src/content/${folder}`, pattern: '*.md' });

export const collections = {
  pipeline: defineCollection({
    loader: json('pipeline'),
    schema: entry({
      code: text, name: text, indication: optionalText, modality: optionalText,
      stage: z.enum(['discovery', 'preclinical', 'phase-1', 'phase-2', 'phase-3']),
      description: text, sortOrder,
    }),
  }),
  team: defineCollection({
    loader: json('team'),
    schema: entry({
      name: text, role: text, group: z.enum(['leadership', 'board', 'scientific-advisors']),
      bio: text, photo: optionalPicture, linkedinUrl: optionalUrl, sortOrder,
    }),
  }),
  publications: defineCollection({
    loader: json('publications'),
    schema: entry({
      title: text, authors: z.array(text).min(1), year,
      journal: optionalText, summary: optionalText, doi, url: optionalUrl,
    }),
  }),
  news: defineCollection({
    loader: markdown('news'),
    schema: entry({ title: text, date, type: z.enum(['press-release', 'news']), summary: optionalText }),
  }),
  partners: defineCollection({
    loader: json('partners'),
    schema: entry({ name: text, type: z.enum(['investor', 'partner']), logo: optionalPicture, url: optionalUrl, sortOrder }),
  }),
  legal: defineCollection({
    loader: markdown('legal'),
    schema: entry({ title: text, description: optionalText, updatedOn: date.optional() }),
  }),
};
