const STORAGE_KEY = 'lynnhma_motion';
const reduceQuery = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

let userEnabled = typeof localStorage !== 'undefined'
  ? localStorage.getItem(STORAGE_KEY) !== 'off'
  : true;

const listeners = new Set<(allowed: boolean) => void>();

export const SPRING_EASE = 'cubic-bezier(0.2, 0.9, 0.25, 1)';
export const SMOOTH_EASE = 'cubic-bezier(0.22, 0.75, 0.22, 1)';
export const SILKY_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function isMotionAllowed(): boolean {
  return userEnabled && !(reduceQuery?.matches ?? false);
}

export function isUserMotionEnabled(): boolean {
  return userEnabled;
}

export function applyMotionClass(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('motion-disabled', !isMotionAllowed());
}

export function setMotionEnabled(enabled: boolean): void {
  userEnabled = Boolean(enabled);
  try {
    localStorage.setItem(STORAGE_KEY, userEnabled ? 'on' : 'off');
  } catch {
    // Ignore storage errors
  }
  applyMotionClass();
  const allowed = isMotionAllowed();
  for (const fn of listeners) fn(allowed);
}

export function onMotionChange(fn: (allowed: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

reduceQuery?.addEventListener('change', () => {
  applyMotionClass();
  const allowed = isMotionAllowed();
  for (const fn of listeners) fn(allowed);
});

interface MotionState {
  version: number;
  animations: Animation[];
}

const elementStates = new WeakMap<Element, MotionState>();

function getState(el: Element): MotionState {
  let state = elementStates.get(el);
  if (!state) {
    state = { version: 0, animations: [] };
    elementStates.set(el, state);
  }
  return state;
}

/**
 * Interruptible WAAPI animation with WeakMap version cancellation.
 */
export function springAnimate(
  el: HTMLElement | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions = {}
): Animation | null {
  if (!el || !isMotionAllowed() || typeof el.animate !== 'function') return null;
  const state = getState(el);
  state.version += 1;
  const ticket = state.version;
  for (const a of state.animations) a.cancel();
  state.animations = [];

  const anim = el.animate(keyframes, {
    duration: 280,
    easing: SPRING_EASE,
    fill: 'both',
    ...options,
  });
  state.animations.push(anim);
  anim.finished
    .then(() => {
      if (state.version === ticket) state.animations = [];
    })
    .catch(() => {});
  return anim;
}

/**
 * Slides a flat 2px horizontal underline rail under the active link/tab.
 */
export function moveUnderlineRail(
  container: HTMLElement | null,
  activeEl: HTMLElement | null,
  railEl: HTMLElement | null,
  immediate = false
): void {
  if (!container || !activeEl || !railEl) return;
  const x = activeEl.offsetLeft;
  const w = activeEl.offsetWidth;
  if (w <= 0) return;

  const targetTransform = `translate3d(${x}px, 0, 0)`;
  if (immediate || !isMotionAllowed() || railEl.style.opacity !== '1') {
    railEl.style.width = `${w}px`;
    railEl.style.transform = targetTransform;
    railEl.style.opacity = '1';
    return;
  }

  const cs = getComputedStyle(railEl);
  const fromWidth = cs.width;
  const fromTransform = cs.transform === 'none' ? targetTransform : cs.transform;

  railEl.style.opacity = '1';
  railEl.style.width = `${w}px`;
  railEl.style.transform = targetTransform;

  springAnimate(
    railEl,
    [
      { width: fromWidth, transform: fromTransform },
      { width: `${w}px`, transform: targetTransform },
    ],
    { duration: 280, fill: 'none' }
  );
}

/**
 * Slides a flat 2px vertical rail next to the active blog TOC heading.
 */
export function moveVerticalRail(
  activeEl: HTMLElement | null,
  railEl: HTMLElement | null,
  immediate = false
): void {
  if (!activeEl || !railEl) return;
  const y = activeEl.offsetTop;
  const h = activeEl.offsetHeight;
  if (h <= 0) return;

  const targetTransform = `translate3d(0, ${y}px, 0)`;
  if (immediate || !isMotionAllowed() || railEl.style.opacity !== '1') {
    railEl.style.height = `${h}px`;
    railEl.style.transform = targetTransform;
    railEl.style.opacity = '1';
    return;
  }

  const cs = getComputedStyle(railEl);
  const fromHeight = cs.height;
  const fromTransform = cs.transform === 'none' ? targetTransform : cs.transform;

  railEl.style.opacity = '1';
  railEl.style.height = `${h}px`;
  railEl.style.transform = targetTransform;

  springAnimate(
    railEl,
    [
      { height: fromHeight, transform: fromTransform },
      { height: `${h}px`, transform: targetTransform },
    ],
    { duration: 240, fill: 'none' }
  );
}

/**
 * Magnetic sliding flat highlight block across list rows on pointer hover.
 */
export function mountRowHighlight(
  listEl: HTMLElement | null,
  rowSelector: string,
  highlightEl: HTMLElement | null
): () => void {
  if (!listEl || !highlightEl) return () => {};
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  if (coarsePointer) return () => {};

  let activeRow: HTMLElement | null = null;

  const moveTo = (row: HTMLElement) => {
    const y = row.offsetTop;
    const h = row.offsetHeight;
    if (h <= 0) return;

    const targetTransform = `translate3d(0, ${y}px, 0)`;
    if (!isMotionAllowed() || highlightEl.style.opacity !== '1') {
      highlightEl.style.height = `${h}px`;
      highlightEl.style.transform = targetTransform;
      highlightEl.style.opacity = '1';
      return;
    }

    const cs = getComputedStyle(highlightEl);
    const fromTransform = cs.transform === 'none' ? targetTransform : cs.transform;
    const fromHeight = cs.height;

    highlightEl.style.opacity = '1';
    highlightEl.style.height = `${h}px`;
    highlightEl.style.transform = targetTransform;

    springAnimate(
      highlightEl,
      [
        { height: fromHeight, transform: fromTransform },
        { height: `${h}px`, transform: targetTransform },
      ],
      { duration: 220, fill: 'none' }
    );
  };

  const onMove = (e: PointerEvent) => {
    const row = (e.target as HTMLElement | null)?.closest<HTMLElement>(rowSelector);
    if (!row || !listEl.contains(row)) return;
    if (row === activeRow) return;
    activeRow = row;
    moveTo(row);
  };

  const onLeave = () => {
    activeRow = null;
    highlightEl.style.opacity = '0';
  };

  listEl.addEventListener('pointermove', onMove, { passive: true });
  listEl.addEventListener('pointerleave', onLeave, { passive: true });

  return () => {
    listEl.removeEventListener('pointermove', onMove);
    listEl.removeEventListener('pointerleave', onLeave);
  };
}

/**
 * Quiet micro-slide when updating the tech stack footnote line.
 */
export function animateFootnoteSwap(
  boxEl: HTMLElement | null,
  label: string,
  note: string
): void {
  if (!boxEl) return;
  boxEl.innerHTML = '';
  const nameEl = document.createElement('span');
  nameEl.className = 'tech-footnote-name';
  nameEl.textContent = label;
  const sep = document.createTextNode('— ');
  const textEl = document.createElement('span');
  textEl.textContent = note;
  boxEl.append(nameEl, sep, textEl);

  springAnimate(
    boxEl,
    [
      { opacity: 0.25, transform: 'translate3d(0, 6px, 0)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 200, easing: SMOOTH_EASE, fill: 'none' }
  );
}

const heightAnimations = new WeakMap<Element, Animation>();

/**
 * Interruptible height glide around any synchronous DOM mutation.
 * Preserves live mid-flight height cleanly without abrupt layout snapping.
 */
export function animateHeightTransition(
  el: HTMLElement | null,
  mutate: () => void,
  duration = 380
): void {
  if (!el) {
    mutate();
    return;
  }

  const running = heightAnimations.get(el);
  const beforeH = el.getBoundingClientRect().height;
  if (running) {
    running.cancel();
    heightAnimations.delete(el);
  }
  el.style.height = '';
  el.style.overflow = '';

  mutate();

  if (!isMotionAllowed() || typeof el.animate !== 'function') {
    return;
  }

  const afterH = el.getBoundingClientRect().height;
  if (Math.abs(afterH - beforeH) < 2) {
    return;
  }

  el.style.overflow = 'hidden';
  el.style.height = `${afterH}px`;

  const anim = el.animate(
    [{ height: `${beforeH}px` }, { height: `${afterH}px` }],
    { duration, easing: SILKY_EASE }
  );
  heightAnimations.set(el, anim);

  const cleanup = () => {
    if (heightAnimations.get(el) !== anim) return;
    heightAnimations.delete(el);
    el.style.height = '';
    el.style.overflow = '';
  };

  anim.finished.then(cleanup).catch(cleanup);
}
