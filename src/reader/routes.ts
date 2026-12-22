import type { Lang } from '../data/profile';
export const studies = { vuatho: 'Vua Thợ Business', igeo: 'IGEO', giong: 'Gióng Runtime' };
export type Study = keyof typeof studies;
export type View = Study | 'recruiter' | 'home' | 'journal';
export function url(view: View, lang: Lang) {
  if (view === 'journal') return lang === 'vi' ? '/journal/' : '/en/journal/';
  return (view === 'home' ? '/' : '/' + view + '/') + (lang === 'en' ? '?lang=en' : '');
}
export const cv = (lang: Lang) => '/cv/Quang-Nguyen-' + lang.toUpperCase() + '.pdf';
