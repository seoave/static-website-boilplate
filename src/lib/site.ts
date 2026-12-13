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

export const legalPages = [
  { slug: 'privacy', id: 'privacy', title: 'Privacy Policy', enabled: true },
  { slug: 'legal', id: 'notice', title: 'Legal Notice', enabled: settings.legal.noticeEnabled },
  { slug: 'cookies', id: 'cookies', title: 'Cookie Policy', enabled: settings.cookies.policyEnabled || settings.cookies.bannerEnabled },
  { slug: 'terms', id: 'terms', title: 'Terms', enabled: settings.legal.termsEnabled },
].filter(({ enabled }) => enabled);

export function compareOrder(a: { sortOrder?: number }, b: { sortOrder?: number }) {
  return (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER);
}

export function englishDate(date: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date));
}
