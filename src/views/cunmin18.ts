import {
  MC_HOTBAR,
  MC_TRADES,
  VILLAGER_LINES,
  type McTradeItem,
} from '../data/cunmin18';
import { isMotionAllowed, SILKY_EASE, SPRING_EASE } from '../motion/engine';
import { renderWordmark } from '../motion/wordmarks';
import { withBase } from '../utils/paths';

type McModalId = 'profile' | 'trades' | 'hotbar';

export function mountCunMin18View(container: HTMLElement): () => void {
  let speechIdx = 0;
  let tradeIdx = 0;
  let slotIdx = 0;
  let xpPct = 35;
  let activeModal: McModalId | null = null;

  container.innerHTML = `
    <div class="mc-bg" aria-hidden="true"></div>
    <div class="mc-world">
      <div class="mc-stage">
        <!-- Dimension-Mirrored Centered Minecraft Hub -->
        <section class="mc-dim-hub" id="mcDimHub">
          <button type="button" class="mc-hub-avatar" id="mcPortraitBtn" aria-label="头像">
            <img
              src="${withBase('/avatars/cunmin18.png')}"
              alt="头像"
              class="mc-portrait-img"
              id="mcPortraitImg"
              width="86"
              height="86"
            />
          </button>

          <div class="mc-stem" aria-hidden="true"></div>

          <div class="mc-hub-banner">
            <div id="mcWordmark"></div>
            <p class="mc-hub-speech" id="mcSpeech">${VILLAGER_LINES[0]}</p>
            <div class="mc-xp-wrap">
              <span>LVL 18</span>
              <div class="mc-xp-bar"><div class="mc-xp-fill" id="mcXpFill"></div></div>
            </div>
          </div>

          <div class="mc-stem" aria-hidden="true"></div>

          <nav class="mc-dim-nav" aria-label="村民拾八菜单">
            <button type="button" class="mc-nav-btn" data-mc-open="profile">村民档案</button>
            <button type="button" class="mc-nav-btn" data-mc-open="trades">交易与作品</button>
            <button type="button" class="mc-nav-btn" data-mc-open="hotbar">快捷栏装备</button>
            <a class="mc-nav-btn is-exit" href="${withBase('/me')}" data-link>返回</a>
          </nav>
        </section>

        <!-- Centered Modal Overlay (Matching /nurlme Dimension Behavior in MC Chest UI) -->
        <div class="mc-modal-backdrop" id="mcModalBackdrop" hidden>
          <div class="mc-window" id="mcModalWindow" role="dialog" aria-modal="true">
            <div class="mc-window-head">
              <strong class="mc-modal-title" id="mcModalTitle">村民面板</strong>
              <button type="button" class="mc-close-btn" id="mcCloseBtn" aria-label="关闭面板">×</button>
            </div>
            <div id="mcModalBody"></div>
          </div>
        </div>

        <footer class="mc-footer">
          <span>CunMin18</span>
        </footer>
      </div>

      <div class="mc-ground" aria-hidden="true"></div>
    </div>
  `;

  renderWordmark(container.querySelector<HTMLElement>('#mcWordmark'), 'CunMin18', 'hero');

  const hubEl = container.querySelector<HTMLElement>('#mcDimHub');
  const portraitBtn = container.querySelector<HTMLButtonElement>('#mcPortraitBtn');
  const portraitImg = container.querySelector<HTMLImageElement>('#mcPortraitImg');
  const speechEl = container.querySelector<HTMLElement>('#mcSpeech');
  const xpFill = container.querySelector<HTMLElement>('#mcXpFill');
  const modalBackdrop = container.querySelector<HTMLElement>('#mcModalBackdrop');
  const modalWindow = container.querySelector<HTMLElement>('#mcModalWindow');
  const modalTitle = container.querySelector<HTMLElement>('#mcModalTitle');
  const modalBody = container.querySelector<HTMLElement>('#mcModalBody');
  const closeBtn = container.querySelector<HTMLButtonElement>('#mcCloseBtn');

  function renderProfileModal(): string {
    return `
      <div class="mc-profile-grid">
        <div class="mc-portrait-box">
          <img src="${withBase('/avatars/cunmin18.png')}" alt="村民拾八" width="112" height="112" />
          <div class="mc-speech">“${VILLAGER_LINES[speechIdx]}”</div>
        </div>
        <div class="mc-tooltip">
          <div class="mc-tooltip-title">村民拾八 (CunMin18)</div>
          <p>你好呀，我是村民拾八，一名生活在Minecraft村庄的普通村民，喜欢记录我与邻居的日常~</p>
        </div>
      </div>
    `;
  }

  function renderTradeTooltip(trade: McTradeItem): string {
    return `
      <div class="mc-tooltip-title">${trade.title}</div>
      ${trade.meta ? `<div class="mc-tooltip-meta">${trade.meta}</div>` : ''}
      ${trade.lore.map((line) => `<p>${line}</p>`).join('')}
      ${
        trade.links?.length
          ? `<div class="mc-tooltip-links">${trade.links
              .map(
                (item) =>
                  `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.label} ↗</a>`
              )
              .join('')}</div>`
          : ''
      }
    `;
  }

  function renderTradesModal(): string {
    const activeTrade = MC_TRADES[tradeIdx] ?? MC_TRADES[0];
    return `
      <div class="mc-trade-grid">
        <div class="mc-trade-list" id="mcTradeList">
          ${MC_TRADES.map(
            (t, i) => `
            <button type="button" class="mc-trade-row${i === tradeIdx ? ' is-selected' : ''}" data-trade="${i}">
              <span class="mc-emerald-cost">${t.cost}</span>
              <span>${t.title}</span>
              <span class="mc-trade-status">[${t.status}]</span>
            </button>`
          ).join('')}
        </div>

        <div class="mc-tooltip" id="mcTooltip">
          ${renderTradeTooltip(activeTrade)}
        </div>
      </div>
    `;
  }

  function renderHotbarModal(): string {
    const activeItem = MC_HOTBAR[slotIdx] ?? MC_HOTBAR[0];
    return `
      <div class="mc-hotbar-section">
        <div class="mc-hotbar-caption" id="mcHotbarCaption">
          <b>[${activeItem.key}] ${activeItem.name}</b>
          <span>${activeItem.detail}</span>
        </div>
        <div class="mc-hotbar" id="mcHotbar">
          ${MC_HOTBAR.map(
            (slot, i) => `
            <button
              type="button"
              class="mc-slot${i === slotIdx ? ' is-selected' : ''}"
              data-slot="${i}"
              title="${slot.name}"
            >
              <span class="mc-slot-key">${slot.key}</span>
              <span class="mc-pixel-gem" style="background:${slot.color}"></span>
            </button>`
          ).join('')}
        </div>
      </div>
    `;
  }

  function openModal(id: McModalId): void {
    if (!hubEl || !modalBackdrop || !modalWindow || !modalTitle || !modalBody) return;
    activeModal = id;
    hubEl.hidden = true;
    modalBackdrop.hidden = false;

    if (id === 'profile') {
      modalTitle.textContent = '村民档案 // PROFILE';
      modalBody.innerHTML = renderProfileModal();
    } else if (id === 'trades') {
      modalTitle.textContent = '村民交易 // VILLAGER TRADES';
      modalBody.innerHTML = renderTradesModal();
    } else {
      modalTitle.textContent = '背包快捷栏 // HOTBAR [1–9]';
      modalBody.innerHTML = renderHotbarModal();
    }

    if (isMotionAllowed()) {
      modalWindow.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.97)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 260, easing: SILKY_EASE }
      );
    }
  }

  function closeModal(): void {
    if (!hubEl || !modalBackdrop || activeModal === null) return;
    activeModal = null;
    modalBackdrop.hidden = true;
    hubEl.hidden = false;

    if (isMotionAllowed()) {
      hubEl.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 8px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240, easing: SILKY_EASE }
      );
    }
  }

  let hackTimer = 0;
  const onPortraitClick = () => {
    speechIdx = (speechIdx + 1) % VILLAGER_LINES.length;
    if (speechEl) speechEl.textContent = VILLAGER_LINES[speechIdx];
    xpPct = Math.min(100, xpPct + 12);
    if (xpFill) xpFill.style.width = `${xpPct}%`;

    if (portraitImg) {
      portraitImg.src = withBase('/avatars/cunmin18-hacked.png');
      window.clearTimeout(hackTimer);
      hackTimer = window.setTimeout(() => {
        portraitImg.src = withBase('/avatars/cunmin18.png');
      }, 260);
    }

    if (portraitBtn && isMotionAllowed()) {
      portraitBtn.animate(
        [
          { transform: 'translateX(-4px)' },
          { transform: 'translateX(4px)' },
          { transform: 'none' },
        ],
        { duration: 180, easing: SPRING_EASE }
      );
    }
  };

  const onHubClick = (e: Event) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-mc-open]');
    if (!btn) return;
    const id = btn.dataset.mcOpen as McModalId;
    if (id) openModal(id);
  };

  const onModalBodyClick = (e: Event) => {
    const tradeBtn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-trade]');
    if (tradeBtn && modalBody) {
      tradeIdx = Number(tradeBtn.dataset.trade ?? 0);
      xpPct = Math.min(100, xpPct + 10);
      if (xpFill) xpFill.style.width = `${xpPct}%`;

      modalBody.querySelectorAll<HTMLButtonElement>('.mc-trade-row').forEach((row) => {
        row.classList.toggle('is-selected', Number(row.dataset.trade) === tradeIdx);
      });

      const tooltipEl = modalBody.querySelector<HTMLElement>('#mcTooltip');
      const activeTrade = MC_TRADES[tradeIdx] ?? MC_TRADES[0];
      if (tooltipEl) {
        tooltipEl.innerHTML = renderTradeTooltip(activeTrade);
      } else {
        modalBody.innerHTML = renderTradesModal();
      }
      return;
    }

    const slotBtn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-slot]');
    if (slotBtn && modalBody) {
      slotIdx = Number(slotBtn.dataset.slot ?? 0);
      modalBody.innerHTML = renderHotbarModal();
      const item = MC_HOTBAR[slotIdx];
      if (item?.href) {
        const link = document.createElement('a');
        link.href = withBase(item.href);
        link.setAttribute('data-link', '');
        link.style.display = 'none';
        container.appendChild(link);
        link.click();
        link.remove();
      }
    }
  };

  const onBackdropClick = (e: MouseEvent) => {
    if (e.target === modalBackdrop) closeModal();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && activeModal !== null) {
      closeModal();
      return;
    }
    const n = Number(e.key);
    if (activeModal === 'hotbar' && n >= 1 && n <= 9 && modalBody) {
      slotIdx = n - 1;
      modalBody.innerHTML = renderHotbarModal();
    }
  };

  portraitBtn?.addEventListener('click', onPortraitClick);
  hubEl?.addEventListener('click', onHubClick);
  modalBody?.addEventListener('click', onModalBodyClick);
  closeBtn?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', onBackdropClick);
  window.addEventListener('keydown', onKeyDown);

  return () => {
    window.clearTimeout(hackTimer);
    portraitBtn?.removeEventListener('click', onPortraitClick);
    hubEl?.removeEventListener('click', onHubClick);
    modalBody?.removeEventListener('click', onModalBodyClick);
    closeBtn?.removeEventListener('click', closeModal);
    modalBackdrop?.removeEventListener('click', onBackdropClick);
    window.removeEventListener('keydown', onKeyDown);
  };
}
