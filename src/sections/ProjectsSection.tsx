import { usePosts } from '../journal/usePosts';
import { journalPath } from '../journal/index';
import { Footprint } from '../components/bespoke/Footprint';
import { StudyLink } from '../reader/StudyLink';
import { Reveal } from '../components/bespoke/Reveal';
import { ArrowUpRight, Cpu, GitPullRequest } from 'lucide-react';
import { PROFILE, type Lang } from '../data/profile';
import { SpotlightCard } from '../components/bespoke/SpotlightCard';
import { BenchmarkVisualizer } from '../components/bespoke/BenchmarkVisualizer';

interface ProjectsSectionProps {
  lang: Lang;
}

export function ProjectsSection({ lang }: ProjectsSectionProps) {
  const posts = usePosts(lang);
  const giongProject = PROFILE.projects.find((p) => p.hasBenchmark);
  const otherProjects = PROFILE.projects.filter((p) => !p.hasBenchmark);

  return (
    <section id="projects" className="relative py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Act 03 Swiss Section Header */}
        <div className="mb-12 flex flex-col gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-emerald-400">
                03 / {lang === 'vi' ? 'HỆ THỐNG RUST & AI AGENT' : 'SYSTEMS, RUST & AI AGENTS'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {lang === 'vi'
                  ? 'Hiệu năng lõi Rust & Điều phối AI Agent'
                  : 'Rust Core Performance & AI Agent Orchestration'}
              </h2>
            </div>
            <p className="mt-4 max-w-2xl text-sm text-zinc-300/80">
              {lang === 'vi'
                ? 'Đóng góp mã nguồn mở đo lường bằng benchmark thực tế và các hệ thống tự chủ end-to-end.'
                : 'Benchmarked open-source systems work and self-directed full-stack & AI engineering.'}
            </p>
          </div>
        </div>

        {/* Featured Gióng PR #500 Card with Interactive Benchmark Visualizer */}
        {giongProject && (
          <Reveal className="mb-6">
            <SpotlightCard
              spotlightColor="rgba(16, 185, 129, 0.16)"
              className="rounded-2xl border border-emerald-400/20 bg-zinc-950/65 p-4 backdrop-blur-xl sm:p-8"
            >
              <div className="grid gap-8 ">
                <div className="min-w-0">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
                    <GitPullRequest className="h-3.5 w-3.5" />
                    <span>{giongProject.badge[lang]}</span>
                    {giongProject.period && (
                      <>
                        <span className="text-emerald-500/50">·</span>
                        <span>{giongProject.period[lang]}</span>
                      </>
                    )}
                  </div>

                  <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {giongProject.title[lang]}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {giongProject.summary[lang]}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {giongProject.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-zinc-300/90">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                        <span>{h[lang]}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {giongProject.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <a
                    href={giongProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-emerald-300 transition-colors hover:text-emerald-200"
                  >
                    <span>{giongProject.repoLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="min-w-0">
                  <StudyLink lang={lang} study="giong" />
                  <BenchmarkVisualizer lang={lang} />
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        )}

        {/* Bento Grid for Remaining Projects */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          {otherProjects.map((project, idx) => (
            <Reveal key={project.id} delay={idx * 80} className="flex">
              <SpotlightCard className="flex w-full flex-col justify-between rounded-2xl border border-white/[0.08] bg-zinc-950/60 p-6 backdrop-blur-xl">
                <div>
                  <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] text-cyan-300">
                    <Cpu className="h-3 w-3" />
                    <span>{project.badge[lang]}</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-white">
                    {project.title[lang]}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-300/90">
                    {project.summary[lang]}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {project.highlights.map((h, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs leading-relaxed text-zinc-400"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400/70" />
                        <span>{h[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 border-t border-white/[0.06] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs font-medium text-zinc-200 transition-colors hover:text-emerald-300"
                  >
                    <span>{project.repoLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
        <Footprint lang={lang} />
        <div className="mt-16 bg-paper/95">
          <a
            href={journalPath(lang)}
            className="flex items-center justify-between border-b border-white/15 pb-4 font-display text-2xl font-bold"
          >
            Engineering Journal <span className="text-emerald-300">↗</span>
          </a>
          {posts.map((p, i) => (
            <a
              key={p.slug}
              href={journalPath(lang, p.slug)}
              className="flex items-baseline gap-4 border-b border-white/10 py-4 text-zinc-200 hover:text-emerald-300"
            >
              <span className="font-mono text-xs text-emerald-300">0{i + 1}</span>
              {p[lang].title}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
