import { getExperimentById, getExperimentFolders, type ExperimentDoc } from '../content/loader';
import type { IdentityFolderId } from '../data/site';
import { animateHeightTransition, isMotionAllowed, SILKY_EASE } from '../motion/engine';
import {
  clearUnlockedIdentitiesCookie,
  getCurrentIdentity,
  isIdentityUnlocked,
  subscribeIdentity,
} from '../motion/identity';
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

export function mountExperimentsView(container: HTMLElement): () => void {
  let active: IdentityFolderId = 'LynnH';
  let activeLogKey: string | null = null;
  let isClosingLog = false;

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
          <span class="xp-scan-rail" aria-hidden="true"></span>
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
                  return `
                  <li class="xp-row">
                    <button type="button" class="xp-row-main" data-open-log="${esc(it.id)}">
                      <span class="xp-row-icon" aria-hidden="true">${icon}</span>
                      <span class="xp-row-text">
                        <strong><i class="xp-row-no">${pad2(i + 1)}</i>${esc(it.title)}</strong>
                        <em>${esc(it.description)}</em>
                      </span>
                      <span class="xp-stamp">${esc(it.status)}</span>
                      <span class="xp-open-cue" aria-hidden="true">LOG ↗</span>
                    </button>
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
        ? `<button type="button" class="xp-reset-btn" id="xpResetUnlockBtn">重置</button>`
        : '';

    footEl.innerHTML = `<a href="${withBase('/me')}" data-link>← HOME</a>${resetBtn}`;
  }

  function activate(id: IdentityFolderId): void {
    if (!unlocked(id) || id === active) return;
    syncBodyWidth();
    animateHeightTransition(
      stage,
      () => {
        stage.querySelector('.xp-panel.is-active')?.classList.remove('is-active');
        stage.querySelector(`.xp-panel[data-folder="${id}"]`)?.classList.add('is-active');
        active = id;
        applyColumns();
      },
      520
    );
  }

  function renderLogContent(log: ExperimentDoc): string {
    const badgeLabel =
      log.folder === 'LynnH'
        ? 'ENGINEERING LOG'
        : log.folder === 'NurlMe'
          ? 'TAPE ARCHIVE // REC'
          : 'BOOK & QUILL // MC LOG';

    return `
      <div class="xlog-topbar">
        <div class="xlog-meta-left">
          <span class="xlog-code">${esc(log.code)}</span>
          <span class="xlog-kind">${badgeLabel}</span>
        </div>
        <button type="button" class="xlog-close" id="xlogCloseBtn" aria-label="关闭日志">×</button>
      </div>

      <div class="xlog-scroll">
        <header class="xlog-head">
          <div class="xlog-submeta">
            <span>${esc(log.period)}</span>
            <span class="xlog-status">${esc(log.status)}</span>
          </div>
          <h2 id="xlogTitle">${esc(log.title)}</h2>
          <p class="xlog-lead">${esc(log.summary)}</p>
          <div class="xlog-tags">
            ${log.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}
          </div>
        </header>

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
            <button type="button" class="xlog-done-btn" data-close-log>合上日志</button>
          </div>
        </footer>
      </div>
    `;
  }

  function clearLogAnimations(): void {
    logBackdrop.getAnimations().forEach((a) => a.cancel());
    logSheet.getAnimations().forEach((a) => a.cancel());
  }

  function openLog(id: string): void {
    const log = getExperimentById(id);
    if (!log) return;

    // Cancel any leftover fill:forwards close animations so repeat opens never flash away
    isClosingLog = false;
    clearLogAnimations();

    activeLogKey = id;
    logBackdrop.dataset.identity = log.folder;
    logSheet.dataset.identity = log.folder;
    logSheet.innerHTML = renderLogContent(log);
    logBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';

    if (!isMotionAllowed()) return;

    logBackdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 240,
      easing: 'ease-out',
    });

    if (log.folder === 'LynnH') {
      // LynnH: Architectural blueprint crisp right-to-left slide (no clipPath so 10px blue shadow never pops)
      logSheet.animate(
        [
          { opacity: 0, transform: 'translate3d(56px, 0, 0) scale(0.985)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 340, easing: SILKY_EASE }
      );
    } else if (log.folder === 'NurlMe') {
      // NurlMe: Deep-sapphire eclipse aperture scale + crisp focus settle
      logSheet.animate(
        [
          { opacity: 0, transform: 'scale(0.92) translate3d(0, 18px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 340, easing: SILKY_EASE }
      );
    } else {
      // CunMin18: Chunky Minecraft block drop + elastic snap
      logSheet.animate(
        [
          { opacity: 0, transform: 'translate3d(0, -34px, 0) scale(0.86)' },
          { opacity: 1, transform: 'translate3d(0, 5px, 0) scale(1.02)', offset: 0.68 },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 360, easing: SILKY_EASE }
      );
    }
  }

  function closeLog(): void {
    if (!activeLogKey || isClosingLog) return;
    const identity = logSheet.dataset.identity as IdentityFolderId;

    const finish = () => {
      clearLogAnimations();
      activeLogKey = null;
      isClosingLog = false;
      logBackdrop.hidden = true;
      document.body.style.overflow = '';
    };

    if (!isMotionAllowed()) {
      finish();
      return;
    }

    isClosingLog = true;
    clearLogAnimations();

    let sheetAnim: Animation;
    if (identity === 'LynnH') {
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
      openLog(row.dataset.openLog);
    }
  };

  const onBackdropClick = (e: MouseEvent) => {
    const t = e.target as HTMLElement;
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

  stage.addEventListener('click', onStageClick);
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

  buildPanels();
  renderChrome();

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
  }

  return () => {
    document.body.style.overflow = '';
    window.clearInterval(cipherTimer);
    offIdentity();
    stage.removeEventListener('click', onStageClick);
    footEl.removeEventListener('click', onFootClick);
    logBackdrop.removeEventListener('click', onBackdropClick);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', syncBodyWidth);
  };
}
