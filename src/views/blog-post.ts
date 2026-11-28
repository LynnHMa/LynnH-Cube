import { getAdjacentPosts, getPostBySlug } from '../content/loader';
import { moveVerticalRail, springAnimate } from '../motion/engine';
import { getCurrentIdentity, subscribeIdentity } from '../motion/identity';
import { bindImageLightbox } from '../motion/lightbox';
import { withBase } from '../utils/paths';

export function mountBlogPostView(container: HTMLElement, slug: string): () => void {
  const post = getPostBySlug(slug);
  if (!post) {
    container.innerHTML = `
      <article class="notebook-sheet blog-sheet reader-shell">
        <div class="binder-holes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <a class="reader-back" href="${withBase('/me/blog/')}" data-link>← 返回博客</a>
        <h1>没找到这篇文章</h1>
        <p class="reader-summary">可能链接有误，或者文章已经移走。</p>
      </article>
    `;
    return () => {};
  }

  const { prev, next } = getAdjacentPosts(post.slug);

  container.innerHTML = `
    <div class="reading-progress" aria-hidden="true">
      <div class="reading-progress-fill" id="readingProgressFill"></div>
    </div>

    <div class="reader-shell">
      <div class="reader-topbar">
        <a class="reader-back-pill" href="${withBase('/me/blog/')}" data-link>← 返回博客</a>
        <span class="reader-cat-tab">${post.category}</span>
      </div>

      <!-- 100% Solid Opaque Notebook Paper (ZERO opacity fade -> eliminates blue load flash!) -->
      <article class="notebook-sheet blog-sheet">
        <div class="binder-holes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>

        <header class="reader-head">
          <div class="reader-meta">
            <span>${post.date}</span>
            <span>约 ${post.readingMinutes} 分钟</span>
            ${post.tags.map((t) => `<i class="blog-tag">#${t}</i>`).join('')}
          </div>
          <h1>${post.title}</h1>
          <p class="reader-summary">${post.summary}</p>
        </header>

        <div class="prose" id="postProse">${post.html}</div>

        <nav class="post-adj-nav" aria-label="相邻文章">
          ${
            prev
              ? `<a class="post-adj-link" href="${withBase(`/me/blog/${prev.slug}`)}" data-link>
                  <small>← 上一篇</small>
                  <strong>${prev.title}</strong>
                </a>`
              : '<div></div>'
          }
          ${
            next
              ? `<a class="post-adj-link is-next" href="${withBase(`/me/blog/${next.slug}`)}" data-link>
                  <small>下一篇 →</small>
                  <strong>${next.title}</strong>
                </a>`
              : ''
          }
        </nav>
      </article>

      ${
        post.headings.length > 0
          ? `<aside class="toc-aside" aria-label="目录">
              <div class="toc-track-wrap">
                <span class="toc-active-rail" id="tocActiveRail" aria-hidden="true"></span>
                <ul class="toc-list">
                  ${post.headings
                    .map(
                      (h) =>
                        `<li><a href="#${h.id}" data-toc-id="${h.id}" data-depth="${h.depth}">${h.text}</a></li>`
                    )
                    .join('')}
                </ul>
              </div>
            </aside>`
          : ''
      }
    </div>
  `;

  // Reading progress ribbon (rAF-throttled)
  const progressFill = container.querySelector<HTMLElement>('#readingProgressFill');
  let scrollRaf = 0;

  const updateProgress = () => {
    scrollRaf = 0;
    if (!progressFill) return;
    const doc = document.documentElement;
    const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
    progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  const onScroll = () => {
    if (!scrollRaf) scrollRaf = requestAnimationFrame(updateProgress);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateProgress();

  // Copy code buttons
  const copyButtons = Array.from(container.querySelectorAll<HTMLButtonElement>('.code-copy-btn'));
  const copyTimers = new Map<HTMLButtonElement, number>();

  const onCopyClick = async (e: Event) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const text = decodeURIComponent(btn.dataset.code ?? '');
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = '已复制 ✓';
      btn.classList.add('is-copied');
      springAnimate(
        btn,
        [
          { transform: 'scale(0.94)' },
          { transform: 'scale(1.06)', offset: 0.7 },
          { transform: 'scale(1)' },
        ],
        { duration: 240, fill: 'none' }
      );
    } catch {
      btn.textContent = '复制失败';
    }

    const prevTimer = copyTimers.get(btn);
    if (prevTimer) window.clearTimeout(prevTimer);
    copyTimers.set(
      btn,
      window.setTimeout(() => {
        btn.textContent = '复制';
        btn.classList.remove('is-copied');
      }, 1800)
    );
  };
  copyButtons.forEach((b) => b.addEventListener('click', onCopyClick));

  // Unboxed right TOC with sliding vertical rail
  const tocLinks = Array.from(container.querySelectorAll<HTMLAnchorElement>('.toc-list a'));
  const tocRail = container.querySelector<HTMLElement>('#tocActiveRail');
  const headingEls = post.headings
    .map((h) => container.querySelector<HTMLElement>(`[id="${CSS.escape(h.id)}"]`))
    .filter((el): el is HTMLElement => Boolean(el));

  let tocObserver: IntersectionObserver | null = null;

  const setActiveToc = (id: string, immediate = false) => {
    let activeLink: HTMLAnchorElement | null = null;
    tocLinks.forEach((a) => {
      const act = a.dataset.tocId === id;
      a.classList.toggle('is-active', act);
      if (act) activeLink = a;
    });
    if (activeLink) {
      requestAnimationFrame(() => moveVerticalRail(activeLink, tocRail, immediate));
    }
  };

  if (tocLinks.length > 0 && headingEls.length > 0 && typeof IntersectionObserver !== 'undefined') {
    setActiveToc(headingEls[0].id, true);

    tocObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveToc(visible[0].target.id, false);
        }
      },
      { rootMargin: '-48px 0px -65% 0px', threshold: 0.01 }
    );
    headingEls.forEach((el) => tocObserver?.observe(el));
  }

  const syncBlogPersona = () => {
    document.body.dataset.blogPersona = getCurrentIdentity().toLowerCase();
  };
  syncBlogPersona();
  const offIdentity = subscribeIdentity(syncBlogPersona);
  const offLightbox = bindImageLightbox(container.querySelector<HTMLElement>('#postProse'), {
    selector: 'img',
    getTheme: () => getCurrentIdentity().toLowerCase(),
  });

  return () => {
    delete document.body.dataset.blogPersona;
    offIdentity();
    offLightbox();
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    window.removeEventListener('scroll', onScroll);
    copyButtons.forEach((b) => b.removeEventListener('click', onCopyClick));
    copyTimers.forEach((t) => window.clearTimeout(t));
    tocObserver?.disconnect();
  };
}
