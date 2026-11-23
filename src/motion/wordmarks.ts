import { isMotionAllowed, SPRING_EASE } from './engine';
import { playWordmarkSliceGlitch } from './glitch';
import type { IdentityId } from './identity';

export type WordmarkVariant = 'nav' | 'hero';

/**
 * Handcrafted BOLD 2-unit-thick ALL-CAPS Minecraft Title-Screen Voxel Bitmap (6x7 / 7x7).
 * Chunky stone-white face + crisp emerald "18" + deep 3D block extrusion (authentic MC logo weight).
 */
const PIXEL_FONT: Record<string, string[]> = {
  C: ['011111', '111111', '110000', '110000', '110000', '111111', '011111'],
  U: ['110011', '110011', '110011', '110011', '110011', '111111', '011110'],
  N: ['1100011', '1110011', '1111011', '1101111', '1100111', '1100011', '1100011'],
  M: ['1100011', '1110111', '1111111', '1101011', '1100011', '1100011', '1100011'],
  I: ['111111', '001100', '001100', '001100', '001100', '001100', '111111'],
  '1': ['00110', '01110', '11110', '00110', '00110', '00110', '11111'],
  '8': ['011110', '110011', '110011', '011110', '110011', '110011', '011110'],
};

function buildMinecraftWordmarkSvg(variant: WordmarkVariant): string {
  const letters = ['C', 'U', 'N', 'M', 'I', 'N', '1', '8'];
  const cell = 5;
  const gap = 1.4 * cell;
  const extrude = 6;

  let cursorX = 4;
  const placements: Array<{ ch: string; x: number; grid: string[]; isNum: boolean }> = [];
  letters.forEach((ch, idx) => {
    const grid = PIXEL_FONT[ch];
    if (!grid) return;
    if (idx === 6) cursorX += cell * 1.4; // clean gap before "18"
    placements.push({ ch, x: cursorX, grid, isNum: ch === '1' || ch === '8' });
    cursorX += grid[0].length * cell + gap;
  });

  const vbW = Math.ceil(cursorX + 4);
  const vbH = 7 * cell + extrude + 8;

  let outlineRects = '';
  let depthRects = '';
  let faceRects = '';
  let hiRects = '';

  for (const { x: baseX, grid, isNum } of placements) {
    const baseY = 3;
    // Authentic Minecraft title look: bright stone-white main letters + crisp emerald 18
    const faceFill = isNum ? '#4ade59' : '#eef4ee';
    const hiFill = isNum ? '#a6ffb0' : '#ffffff';
    const depthFill = isNum ? '#156122' : '#435246';

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] !== '1') continue;
        const x = Math.round(baseX + c * cell);
        const y = baseY + r * cell;
        outlineRects += `<rect x="${x - 2}" y="${y - 2}" width="${cell + 4}" height="${cell + 4 + extrude}" fill="#141815"/>`;
        depthRects += `<rect x="${x}" y="${y + extrude}" width="${cell}" height="${cell}" fill="${depthFill}"/>`;
        faceRects += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${faceFill}"/>`;
        if (r === 0 || grid[r - 1][c] !== '1') {
          hiRects += `<rect x="${x}" y="${y}" width="${cell}" height="2" fill="${hiFill}"/>`;
        }
      }
    }
  }

  const cls = variant === 'hero' ? 'wm-mc-svg is-hero' : 'wm-mc-svg is-nav';
  return `<svg class="${cls}" viewBox="0 0 ${vbW} ${vbH}" role="img" aria-label="CunMin18" shape-rendering="crispEdges">${outlineRects}${depthRects}${faceRects}${hiRects}</svg>`;
}

/**
 * Handcrafted angular chamfered cyber-display SVG wordmark for NurlMe
 * (deep sapphire shadow + crisp ice-white body + cyan highlight + razor horizontal scan-slit).
 */
function buildNurlMeWordmarkSvg(variant: WordmarkVariant): string {
  const cls = variant === 'hero' ? 'wm-nm-svg is-hero' : 'wm-nm-svg is-nav';
  const glyphs = `
    <!-- N -->
    <polygon points="4,46 4,4 14,4 32,30 32,4 42,4 42,46 32,46 14,20 14,46" />
    <!-- U -->
    <polygon points="52,4 62,4 62,36 74,36 74,4 84,4 84,40 78,46 58,46 52,40" />
    <!-- R -->
    <path d="M94,4 H122 L128,10 V24 L122,30 H114 L129,46 H116 L104,31 V46 H94 Z M104,12 V22 H116 L118,20 V14 L116,12 Z" fill-rule="evenodd" />
    <!-- L -->
    <polygon points="138,4 148,4 148,36 168,36 168,46 138,46" />
  `;
  const glyphsMe = `
    <!-- M -->
    <polygon points="178,46 178,4 190,4 202,24 214,4 226,4 226,46 216,46 216,20 205,37 199,37 188,20 188,46" />
    <!-- E -->
    <polygon points="236,4 268,4 268,13 246,13 246,20 264,20 264,29 246,29 246,37 268,37 268,46 236,46" />
  `;
  return `
    <svg class="${cls}" viewBox="0 0 276 54" role="img" aria-label="NurlMe">
      <defs>
        <clipPath id="nmTop_${variant}"><rect x="0" y="0" width="276" height="25" /></clipPath>
        <clipPath id="nmBot_${variant}"><rect x="0" y="27" width="276" height="27" /></clipPath>
      </defs>
      <g class="wm-nm-shadow" transform="translate(4,4)">${glyphs}${glyphsMe}</g>
      <g class="wm-nm-top" clip-path="url(#nmTop_${variant})">
        <g class="wm-nm-main">${glyphs}</g>
        <g class="wm-nm-accent">${glyphsMe}</g>
      </g>
      <g class="wm-nm-bot" clip-path="url(#nmBot_${variant})">
        <g class="wm-nm-main">${glyphs}</g>
        <g class="wm-nm-accent">${glyphsMe}</g>
      </g>
    </svg>
  `;
}

/**
 * Renders 4 distinct interactive artistic wordmarks (pure flat colors, zero gradients/blur):
 * 1. LynnHMa  - Macaron movable-type split lettering with bouncy character hover
 * 2. LynnH    - Architectural geometric stencil stamp with diagonal slash & drafting ticks
 * 3. NurlMe   - Deep-blue pixel-cyber offset layered wordmark with slice + decode burst
 * 4. CunMin18 - Handcrafted 3D extruded Minecraft blocky voxel SVG wordmark
 */
export function renderWordmark(
  host: HTMLElement | null,
  identity: IdentityId,
  variant: WordmarkVariant,
  prevIdentity?: IdentityId
): void {
  if (!host) return;

  host.dataset.identity = identity;
  host.dataset.variant = variant;
  host.setAttribute('aria-label', identity);

  if (identity === 'LynnHMa') {
    const mainChars = Array.from('LynnH')
      .map((ch, i) => `<span class="wm-char" style="--i:${i}" aria-hidden="true">${ch}</span>`)
      .join('');
    const tailChars = Array.from('Ma')
      .map((ch, i) => `<span class="wm-char wm-tail-char" style="--i:${i + 5}" aria-hidden="true">${ch}</span>`)
      .join('');
    host.innerHTML = `
      <span class="wm wm-lynnhma wm-${variant}">
        <span class="wm-main">${mainChars}</span><span class="wm-tail">${tailChars}<i class="wm-dot" aria-hidden="true"></i></span>
      </span>
    `;
  } else if (identity === 'LynnH') {
    const showCollapse = prevIdentity === 'LynnHMa' && isMotionAllowed();
    host.innerHTML = `
      <span class="wm wm-lynnh wm-${variant}">
        <span class="wm-lh-slash" aria-hidden="true"></span>
        <span class="wm-lh-body">
          <span class="wm-lh-lynn">LYNN</span><span class="wm-lh-h">H</span>
        </span>
        ${showCollapse ? '<span class="wm-shrinking-ma" aria-hidden="true">MA</span>' : ''}
        <span class="wm-lh-tag" aria-hidden="true">02</span>
      </span>
    `;
    const shrinking = host.querySelector<HTMLElement>('.wm-shrinking-ma');
    if (shrinking) {
      shrinking.animate(
        [
          { width: `${shrinking.scrollWidth || 36}px`, opacity: 1, transform: 'scaleX(1)' },
          { width: '0px', opacity: 0, transform: 'scaleX(0)' },
        ],
        { duration: 240, easing: SPRING_EASE, fill: 'forwards' }
      ).finished.then(() => shrinking.remove()).catch(() => {});
    }
  } else if (identity === 'NurlMe') {
    host.innerHTML = `
      <span class="wm wm-nurlme wm-${variant}">
        <span class="wm-nm-word">${buildNurlMeWordmarkSvg(variant)}</span>
      </span>
    `;
    if (prevIdentity && prevIdentity !== 'NurlMe') {
      playWordmarkSliceGlitch(host, 'NurlMe', 'medium');
    }
  } else {
    host.innerHTML = `
      <span class="wm wm-cunmin18 wm-${variant}">
        <span class="wm-mc-word">${buildMinecraftWordmarkSvg(variant)}</span>
      </span>
    `;
    if (prevIdentity && prevIdentity !== 'CunMin18') {
      playWordmarkSliceGlitch(host, 'CunMin18', 'heavy');
    }
  }

  // CunMin18 emerald pixel particle pop on hover (Hero variant)
  if (identity === 'CunMin18' && variant === 'hero') {
    const mcWrap = host.querySelector<HTMLElement>('.wm-cunmin18');
    if (mcWrap) {
      mcWrap.addEventListener('pointerenter', () => {
        if (!isMotionAllowed()) return;
        for (let i = 0; i < 4; i++) {
          const px = document.createElement('i');
          px.className = 'wm-mc-particle';
          px.style.left = `${14 + i * 24 + Math.round(Math.random() * 10)}%`;
          mcWrap.appendChild(px);
          px.animate(
            [
              { opacity: 1, transform: 'translateY(0) scale(1)' },
              { opacity: 0, transform: `translateY(${-20 - i * 5}px) scale(0.55)` },
            ],
            { duration: 420, easing: 'ease-out', fill: 'forwards' }
          ).finished.then(() => px.remove()).catch(() => {});
        }
      });
    }
  }
}
