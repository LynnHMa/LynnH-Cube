import { isUserMotionEnabled, moveUnderlineRail, onMotionChange, setMotionEnabled } from '../motion/engine';
import {
  advanceIdentityEgg,
  getCurrentIdentity,
  getIdentityClicks,
  IDENTITY_META,
  subscribeIdentity,
  type IdentityState,
} from '../motion/identity';
import { renderClickCounter } from '../motion/counter';
import { isUpsideDown, onUpsideDownChange, toggleUpsideDown } from '../motion/upside-down';
import { renderWordmark } from '../motion/wordmarks';
import { PERSONA_PROFILES, SITE, type SocialLink } from '../data/site';
import { withBase } from '../utils/paths';

export interface HeaderController {
  setActiveRoute(pathname: string): void;
  destroy(): void;
}

type NavRoute = 'home' | 'experiments' | 'blog' | 'none';

const ICON_MOTION_ON = `<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M2 9c2-4 4-4 6 0s4 4 6 0"/><circle cx="15" cy="9" r="1.4" fill="currentColor" stroke="none"/></svg>`;
const ICON_MOTION_OFF = `<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M2 9h14"/><path d="M4 4l10 10"/></svg>`;
const ICON_INVERT = `<svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M5 14V4M2.5 6.5L5 4l2.5 2.5"/><path d="M13 4v10M10.5 11.5L13 14l2.5-2.5"/></svg>`;

export function renderHeader(host: HTMLElement): HeaderController {
  const motionOn = isUserMotionEnabled();
  const invertOn = isUpsideDown();

  host.innerHTML = `
    <header class="canvas-wrap kiss-header" aria-label="导航">
      <button
        type="button"
        class="brand-easter-btn"
        id="brandEasterBtn"
        aria-label="？？？？"
      >
        <img
          src="${withBase('/avatars/lynnhma.png')}"
          alt=""
          class="brand-avatar"
          id="brandAvatar"
          width="30"
          height="30"
        />
        <span id="brandWordmark"></span>
        <span class="click-counter" id="headerClickCounter" title="计数器"></span>
      </button>

      <div class="kiss-nav-group">
        <nav class="kiss-nav" id="kissNav" aria-label="页面">
          <span class="nav-underline-rail" id="navUnderlineRail" aria-hidden="true"></span>
          <a class="kiss-nav-link" href="${withBase('/me')}" data-link data-route="home">HOME</a>
          <a class="kiss-nav-link" href="${withBase('/me/blog/')}" data-link data-route="blog">BLOG</a>
          <a class="kiss-nav-link" href="${withBase('/me/experiments')}" data-link data-route="experiments">EXPERIMENTS</a>
        </nav>

        <div class="header-icon-tools">
          <button
            class="motion-icon-btn"
            type="button"
            id="btnMotionToggle"
            aria-pressed="${motionOn ? 'true' : 'false'}"
            aria-label="${motionOn ? '关闭动效' : '开启动效'}"
            title="${motionOn ? '动效：开' : '动效：关'}"
          >
            ${motionOn ? ICON_MOTION_ON : ICON_MOTION_OFF}
          </button>

          <button
            class="motion-icon-btn invert-icon-btn${invertOn ? ' is-active' : ''}"
            type="button"
            id="btnInvertToggle"
            aria-pressed="${invertOn ? 'true' : 'false'}"
            aria-label="${invertOn ? '恢复正立' : '倒立站点'}"
            title="${invertOn ? '你也想正立吗？' : '你也想倒立吗？'}"
          >
            ${ICON_INVERT}
          </button>
        </div>
      </div>
    </header>
  `;

  const brandBtn = host.querySelector<HTMLButtonElement>('#brandEasterBtn');
  const brandAvatar = host.querySelector<HTMLImageElement>('#brandAvatar');
  const brandWordmark = host.querySelector<HTMLElement>('#brandWordmark');
  const clickCounter = host.querySelector<HTMLElement>('#headerClickCounter');
  const nav = host.querySelector<HTMLElement>('#kissNav');
  const rail = host.querySelector<HTMLElement>('#navUnderlineRail');
  const links = Array.from(host.querySelectorAll<HTMLAnchorElement>('.kiss-nav-link'));
  const toggleBtn = host.querySelector<HTMLButtonElement>('#btnMotionToggle');
  const invertBtn = host.querySelector<HTMLButtonElement>('#btnInvertToggle');

  let currentRoute: NavRoute = 'home';

  const applyIdentityVisual = (state?: IdentityState) => {
    const id = state?.current ?? getCurrentIdentity();
    const clicks = state?.clicks ?? getIdentityClicks();
    const meta = IDENTITY_META[id];
    renderWordmark(brandWordmark, id, 'nav', state?.prev);
    renderClickCounter(clickCounter, clicks, id, Boolean(state));

    if (brandAvatar) {
      brandAvatar.classList.toggle('is-pixel', id === 'NurlMe');
      if (state?.glitchLevel === 'heavy' && id === 'CunMin18') {
        brandAvatar.src = withBase('/avatars/cunmin18-hacked.png');
        window.setTimeout(() => {
          if (getCurrentIdentity() === 'CunMin18') {
            brandAvatar.src = meta.avatar;
          }
        }, 280);
      } else {
        brandAvatar.src = meta.avatar;
      }
    }

    const favicon = document.querySelector<HTMLLinkElement>('#siteFavicon');
    if (favicon) {
      favicon.href = id === 'LynnHMa' || id === 'LynnH' ? withBase('/favicon.png') : meta.avatar;
    }
  };

  const syncRail = (immediate = false) => {
    if (currentRoute === 'none') {
      links.forEach((l) => l.classList.remove('is-active'));
      if (rail) rail.style.opacity = '0';
      return;
    }
    const active = links.find((l) => l.dataset.route === currentRoute) ?? links[0];
    links.forEach((l) => l.classList.toggle('is-active', l === active));
    if (rail) {
      rail.classList.toggle('is-red', currentRoute === 'blog');
      rail.classList.toggle('is-lab', currentRoute === 'experiments');
    }
    requestAnimationFrame(() => moveUnderlineRail(nav, active, rail, immediate));
  };

  const onBrandClick = () => {
    advanceIdentityEgg(brandBtn);
  };

  const onBrandPointerUp = (e: PointerEvent) => {
    if (e.pointerType) brandBtn?.blur();
  };

  const onToggleClick = () => {
    setMotionEnabled(!isUserMotionEnabled());
  };

  const syncToggleUI = () => {
    const enabled = isUserMotionEnabled();
    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    toggleBtn.setAttribute('aria-label', enabled ? '关闭动效' : '开启动效');
    toggleBtn.title = enabled ? '动效：开（点击切换静止）' : '动效：关（点击开启）';
    toggleBtn.innerHTML = enabled ? ICON_MOTION_ON : ICON_MOTION_OFF;
  };

  const syncInvertUI = (active: boolean) => {
    if (!invertBtn) return;
    invertBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    invertBtn.setAttribute('aria-label', active ? '恢复正立' : '倒立站点');
    invertBtn.title = active ? '恢复正立视图' : '倒立视图';
    invertBtn.classList.toggle('is-active', active);
  };

  const onInvertClick = () => {
    toggleUpsideDown();
  };

  const onResize = () => syncRail(true);

  applyIdentityVisual();
  const offIdentity = subscribeIdentity((s) => applyIdentityVisual(s));
  brandBtn?.addEventListener('click', onBrandClick);
  brandBtn?.addEventListener('pointerup', onBrandPointerUp);
  toggleBtn?.addEventListener('click', onToggleClick);
  invertBtn?.addEventListener('click', onInvertClick);
  window.addEventListener('resize', onResize);
  const offMotion = onMotionChange(syncToggleUI);
  const offInvert = onUpsideDownChange(syncInvertUI);

  return {
    setActiveRoute(pathname: string) {
      if (pathname === '/404') {
        currentRoute = 'none';
      } else if (pathname.startsWith('/me/experiments')) {
        currentRoute = 'experiments';
      } else if (pathname.startsWith('/me/blog')) {
        currentRoute = 'blog';
      } else {
        currentRoute = 'home';
      }
      syncRail(rail?.style.opacity !== '1');
    },
    destroy() {
      offIdentity();
      brandBtn?.removeEventListener('click', onBrandClick);
      brandBtn?.removeEventListener('pointerup', onBrandPointerUp);
      toggleBtn?.removeEventListener('click', onToggleClick);
      invertBtn?.removeEventListener('click', onInvertClick);
      window.removeEventListener('resize', onResize);
      offMotion();
      offInvert();
    },
  };
}

function escapeAttr(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderFooterLinksHtml(links: SocialLink[]): string {
  return links
    .map(
      (item) =>
        `<a href="${escapeAttr(item.href)}" target="_blank" rel="noopener noreferrer">${escapeAttr(item.label)}</a>`
    )
    .join('');
}

export function renderFooter(host: HTMLElement): () => void {
  host.innerHTML = `
    <footer class="canvas-wrap kiss-footer">
      <span>${SITE.copyright}</span>
      <div class="footer-links" id="footerLinks"></div>
    </footer>
  `;

  const linksEl = host.querySelector<HTMLElement>('#footerLinks');
  const syncFooterLinks = (id = getCurrentIdentity()) => {
    if (!linksEl) return;
    linksEl.innerHTML = renderFooterLinksHtml(PERSONA_PROFILES[id].socialLinks);
  };

  syncFooterLinks();
  return subscribeIdentity((s) => syncFooterLinks(s.current));
}
