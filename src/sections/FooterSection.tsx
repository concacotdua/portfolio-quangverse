import { CopyEmail } from '../components/bespoke/CopyEmail';
import { Github, Mail, MapPin, Phone } from 'lucide-react';
import { PROFILE, type Lang } from '../data/profile';
import { MagneticButton } from '../components/bespoke/MagneticButton';

interface FooterSectionProps {
  lang: Lang;
}

export function FooterSection({ lang }: FooterSectionProps) {
  return (
    <footer id="contact" className="relative border-t border-white/[0.08] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-white/[0.1] bg-zinc-950/65 p-5 sm:p-8 backdrop-blur-xl lg:p-12">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-emerald-400">
            05 / {lang === 'vi' ? 'LIÊN HỆ' : 'CONTACT'}
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {lang === 'vi'
              ? 'Cùng xây dựng những sản phẩm web bền bỉ & tốc độ cao.'
              : "Let's build resilient, high-craft web & AI systems together."}
          </h2>
          <p className="mt-4 max-w-xl text-sm text-zinc-300 sm:text-base">
            {lang === 'vi'
              ? 'Luôn sẵn sàng trao đổi về vị trí Frontend Engineer, Product Engineer hoặc các dự án AI Systems / Rust.'
              : 'Always open to discussing Frontend Engineer, Product Engineer, or Rust / AI Systems opportunities.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <MagneticButton
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-6 max-[360px]:px-3 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-colors hover:bg-emerald-300"
            >
              <Mail className="h-4 w-4" />
              <span>{PROFILE.email}</span>
            </MagneticButton>

            <MagneticButton
              variant="secondary"
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 max-[360px]:px-3 py-3 text-sm font-medium text-zinc-100 transition-colors hover:border-emerald-400/40 hover:bg-white/[0.08]"
            >
              <Github className="h-4 w-4 text-emerald-300" />
              <span>{PROFILE.githubHandle}</span>
            </MagneticButton>
            <CopyEmail lang={lang} />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-6 font-mono text-xs text-zinc-400">
            <a
              href={`tel:${PROFILE.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-emerald-300"
            >
              <Phone className="h-3.5 w-3.5 text-zinc-500" />
              <span>{PROFILE.phone}</span>
            </a>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-zinc-500" />
              <span>{PROFILE.location[lang]}</span>
            </span>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-zinc-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}.{' '}
            {lang === 'vi' ? 'Xây dựng với' : 'Built with'} React 19, Three.js & Lenis.
          </p>
          <p className="font-mono text-[11px]">
            {lang === 'vi'
              ? 'Thiết kế theo tinh thần Swiss Grid & Web GIS'
              : 'Swiss Grid & Web GIS Craft'}
          </p>
        </div>
        <nav aria-label={lang === 'vi' ? 'Thông tin pháp lý' : 'Legal'}
          className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-zinc-400 sm:justify-start">
          {[
            [lang === 'vi' ? '/privacy.html' : '/privacy.html#en', 'Quyền riêng tư', 'Privacy policy'],
            ['/assets-license.txt', 'Linh vật & GLB', 'Mascots & GLBs'],
            ['/source-license.txt', 'Mã nguồn MIT', 'MIT source license'],
            ['/third-party-notices.txt', 'Giấy phép bên thứ ba', 'Third-party notices'],
          ].map(([href, vi, en]) => (
            <a key={href} href={href} className="py-3 underline-offset-4 hover:underline focus-visible:underline">
              {lang === 'vi' ? vi : en}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
