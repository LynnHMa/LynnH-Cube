import {
  NURLME_CHANGELOG,
  NURLME_COMMITS,
  NURLME_DOWNLOADS,
  NURLME_GUIDES,
  NURLME_INTRO_PARAGRAPHS,
  NURLME_LORE_PARTS,
  NURLME_RETRACTED_LINE,
} from '../data/nurlme';
import { isMotionAllowed, SILKY_EASE } from '../motion/engine';
import { renderWordmark } from '../motion/wordmarks';
import { withBase } from '../utils/paths';

type DimTabId = 'intro' | 'work' | 'download' | 'useful' | 'history' | 'about' | 'commits';

const DIM_TABS: Array<{ id: DimTabId; label: string }> = [
  { id: 'intro', label: '简介' },
  { id: 'work', label: '事迹' },
  { id: 'download', label: '下载游戏' },
  { id: 'useful', label: '百宝书' },
  { id: 'history', label: '更新日志' },
  { id: 'about', label: '自媒体' },
  { id: 'commits', label: '回归记录' },
];

export function mountNurlMeView(container: HTMLElement): () => void {
  let activePanel: DimTabId | null = null;

  container.innerHTML = `
    <div class="dim-bg" aria-hidden="true"></div>
    <div class="dim-wrapper" id="dimWrapper">
      <a class="dim-back-pill" href="${withBase('/me')}" data-link>← 返回 /me</a>

      <!-- Centered HTML5 UP Dimension Hub -->
      <header class="dim-header" id="dimHeader">
        <div class="dim-logo">
          <img src="${withBase('/avatars/nurlme.png')}" alt="糯米-NurlMe 像素头像" class="dim-logo-img" width="85" height="85" />
        </div>

        <div class="dim-stem" aria-hidden="true"></div>

        <div class="dim-content">
          <div class="dim-inner">
            <div class="dim-wm-row" id="dimWordmark"></div>
            <h1 class="dim-title">糯米-NurlMe</h1>
            <p class="dim-subtitle">一个普通的玩家 · 过去的 NurlMe 归档（2021–2025 · 实验失败已封存）</p>
          </div>
        </div>

        <div class="dim-stem" aria-hidden="true"></div>

        <nav class="dim-nav" aria-label="NurlMe 旧站导航">
          <ul>
            ${DIM_TABS.map(
              (t) => `<li><button type="button" data-dim-open="${t.id}">${t.label}</button></li>`
            ).join('')}
          </ul>
        </nav>
      </header>

      <!-- Centered Modal Article Overlay (faithful to Dimension #main > article) -->
      <div class="dim-main" id="dimMain" hidden>
        <article class="dim-article" id="dimArticle" role="dialog" aria-modal="true">
          <button type="button" class="dim-close" id="dimCloseBtn" aria-label="关闭弹窗">×</button>
          <div id="dimArticleBody"></div>
        </article>
      </div>

      <footer class="dim-footer">
        <p class="dim-copyright">
          © 2025 NurlMe. 套的模板: <a href="https://html5up.net" target="_blank" rel="noopener noreferrer">HTML5 UP</a>
          · <a href="https://github.com/LynnHMa/dohuynmma.github.io" target="_blank" rel="noopener noreferrer">GitHub 源码</a>
        </p>
      </footer>
    </div>
  `;

  const dimWrapper = container.querySelector<HTMLElement>('#dimWrapper');
  const dimHeader = container.querySelector<HTMLElement>('#dimHeader');
  const dimMain = container.querySelector<HTMLElement>('#dimMain');
  const dimArticle = container.querySelector<HTMLElement>('#dimArticle');
  const dimArticleBody = container.querySelector<HTMLElement>('#dimArticleBody');
  const closeBtn = container.querySelector<HTMLButtonElement>('#dimCloseBtn');

  renderWordmark(container.querySelector<HTMLElement>('#dimWordmark'), 'NurlMe', 'hero');

  function buildArticleHtml(id: DimTabId): string {
    switch (id) {
      case 'intro':
        return `
          <h2 class="major">简介</h2>
          <p class="dim-era-note">归档自 2024-03-10 commit <code>6c030d8</code></p>
          ${NURLME_INTRO_PARAGRAPHS.map((p) => `<p>${p}</p>`).join('')}
        `;

      case 'work':
        return `
          <h2 class="major">事迹</h2>
          <p class="dim-era-note">完整还原自 2024 年初提交（原文留档，保留当时语气）</p>
          ${NURLME_LORE_PARTS.map(
            (part) => `
            <section class="dim-lore-sec">
              <h3>${part.heading}</h3>
              ${part.paragraphs.map((p) => `<p>${p}</p>`).join('')}
            </section>`
          ).join('')}
        `;

      case 'download':
        return `
          <h2 class="major">下载游戏</h2>
          <p>《国王的花园》2024–2025 PVZ 改版归档（原页面夸克网盘直链）：</p>
          <div class="dim-link-list">
            ${NURLME_DOWNLOADS.map(
              (d) =>
                `<p><a class="dim-ext-link" href="${d.href}" target="_blank" rel="noopener noreferrer">${d.label} ↗</a></p>`
            ).join('')}
          </div>
        `;

      case 'useful':
        return `
          <h2 class="major">百宝书</h2>
          <p>这里放了一些对游戏有用的帮助,你也可以在这里有一些意外地收获?</p>
          ${NURLME_GUIDES.map(
            (g) => `
            <section class="dim-guide-item">
              <h3>${g.title}</h3>
              <div class="dim-img-box">
                <img src="${g.img}" alt="${g.title}" loading="lazy" />
                <p class="dim-img-fallback" hidden>${g.fallbackNote}</p>
              </div>
            </section>`
          ).join('')}
        `;

      case 'history':
        return `
          <h2 class="major">更新日志</h2>
          ${NURLME_CHANGELOG.map(
            (rel) => `
            <section class="dim-rel-sec">
              <h3>${rel.version}</h3>
              <div class="dim-rel-notes">
                ${rel.notes.map((n) => `<p>${n}</p>`).join('')}
              </div>
            </section>`
          ).join('')}
        `;

      case 'about':
        return `
          <h2 class="major">自媒体</h2>
          <p>
            <a class="dim-ext-link" href="https://space.bilibili.com/405288318" target="_blank" rel="noopener noreferrer">
              前往 B站主页（space.bilibili.com/405288318）↗
            </a>
          </p>
          <p>↑ 这是我的B站主页，点击即可进入，其他平台同名，但是粉丝不多，我就不放出来了，直接搜 NurlMe 即可。</p>
        `;

      case 'commits':
        return `
          <h2 class="major">回归记录 · 失败的实验</h2>
          <p>以下是 <code>LynnHMa/dohuynmma.github.io</code> 仓库真实演进轨迹：</p>
          <div class="dim-commit-list">
            ${NURLME_COMMITS.map(
              (c) => `
              <div class="dim-commit-row">
                <code>${c.sha}</code>
                <span>${c.date}</span>
                <p>${c.summary}</p>
              </div>`
            ).join('')}
          </div>
          <blockquote class="dim-retracted">
            <strong>[${NURLME_RETRACTED_LINE.date} · commit ${NURLME_RETRACTED_LINE.sha}] ${NURLME_RETRACTED_LINE.title}</strong>
            <p>${NURLME_RETRACTED_LINE.quote}</p>
          </blockquote>
        `;
    }
  }

  function openArticle(id: DimTabId, updateHash = true): void {
    if (!dimMain || !dimHeader || !dimArticle || !dimArticleBody || !dimWrapper) return;
    activePanel = id;
    dimWrapper.classList.add('is-article-visible');
    dimHeader.hidden = true;
    dimMain.hidden = false;
    dimArticleBody.innerHTML = buildArticleHtml(id);

    // Graceful silent fallback if legacy third-party bmp.ovh image host cannot load
    dimArticleBody.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
      img.addEventListener('error', () => {
        img.hidden = true;
        const fb = img.parentElement?.querySelector<HTMLElement>('.dim-img-fallback');
        if (fb) fb.hidden = false;
      });
    });

    if (updateHash) {
      window.history.replaceState({}, '', `${withBase('/nurlme')}#${id}`);
    }

    if (isMotionAllowed()) {
      dimArticle.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 12px, 0) scale(0.985)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 280, easing: SILKY_EASE }
      );
    }
    dimMain.scrollTop = 0;
  }

  function closeArticle(): void {
    if (!dimMain || !dimHeader || !dimWrapper || activePanel === null) return;
    activePanel = null;
    dimWrapper.classList.remove('is-article-visible');
    dimMain.hidden = true;
    dimHeader.hidden = false;
    window.history.replaceState({}, '', withBase('/nurlme'));

    if (isMotionAllowed()) {
      dimHeader.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 8px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 260, easing: SILKY_EASE }
      );
    }
  }

  const onNavClick = (e: Event) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-dim-open]');
    if (!btn) return;
    const id = btn.dataset.dimOpen as DimTabId;
    if (id) openArticle(id, true);
  };

  const onBackdropClick = (e: MouseEvent) => {
    if (e.target === dimMain) closeArticle();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && activePanel !== null) {
      closeArticle();
    }
  };

  dimHeader?.addEventListener('click', onNavClick);
  closeBtn?.addEventListener('click', closeArticle);
  dimMain?.addEventListener('click', onBackdropClick);
  window.addEventListener('keydown', onKeyDown);

  const initialHash = window.location.hash.replace(/^#/, '') as DimTabId;
  if (DIM_TABS.some((t) => t.id === initialHash)) {
    openArticle(initialHash, false);
  }

  return () => {
    dimHeader?.removeEventListener('click', onNavClick);
    closeBtn?.removeEventListener('click', closeArticle);
    dimMain?.removeEventListener('click', onBackdropClick);
    window.removeEventListener('keydown', onKeyDown);
  };
}
