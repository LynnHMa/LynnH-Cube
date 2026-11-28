import {
  getExperimentById,
  getExperimentFolders,
  type ExperimentDoc,
  type ExperimentSkin,
} from '../content/loader';
import type { IdentityFolderId } from '../data/site';
import { animateHeightTransition, isMotionAllowed, SILKY_EASE } from '../motion/engine';
import {
  clearUnlockedIdentitiesCookie,
  getCurrentIdentity,
  isIdentityUnlocked,
  subscribeIdentity,
} from '../motion/identity';
import { bindImageLightbox } from '../motion/lightbox';
import { withBase } from '../utils/paths';

function esc(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const CIPHER = '▓▒░█╳╱╲#_/<>01';

function scramble(len: number): string {
  let out = '';
  for (let i = 0; i < len; i++) out += CIPHER[Math.floor(Math.random() * CIPHER.length)];
  return out;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

const SKIN_BADGES: Record<ExperimentSkin, string> = {
  matrix: 'CORENYAN-MATRIX // SPECIMEN',
  nurl: 'SUBJECT I // ARCHIVE',
  block: 'BOOK & QUILL // LYNNH',
};

const DECODE_GLYPHS = '01<>/\\[]{}#*+=_';

const FOLDER_ICONS: Record<IdentityFolderId, string> = {
  LynnH: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><path d="M8 6L3 12l5 6M16 6l5 6-5 6M13.5 4.5l-3 15"/></svg>`,
  NurlMe: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a6 6 0 1 0 6 6"/></svg>`,
  CunMin18: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true"><polygon points="12,3 21,8 21,16 12,21 3,16 3,8"/><path d="M12 12L21 8M12 12L3 8M12 12v9"/></svg>`,
};

const ITEM_ICONS: Record<string, string> = {
  chat: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><path d="M3 4h14v9H9l-4 3v-3H3z"/><path d="M7 8.5h6"/></svg>`,
  shield: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><path d="M10 2.5l6.5 2.5v5c0 4-2.8 6.5-6.5 7.5-3.7-1-6.5-3.5-6.5-7.5V5z"/><path d="M7.2 10l2 2 3.8-4"/></svg>`,
  nodes: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><rect x="2.5" y="3" width="5" height="5"/><rect x="12.5" y="12" width="5" height="5"/><path d="M7.5 5.5H15V12"/></svg>`,
  bolt: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><path d="M11 2.5L4.5 11H10l-1 6.5L15.5 9H10z"/></svg>`,
  crown: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><path d="M3 15h14l1-8-4.5 3L10 4.5 6.5 10 2 7z"/></svg>`,
  swords: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><path d="M4 16L15.5 4.5M11.5 4.5h4v4M4 4.5L15.5 16"/></svg>`,
  math: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><path d="M4 6h5M6.5 3.5v5M11.5 6h5M4.5 14.5l4-4M8.5 14.5l-4-4M11.5 12h5M11.5 15h5"/></svg>`,
  globe: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3a10 10 0 0 1 0 14M10 3a10 10 0 0 0 0 14"/></svg>`,
  villager: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><rect x="4" y="3.5" width="12" height="13"/><path d="M7.5 8.5h1.5M11 8.5h1.5M9.5 10.5v3h1v-3"/></svg>`,
  server: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><rect x="3" y="3.5" width="14" height="5"/><rect x="3" y="11.5" width="14" height="5"/><path d="M6 6h2M6 14h2"/></svg>`,
  bread: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><path d="M3 11a7 5 0 0 1 14 0v4.5H3z"/><path d="M7.5 8.5l1.5 2M11.5 8.5l1.5 2"/></svg>`,
  video: `<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="square" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12"/><polygon points="8.5,7.5 13.5,10 8.5,12.5" fill="currentColor" stroke="none"/></svg>`,
};

export function mountExperimentsView(
  container: HTMLElement,
  onNavigate?: (href: string) => void
): () => void {
  let active: IdentityFolderId = 'LynnH';
  let activeLogKey: string | null = null;
  let isClosingLog = false;
  let returnToArch = new URLSearchParams(window.location.search).get('from') === 'arch';
  const decodeTimers = new Map<HTMLElement, number>();

  /** CoreNyan-Matrix style text decode: random glyphs resolve left-to-right into the real string. */
  function decodeText(el: HTMLElement, finalText: string, frames = 14, stepMs = 28): void {
    const prev = decodeTimers.get(el);
    if (prev !== undefined) window.clearInterval(prev);
    if (!isMotionAllowed()) {
      el.textContent = finalText;
      decodeTimers.delete(el);
      return;
    }
    const chars = Array.from(finalText);
    let frame = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / frames) * chars.length);
      el.textContent = chars
        .map((c, i) =>
          i < revealed || c === ' ' ? c : DECODE_GLYPHS[Math.floor(Math.random() * DECODE_GLYPHS.length)]
        )
        .join('');
      if (frame >= frames) {
        window.clearInterval(timer);
        decodeTimers.delete(el);
        el.textContent = finalText;
      }
    }, stepMs);
    decodeTimers.set(el, timer);
  }

  container.innerHTML = `
    <section class="xp" id="xpRoot" data-xp-persona="${getCurrentIdentity().toLowerCase()}">
      <!-- Persona-Specific Geometric Ambient Layer (Zero Marquee Text, Zero Meaningless Pulse Dots, Zero Cheesy Scanlines) -->
      <div class="xp-ambient" aria-hidden="true">
        <span class="xp-geo-slash g1"></span>
        <span class="xp-geo-slash g2"></span>
        <div class="xp-eclipse">
          <i class="xp-ec-outer"></i>
          <i class="xp-ec-inner"></i>
          <i class="xp-ec-sat"></i>
        </div>
        <span class="xp-ec-diamond d1"></span>
        <span class="xp-ec-diamond d2"></span>
        <span class="xp-reticle r1"></span>
        <span class="xp-reticle r2"></span>
        <span class="xp-voxel v1"></span>
        <span class="xp-voxel v2"></span>
        <span class="xp-voxel v3"></span>
        <span class="xp-voxel v4"></span>
      </div>

      <header class="xp-head">
        <div class="xp-title-wrap">
          <span class="xp-slashes" aria-hidden="true"><i class="is-blue"></i><i class="is-red"></i></span>
          <h1 class="xp-title">EXPERIMENTS</h1>
        </div>
        <p class="xp-meta" id="xpMeta"></p>
      </header>

      <div class="xp-stage" id="xpStage"></div>

      <p class="xp-foot" id="xpFoot"></p>

      <!-- Per-Identity Styled Full-Article LOG Overlay -->
      <div class="xlog-backdrop" id="xlogBackdrop" hidden>
        <article class="xlog-sheet" id="xlogSheet" role="dialog" aria-modal="true" aria-labelledby="xlogTitle"></article>
      </div>
    </section>
  `;

  const xpRoot = container.querySelector<HTMLElement>('#xpRoot')!;
  const stage = container.querySelector<HTMLElement>('#xpStage')!;
  const metaEl = container.querySelector<HTMLElement>('#xpMeta')!;
  const footEl = container.querySelector<HTMLElement>('#xpFoot')!;
  const titleEl = container.querySelector<HTMLElement>('.xp-title')!;
  const logBackdrop = container.querySelector<HTMLElement>('#xlogBackdrop')!;
  const logSheet = container.querySelector<HTMLElement>('#xlogSheet')!;

  const unlocked = (id: IdentityFolderId) => id === 'LynnH' || isIdentityUnlocked(id);

  function syncBodyWidth(): void {
    const w = stage.clientWidth;
    if (w > 400) {
      stage.style.setProperty('--xp-track-w', `${Math.max(360, w - 256)}px`);
    }
  }

  const folders = getExperimentFolders();

  function applyColumns(): void {
    syncBodyWidth();
    stage.style.gridTemplateColumns = folders.map((f) =>
      unlocked(f.id) && f.id === active ? '1fr' : '128px'
    ).join(' ');
  }

  function buildPanels(): void {
    stage.innerHTML = folders.map((f, idx) => {
      const open = unlocked(f.id);
      const isActive = open && f.id === active;
      const num = pad2(idx + 1);

      if (!open) {
        return `
          <article class="xp-panel is-locked" data-folder="${f.id}" aria-disabled="true">
            <div class="xp-strip" aria-hidden="true">
              <span class="xp-num">${num}</span>
              <span class="xp-vname" data-cipher="${f.label.length}">${scramble(f.label.length)}</span>
              <span class="xp-stream" data-cipher="9">${scramble(9)}</span>
              <span class="xp-lock">LOCKED</span>
            </div>
          </article>`;
      }

      return `
        <article class="xp-panel${isActive ? ' is-active' : ''}" data-folder="${f.id}">
          <button type="button" class="xp-strip" data-pick="${f.id}" aria-label="${f.label}">
            <span class="xp-strip-top">
              <span class="xp-num">${num}</span>
              <span class="xp-strip-icon">${FOLDER_ICONS[f.id]}</span>
            </span>
            <span class="xp-vname">${f.label}</span>
            <span class="xp-count">${pad2(f.items.length)}<small>LOGS</small></span>
          </button>

          <div class="xp-body">
            <div class="xp-body-head">
              <span class="xp-kicker">FOLDER ${num} / ${esc(f.subtitle)}</span>
              <div class="xp-name-row">
                <span class="xp-folder-icon">${FOLDER_ICONS[f.id]}</span>
                <h2 class="xp-name">${f.label}</h2>
              </div>
              ${
                f.portalHref && f.portalText
                  ? `<a class="xp-portal" href="${withBase(f.portalHref)}" data-link>${esc(f.portalText)}</a>`
                  : ''
              }
            </div>

            <ol class="xp-rows">
              ${f.items
                .map((it, i) => {
                  const icon = ITEM_ICONS[it.icon] ?? FOLDER_ICONS[f.id];
                  const hasPortal = Boolean(it.portalHref);
                  return `
                  <li class="xp-row${hasPortal ? ' xp-row--has-portal' : ''}"${it.skin ? ` data-skin="${it.skin}"` : ''}>
                    <button type="button" class="xp-row-main" data-open-log="${esc(it.id)}">
                      <span class="xp-row-icon" aria-hidden="true">${icon}</span>
                      <span class="xp-row-text">
                        <strong><i class="xp-row-no">${pad2(i + 1)}</i><span class="xp-row-title" data-text="${esc(it.title)}">${esc(it.title)}</span></strong>
                        <em>${esc(it.description)}</em>
                      </span>
                      <span class="xp-stamp">${esc(it.status)}</span>
                      <span class="xp-open-cue" aria-hidden="true">LOG ↗</span>
                    </button>
                    ${
                      it.portalHref
                        ? `<a class="xp-matrix-btn" href="${withBase(it.portalHref)}" data-link title="进入小可个人主页">${esc(it.portalLabel || 'MATRIX')} ↗</a>`
                        : ''
                    }
                  </li>`;
                })
                .join('')}
            </ol>
          </div>
        </article>`;
    }).join('');

    applyColumns();
  }

  function renderChrome(): void {
    const open = folders.filter((f) => unlocked(f.id));
    const items = open.reduce((n, f) => n + f.items.length, 0);
    metaEl.innerHTML = `<b>${pad2(open.length)}</b> / 03<span>·</span><b>${pad2(items)}</b> LOGS`;

    const resetBtn =
      open.length > 1
        ? `<button type="button" class="xp-reset-btn" id="xpResetUnlockBtn">RESTART</button>`
        : '';

    footEl.innerHTML = `<a href="${withBase('/me')}" data-link>← HOME</a>${resetBtn}`;
  }

  /**
   * Choreographed folder hand-off:
   * body parts slide in from the side the user came from, rows cascade in,
   * and the freshly collapsed strip lifts its label back into place.
   */
  function playPanelEnter(panel: HTMLElement | null, dir: 1 | -1): void {
    if (!panel || !isMotionAllowed()) return;
    const parts: HTMLElement[] = [
      ...panel.querySelectorAll<HTMLElement>('.xp-kicker, .xp-name-row, .xp-portal'),
    ];
    const rows = Array.from(panel.querySelectorAll<HTMLElement>('.xp-row'));
    const shift = 34 * dir;

    parts.forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: `translate3d(${shift}px, 0, 0)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 560, delay: 140 + i * 60, easing: SILKY_EASE, fill: 'backwards' }
      );
    });

    rows.forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: `translate3d(${shift}px, 10px, 0)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 600, delay: 220 + i * 70, easing: SILKY_EASE, fill: 'backwards' }
      );
    });
  }

  function playStripSettle(panel: HTMLElement | null): void {
    if (!panel || !isMotionAllowed()) return;
    panel.querySelectorAll<HTMLElement>('.xp-strip-top, .xp-vname, .xp-count').forEach((el, i) => {
      el.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 22px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 520, delay: 200 + i * 70, easing: SILKY_EASE, fill: 'backwards' }
      );
    });
  }

  function activate(id: IdentityFolderId): void {
    if (!unlocked(id) || id === active) return;
    syncBodyWidth();

    const fromIdx = folders.findIndex((f) => f.id === active);
    const toIdx = folders.findIndex((f) => f.id === id);
    const dir: 1 | -1 = toIdx > fromIdx ? 1 : -1;
    const prevPanel = stage.querySelector<HTMLElement>('.xp-panel.is-active');

    animateHeightTransition(
      stage,
      () => {
        prevPanel?.classList.remove('is-active');
        stage.querySelector(`.xp-panel[data-folder="${id}"]`)?.classList.add('is-active');
        active = id;
        applyColumns();
      },
      520
    );

    playPanelEnter(stage.querySelector<HTMLElement>(`.xp-panel[data-folder="${id}"]`), dir);
    playStripSettle(prevPanel);
  }

  function renderLogContent(log: ExperimentDoc): string {
    const badgeLabel = log.skin
      ? SKIN_BADGES[log.skin]
      : log.folder === 'LynnH'
        ? 'ENGINEERING LOG'
        : log.folder === 'NurlMe'
          ? 'TAPE ARCHIVE // REC'
          : 'BOOK & QUILL // MC LOG';

    const brandMark =
      log.skin === 'matrix'
        ? '<span class="xlog-cn-star" aria-hidden="true">✦</span>'
        : log.skin === 'nurl'
          ? '<span class="xlog-nm-glyph" aria-hidden="true">◎</span>'
          : log.skin === 'block'
            ? '<span class="xlog-slashes" aria-hidden="true"><i></i><i></i></span>'
            : '';

    const headInner =
      log.skin === 'nurl'
        ? `
          <div class="xlog-nm-head-row">
            <div class="xlog-nm-emblem" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="12" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3 3"/>
                <circle cx="16" cy="16" r="7" stroke="#93c5fd" stroke-width="1.6"/>
                <polygon points="16,2 18.2,4.2 16,6.4 13.8,4.2" fill="#38bdf8"/>
              </svg>
            </div>
            <span class="xlog-nm-stem" aria-hidden="true"></span>
            <div class="xlog-nm-head-text">
              <div class="xlog-submeta">
                <span>${esc(log.period)}</span>
                <span class="xlog-status">${esc(log.status)}</span>
              </div>
              <h2 id="xlogTitle">${esc(log.title)}</h2>
              <p class="xlog-lead">${esc(log.summary)}</p>
              <div class="xlog-tags">
                ${log.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}
              </div>
            </div>
          </div>`
        : `
          <div class="xlog-submeta">
            <span>${esc(log.period)}</span>
            <span class="xlog-status">${esc(log.status)}</span>
            ${
              log.skin === 'matrix'
                ? '<svg class="xlog-cn-ecg" width="92" height="18" viewBox="0 0 92 18" fill="none" aria-hidden="true"><polyline points="0,11 22,11 28,11 32,4 37,16 42,2 47,14 51,11 92,11" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="miter"/><circle cx="42" cy="2" r="2" fill="#6fb6f5"/></svg>'
                : ''
            }
          </div>
          <h2 id="xlogTitle">${esc(log.title)}</h2>
          <p class="xlog-lead">${esc(log.summary)}</p>
          <div class="xlog-tags">
            ${log.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}
          </div>`;

    const scrollInner = `
      <div class="xlog-scroll">
        <header class="xlog-head${log.skin === 'nurl' ? ' xlog-head--nurl' : ''}">
          ${headInner}
        </header>

        ${
          log.headings.length >= 3
            ? `<nav class="xlog-toc" aria-label="章节跳转">
                <span class="xlog-toc-label">INDEX</span>
                <div class="xlog-toc-chips">
                  ${log.headings
                    .map(
                      (h, idx) =>
                        `<button type="button" class="xlog-toc-chip${idx === 0 ? ' is-active' : ''}" data-jump-heading="${esc(h.id)}">${esc(h.text)}</button>`
                    )
                    .join('')}
                </div>
              </nav>`
            : ''
        }

        <div class="xlog-body">
          ${log.html}
        </div>

        <footer class="xlog-foot">
          <span>IDENTITY // ${log.folder}</span>
          <div class="xlog-foot-actions">
            ${
              log.link
                ? `<a class="xlog-ext" href="${log.link}" target="_blank" rel="noopener noreferrer">查看 GitHub 仓库 ↗</a>`
                : ''
            }
            <button type="button" class="xlog-top-btn" data-scroll-top-log title="回到顶部">↑ TOP</button>
            <button type="button" class="xlog-done-btn" data-close-log>${returnToArch ? '返回 /arch' : '合上日志'}</button>
          </div>
        </footer>
      </div>`;

    return `
      <div class="xlog-topbar">
        <div class="xlog-meta-left">
          ${brandMark}
          <span class="xlog-code">${esc(log.code)}</span>
          <span class="xlog-kind">${badgeLabel}</span>
        </div>
        <div class="xlog-topbar-actions">
          ${
            log.portalHref
              ? `<a class="xlog-matrix-btn" href="${withBase(log.portalHref)}" data-link>${esc(log.portalLabel || 'MATRIX')} ↗</a>`
              : ''
          }
          <button type="button" class="xlog-close" id="xlogCloseBtn" aria-label="${returnToArch ? '关闭并返回 /arch' : '关闭日志'}">×</button>
        </div>
      </div>
      ${log.skin === 'block' ? '<div class="xlog-xpbar" aria-hidden="true"><i id="xlogXpFill"></i></div>' : ''}
      ${
        log.skin === 'matrix'
          ? `
            <div class="xlog-cn-shell">
              <div class="xlog-cn-scan" aria-hidden="true"></div>
              <span class="xlog-cn-corner tl" aria-hidden="true">+</span>
              <span class="xlog-cn-corner tr" aria-hidden="true">+</span>
              <span class="xlog-cn-corner bl" aria-hidden="true">+</span>
              <span class="xlog-cn-corner br" aria-hidden="true">+</span>
              <aside class="xlog-cn-ruler" aria-hidden="true">
                ${['00', '04', '08', '12', '16', '20', '24', '28'].map((t) => `<span class="xlog-cn-tick">${t}</span>`).join('')}
                <span class="xlog-cn-cursor" id="xlogCnCursor"></span>
              </aside>
              ${scrollInner}
            </div>`
          : scrollInner
      }
    `;
  }

  function syncLogQuery(id: string | null): void {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('log', id);
    else url.searchParams.delete('log');
    window.history.replaceState({}, '', url.pathname + url.search + url.hash);
  }

  function clearLogAnimations(): void {
    logBackdrop.getAnimations().forEach((a) => a.cancel());
    logSheet.getAnimations().forEach((a) => a.cancel());
  }

  function openLog(id: string, originEl?: HTMLElement | null): void {
    const log = getExperimentById(id);
    if (!log || !unlocked(log.folder)) return;

    if (log.folder !== active) {
      stage.querySelector('.xp-panel.is-active')?.classList.remove('is-active');
      stage.querySelector(`.xp-panel[data-folder="${log.folder}"]`)?.classList.add('is-active');
      active = log.folder;
      applyColumns();
    }

    // Cancel any leftover fill:forwards close animations so repeat opens never flash away
    isClosingLog = false;
    clearLogAnimations();

    activeLogKey = id;
    syncLogQuery(id);
    logBackdrop.dataset.identity = log.folder;
    logSheet.dataset.identity = log.folder;
    if (log.skin) {
      logBackdrop.dataset.skin = log.skin;
      logSheet.dataset.skin = log.skin;
    } else {
      delete logBackdrop.dataset.skin;
      delete logSheet.dataset.skin;
    }
    logSheet.innerHTML = renderLogContent(log);
    logBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';

    // Block skin: Minecraft XP bar doubles as reading progress
    const xpFill = logSheet.querySelector<HTMLElement>('#xlogXpFill');
    const scrollEl = logSheet.querySelector<HTMLElement>('.xlog-scroll');
    if (xpFill && scrollEl) {
      const syncXp = () => {
        const max = scrollEl.scrollHeight - scrollEl.clientHeight;
        xpFill.style.width = `${max > 0 ? Math.min(100, (scrollEl.scrollTop / max) * 100) : 100}%`;
      };
      scrollEl.addEventListener('scroll', syncXp, { passive: true });
      syncXp();
    }

    // Matrix skin: left caliper ruler cursor tracks reading scroll
    const cnCursor = logSheet.querySelector<HTMLElement>('#xlogCnCursor');
    if (cnCursor && scrollEl) {
      const syncRuler = () => {
        const max = scrollEl.scrollHeight - scrollEl.clientHeight;
        const pct = max > 0 ? Math.min(1, Math.max(0, scrollEl.scrollTop / max)) : 0;
        cnCursor.style.top = `${4 + pct * 90}%`;
      };
      scrollEl.addEventListener('scroll', syncRuler, { passive: true });
      syncRuler();
    }

    if (log.skin === 'matrix') {
      const titleNode = logSheet.querySelector<HTMLElement>('#xlogTitle');
      if (titleNode) decodeText(titleNode, log.title, 20, 32);
    }

    if (!isMotionAllowed()) return;

    // Shared-element feel: the sheet grows out of the row that was clicked
    let ox = 0;
    let oy = 0;
    if (originEl) {
      const r = originEl.getBoundingClientRect();
      const s = logSheet.getBoundingClientRect();
      ox = (r.left + r.width / 2 - (s.left + s.width / 2)) * 0.55;
      oy = (r.top + r.height / 2 - (s.top + s.height / 2)) * 0.55;
    }

    logBackdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 320,
      easing: 'ease-out',
    });

    if (log.skin === 'matrix') {
      // CoreNyan-Matrix: crisp slide-scale open + single top-to-bottom caliper scan
      logSheet.animate(
        [
          { opacity: 0, transform: `translate3d(${ox * 0.4}px, ${oy * 0.4}px, 0) scale(0.94)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420, easing: SILKY_EASE }
      );
      const scanEl = logSheet.querySelector<HTMLElement>('.xlog-cn-scan');
      if (scanEl) {
        scanEl.animate(
          [
            { transform: 'translateY(0)', opacity: 0.75 },
            { transform: 'translateY(520px)', opacity: 0 },
          ],
          { duration: 540, easing: SILKY_EASE }
        );
      }
    } else if (log.skin === 'nurl') {
      // NurlMe Celestial: smooth elevation settle without laggy blur filter
      logSheet.animate(
        [
          { opacity: 0, transform: `translate3d(${ox * 0.35}px, ${oy * 0.35 + 18}px, 0) scale(0.93)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 440, easing: SILKY_EASE }
      );
    } else if (log.skin === 'block') {
      // Minecraft block: placed from above in chunky frames, then lands
      logSheet.animate(
        [
          { opacity: 0, transform: 'translate3d(0, -60px, 0) scale(0.9)' },
          { opacity: 1, transform: 'translate3d(0, 6px, 0)', offset: 0.7 },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 440, easing: 'steps(7, end)' }
      );
    } else if (log.folder === 'LynnH') {
      logSheet.animate(
        [
          { opacity: 0, transform: `translate3d(${ox}px, ${oy}px, 0) scale(0.9)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 460, easing: SILKY_EASE }
      );
    } else if (log.folder === 'NurlMe') {
      // NurlMe: deep-sapphire aperture opens from the row, settling with a soft focus pull
      logSheet.animate(
        [
          { opacity: 0, transform: `translate3d(${ox}px, ${oy + 14}px, 0) scale(0.88)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 480, easing: SILKY_EASE }
      );
    } else {
      // CunMin18: chunky Minecraft block drop + elastic snap
      logSheet.animate(
        [
          { opacity: 0, transform: 'translate3d(0, -34px, 0) scale(0.86)' },
          { opacity: 1, transform: 'translate3d(0, 5px, 0) scale(1.02)', offset: 0.68 },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420, easing: SILKY_EASE }
      );
    }

    // Article content cascades in behind the sheet
    const sections = logSheet.querySelectorAll<HTMLElement>('.xlog-head > *, .xlog-body > *');
    sections.forEach((el, i) => {
      if (i > 14) return;
      el.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 14px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 480, delay: 140 + i * 38, easing: SILKY_EASE, fill: 'backwards' }
      );
    });
  }

  function closeLog(): void {
    if (!activeLogKey || isClosingLog) return;
    const identity = logSheet.dataset.identity as IdentityFolderId;
    const skin = logSheet.dataset.skin as ExperimentSkin | undefined;
    const shouldReturnArch = returnToArch && Boolean(onNavigate);
    returnToArch = false;
    if (!shouldReturnArch) syncLogQuery(null);

    const finish = () => {
      clearLogAnimations();
      activeLogKey = null;
      isClosingLog = false;
      logBackdrop.hidden = true;
      document.body.style.overflow = '';
      if (shouldReturnArch && onNavigate) {
        onNavigate('/arch');
      }
    };

    if (!isMotionAllowed()) {
      finish();
      return;
    }

    isClosingLog = true;
    clearLogAnimations();

    let sheetAnim: Animation;
    if (skin === 'matrix') {
      sheetAnim = logSheet.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translate3d(0, -14px, 0) scale(0.96)' },
        ],
        { duration: 220, easing: SILKY_EASE, fill: 'forwards' }
      );
    } else if (skin === 'nurl') {
      sheetAnim = logSheet.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.95)' },
        ],
        { duration: 220, easing: SILKY_EASE, fill: 'forwards' }
      );
    } else if (skin === 'block') {
      sheetAnim = logSheet.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translate3d(0, 40px, 0) scale(0.86)' },
        ],
        { duration: 240, easing: 'steps(4, end)', fill: 'forwards' }
      );
    } else if (identity === 'LynnH') {
      sheetAnim = logSheet.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translate3d(52px, 0, 0) scale(0.985)' },
        ],
        { duration: 240, easing: SILKY_EASE, fill: 'forwards' }
      );
    } else if (identity === 'NurlMe') {
      sheetAnim = logSheet.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'scale(0.94) translate3d(0, -14px, 0)' },
        ],
        { duration: 230, easing: SILKY_EASE, fill: 'forwards' }
      );
    } else {
      sheetAnim = logSheet.animate(
        [
          { opacity: 1, transform: 'scale(1) translate3d(0, 0, 0)' },
          { opacity: 0, transform: 'scale(0.82) translate3d(0, 22px, 0)' },
        ],
        { duration: 220, easing: 'steps(4, end)', fill: 'forwards' }
      );
    }

    logBackdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 230,
      easing: 'ease-out',
      fill: 'forwards',
    });

    sheetAnim.finished.then(finish).catch(finish);
  }

  const onStageClick = (e: Event) => {
    const t = e.target as HTMLElement;
    const pick = t.closest<HTMLElement>('[data-pick]');
    if (pick) {
      activate(pick.dataset.pick as IdentityFolderId);
      return;
    }
    const row = t.closest<HTMLElement>('[data-open-log]');
    if (row?.dataset.openLog) {
      openLog(row.dataset.openLog, row);
    }
  };

  const onBackdropClick = (e: MouseEvent) => {
    const t = e.target as HTMLElement;
    const jumpBtn = t.closest<HTMLButtonElement>('[data-jump-heading]');
    if (jumpBtn) {
      const hid = jumpBtn.dataset.jumpHeading;
      const scrollEl = logSheet.querySelector<HTMLElement>('.xlog-scroll');
      const targetEl = hid ? logSheet.querySelector<HTMLElement>(`[id="${CSS.escape(hid)}"]`) : null;
      if (scrollEl && targetEl) {
        const top =
          targetEl.getBoundingClientRect().top - scrollEl.getBoundingClientRect().top + scrollEl.scrollTop - 18;
        scrollEl.scrollTo({ top: Math.max(0, top), behavior: isMotionAllowed() ? 'smooth' : 'auto' });
        logSheet.querySelectorAll<HTMLElement>('.xlog-toc-chip').forEach((c) => {
          c.classList.toggle('is-active', c === jumpBtn);
        });
      }
      return;
    }

    if (t.closest('[data-scroll-top-log]')) {
      const scrollEl = logSheet.querySelector<HTMLElement>('.xlog-scroll');
      scrollEl?.scrollTo({ top: 0, behavior: isMotionAllowed() ? 'smooth' : 'auto' });
      const firstChip = logSheet.querySelector<HTMLElement>('.xlog-toc-chip');
      if (firstChip) {
        logSheet.querySelectorAll<HTMLElement>('.xlog-toc-chip').forEach((c) => {
          c.classList.toggle('is-active', c === firstChip);
        });
      }
      return;
    }

    if (t === logBackdrop || t.closest('#xlogCloseBtn') || t.closest('[data-close-log]')) {
      closeLog();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && activeLogKey) {
      closeLog();
    }
  };

  const onFootClick = (e: Event) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('#xpResetUnlockBtn');
    if (!btn) return;
    clearUnlockedIdentitiesCookie();
    active = 'LynnH';
    animateHeightTransition(stage, () => buildPanels(), 380);
    renderChrome();
  };

  const onStageHover = (e: Event) => {
    const main = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      ".xp-row[data-skin='matrix'] .xp-row-main"
    );
    if (!main) return;
    const rel = (e as MouseEvent | FocusEvent).relatedTarget as Node | null;
    if (rel && main.contains(rel)) return;
    const titleNode = main.querySelector<HTMLElement>('.xp-row-title');
    if (titleNode?.dataset.text) decodeText(titleNode, titleNode.dataset.text);
  };

  stage.addEventListener('click', onStageClick);
  stage.addEventListener('mouseover', onStageHover);
  stage.addEventListener('focusin', onStageHover);
  footEl.addEventListener('click', onFootClick);
  logBackdrop.addEventListener('click', onBackdropClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', syncBodyWidth);

  const cipherTimer = window.setInterval(() => {
    stage.querySelectorAll<HTMLElement>('[data-cipher]').forEach((el) => {
      el.textContent = scramble(Number(el.dataset.cipher));
    });
  }, 110);

  const offIdentity = subscribeIdentity((s) => {
    xpRoot.dataset.xpPersona = s.current.toLowerCase();
    if (s.justUnlocked) {
      animateHeightTransition(stage, () => buildPanels(), 420);
      renderChrome();
    }
  });
  const offLightbox = bindImageLightbox(logSheet, {
    selector: '.xlog-body img',
    getTheme: () => (logSheet.dataset.identity || getCurrentIdentity()).toLowerCase(),
  });

  buildPanels();
  renderChrome();

  const initialLogId = new URLSearchParams(window.location.search).get('log');
  if (initialLogId) {
    const targetDoc = getExperimentById(initialLogId);
    if (targetDoc && unlocked(targetDoc.folder)) {
      if (targetDoc.folder !== active) {
        active = targetDoc.folder;
        buildPanels();
      }
      openLog(targetDoc.id);
    }
  }

  if (isMotionAllowed()) {
    titleEl.animate(
      [
        { opacity: 0, transform: 'translate3d(-28px, 0, 0)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 620, easing: SILKY_EASE, fill: 'backwards' }
    );
    stage.querySelectorAll<HTMLElement>('.xp-panel').forEach((p, i) => {
      p.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 46px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 640, delay: 120 + i * 110, easing: SILKY_EASE, fill: 'backwards' }
      );
    });
    playPanelEnter(stage.querySelector<HTMLElement>('.xp-panel.is-active'), 1);
  }

  return () => {
    document.body.style.overflow = '';
    window.clearInterval(cipherTimer);
    decodeTimers.forEach((t) => window.clearInterval(t));
    decodeTimers.clear();
    offIdentity();
    offLightbox();
    stage.removeEventListener('click', onStageClick);
    stage.removeEventListener('mouseover', onStageHover);
    stage.removeEventListener('focusin', onStageHover);
    footEl.removeEventListener('click', onFootClick);
    logBackdrop.removeEventListener('click', onBackdropClick);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', syncBodyWidth);
  };
}
