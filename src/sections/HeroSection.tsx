import { Suspense, lazy, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Mail, MapPin, Terminal } from 'lucide-react';
import { PROFILE, type Lang } from '../data/profile';
import { MagneticButton } from '../components/bespoke/MagneticButton';
import { TextReveal } from '../components/bespoke/TextReveal';

const MiniQuang = lazy(() =>
  import('../components/three/MiniQuang').then((m) => ({ default: m.MiniQuang })),
);

function HeroModel({ lang }: { lang: Lang }) {
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(() => setLoad(true), { timeout: 300 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setLoad(true), 32);
    return () => clearTimeout(id);
  }, []);
  const poster = (
    <div
      className="mx-auto aspect-[9/10] max-w-[242px] lg:max-w-none w-full mb-11"
      aria-hidden="true"
    />
  );
  return load ? (
    <Suspense fallback={poster}>
      <MiniQuang lang={lang} />
    </Suspense>
  ) : (
    poster
  );
}

interface HeroSectionProps {
  lang: Lang;
  onExplore?: () => void;
}

export function HeroSection({ lang, onExplore }: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative bg-gradient-to-r from-paper/80 to-paper/20 flex min-h-screen flex-col justify-center overflow-clip pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="lg:min-h-[510px]">
          <div className="grid items-center lg:gap-10 lg:grid-cols-[1fr_38%]">
            <div className="contents lg:block lg:max-w-3xl">
              {/* Act 01 + Availability Pill */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="mb-6 justify-self-start inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-1.5 backdrop-blur-md"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full motion-safe:animate-ping motion-safe:[animation-iteration-count:2] rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <span className="font-mono text-xs text-emerald-200">
                  01 / {lang === 'vi' ? 'KHỞI NGUỒN' : 'ORIGIN'} · {PROFILE.availability[lang]}
                </span>
              </motion.div>

              {/* Name & Role */}
              <div className="mb-3">
                <TextReveal
                  text={PROFILE.name}
                  className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-6xl"
                />
              </div>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="mb-2 lg:mb-6 flex flex-wrap items-center gap-2 font-mono text-sm font-medium text-emerald-300 sm:text-base"
              >
                <Terminal className="h-4 w-4 text-cyan-400" />
                <span>{PROFILE.role[lang]}</span>
                <span className="text-zinc-600">·</span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                  {PROFILE.location[lang]}
                </span>
              </motion.p>

              {/* Bio */}
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.25 }}
                className="mb-8 max-w-2xl text-base leading-relaxed text-zinc-200/90 sm:text-lg"
              >
                {PROFILE.bio[lang]}
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.35 }}
                className="flex flex-wrap items-center gap-3.5"
              >
                <MagneticButton
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-colors hover:bg-emerald-300"
                >
                  <span>{PROFILE.cta.viewProjects[lang]}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-zinc-950/50 px-6 py-3 text-sm font-medium text-zinc-100 backdrop-blur-md transition-colors hover:border-emerald-400/40 hover:bg-white/[0.08]"
                >
                  <Mail className="h-4 w-4 text-emerald-300" />
                  <span>{PROFILE.cta.contactMe[lang]}</span>
                </MagneticButton>
              </motion.div>
            </div>

            <div className="row-start-4 lg:row-auto">
              <HeroModel lang={lang} />
            </div>
          </div>
        </div>

        {/* Key Engineering Metrics Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mt-12 grid grid-cols-2 gap-3 sm:mt-14 lg:w-[58%] lg:gap-4"
        >
          {PROFILE.stats.map((stat) => (
            <div
              key={stat.value}
              className="rounded-2xl border border-white/[0.08] bg-zinc-950/55 p-4 backdrop-blur-xl transition-colors hover:border-emerald-400/30"
            >
              <div className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1 text-xs font-medium text-zinc-200 sm:text-sm">
                {stat.label[lang]}
              </div>
              {stat.sublabel && (
                <div className="mt-0.5 font-mono text-[11px] text-zinc-400">
                  {stat.sublabel[lang]}
                </div>
              )}
            </div>
          ))}
        </motion.div>

        {/* Scroll Cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.65 }}
          className="mt-10 flex justify-center lg:w-[58%] sm:mt-12"
        >
          <button
            type="button"
            onClick={onExplore}
            data-cursor="hover"
            className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/10 bg-zinc-950/50 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-zinc-400 backdrop-blur-md transition-colors hover:border-emerald-400/40 hover:text-emerald-300"
          >
            <span>
              {lang === 'vi' ? 'Cuộn để khám phá hành trình' : 'Scroll to explore the story'}
            </span>
            <ArrowDown className="h-3.5 w-3.5 motion-safe:animate-bounce motion-safe:[animation-iteration-count:2] text-emerald-400" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
