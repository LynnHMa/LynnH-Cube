import { isMotionAllowed, SILKY_EASE } from './engine';

/**
 * Silky spatial wave reveal using pure opacity + translate3d.
 * Intentionally avoids clip-path so hard offset box-shadows glide in smoothly without popping at animation end.
 */
export function playSpatialWave(root: HTMLElement): void {
  const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (targets.length === 0) return;

  if (!isMotionAllowed()) {
    for (const el of targets) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.dataset.revealed = 'true';
    }
    return;
  }

  const vh = Math.max(window.innerHeight, 1);
  const vw = Math.max(window.innerWidth, 1);

  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.top >= vh * 0.98) continue;

    el.dataset.revealed = 'true';
    const order = Math.min(1, Math.max(0, (rect.top / vh) * 0.65 + (rect.left / vw) * 0.35));
    const delay = Math.round(20 + order * 150);

    el.animate(
      [
        {
          opacity: 0,
          transform: 'translate3d(0, 14px, 0)',
        },
        {
          opacity: 1,
          transform: 'none',
        },
      ],
      {
        duration: 420,
        delay,
        easing: SILKY_EASE,
        fill: 'backwards',
      }
    );
  }
}

export function observeScrollReveals(root: HTMLElement): () => void {
  const unrevealed = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
    (el) => el.dataset.revealed !== 'true'
  );
  if (unrevealed.length === 0) return () => {};

  if (!isMotionAllowed() || typeof IntersectionObserver === 'undefined') {
    for (const el of unrevealed) {
      el.style.opacity = '1';
      el.dataset.revealed = 'true';
    }
    return () => {};
  }

  for (const el of unrevealed) {
    el.style.opacity = '0';
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target as HTMLElement;
        target.dataset.revealed = 'true';
        target.style.opacity = '1';
        if (isMotionAllowed()) {
          target.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 14px, 0)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 400, easing: SILKY_EASE, fill: 'both' }
          );
        }
        io.unobserve(target);
      }
    },
    { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
  );

  for (const el of unrevealed) io.observe(el);
  return () => io.disconnect();
}
