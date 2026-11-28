import { getAllPosts, getCategories, type BlogPost } from '../content/loader';
import { animateFlip } from '../motion/flip';
import { animateHeightTransition, mountRowHighlight } from '../motion/engine';
import { getCurrentIdentity, subscribeIdentity } from '../motion/identity';
import { withBase } from '../utils/paths';

const pad2 = (n: number) => String(n).padStart(2, '0');

export function mountBlogListView(container: HTMLElement): () => void {
  const posts = getAllPosts();
  const categories = getCategories();

  let activeCategory = '全部';
  let keyword = '';
  let searchTimer = 0;

  container.innerHTML = `
    <div class="blog-stage">
      <header class="blog-masthead">
        <div class="blog-masthead-left">
          <div class="blog-kicker">
            <span class="blog-kicker-slash" aria-hidden="true"><i class="is-blue"></i><i class="is-red"></i></span>
            <span>NOTEBOOK // /ME/BLOG</span>
          </div>
          <h1>BLOG</h1>
        </div>

        <div class="blog-masthead-right">
          <div class="blog-search-box">
            <input
              type="search"
              class="underline-search"
              id="blogSearchInput"
              placeholder="按标题或标签筛选..."
              aria-label="搜索文章"
            />
            <span class="underline-search-bar" aria-hidden="true"></span>
          </div>
          <div class="blog-count-badge" id="blogCountBadge">${pad2(posts.length)} 篇</div>
        </div>
      </header>

      <!-- Physical Colored Stationery Index Tabs mounted flush onto the notebook top edge -->
      <div class="blog-index-tabs" id="catRailBar" role="tablist" aria-label="文章分类">
        <button type="button" class="index-tab is-active" data-cat="全部" data-tone="ink" role="tab" aria-selected="true">
          <span>全部</span><b>${posts.length}</b>
        </button>
        ${categories
          .map((c, idx) => {
            const tone = idx % 3 === 0 ? 'blue' : idx % 3 === 1 ? 'red' : 'navy';
            return `<button type="button" class="index-tab" data-cat="${c.name}" data-tone="${tone}" role="tab" aria-selected="false">
              <span>${c.name}</span><b>${c.count}</b>
            </button>`;
          })
          .join('')}
      </div>

      <!-- 100% Opaque Ruled Notebook Paper (No data-reveal opacity fade -> ZERO blue flash on load!) -->
      <article class="notebook-sheet blog-sheet">
        <div class="binder-holes" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>

        <div class="blog-feed-clip" id="blogFeedClip">
          <div class="hover-list-wrap" id="blogListWrap">
            <div class="row-highlight-bg is-red" id="blogRowHighlight" aria-hidden="true"></div>
            <div id="blogFeedTable"></div>
          </div>
        </div>
      </article>
    </div>
  `;

  const feedClipEl = container.querySelector<HTMLElement>('#blogFeedClip');
  const feedEl = container.querySelector<HTMLElement>('#blogFeedTable');
  const countBadge = container.querySelector<HTMLElement>('#blogCountBadge');
  const catBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('.index-tab'));
  const searchInput = container.querySelector<HTMLInputElement>('#blogSearchInput');

  function getFiltered(): BlogPost[] {
    const q = keyword.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeCategory !== '全部' && p.category !== activeCategory) return false;
      if (!q) return true;
      const hay = `${p.title} ${p.summary} ${p.category} ${p.tags.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderRows(items: BlogPost[]): void {
    if (!feedEl) return;
    if (countBadge) countBadge.textContent = `${pad2(items.length)} 篇`;

    if (items.length === 0) {
      feedEl.innerHTML = `
        <div class="feed-empty" data-flip-id="__empty">
          没有找到匹配的文章。
        </div>
      `;
      return;
    }

    feedEl.innerHTML = items
      .map(
        (post, idx) => `
      <a
        class="blog-row"
        href="${withBase(`/me/blog/${post.slug}`)}"
        data-link
        data-flip-id="${post.slug}"
      >
        <div class="blog-row-num">${pad2(idx + 1)}</div>
        <div class="blog-row-main">
          <div class="blog-row-top">
            <h2>${post.title}</h2>
            <span class="blog-row-cat">${post.category}</span>
          </div>
          <p>${post.summary}</p>
          <div class="blog-row-meta">
            <span>${post.date}</span>
            <span>约 ${post.readingMinutes} 分钟</span>
            ${post.tags.map((t) => `<i class="blog-tag">#${t}</i>`).join('')}
          </div>
        </div>
      </a>`
      )
      .join('');
  }

  function applyFilters(useFlip = true): void {
    const items = getFiltered();
    if (!feedEl) return;
    if (useFlip) {
      animateHeightTransition(
        feedClipEl,
        () => animateFlip(feedEl, () => renderRows(items)),
        380
      );
    } else {
      renderRows(items);
    }
  }

  const syncTabs = () => {
    catBtns.forEach((b) => {
      const act = b.dataset.cat === activeCategory;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', act ? 'true' : 'false');
    });
  };

  const onCatClick = (e: Event) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const cat = btn.dataset.cat ?? '全部';
    if (cat === activeCategory) return;
    activeCategory = cat;
    syncTabs();
    applyFilters(true);
  };

  const onSearchInput = () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      keyword = searchInput?.value ?? '';
      applyFilters(true);
    }, 110);
  };

  catBtns.forEach((b) => b.addEventListener('click', onCatClick));
  searchInput?.addEventListener('input', onSearchInput);

  const destroyHighlight = mountRowHighlight(
    container.querySelector<HTMLElement>('#blogListWrap'),
    '.blog-row',
    container.querySelector<HTMLElement>('#blogRowHighlight')
  );

  const syncBlogPersona = () => {
    document.body.dataset.blogPersona = getCurrentIdentity().toLowerCase();
  };
  syncBlogPersona();
  const offIdentity = subscribeIdentity(syncBlogPersona);

  renderRows(posts);
  syncTabs();

  return () => {
    delete document.body.dataset.blogPersona;
    offIdentity();
    window.clearTimeout(searchTimer);
    destroyHighlight();
    catBtns.forEach((b) => b.removeEventListener('click', onCatClick));
    searchInput?.removeEventListener('input', onSearchInput);
  };
}
