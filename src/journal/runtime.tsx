import { renderToString } from 'react-dom/server';
import { Suspense } from 'react';
import { posts, intro, journalPath } from './index';
import { essays } from './essays';
import Journal from './Journal';
import type { State, Published } from './model';
import type { Lang } from '../data/profile';
export { intro, journalPath };
export const seed: State = {
  version: 0,
  rows: posts.map((p, art) => {
    const body = essays[p.slug];
    const live = {
      ...p,
      art,
      vi: { ...p.vi, sections: body.vi },
      en: { ...p.en, sections: body.en },
      refs: body.refs,
    };
    return { id: p.slug, locked: true, live, draft: live };
  }),
};
export function render(lang: Lang, slug: string, data: Published) {
  return renderToString(
    <Suspense>
      <Journal lang={lang} slug={slug} data={data} />
    </Suspense>,
  );
}

import Reader from '../reader/Reader';
import type { Resume } from './model';
export function renderResume(resume: Resume) {
  return renderToString(
    <Suspense>
      <Reader view="recruiter" resume={resume} />
    </Suspense>,
  );
}
