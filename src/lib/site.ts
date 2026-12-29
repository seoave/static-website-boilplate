import { getCollection } from 'astro:content';
import settingsData from '../content/settings.json';
import homeData from '../content/home.json';
import contactData from '../content/contact.json';
import { contactSchema, homeSchema, settingsSchema } from './content-schema';

export const settings = settingsSchema.parse(settingsData);
export const home = homeSchema.parse(homeData);
export const contact = contactSchema.parse(contactData);

export const navigation = [
  { title: 'Home', href: '/' },
  { title: 'Pipeline', href: '/pipeline/' },
  { title: 'Team', href: '/team/' },
  { title: 'Publications', href: '/publications/' },
  { title: 'News', href: '/news/' },
  { title: 'Partners', href: '/partners/' },
  { title: 'Contact', href: '/contact/' },
];

const legalTexts = new Map((await getCollection('legal')).map((entry) => [entry.id, entry]));

// The only place that decides whether a legal page exists: routes, footer and cookie banner all use this list.
export const legalPages = [
  { slug: 'privacy', id: 'privacy', title: 'Privacy Policy', enabled: true },
  { slug: 'legal', id: 'notice', title: 'Legal Notice', enabled: settings.legal.noticeEnabled },
  { slug: 'cookies', id: 'cookies', title: 'Cookie Policy', enabled: settings.cookies.policyEnabled || settings.cookies.bannerEnabled },
  { slug: 'terms', id: 'terms', title: 'Terms', enabled: settings.legal.termsEnabled },
].flatMap(({ enabled, ...page }) => {
  if (!enabled) return [];
  const entry = legalTexts.get(page.id);
  if (entry?.body?.trim()) return [{ ...page, entry }];
  // The contact form asks for consent to this text.
  if (page.id === 'privacy') throw new Error('Privacy Policy needs a text: the contact form links to it.');
  console.warn(`[content] ${page.title} is switched on, but its text is missing. The page is not published.`);
  return [];
});

export function compareOrder(a: { sortOrder?: number }, b: { sortOrder?: number }) {
  return (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER);
}

export function englishDate(date: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
}
