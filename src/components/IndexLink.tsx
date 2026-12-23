import type { MouseEvent, PointerEvent } from 'react';
import './IndexLink.css';
import type { Lang } from '../data/profile';

const destination =
  import.meta.env.VITE_INDEX_URL || (import.meta.env.DEV ? 'http://127.0.0.1:4321' : '');

function resetMagnet(link: HTMLAnchorElement) {
  link.style.removeProperty('--portal-x');
  link.style.removeProperty('--portal-y');
}

function magnet(event: PointerEvent<HTMLAnchorElement>) {
  if (
    event.pointerType !== 'mouse' ||
    !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
      .matches
  )
    return;
  const link = event.currentTarget;
  const rect = link.getBoundingClientRect();
  link.style.setProperty(
    '--portal-x',
    ((event.clientX - rect.left - rect.width / 2) * 0.1).toFixed(1) + 'px',
  );
  link.style.setProperty(
    '--portal-y',
    ((event.clientY - rect.top - rect.height / 2) * 0.13).toFixed(1) + 'px',
  );
}

function switchSite(event: MouseEvent<HTMLAnchorElement>) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !document.body.animate
  )
    return;

  event.preventDefault();
  if (document.querySelector('.index-sheet')) return;
  const href = event.currentTarget.href;
  resetMagnet(event.currentTarget);

  const sheet = document.createElement('div');
  sheet.className = 'index-sheet';
  sheet.setAttribute('aria-hidden', 'true');
  document.body.append(sheet);

  const scene = document.querySelectorAll<HTMLElement>(
    '#story-background canvas, .journey-stage canvas, .quang-poster',
  );
  const fold = [...scene].map((layer) =>
    layer.animate(
      [
        { scale: 1, filter: 'blur(0px)', opacity: 1 },
        { scale: 0.89, filter: 'blur(7px)', opacity: 0.36 },
      ],
      { duration: 310, easing: 'cubic-bezier(.37,.02,.38,1)', fill: 'forwards' },
    ),
  );

  const wipe = sheet.animate([{ transform: 'translateY(103%)' }, { transform: 'translateY(0%)' }], {
    delay: 190,
    duration: 395,
    easing: 'cubic-bezier(.62,.05,.24,1)',
    fill: 'both',
  });

  function cleanUp() {
    fold.forEach((animation) => animation.cancel());
    wipe.cancel();
    sheet.remove();
  }
  window.addEventListener('pageshow', cleanUp, { once: true });
  void wipe.finished.then(() => location.assign(href)).catch(cleanUp);
}

export function IndexLink({ lang }: { lang: Lang }) {
  if (!destination) return null;
  const href = new URL(lang === 'vi' ? '/vi/?from=interactive' : '/?from=interactive', destination);
  return (
    <a
      className="index-link"
      href={href.href}
      onClick={switchSite}
      onPointerMove={magnet}
      onPointerLeave={(event) => resetMagnet(event.currentTarget)}
      aria-label={
        lang === 'vi'
          ? 'Mở hồ sơ chuyên môn Quang Index'
          : 'Enter Quang Index professional portfolio'
      }
    >
      <span className="index-medallion" aria-hidden="true">
        <span className="index-core" />
      </span>
      <span>Index</span>
      <span className="index-preview" aria-hidden="true">
        <span className="index-preview-page">
          <span className="index-preview-name">
            {lang === 'vi' ? 'Nguyễn Ngọc Quang' : 'Quang Nguyen'}
          </span>
          <i />
          <i />
          <i />
        </span>
        <span>Quang Index</span>
      </span>
    </a>
  );
}
