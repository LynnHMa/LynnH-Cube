import './styles/tokens.css';
import './styles/base.css';
import './styles/wordmarks.css';
import './styles/home.css';
import './styles/experiments.css';
import './styles/blog.css';
import './styles/nurlme.css';
import './styles/cunmin18.css';
import './styles/corenyan.css';
import './styles/arch.css';
import './styles/not-found.css';

import { applyMotionClass, isMotionAllowed, SILKY_EASE } from './motion/engine';
import { getCurrentIdentity, IDENTITY_META, subscribeIdentity } from './motion/identity';
import { initUpsideDownBreach, isUpsideDown, setUpsideDown } from './motion/upside-down';
import { observeScrollReveals, playSpatialWave } from './motion/wave-reveal';
import { stripBase, withBase } from './utils/paths';
import { renderFooter, renderHeader, type HeaderController } from './views/header';
import { mountHomeView } from './views/home';
import { mountExperimentsView } from './views/experiments';
import { mountBlogListView } from './views/blog-list';
import { mountBlogPostView } from './views/blog-post';
import { mountNurlMeView } from './views/nurlme';
import { mountCunMin18View } from './views/cunmin18';
import { mountCoreNyanView } from './views/corenyan';
import { mountArchView } from './views/arch';
import { mountNotFoundView } from './views/not-found';

applyMotionClass();

const app = document.querySelector<HTMLElement>('#app');
if (!app) {
  throw new Error('#app root missing');
}

type Realm = 'me' | 'nurlme' | 'cunmin18' | 'corenyan' | 'arch';

let currentRealm: Realm | null = null;
let headerCtrl: HeaderController | null = null;
let footerCleanup: (() => void) | null = null;
let pageMain: HTMLElement | null = null;
let activeUnmount: (() => void) | null = null;
let scrollRevealCleanup: (() => void) | null = null;
let currentTitlePrefix: string | null = null;

function syncMeDocumentTitle(id = getCurrentIdentity()): void {
  if (currentRealm !== 'me') return;
  const siteTitle = IDENTITY_META[id].tabTitle;
  document.title = currentTitlePrefix ? `${currentTitlePrefix} | ${siteTitle}` : siteTitle;
}

subscribeIdentity((s) => syncMeDocumentTitle(s.current));

function setFavicon(href: string): void {
  const el = document.querySelector<HTMLLinkElement>('#siteFavicon');
  if (el) el.href = href;
}

const ARCH_FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230c1017'/%3E%3Crect x='2' y='2' width='28' height='28' fill='none' stroke='%23f59e0b' stroke-width='2.5'/%3E%3Cpath d='M9 23L14 9M18 23L23 9' stroke='%2338bdf8' stroke-width='2.5'/%3E%3C/svg%3E";

function ensureRealmShell(realm: Realm): HTMLElement {
  if (realm !== 'me' && isUpsideDown()) {
    setUpsideDown(false, { animate: false });
  }

  if (currentRealm === realm && pageMain) {
    return pageMain;
  }

  headerCtrl?.destroy();
  headerCtrl = null;
  footerCleanup?.();
  footerCleanup = null;
  currentRealm = realm;
  document.body.dataset.realm = realm;

  if (realm === 'me') {
    app!.innerHTML = `
      <div id="headerMount"></div>
      <main class="canvas-wrap" id="pageMain"></main>
      <div id="footerMount"></div>
    `;
    const headerMount = app!.querySelector<HTMLElement>('#headerMount')!;
    const footerMount = app!.querySelector<HTMLElement>('#footerMount')!;
    pageMain = app!.querySelector<HTMLElement>('#pageMain')!;
    headerCtrl = renderHeader(headerMount);
    footerCleanup = renderFooter(footerMount);
    const id = getCurrentIdentity();
    setFavicon(id === 'LynnHMa' || id === 'LynnH' ? withBase('/favicon.png') : IDENTITY_META[id].avatar);
  } else {
    app!.innerHTML = `<main id="realmMain"></main>`;
    pageMain = app!.querySelector<HTMLElement>('#realmMain')!;
    if (realm === 'nurlme') setFavicon(withBase('/avatars/nurlme.png'));
    else if (realm === 'cunmin18') setFavicon(withBase('/avatars/cunmin18.png'));
    else if (realm === 'corenyan') setFavicon(withBase('/corenyan/app-icon.png'));
    else setFavicon(ARCH_FAVICON);
  }

  return pageMain;
}

function normalizePath(pathname: string): string {
  const raw = stripBase(pathname) || '/';
  if (raw === '/' || raw === '/me' || raw === '/me/') {
    return '/me';
  }
  if (raw === '/experiments' || raw === '/experiments/' || raw === '/me/experiments' || raw === '/me/experiments/') {
    return '/me/experiments';
  }
  if (raw === '/nurlme' || raw === '/nurlme/') {
    return '/nurlme';
  }
  if (raw === '/cunmin18' || raw === '/cunmin18/') {
    return '/cunmin18';
  }
  if (raw === '/corenyan' || raw === '/corenyan/') {
    return '/corenyan';
  }
  if (raw === '/arch' || raw === '/arch/') {
    return '/arch';
  }
  if (raw === '/blog' || raw === '/blog/' || raw === '/me/blog' || raw === '/me/blog/') {
    return '/me/blog/';
  }
  if (raw.startsWith('/blog/')) {
    const slug = raw.slice('/blog/'.length).replace(/\/+$/, '');
    return slug ? `/me/blog/${slug}` : '/me/blog/';
  }
  if (raw.startsWith('/me/blog/')) {
    const slug = raw.slice('/me/blog/'.length).replace(/\/+$/, '');
    return slug ? `/me/blog/${slug}` : '/me/blog/';
  }
  return '/404';
}

function renderRoute(pathname: string, scrollTop = true): void {
  const path = normalizePath(pathname);
  const browserPath = withBase(path);
  if (path !== '/404' && window.location.pathname !== browserPath) {
    window.history.replaceState({}, '', browserPath + window.location.search + window.location.hash);
  }

  activeUnmount?.();
  scrollRevealCleanup?.();

  // Clear route-specific page/persona flags before mounting next view
  delete document.body.dataset.page;
  delete document.body.dataset.mePersona;

  if (path === '/nurlme') {
    const host = ensureRealmShell('nurlme');
    document.body.dataset.page = 'nurlme';
    document.title = 'NurlMe | 归档';
    activeUnmount = mountNurlMeView(host);
  } else if (path === '/cunmin18') {
    const host = ensureRealmShell('cunmin18');
    document.body.dataset.page = 'cunmin18';
    document.title = 'CunMin18 | 村民拾八';
    activeUnmount = mountCunMin18View(host);
  } else if (path === '/corenyan') {
    const host = ensureRealmShell('corenyan');
    document.body.dataset.page = 'corenyan';
    document.title = 'CoreNyan | 小可';
    activeUnmount = mountCoreNyanView(host);
  } else if (path === '/arch') {
    const host = ensureRealmShell('arch');
    document.body.dataset.page = 'arch';
    document.title = 'Arch | 赛博副驾 // FLIPSIDE';
    activeUnmount = mountArchView(host);
  } else if (path === '/me/experiments') {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'experiments';
    currentTitlePrefix = 'EXPERIMENTS';
    syncMeDocumentTitle();
    activeUnmount = mountExperimentsView(host, (href) => navigate(href, true));
    headerCtrl?.setActiveRoute(path);
  } else if (path === '/me/blog/') {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'blog';
    currentTitlePrefix = 'BLOG';
    syncMeDocumentTitle();
    activeUnmount = mountBlogListView(host);
    headerCtrl?.setActiveRoute(path);
  } else if (path.startsWith('/me/blog/')) {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'blog';
    const slug = decodeURIComponent(path.slice('/me/blog/'.length));
    activeUnmount = mountBlogPostView(host, slug);
    const h1 = host.querySelector('h1');
    currentTitlePrefix = h1?.textContent || '文章';
    syncMeDocumentTitle();
    headerCtrl?.setActiveRoute(path);
  } else if (path === '/404') {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'not-found';
    currentTitlePrefix = '404 | 未观测路径';
    syncMeDocumentTitle();
    activeUnmount = mountNotFoundView(host, stripBase(pathname) || pathname);
    headerCtrl?.setActiveRoute('/404');
  } else {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'home';
    currentTitlePrefix = null;
    syncMeDocumentTitle();
    activeUnmount = mountHomeView(host);
    headerCtrl?.setActiveRoute(path);
  }

  if (scrollTop) window.scrollTo({ top: 0, behavior: 'auto' });

  if (pageMain) {
    playSpatialWave(pageMain);
    scrollRevealCleanup = observeScrollReveals(pageMain);
  }
}

function targetRealmOf(path: string): Realm {
  if (path === '/nurlme') return 'nurlme';
  if (path === '/cunmin18') return 'cunmin18';
  if (path === '/corenyan') return 'corenyan';
  if (path === '/arch') return 'arch';
  return 'me';
}

let activeShutterCancel: (() => void) | null = null;

function playLabShutterTransition(enteringLab: boolean, onSwap: () => void): void {
  activeShutterCancel?.();

  const overlay = document.createElement('div');
  overlay.className = `lab-shutter ${enteringLab ? 'is-enter' : 'is-exit'}`;
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML =
    '<div class="lab-shutter-slab"><span class="lab-shutter-bar is-blue"></span><span class="lab-shutter-bar is-red"></span></div>';

  const slab = overlay.firstElementChild as HTMLElement;
  document.body.append(overlay);

  const startX = enteringLab ? '118vw' : '-136vw';
  const coverX = '-18vw';
  const exitX = enteringLab ? '-136vw' : '118vw';

  let cancelled = false;
  let currentAnim: Animation | null = null;

  const cleanup = () => {
    overlay.remove();
    if (activeShutterCancel === cancel) activeShutterCancel = null;
  };

  const cancel = () => {
    cancelled = true;
    currentAnim?.cancel();
    cleanup();
  };
  activeShutterCancel = cancel;

  currentAnim = slab.animate(
    [
      { transform: `translate3d(${startX}, 0, 0) skewX(-12deg)` },
      { transform: `translate3d(${coverX}, 0, 0) skewX(-12deg)` },
    ],
    { duration: 250, easing: SILKY_EASE, fill: 'forwards' }
  );

  currentAnim.finished
    .then(() => {
      if (cancelled) return;
      onSwap();
      currentAnim = slab.animate(
        [
          { transform: `translate3d(${coverX}, 0, 0) skewX(-12deg)` },
          { transform: `translate3d(${exitX}, 0, 0) skewX(-12deg)` },
        ],
        { duration: 320, easing: SILKY_EASE, fill: 'forwards' }
      );
      return currentAnim.finished;
    })
    .then(() => {
      if (!cancelled) cleanup();
    })
    .catch(() => {
      cleanup();
    });
}

function navigate(urlString: string, push = true): void {
  const target = new URL(urlString, window.location.origin);
  const nextPath = normalizePath(target.pathname);
  const currentPath = normalizePath(window.location.pathname);

  if (nextPath === currentPath && target.search === window.location.search && !target.hash) {
    window.scrollTo({ top: 0, behavior: isMotionAllowed() ? 'smooth' : 'auto' });
    return;
  }

  const switchingRealm = currentRealm !== targetRealmOf(nextPath);

  if (push) {
    const dest = nextPath === '/404' ? target.pathname : withBase(nextPath);
    window.history.pushState({}, '', dest + target.search + target.hash);
  }

  const runRender = () => renderRoute(nextPath === '/404' ? target.pathname : nextPath, !target.hash);

  const startVT = (document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  }).startViewTransition;

  // Use smooth slanted shutter choreography when entering/leaving dark Experiments
  // instead of an abrupt black/white flash.
  const isEnteringLabOrLeavingLab =
    nextPath === '/me/experiments' || currentPath === '/me/experiments';
  const isBlogRoute = nextPath.startsWith('/me/blog');

  if (!switchingRealm && isEnteringLabOrLeavingLab && isMotionAllowed()) {
    playLabShutterTransition(nextPath === '/me/experiments', runRender);
    return;
  }

  if (!switchingRealm && !isEnteringLabOrLeavingLab && !isBlogRoute && isMotionAllowed() && typeof startVT === 'function') {
    startVT.call(document, runRender);
  } else {
    runRender();
    if (isMotionAllowed() && pageMain && !isBlogRoute) {
      pageMain.animate(
        [
          { opacity: 0.35, transform: 'translate3d(0, 8px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280, easing: SILKY_EASE }
      );
    } else if (isMotionAllowed() && pageMain && isBlogRoute) {
      // Keep notebook paper 100% opaque (never let blue desk bleed through!) — slide gently only
      pageMain.animate(
        [
          { transform: 'translate3d(0, 8px, 0)' },
          { transform: 'none' },
        ],
        { duration: 260, easing: SILKY_EASE }
      );
    }
  }
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }
  const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[data-link]');
  if (!anchor) return;

  const href = anchor.getAttribute('href');
  if (!href || href.startsWith('http') || href.startsWith('mailto:')) return;
  e.preventDefault();
  navigate(href, true);
});

window.addEventListener('popstate', () => {
  renderRoute(window.location.pathname, false);
});

initUpsideDownBreach(() => navigate('/arch', true));

renderRoute(window.location.pathname, false);
