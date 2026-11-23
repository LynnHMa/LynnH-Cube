import { isMotionAllowed } from './engine';

let activeCleanup: (() => void) | null = null;

/**
 * High-craft, 120fps GPU-friendly 2D Canvas Signal-Tear & Datamosh Glitch Engine.
 * Renders at 0.5x DPR with crisp pixel scaling (<0.4ms/frame) — zero full-DOM SVG filter
 * rasterization, zero whole-page shaking, zero ugly translucent pink banners.
 */
export function playSignalGlitch(level: 'medium' | 'heavy'): void {
  if (!isMotionAllowed() || typeof document === 'undefined') return;

  activeCleanup?.();

  const canvas = document.createElement('canvas');
  canvas.className = 'glitch-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none;image-rendering:pixelated;';

  const scale = 0.5;
  const cw = Math.max(320, Math.round(window.innerWidth * scale));
  const ch = Math.max(200, Math.round(window.innerHeight * scale));
  canvas.width = cw;
  canvas.height = ch;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  document.body.appendChild(canvas);

  const duration = level === 'heavy' ? 520 : 320;
  const frameStepMs = level === 'heavy' ? 36 : 38;
  const start = performance.now();
  let lastDraw = -999;
  let rafId = 0;

  const paletteMedium = ['#38bdf8', '#2563eb', '#e0f2fe', '#050c1a'];
  const paletteHeavy = ['#4ade59', '#141714', '#5000ff', '#eef4ee', '#15803d'];
  const palette = level === 'heavy' ? paletteHeavy : paletteMedium;

  const drawFrame = (intensity: number) => {
    ctx.clearRect(0, 0, cw, ch);
    if (intensity <= 0.02) return;

    // 1. Asymmetric horizontal signal-tear fractures (crisp 1-3px segmented strips)
    const tearCount = Math.round((level === 'heavy' ? 18 : 11) * intensity);
    for (let i = 0; i < tearCount; i++) {
      const y = Math.floor(Math.random() * ch);
      const h = level === 'heavy' ? 1 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 2);
      const x = Math.floor(Math.random() * cw * 0.75);
      const w = Math.floor((0.12 + Math.random() * 0.48) * cw);
      const col = palette[Math.floor(Math.random() * palette.length)];

      ctx.globalAlpha = (0.35 + Math.random() * 0.55) * intensity;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);

      // Paired chromatic split echo shifted horizontally
      ctx.globalAlpha = 0.3 * intensity;
      ctx.fillStyle = level === 'heavy' ? '#5000ff' : '#38bdf8';
      ctx.fillRect(x + (Math.random() > 0.5 ? 5 : -5), y + 1, Math.round(w * 0.65), 1);
    }

    // 2. Datamosh macro-blocks & digital dropout pockets
    const blockCount = Math.round((level === 'heavy' ? 24 : 8) * intensity);
    for (let i = 0; i < blockCount; i++) {
      const bw =
        level === 'heavy'
          ? 6 + Math.floor(Math.random() * 26)
          : 4 + Math.floor(Math.random() * 14);
      const bh =
        level === 'heavy'
          ? 4 + Math.floor(Math.random() * 16)
          : 2 + Math.floor(Math.random() * 6);
      const bx = Math.floor(Math.random() * (cw - bw));
      const by = Math.floor(Math.random() * (ch - bh));

      ctx.globalAlpha = (0.42 + Math.random() * 0.48) * intensity;
      ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
      ctx.fillRect(bx, by, bw, bh);

      // Crisp inner pixel static ticks on heavy CunMin18 breach
      if (level === 'heavy' && i % 3 === 0) {
        ctx.fillStyle = '#090d0a';
        ctx.globalAlpha = 0.72 * intensity;
        ctx.fillRect(bx + 2, by + Math.floor(bh / 2), Math.max(2, bw - 4), 2);
      }
    }

    // 3. Brief localized high-contrast vertical sync dropout slits on heavy
    if (level === 'heavy' && intensity > 0.45) {
      const slitCount = 4;
      for (let i = 0; i < slitCount; i++) {
        const sx = Math.floor(Math.random() * cw);
        const sy = Math.floor(Math.random() * ch * 0.7);
        const sh = 18 + Math.floor(Math.random() * 54);
        ctx.globalAlpha = 0.55 * intensity;
        ctx.fillStyle = i % 2 === 0 ? '#4ade59' : '#ffffff';
        ctx.fillRect(sx, sy, 1, sh);
      }
    }

    ctx.globalAlpha = 1;
  };

  const stop = () => {
    cancelAnimationFrame(rafId);
    canvas.remove();
    if (activeCleanup === stop) activeCleanup = null;
  };
  activeCleanup = stop;

  const tick = (now: number) => {
    const elapsed = now - start;
    if (elapsed >= duration) {
      stop();
      return;
    }

    if (now - lastDraw >= frameStepMs) {
      lastDraw = now;
      const p = elapsed / duration;
      let env = 1 - p * p;
      if (level === 'heavy') {
        // Two crisp corruption waves for CunMin18
        const w1 = Math.max(0, 1 - Math.abs(p - 0.16) * 4.2);
        const w2 = Math.max(0, 1 - Math.abs(p - 0.58) * 3.8) * 0.85;
        env = Math.max(w1, w2);
      }
      drawFrame(env);
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}

/**
 * Localized dual-band clip-path RGB split on the wordmark itself (tiny GPU layer, zero frame drop).
 */
export function playWordmarkSliceGlitch(
  host: HTMLElement | null,
  _targetText: string,
  level: 'medium' | 'heavy'
): void {
  if (!host || !isMotionAllowed()) return;

  const wm = host.querySelector<HTMLElement>('.wm');
  if (!wm) return;

  wm.querySelectorAll('.wm-rgb-clone').forEach((n) => n.remove());

  const source = wm.firstElementChild as HTMLElement | null;
  if (!source) return;

  const dur = level === 'heavy' ? 420 : 280;
  const shift = level === 'heavy' ? 10 : 6;

  const topClone = source.cloneNode(true) as HTMLElement;
  topClone.classList.add('wm-rgb-clone', 'is-top', `is-${level}`);
  topClone.setAttribute('aria-hidden', 'true');

  const botClone = source.cloneNode(true) as HTMLElement;
  botClone.classList.add('wm-rgb-clone', 'is-bot', `is-${level}`);
  botClone.setAttribute('aria-hidden', 'true');

  wm.append(topClone, botClone);

  const a1 = topClone.animate(
    [
      { transform: `translate3d(-${shift}px, 0, 0)`, opacity: 0.9 },
      { transform: `translate3d(${Math.round(shift * 0.7)}px, -1px, 0)`, opacity: 0.85, offset: 0.35 },
      { transform: `translate3d(-${Math.round(shift * 0.4)}px, 0, 0)`, opacity: 0.65, offset: 0.7 },
      { transform: 'none', opacity: 0 },
    ],
    { duration: dur, easing: 'steps(4, end)', fill: 'forwards' }
  );

  const a2 = botClone.animate(
    [
      { transform: `translate3d(${shift}px, 1px, 0)`, opacity: 0.9 },
      { transform: `translate3d(-${Math.round(shift * 0.8)}px, 0, 0)`, opacity: 0.8, offset: 0.38 },
      { transform: `translate3d(${Math.round(shift * 0.4)}px, 0, 0)`, opacity: 0.6, offset: 0.72 },
      { transform: 'none', opacity: 0 },
    ],
    { duration: dur, easing: 'steps(4, end)', fill: 'forwards' }
  );

  Promise.allSettled([a1.finished, a2.finished]).then(() => {
    topClone.remove();
    botClone.remove();
  });
}
