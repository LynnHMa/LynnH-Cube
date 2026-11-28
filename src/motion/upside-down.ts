import { isMotionAllowed, SILKY_EASE } from './engine';

let upsideDown = false;
let activeFlipAnim: Animation | null = null;
const listeners = new Set<(active: boolean) => void>();

export function isUpsideDown(): boolean {
  return upsideDown;
}

function getHud(): HTMLElement | null {
  return document.getElementById('invertBumpHud');
}

function removeHud(): void {
  getHud()?.remove();
}

function showHud(bumpCount: number): void {
  let hud = getHud();
  if (!hud) {
    hud = document.createElement('div');
    hud.id = 'invertBumpHud';
    hud.className = 'invert-bump-hud';
    hud.setAttribute('aria-live', 'polite');
    document.body.appendChild(hud);
  }

  if (bumpCount >= 2) {
    hud.classList.add('is-breached');
    hud.innerHTML = `<span class="invert-hud-badge">[ ⇅ BOUNDARY BREACHED // ENTERING /ARCH ]</span>`;
  } else {
    hud.classList.remove('is-breached');
    hud.innerHTML = `<span class="invert-hud-badge">[ ⇅ BOUNDARY 1 / 2 · 再向下顶 1 下进入 /arch ]</span>`;
  }

  if (isMotionAllowed()) {
    hud.animate(
      [
        { opacity: 0.7, transform: 'translate3d(0, 6px, 0)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 180, easing: SILKY_EASE }
    );
  }
}

export function setUpsideDown(next: boolean, options?: { animate?: boolean }): void {
  if (upsideDown === next) return;

  if (activeFlipAnim) {
    activeFlipAnim.cancel();
    activeFlipAnim = null;
  }
  document.documentElement.classList.remove('is-flip-animating');

  upsideDown = next;
  document.body.classList.toggle('is-upside-down', upsideDown);

  if (!upsideDown) {
    removeHud();
  }

  window.scrollTo({ top: 0, behavior: 'auto' });

  const shouldAnimate = options?.animate ?? true;
  if (shouldAnimate && isMotionAllowed()) {
    const appEl = document.getElementById('app');
    if (appEl) {
      document.documentElement.classList.add('is-flip-animating');
      const frames: Keyframe[] = upsideDown
        ? [
            { transform: 'rotate(0deg) scale(1)', offset: 0 },
            { transform: 'rotate(90deg) scale(0.86)', offset: 0.45 },
            { transform: 'rotate(180deg) scale(1)', offset: 1 },
          ]
        : [
            { transform: 'rotate(180deg) scale(1)', offset: 0 },
            { transform: 'rotate(90deg) scale(0.86)', offset: 0.45 },
            { transform: 'rotate(0deg) scale(1)', offset: 1 },
          ];

      const anim = appEl.animate(frames, {
        duration: upsideDown ? 680 : 640,
        easing: SILKY_EASE,
      });
      activeFlipAnim = anim;

      const cleanup = () => {
        if (activeFlipAnim !== anim) return;
        activeFlipAnim = null;
        document.documentElement.classList.remove('is-flip-animating');
      };

      anim.finished.then(cleanup).catch(cleanup);
    }
  }

  for (const fn of listeners) fn(upsideDown);
}

export function toggleUpsideDown(): boolean {
  setUpsideDown(!upsideDown);
  return upsideDown;
}

export function onUpsideDownChange(fn: (active: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function initUpsideDownBreach(onBreach: () => void): () => void {
  let arrivedAtBottomAt = 0;
  let settledAtBottom = false;
  let settleTimer = 0;
  let lastWheelAt = 0;
  let prevDeltaY = 0;
  let bumpCount = 0;
  let lastBumpAt = 0;
  let resetTimer = 0;
  let breachTimer = 0;
  let touchStartY = 0;

  const isActive = () => upsideDown && document.body.dataset.realm === 'me';

  const atBottom = () =>
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

  const resetBumps = () => {
    window.clearTimeout(resetTimer);
    bumpCount = 0;
    lastBumpAt = 0;
    removeHud();
  };

  const resetAll = () => {
    window.clearTimeout(settleTimer);
    window.clearTimeout(breachTimer);
    arrivedAtBottomAt = 0;
    settledAtBottom = false;
    lastWheelAt = 0;
    prevDeltaY = 0;
    resetBumps();
  };

  const recordBump = () => {
    if (!isActive() || !atBottom()) return;
    const now = performance.now();
    lastBumpAt = now;
    bumpCount += 1;

    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      bumpCount = 0;
      removeHud();
    }, 3600);

    if (isMotionAllowed()) {
      const pageMain = document.getElementById('pageMain');
      pageMain?.animate(
        [
          { transform: 'translate3d(0, 16px, 0)' },
          { transform: 'none' },
        ],
        { duration: 220, easing: SILKY_EASE }
      );
    }

    showHud(bumpCount);

    if (bumpCount >= 2) {
      window.clearTimeout(resetTimer);
      window.clearTimeout(breachTimer);
      breachTimer = window.setTimeout(() => {
        resetAll();
        setUpsideDown(false, { animate: false });
        onBreach();
      }, 180);
    }
  };

  const onScroll = () => {
    if (!isActive()) {
      if (bumpCount > 0 || settledAtBottom) resetAll();
      return;
    }

    if (!atBottom()) {
      window.clearTimeout(settleTimer);
      arrivedAtBottomAt = 0;
      settledAtBottom = false;
      if (bumpCount > 0) resetBumps();
      return;
    }

    if (arrivedAtBottomAt === 0) {
      arrivedAtBottomAt = performance.now();
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        if (isActive() && atBottom()) {
          settledAtBottom = true;
        }
      }, 220);
    }
  };

  const onWheel = (e: WheelEvent) => {
    if (!isActive()) return;
    if (e.deltaY <= 10) return;

    const now = performance.now();
    const gap = now - lastWheelAt;
    const prev = prevDeltaY;
    lastWheelAt = now;
    prevDeltaY = e.deltaY;

    if (!atBottom()) return;

    if (!settledAtBottom) {
      if (arrivedAtBottomAt > 0 && now - arrivedAtBottomAt > 220 && gap > 160) {
        settledAtBottom = true;
      } else {
        return;
      }
    }

    const isDiscreteImpulse =
      (gap > 160 && now - lastBumpAt > 200) ||
      (now - lastBumpAt > 320 && e.deltaY > prev * 1.45 && e.deltaY > 18);

    if (isDiscreteImpulse) {
      recordBump();
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    if (!isActive() || !atBottom() || !settledAtBottom) {
      touchStartY = 0;
      return;
    }
    touchStartY = e.touches[0]?.clientY ?? 0;
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (!isActive() || !touchStartY || !atBottom() || !settledAtBottom) {
      touchStartY = 0;
      return;
    }
    const endY = e.changedTouches[0]?.clientY ?? touchStartY;
    const delta = touchStartY - endY;
    touchStartY = 0;
    if (delta > 36 && performance.now() - lastBumpAt > 200) {
      recordBump();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!isActive()) return;
    if (e.key === 'Escape' && !document.querySelector('.xlog-backdrop:not([hidden])')) {
      resetAll();
      setUpsideDown(false);
      return;
    }
    if (
      atBottom() &&
      !e.repeat &&
      (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ')
    ) {
      settledAtBottom = true;
      recordBump();
    }
  };

  const offState = onUpsideDownChange((active) => {
    if (!active) resetAll();
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('keydown', onKeyDown);

  return () => {
    resetAll();
    offState();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('keydown', onKeyDown);
  };
}
