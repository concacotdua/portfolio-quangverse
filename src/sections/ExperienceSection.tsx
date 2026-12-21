import { motion } from 'motion/react';
import { Briefcase } from 'lucide-react';
import { BusinessFlow } from '../components/bespoke/BusinessFlow';
import { PROFILE, type Lang } from '../data/profile';
import { SpotlightCard } from '../components/bespoke/SpotlightCard';

interface ExperienceSectionProps {
  lang: Lang;
}

export function ExperienceSection({ lang }: ExperienceSectionProps) {
  return (
    <section id="experience" className="relative py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Act 02 Swiss Section Header */}
        <div className="mb-12 flex flex-col gap-3 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div>
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-emerald-400">
                02 / {lang === 'vi' ? 'GIS → HỆ THỐNG PRODUCTION' : 'GIS → PRODUCTION SYSTEMS'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {lang === 'vi'
                  ? 'Từ bản đồ không gian số đến nền tảng B2B & E-Commerce'
                  : 'From Digital GIS Maps to Multi-Repo B2B & E-Commerce'}
              </h2>
            </div>
            <p className="mt-4 max-w-2xl text-sm text-zinc-300/80">
              {lang === 'vi'
                ? 'Từ số hóa bản đồ Web GIS tại IGEO đến kiến trúc Frontend đa repo, Technical SEO & QA tự động tại Vua Thợ.'
                : 'From physical GIS digitization at IGEO to multi-repo Frontend architecture, Technical SEO & automated QA at Vua Thợ.'}
            </p>
          </div>

        </div>

        {/* Timeline */}
        <div className="relative space-y-8 before:absolute before:top-4 before:bottom-4 before:left-[15px] before:hidden before:w-px before:bg-gradient-to-b before:from-emerald-400/50 before:via-cyan-400/20 before:to-transparent md:before:block">
          {[...PROFILE.experiences].reverse().map((exp, idx) => (
            <motion.div
              key={exp.id}
              data-stop={exp.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="relative md:pl-12"
            >
              {/* Timeline Node */}
              <div className="absolute top-6 left-0 hidden h-8 w-8 items-center justify-center rounded-full border border-emerald-400/40 bg-paper/90 text-emerald-300 shadow-lg shadow-emerald-500/10 backdrop-blur-md md:flex">
                <Briefcase className="h-3.5 w-3.5" />
              </div>

              <SpotlightCard className="rounded-2xl border border-white/[0.08] bg-zinc-950/60 p-6 backdrop-blur-xl sm:p-8">
                <div className="flex flex-col gap-3 border-b border-white/[0.06] pb-5 xl:flex-row xl:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                        {exp.company}
                      </h3>
                      <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
                        {exp.role[lang]}
                      </span>
                    </div>
                    {exp.progression && (
                      <p className="mt-1.5 font-mono text-xs text-zinc-400">
                        {exp.progression[lang]}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-xs font-medium text-cyan-300 sm:text-sm">
                    {exp.period[lang]}
                  </span>
                </div>

                {/* Tech Stack Chips */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {exp.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Domain Groups */}
                <div className="mt-6 space-y-6">
                  {exp.groups.map((group) => (
                    <div key={group.title.en} className="space-y-2.5">
                      <h4 className="text-sm font-semibold text-zinc-100 sm:text-base">
                        {group.title[lang]}
                      </h4>
                      {group.businessFlow && <BusinessFlow lang={lang} />}
                      <ul className="space-y-2">
                        {group.items.map((item, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-zinc-300/90"
                          >
                            <span aria-hidden="true" className="mt-[.75em] h-px w-2 shrink-0 bg-zinc-400" />
                            <span>{item[lang]}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
