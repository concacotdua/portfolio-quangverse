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
const app = (
  <StrictMode>
    <App
      data={payload ? JSON.parse(payload) : undefined}
      view={journal ? 'journal' : view}
      lang={journal?.[1] ? 'en' : 'vi'}
      slug={journal?.[2]}
    />
  </StrictMode>
);

if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
