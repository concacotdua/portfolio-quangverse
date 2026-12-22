import { Suspense, lazy, useEffect, useState, useTransition } from 'react';
import type { Lang } from './data/profile';
import { useScrollStory } from './hooks/useScrollStory';
import { ScrollProgressHUD } from './components/bespoke/ScrollProgressHUD';
import { Navbar } from './sections/Navbar';
import { HeroSection } from './sections/HeroSection';
import { ExperienceSection } from './sections/ExperienceSection';

// Lazy-load heavy 3D WebGL canvas, custom cursor, and below-the-fold sections
const CustomCursor = lazy(() =>
  import('./components/bespoke/CustomCursor').then((m) => ({ default: m.CustomCursor })),
);
const ProjectsSection = lazy(() =>
  import('./sections/ProjectsSection').then((m) => ({ default: m.ProjectsSection })),
);
const SkillsSection = lazy(() =>
  import('./sections/SkillsSection').then((m) => ({ default: m.SkillsSection })),
);
const FooterSection = lazy(() =>
  import('./sections/FooterSection').then((m) => ({ default: m.FooterSection })),
);

import type { View } from './reader/routes';
const Reader = lazy(() => import('./reader/Reader'));
const Journal = lazy(() => import('./journal/Journal'));
export const loadIndex = () => import('./journal/index');
export default function App({
  view = 'home',
  lang = 'vi',
  slug = '',
  data,
}: {
  view?: View;
  lang?: Lang;
  slug?: string;
  data?: import('./journal/model').Published;
}) {
  if (view === 'journal')
    return (
      <Suspense>
        <Journal lang={lang} slug={slug} data={data} />
      </Suspense>
    );
  if (view !== 'home')
    return (
      <Suspense>
        <Reader view={view} resume={data?.resume} />
      </Suspense>
    );
  return <Story />;
}
function Story() {
  const [lang, setLang] = useState<Lang>('vi');
  const [, startTransition] = useTransition();
  const [mountEnhancements, setMountEnhancements] = useState(false);
  const { activeChapter, scrollTo } = useScrollStory();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Defer CustomCursor until after initial hero paint for fast LCP
  useEffect(() => {
    if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => setMountEnhancements(true), { timeout: 600 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setMountEnhancements(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(location.search).get('lang') === 'en') setLang('en');
  }, []);
  const handleLangChange = (nextLang: Lang) => {
    startTransition(() => {
      setLang(nextLang);
    });
  };

  return (
    <div className="relative min-h-screen bg-paper text-zinc-100">
      <div
        id="story-background"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />

      {/* Subtle radial vignette to keep editorial copy crisp over 3D */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] story-shade" />

      {/* Deferred Desktop Custom Magnetic Cursor */}
      {mountEnhancements && (
        <Suspense fallback={null}>
          <CustomCursor />
        </Suspense>
      )}

      {/* Fixed Telemetry Chapter HUD */}
      <ScrollProgressHUD lang={lang} activeChapter={activeChapter} onSelectChapter={scrollTo} />

      <Navbar
        lang={lang}
        onLangChange={handleLangChange}
        activeChapter={activeChapter}
        onNavigate={scrollTo}
      />

      <main className="relative z-10">
        <HeroSection lang={lang} onExplore={() => scrollTo('experience')} />
        <div className="journey-copy">
          <ExperienceSection lang={lang} />
          <Suspense fallback={<div id="projects" className="min-h-[600px]" />}>
            <ProjectsSection lang={lang} />
          </Suspense>
          <Suspense fallback={<div id="skills" className="min-h-[520px]" />}>
            <SkillsSection lang={lang} />
          </Suspense>
        </div>
      </main>

      <div className="journey-copy relative z-10">
        <Suspense fallback={<div id="contact" className="min-h-[360px]" />}>
          <FooterSection lang={lang} />
        </Suspense>
      </div>
    </div>
  );
}
