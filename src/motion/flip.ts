import { isMotionAllowed, SILKY_EASE } from './engine';

/**
 * First-Last-Invert-Play (FLIP) layout transition with silky cubic easing.
 */
export function animateFlip(container: HTMLElement, mutateDom: () => void): void {
  if (!isMotionAllowed()) {
    mutateDom();
    return;
  }

  const beforeRects = new Map<string, DOMRect>();
  container.querySelectorAll<HTMLElement>('[data-flip-id]').forEach((el) => {
    const id = el.dataset.flipId;
    if (id) beforeRects.set(id, el.getBoundingClientRect());
  });

  mutateDom();

  const items = Array.from(container.querySelectorAll<HTMLElement>('[data-flip-id]'));
  items.forEach((el, index) => {
    const id = el.dataset.flipId;
    if (!id) return;
    const prev = beforeRects.get(id);
    const next = el.getBoundingClientRect();

    if (!prev) {
      el.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 12px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 340,
          delay: Math.min(index * 28, 140),
          easing: SILKY_EASE,
          fill: 'backwards',
        }
      );
      return;
    }

    const dx = prev.left - next.left;
    const dy = prev.top - next.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

    el.animate(
      [
        { transform: `translate3d(${dx}px, ${dy}px, 0)` },
        { transform: 'none' },
      ],
      {
        duration: 360,
        easing: SILKY_EASE,
      }
    );
  });
}
