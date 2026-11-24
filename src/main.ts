import './styles/tokens.css';
import './styles/base.css';
import './styles/wordmarks.css';
import './styles/home.css';
import './styles/experiments.css';
import './styles/blog.css';
import './styles/nurlme.css';
import './styles/cunmin18.css';

import { SITE } from './data/site';
import { applyMotionClass, isMotionAllowed, SILKY_EASE } from './motion/engine';
import { getCurrentIdentity, IDENTITY_META } from './motion/identity';
import { observeScrollReveals, playSpatialWave } from './motion/wave-reveal';
import { stripBase, withBase } from './utils/paths';
import { renderFooter, renderHeader, type HeaderController } from './views/header';
import { mountHomeView } from './views/home';
import { mountExperimentsView } from './views/experiments';
import { mountBlogListView } from './views/blog-list';
import { mountBlogPostView } from './views/blog-post';
import { mountNurlMeView } from './views/nurlme';
import { mountCunMin18View } from './views/cunmin18';

applyMotionClass();

const app = document.querySelector<HTMLElement>('#app');
if (!app) {
  throw new Error('#app root missing');
}

type Realm = 'me' | 'nurlme' | 'cunmin18';

let currentRealm: Realm | null = null;
let headerCtrl: HeaderController | null = null;
let pageMain: HTMLElement | null = null;
let activeUnmount: (() => void) | null = null;
let scrollRevealCleanup: (() => void) | null = null;

function setFavicon(href: string): void {
  const el = document.querySelector<HTMLLinkElement>('#siteFavicon');
  if (el) el.href = href;
}

function ensureRealmShell(realm: Realm): HTMLElement {
  if (currentRealm === realm && pageMain) {
    return pageMain;
  }

  headerCtrl?.destroy();
  headerCtrl = null;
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
    renderFooter(footerMount);
    const id = getCurrentIdentity();
    setFavicon(id === 'LynnHMa' || id === 'LynnH' ? withBase('/favicon.png') : IDENTITY_META[id].avatar);
  } else {
    app!.innerHTML = `<main id="realmMain"></main>`;
    pageMain = app!.querySelector<HTMLElement>('#realmMain')!;
    setFavicon(realm === 'nurlme' ? withBase('/avatars/nurlme.png') : withBase('/avatars/cunmin18.png'));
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
  return '/me';
}

function renderRoute(pathname: string, scrollTop = true): void {
  const path = normalizePath(pathname);
  const browserPath = withBase(path);
  if (window.location.pathname !== browserPath) {
    window.history.replaceState({}, '', browserPath + window.location.hash);
  }

  activeUnmount?.();
  scrollRevealCleanup?.();

  // Clear route-specific page/persona flags before mounting next view
  delete document.body.dataset.page;
  delete document.body.dataset.mePersona;

  if (path === '/nurlme') {
    const host = ensureRealmShell('nurlme');
    document.body.dataset.page = 'nurlme';
    document.title = 'NurlMe · 过去的实验归档';
    activeUnmount = mountNurlMeView(host);
  } else if (path === '/cunmin18') {
    const host = ensureRealmShell('cunmin18');
    document.body.dataset.page = 'cunmin18';
    document.title = 'CunMin18 · 村民拾八';
    activeUnmount = mountCunMin18View(host);
  } else if (path === '/me/experiments') {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'experiments';
    document.title = `EXPERIMENTS · ${SITE.name}`;
    activeUnmount = mountExperimentsView(host);
    headerCtrl?.setActiveRoute(path);
  } else if (path === '/me/blog/') {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'blog';
    document.title = `博客 · ${SITE.name}`;
    activeUnmount = mountBlogListView(host);
    headerCtrl?.setActiveRoute(path);
  } else if (path.startsWith('/me/blog/')) {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'blog';
    const slug = decodeURIComponent(path.slice('/me/blog/'.length));
    document.title = `文章 · ${SITE.name}`;
    activeUnmount = mountBlogPostView(host, slug);
    const h1 = host.querySelector('h1');
    if (h1?.textContent) document.title = `${h1.textContent} · ${SITE.name}`;
    headerCtrl?.setActiveRoute(path);
  } else {
    const host = ensureRealmShell('me');
    document.body.dataset.page = 'home';
    document.title = `${SITE.name}`;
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
  return 'me';
}

function navigate(urlString: string, push = true): void {
  const target = new URL(urlString, window.location.origin);
  const nextPath = normalizePath(target.pathname);
  const currentPath = normalizePath(window.location.pathname);

  if (nextPath === currentPath && !target.hash) {
    window.scrollTo({ top: 0, behavior: isMotionAllowed() ? 'smooth' : 'auto' });
    return;
  }

  const switchingRealm = currentRealm !== targetRealmOf(nextPath);

  if (push) {
    window.history.pushState({}, '', withBase(nextPath) + target.hash);
  }

  const runRender = () => renderRoute(nextPath, !target.hash);

  const startVT = (document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  }).startViewTransition;

  // Use smooth direct WAAPI choreography instead of cross-page ViewTransition ghosting
  // when entering/leaving dark blueprint Experiments, blog notebook, or separate identity realms
  const isEnteringLabOrLeavingLab =
    nextPath === '/me/experiments' || currentPath === '/me/experiments';
  const isBlogRoute = nextPath.startsWith('/me/blog');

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

renderRoute(window.location.pathname, false);
