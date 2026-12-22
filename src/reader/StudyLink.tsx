import { url, type Study } from './routes';
import type { Lang } from '../data/profile';
export function StudyLink({ study, lang }: { study: Study; lang: Lang }) {
  return (
    <a
      className="my-3 inline-flex items-center gap-3 py-2 text-sm font-semibold text-emerald-300 hover:underline underline-offset-4"
      href={url(study, lang)}
    >
      {lang === 'vi'
        ? 'Xem kiến trúc và quyết định kỹ thuật'
        : 'Explore architecture and decisions'}{' '}
      <span aria-hidden>↗</span>
    </a>
  );
}
