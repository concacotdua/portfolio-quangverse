import { PROFILE, type Lang } from '../data/profile';
import { SkillPlate } from '../components/bespoke/SkillPlate';
import './skills.css';

export function SkillsSection({ lang }: { lang: Lang }) {
  const { education } = PROFILE;
  return (
    <section id="skills" className="relative py-14 sm:py-20" aria-labelledby="skills-heading">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="font-mono text-xs font-medium uppercase tracking-widest text-emerald-400">
          04 / {lang === 'vi' ? 'Kỹ thuật & học vấn' : 'Engineering & education'}
        </p>
        <h2 id="skills-heading" className="mt-2 mb-7 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {lang === 'vi' ? 'Năng lực kỹ thuật' : 'Technical stack'}
        </h2>
        <div className="skill-index">
          {PROFILE.skills.map((group, idx) => (
            <article key={group.id} className="skill-entry" data-domain={group.id}
              id={`skill-${idx}`} data-skill={idx}>
              <SkillPlate name={group.id} />
              <h3>{group.category[lang]}</h3>
              <dl>
                {group.rows.map(row => (
                  <div key={row.en}>
                    <dt>{row[lang]}</dt>
                    <dd>{row.tools.replaceAll(' · ', '\u00a0· ')}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
          <article className="skill-entry" data-domain="education">
            <SkillPlate name="education" />
            <h3>{education.degree[lang]}</h3>
            <div className="degree-copy">
              <p>{education.school[lang]}</p>
              <p className="mt-1 font-mono text-xs text-zinc-400">{education.period[lang]}</p>
              <p className="mt-3 text-zinc-300">{education.thesis[lang]}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
