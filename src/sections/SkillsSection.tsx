import { motion } from 'motion/react';
import { GraduationCap, Layers } from 'lucide-react';
import { PROFILE, type Lang } from '../data/profile';
import { SpotlightCard } from '../components/bespoke/SpotlightCard';
import { KineticMarquee } from '../components/bespoke/KineticMarquee';

interface SkillsSectionProps {
  lang: Lang;
}

const ACCENT_MAP: Record<string, { badge: string; dot: string; spotlight: string }> = {
  emerald: {
    badge: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-300',
    dot: 'bg-emerald-400',
    spotlight: 'rgba(16, 185, 129, 0.14)',
  },
  cyan: {
    badge: 'border-cyan-400/25 bg-cyan-500/10 text-cyan-300',
    dot: 'bg-cyan-400',
    spotlight: 'rgba(34, 211, 238, 0.14)',
  },
  violet: {
    badge: 'border-violet-400/25 bg-violet-500/10 text-violet-300',
    dot: 'bg-violet-400',
    spotlight: 'rgba(167, 139, 250, 0.14)',
  },
};

const MARQUEE_ROW_1 = [
  'TypeScript',
  'React 19',
  'Next.js 15',
  'Rust (Tokio · Axum)',
  'io_uring',
  'Node.js',
  'PostgreSQL',
  'pgvector',
  'MySQL',
  'Socket.IO',
];

const MARQUEE_ROW_2 = [
  'Technical SEO',
  'OpenAPI Codegen',
  'Playwright E2E',
  'Prometheus Metrics',
  'Web Vitals',
  'Model Context Protocol',
  'Three.js · WebGL',
  'Web GIS',
  'Docker',
  'FFmpeg',
];

export function SkillsSection({ lang }: SkillsSectionProps) {
  return (
    <section id="skills" className="relative py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Act 04 Swiss Section Header */}
        <div className="mb-10 flex flex-col gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-emerald-400">
                04 / {lang === 'vi' ? 'NĂNG LỰC KỸ THUẬT & HỌC VẤN' : 'CRAFT, STACK & EDUCATION'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {lang === 'vi'
                  ? 'Hệ sinh thái công nghệ & Nền tảng'
                  : 'Technical Stack & Foundation'}
              </h2>
            </div>
          </div>

        </div>
      </div>

      {/* Velocity-Reactive Kinetic Marquee */}
      <div className="mb-12 space-y-3 overflow-hidden">
        <KineticMarquee items={MARQUEE_ROW_1} />
        <KineticMarquee items={MARQUEE_ROW_2} reverse />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* 3-Column Skills Matrix */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          {PROFILE.skills.map((group, idx) => {
            const style = ACCENT_MAP[group.accent] ?? ACCENT_MAP.emerald;
            return (
              <motion.div
                key={group.id}
                id={`skill-${idx}`} data-skill={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="flex"
              >
                <SpotlightCard
                  spotlightColor={style.spotlight}
                  className="flex w-full flex-col rounded-2xl border border-white/[0.08] bg-zinc-950/60 p-6 backdrop-blur-xl"
                >
                  <div className="mb-5 flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${style.badge}`}
                    >
                      <Layers className="h-4 w-4" />
                    </span>
                    <h3 className="font-display text-lg font-bold text-white">
                      {group.category[lang]}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.06]"
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                        {skill}
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        {/* Education Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="mt-6"
        >
          <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-zinc-950/60 p-6 backdrop-blur-xl sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                    {PROFILE.education.school[lang]}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-emerald-300">
                    {PROFILE.education.degree[lang]}
                  </p>
                  <p className="mt-1.5 text-xs text-zinc-400 sm:text-sm">
                    {PROFILE.education.thesis[lang]}
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs font-medium text-cyan-300 sm:text-sm">
                {PROFILE.education.period[lang]}
              </span>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
