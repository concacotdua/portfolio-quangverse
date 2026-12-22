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
const app = (
  <StrictMode>
    <App view={view} />
  </StrictMode>
);

if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
