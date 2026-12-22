import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './fonts.css';
import './index.css';
import App from './App';

const root = document.getElementById('root')!;
import type { View } from './reader/routes';
const view = location.pathname.match(/^\/(recruiter|vuatho|igeo|giong)\/?$/)?.[1] as
  | View
  | undefined;
const journal = location.pathname.match(/^\/(en\/)?journal(?:\/([a-z0-9-]+))?\/?$/);
const payload = document.querySelector('#journal-data')?.textContent;
async function start() {
  let data = payload ? JSON.parse(payload) : undefined;
  if (import.meta.env.DEV && (view === 'recruiter' || journal)) {
    const qs = new URLSearchParams({
      format: journal ? 'page' : 'resume',
      slug: journal?.[2] || '',
      lang: journal?.[1] ? 'en' : 'vi',
    });
    const r = await fetch('/api/read?' + qs);
    if (!r.ok) throw Error('Unable to read local content');
    const value = await r.json();
    data = journal ? value : { resume: value };
  }
  const app = (
    <StrictMode>
      <App
        data={data}
        view={journal ? 'journal' : view}
        lang={journal?.[1] ? 'en' : 'vi'}
        slug={journal?.[2]}
      />
    </StrictMode>
  );

  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
void start();
