import { Suspense, lazy, useEffect, useState, useTransition } from 'react';
import { MotionConfig } from 'motion/react';
import type { Lang } from './data/profile';
import { useScrollStory } from './hooks/useScrollStory';
import { ScrollProgressHUD } from './components/bespoke/ScrollProgressHUD';
import { Navbar } from './sections/Navbar';
import { HeroSection } from './sections/HeroSection';
import { ExperienceSection } from './sections/ExperienceSection';

// Lazy-load heavy 3D WebGL canvas, custom cursor, and below-the-fold sections
const StoryCanvas = lazy(() =>
  import('./components/three/StoryCanvas').then((m) => ({ default: m.StoryCanvas }))
);
const CustomCursor = lazy(() =>
  import('./components/bespoke/CustomCursor').then((m) => ({ default: m.CustomCursor }))
);
const ProjectsSection = lazy(() =>
  import('./sections/ProjectsSection').then((m) => ({ default: m.ProjectsSection }))
);
const SkillsSection = lazy(() =>
  import('./sections/SkillsSection').then((m) => ({ default: m.SkillsSection }))
);
const FooterSection = lazy(() =>
  import('./sections/FooterSection').then((m) => ({ default: m.FooterSection }))
);

export default function App() {
  const [lang, setLang] = useState<Lang>('vi');
  const [, startTransition] = useTransition();
  const [mountEnhancements, setMountEnhancements] = useState(false);
  const [backdrop,setBackdrop] = useState(false);
  useEffect(()=>{
    const query = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    const sync = () => setBackdrop(query.matches);
    sync();
    query.addEventListener('change',sync);
    return ()=>query.removeEventListener('change',sync);
  },[]);
  const { activeChapter, scrollTo } = useScrollStory();

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Defer WebGL StoryCanvas & CustomCursor until after initial hero paint for fast LCP
  useEffect(() => {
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

  const handleLangChange = (nextLang: Lang) => {
    startTransition(() => {
      setLang(nextLang);
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#07090e] text-zinc-100">
        {/* Deferred Fixed 5-Act 3D Scrollytelling Canvas */}
        {mountEnhancements && backdrop && (
          <Suspense fallback={null}>
            <StoryCanvas className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
          </Suspense>
        )}

        {/* Subtle radial vignette to keep editorial copy crisp over 3D */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(7,9,14,0.55)_75%,rgba(7,9,14,0.88)_100%)]"
        />

        {/* Deferred Desktop Custom Magnetic Cursor */}
        {mountEnhancements && (
          <Suspense fallback={null}>
            <CustomCursor />
          </Suspense>
        )}

        {/* Fixed Telemetry Chapter HUD */}
        <ScrollProgressHUD
          lang={lang}
          activeChapter={activeChapter}
          onSelectChapter={scrollTo}
        />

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
    </MotionConfig>
  );
}
