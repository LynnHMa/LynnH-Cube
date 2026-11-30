import { getAllPosts } from '../content/loader';
import { PERSONA_PROFILES, type SocialLink } from '../data/site';
import {
  animateFootnoteSwap,
  animateHeightTransition,
  appendRichInline,
  isMotionAllowed,
  renderRichParagraphs,
  SILKY_EASE,
} from '../motion/engine';
import {
  advanceIdentityEgg,
  getCurrentIdentity,
  getIdentityClicks,
  getUnlockedIdentities,
  isIdentityUnlocked,
  subscribeIdentity,
  type IdentityId,
  type IdentityState,
} from '../motion/identity';
import { renderClickCounter } from '../motion/counter';
import { renderWordmark } from '../motion/wordmarks';
import { withBase } from '../utils/paths';

function escapeHtml(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const pad2 = (n: number) => String(n).padStart(2, '0');

const ICONS = {
  blog: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><rect x="2.5" y="1.8" width="11" height="12.4"/><path d="M5.5 5.5h5M5.5 8.5h5M5.5 11.5h3"/></svg>`,
  lab: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M6 2h4M6.8 2v4.2L3.2 13.4a.6.6 0 0 0 .55.85h8.5a.6.6 0 0 0 .55-.85L9.2 6.2V2"/><path d="M5.3 10.2h5.4"/></svg>`,
  portal: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M9.5 2.5h4v4M13.2 2.8L7.2 8.8"/><path d="M12.5 9.5v4h-10v-10h4"/></svg>`,
  github: `<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1.2a6.8 6.8 0 0 0-2.15 13.25c.34.06.46-.15.46-.33v-1.26c-1.88.41-2.28-.8-2.28-.8-.31-.78-.75-.99-.75-.99-.62-.42.05-.41.05-.41.68.05 1.04.7 1.04.7.61 1.04 1.59.74 1.98.57.06-.44.24-.74.43-.91-1.5-.17-3.08-.75-3.08-3.34 0-.74.26-1.34.7-1.82-.07-.17-.3-.86.07-1.79 0 0 .57-.18 1.87.7a6.5 6.5 0 0 1 3.4 0c1.3-.88 1.87-.7 1.87-.7.37.93.14 1.62.07 1.79.44.48.7 1.08.7 1.82 0 2.6-1.58 3.17-3.09 3.33.25.21.46.63.46 1.26v1.87c0 .18.12.39.47.33A6.8 6.8 0 0 0 8 1.2Z"/></svg>`,
  bilibili: `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="square" aria-hidden="true"><path d="M4.8 2.4L6.6 4.4M11.2 2.4L9.4 4.4"/><rect x="2" y="4.5" width="12" height="9" rx="1.5"/><path d="M5.6 8v1.8M10.4 8v1.8"/></svg>`,
};

export function mountHomeView(container: HTMLElement): () => void {
  const recentPosts = getAllPosts().slice(0, 3);
  let activeProfile = PERSONA_PROFILES[getCurrentIdentity()];
  let activeTechName = activeProfile.techItems[0]?.name ?? '';
  let activeInventoryName = activeProfile.inventoryItems?.[0]?.name ?? '';
  let currentClicks = getIdentityClicks();
  const openedQaByIdentity = new Map<IdentityId, Set<number>>();

  function getOpenedQaSet(profile: (typeof PERSONA_PROFILES)[IdentityId]): Set<number> {
    let set = openedQaByIdentity.get(profile.id);
    if (!set) {
      set = profile.qa.length > 0 ? new Set([0]) : new Set();
      openedQaByIdentity.set(profile.id, set);
    }
    return set;
  }

  container.innerHTML = `
    <div class="home" id="homeRoot">
      <section class="home-hero" data-reveal>
        <div class="hero-copy" id="heroCopy">
          <button type="button" class="hero-wordmark-btn" id="heroWordmarkBtn"></button>

          <div class="hero-meta-row">
            <span class="click-counter is-hero" id="heroClickCounter" title="计数器">×0</span>
            <span class="unlock-toast" id="heroUnlockToast" aria-live="polite"></span>
            <div class="persona-badges" id="personaBadges"></div>
          </div>

          <p class="hero-lead" id="heroLead"></p>
          <div class="hero-bio rich-text" id="heroBio"></div>

          <div class="hero-links">
            <a class="hbtn is-primary" href="${withBase('/me/blog/')}" data-link>${ICONS.blog}<span>BLOG</span></a>
            <a class="hbtn is-ghost" href="${withBase('/me/experiments')}" data-link>${ICONS.lab}<span>EXPERIMENTS</span></a>
            <span class="hero-social-links" id="heroSocialLinks"></span>
          </div>
        </div>

        <div class="hero-art">
          <div class="art-inner" id="artInner">
            <i class="art-s s1"></i><i class="art-s s2"></i><i class="art-s s3"></i><i class="art-s s4"></i><i class="art-s s5"></i>
            <b class="art-plus p1" aria-hidden="true">+</b><b class="art-plus p2" aria-hidden="true">+</b>

            <button type="button" class="art-avatar" id="heroAvatarBtn" aria-label="？？？">
              <img src="${withBase('/avatars/lynnhma.png')}" alt="" id="heroAvatarImg" width="170" height="170" />
            </button>

            <div class="code-card" id="personaCodeCard">
              <div class="code-card-head">
                <span class="code-dots" aria-hidden="true"><i></i><i></i></span>
                <span class="code-card-title" id="personaCodeTitle">{ CODE }</span>
              </div>
              <pre class="code-card-body" id="personaCodeBody"></pre>
            </div>
          </div>
        </div>
      </section>

      <!-- Standalone Identity Portal Strip (only shown for NurlMe / CunMin18 so Hero stays a clean 4-button row) -->
      <div id="identityPortalMount"></div>

      <div class="bento">
        <section class="tile t-qa" data-reveal>
          <header class="tile-head"><span class="tile-no">01</span><h2 id="qaSectionTitle">ABOUT</h2></header>
          <div class="qa-list" id="qaList"></div>
        </section>

        <section class="tile t-tools" data-reveal>
          <header class="tile-head"><span class="tile-no">02</span><h2 id="techSectionTitle">ATTEMPT</h2></header>
          <div class="chip-cloud" id="techChipCloud"></div>
          <div class="tech-footnote" id="techFootnote" aria-live="polite"></div>
        </section>

        <section class="tile t-inventory" id="inventoryTile" data-reveal hidden>
          <header class="tile-head">
            <span class="tile-no">03</span>
            <h2 id="inventorySectionTitle">INVENTORY</h2>
            <span class="tile-more inventory-count" id="inventoryCount"></span>
          </header>
          <div class="chip-cloud" id="inventoryChipCloud"></div>
          <div class="tech-footnote" id="inventoryFootnote" aria-live="polite"></div>
        </section>

        <section class="tile t-notes" data-reveal>
          <header class="tile-head">
            <span class="tile-no" id="notesTileNo">03</span><h2>BLOG</h2>
            <a class="text-link tile-more" href="${withBase('/me/blog/')}" data-link>全部 →</a>
          </header>
          <div class="mini-post-list">
            ${recentPosts
              .map(
                (post, i) => `
              <a class="mini-post-row" href="${withBase(`/me/blog/${post.slug}`)}" data-link>
                <span class="mini-post-no">${pad2(i + 1)}</span>
                <span class="mini-post-main">
                  <strong>${escapeHtml(post.title)}</strong>
                  <em>${post.date}</em>
                </span>
              </a>`
              )
              .join('')}
          </div>
        </section>

        <a class="tile t-lab" href="${withBase('/me/experiments')}" data-link data-reveal>
          <header class="tile-head"><span class="tile-no" id="labTileNo">04</span><span class="unlock-ratio" id="homeUnlockRatio">1 / 3</span></header>
          <h2 class="lab-big">EXPERIMENTS</h2>
          <div class="unlock-pills" id="homeUnlockPills"></div>
          <span class="lab-go">档案室 →</span>
        </a>
      </div>
    </div>
  `;

  const copyEl = container.querySelector<HTMLElement>('#heroCopy');
  const artInner = container.querySelector<HTMLElement>('#artInner');
  const heroAvatarBtn = container.querySelector<HTMLButtonElement>('#heroAvatarBtn');
  const heroAvatarImg = container.querySelector<HTMLImageElement>('#heroAvatarImg');
  const heroWordmarkBtn = container.querySelector<HTMLButtonElement>('#heroWordmarkBtn');
  const heroCounter = container.querySelector<HTMLElement>('#heroClickCounter');
  const unlockToast = container.querySelector<HTMLElement>('#heroUnlockToast');
  const badgesEl = container.querySelector<HTMLElement>('#personaBadges');
  const leadEl = container.querySelector<HTMLElement>('#heroLead');
  const bioEl = container.querySelector<HTMLElement>('#heroBio');
  const heroSocialEl = container.querySelector<HTMLElement>('#heroSocialLinks');
  const portalMount = container.querySelector<HTMLElement>('#identityPortalMount');
  const codeTitleEl = container.querySelector<HTMLElement>('#personaCodeTitle');
  const codeBodyEl = container.querySelector<HTMLElement>('#personaCodeBody');
  const qaTitleEl = container.querySelector<HTMLElement>('#qaSectionTitle');
  const qaListEl = container.querySelector<HTMLElement>('#qaList');
  const techTitleEl = container.querySelector<HTMLElement>('#techSectionTitle');
  const techCloudEl = container.querySelector<HTMLElement>('#techChipCloud');
  const techFootnoteEl = container.querySelector<HTMLElement>('#techFootnote');
  const inventoryTileEl = container.querySelector<HTMLElement>('#inventoryTile');
  const inventoryTitleEl = container.querySelector<HTMLElement>('#inventorySectionTitle');
  const inventoryCountEl = container.querySelector<HTMLElement>('#inventoryCount');
  const inventoryCloudEl = container.querySelector<HTMLElement>('#inventoryChipCloud');
  const inventoryFootnoteEl = container.querySelector<HTMLElement>('#inventoryFootnote');
  const notesTileNoEl = container.querySelector<HTMLElement>('#notesTileNo');
  const labTileNoEl = container.querySelector<HTMLElement>('#labTileNo');
  const unlockRatioEl = container.querySelector<HTMLElement>('#homeUnlockRatio');
  const unlockPillsEl = container.querySelector<HTMLElement>('#homeUnlockPills');

  let toastTimer = 0;

  function renderUnlockSummary(): void {
    const unlocked = getUnlockedIdentities();
    const count = 1 + unlocked.size;
    if (unlockRatioEl) unlockRatioEl.textContent = `${count} / 3`;

    if (unlockPillsEl) {
      const nUnlocked = isIdentityUnlocked('NurlMe');
      const cUnlocked = isIdentityUnlocked('CunMin18');
      unlockPillsEl.innerHTML = `
        <span class="unlock-chip is-open">LynnH</span>
        <span class="unlock-chip ${nUnlocked ? 'is-open' : 'is-locked'}">${nUnlocked ? 'NurlMe' : 'N▓r#M░'}</span>
        <span class="unlock-chip ${cUnlocked ? 'is-open' : 'is-locked'}">${cUnlocked ? 'CunMin18' : 'C▒█M▓n#8'}</span>
      `;
    }
  }

  function renderQaList(profile: (typeof PERSONA_PROFILES)[IdentityId]): void {
    if (!qaListEl) return;
    const openSet = getOpenedQaSet(profile);

    qaListEl.innerHTML = profile.qa
      .map((item, idx) => {
        const isOpen = openSet.has(idx);
        return `
          <div class="qa-item${isOpen ? ' is-open' : ''}" data-qa-idx="${idx}">
            <button type="button" class="qa-trigger" aria-expanded="${isOpen ? 'true' : 'false'}">
              <span class="qa-q rich-text"></span>
              <span class="qa-plus" aria-hidden="true">${isOpen ? '−' : '+'}</span>
            </button>
            <div class="qa-panel rich-text" ${isOpen ? '' : 'hidden'}></div>
          </div>
        `;
      })
      .join('');

    const opts = { clicks: currentClicks };
    qaListEl.querySelectorAll<HTMLElement>('.qa-q').forEach((qEl, idx) => {
      const qaItem = profile.qa[idx];
      if (qaItem) appendRichInline(qEl, qaItem.q, opts);
    });
    qaListEl.querySelectorAll<HTMLElement>('.qa-panel').forEach((panelEl, idx) => {
      const qaItem = profile.qa[idx];
      if (qaItem) renderRichParagraphs(panelEl, qaItem.a, opts);
    });
  }

  function formatTechLabel(item: { name: string; task?: string }): string {
    return item.task ? `[${item.task}] ${item.name}` : item.name;
  }

  function renderChipPanel(
    cloudEl: HTMLElement | null,
    footnoteEl: HTMLElement | null,
    items: (typeof PERSONA_PROFILES)[IdentityId]['techItems'],
    activeName: string,
    attrName: 'tech' | 'inventory'
  ): string {
    if (!cloudEl || !footnoteEl) return activeName;
    const resolvedName = items.some((t) => t.name === activeName) ? activeName : (items[0]?.name ?? '');

    const renderChip = (item: (typeof items)[number]) => `
        <button
          type="button"
          class="tech-chip${item.name === resolvedName ? ' is-selected' : ''}"
          data-tone="${item.tone}"
          data-${attrName}="${escapeHtml(item.name)}"
        >${escapeHtml(item.name)}</button>`;

    const hasGroups = items.some((t) => Boolean(t.group));
    cloudEl.classList.toggle('is-grouped', hasGroups);

    if (hasGroups) {
      const grouped = new Map<string, typeof items>();
      for (const item of items) {
        const key = item.group ?? 'OTHER';
        const bucket = grouped.get(key) ?? [];
        bucket.push(item);
        grouped.set(key, bucket);
      }
      cloudEl.innerHTML = Array.from(grouped.entries())
        .map(
          ([group, groupItems]) => `
        <div class="tech-group">
          <span class="tech-group-label">${escapeHtml(group)}</span>
          <div class="tech-group-chips">${groupItems.map(renderChip).join('')}</div>
        </div>`
        )
        .join('');
    } else {
      cloudEl.innerHTML = items.map(renderChip).join('');
    }

    const selected = items.find((x) => x.name === resolvedName) ?? items[0];
    if (selected) {
      animateFootnoteSwap(footnoteEl, formatTechLabel(selected), selected.note, true, {
        clicks: currentClicks,
      });
    }
    return resolvedName;
  }

  function renderTechStack(profile: (typeof PERSONA_PROFILES)[IdentityId]): void {
    activeTechName = renderChipPanel(
      techCloudEl,
      techFootnoteEl,
      profile.techItems,
      activeTechName,
      'tech'
    );
  }

  function renderInventory(profile: (typeof PERSONA_PROFILES)[IdentityId]): void {
    const items = profile.inventoryItems ?? [];
    const hasInventory = items.length > 0;
    if (inventoryTileEl) inventoryTileEl.hidden = !hasInventory;
    if (notesTileNoEl) notesTileNoEl.textContent = hasInventory ? '04' : '03';
    if (labTileNoEl) labTileNoEl.textContent = hasInventory ? '05' : '04';
    if (!hasInventory) return;

    if (inventoryTitleEl) inventoryTitleEl.textContent = profile.inventoryTitle ?? 'INVENTORY';
    if (inventoryCountEl) inventoryCountEl.textContent = `${items.length} ITEMS`;
    activeInventoryName = renderChipPanel(
      inventoryCloudEl,
      inventoryFootnoteEl,
      items,
      activeInventoryName,
      'inventory'
    );
  }

  function applyPersona(state?: IdentityState): void {
    const id = state?.current ?? getCurrentIdentity();
    const clicks = state?.clicks ?? getIdentityClicks();
    currentClicks = clicks;
    const profile = PERSONA_PROFILES[id];
    activeProfile = profile;

    document.body.dataset.mePersona = id.toLowerCase();

    if (heroAvatarImg) {
      heroAvatarImg.classList.toggle('is-pixel', id === 'NurlMe');
      if (state?.glitchLevel === 'heavy' && id === 'CunMin18') {
        heroAvatarImg.src = withBase('/avatars/cunmin18-hacked.png');
        window.setTimeout(() => {
          if (getCurrentIdentity() === 'CunMin18') {
            heroAvatarImg.src = withBase('/avatars/cunmin18.png');
          }
        }, 280);
      } else {
        heroAvatarImg.src =
          id === 'NurlMe'
            ? withBase('/avatars/nurlme.png')
            : id === 'CunMin18'
              ? withBase('/avatars/cunmin18.png')
              : withBase('/avatars/lynnhma.png');
      }
    }

    renderWordmark(heroWordmarkBtn, id, 'hero', state?.prev);
    renderClickCounter(heroCounter, clicks, id, Boolean(state));

    if (unlockToast && state?.justUnlocked) {
      unlockToast.textContent = `已解锁 ${state.justUnlocked}`;
      unlockToast.classList.add('is-visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        unlockToast.classList.remove('is-visible');
      }, 2600);
    }

    if (badgesEl) {
      badgesEl.innerHTML = '';
      for (const b of profile.badges) {
        const badgeEl = document.createElement('span');
        badgeEl.className = 'persona-badge rich-text';
        badgeEl.dataset.tone = b.tone;
        appendRichInline(badgeEl, b.text, { clicks });
        badgesEl.append(badgeEl);
      }
    }

    if (leadEl) {
      leadEl.innerHTML = '';
      leadEl.classList.add('rich-text');
      appendRichInline(leadEl, profile.tagline, { clicks });
    }
    renderRichParagraphs(bioEl, profile.bio, { clicks });

    if (heroSocialEl) {
      heroSocialEl.innerHTML = profile.socialLinks
        .map((link: SocialLink) => {
          const iconKey =
            link.icon ??
            (link.label.toLowerCase() === 'github'
              ? 'github'
              : link.label.toLowerCase() === 'bilibili'
                ? 'bilibili'
                : 'portal');
          const icon = iconKey === 'github' ? ICONS.github : iconKey === 'bilibili' ? ICONS.bilibili : ICONS.portal;
          return `<a class="hbtn is-social" href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${icon}<span>${escapeHtml(link.label)}</span></a>`;
        })
        .join('');
    }

    if (codeTitleEl) codeTitleEl.textContent = `{ ${profile.codeTitle} }`;
    if (codeBodyEl) {
      codeBodyEl.textContent = profile.codeLines.join('\n');
    }

    if (portalMount) {
      if (profile.portalHref && profile.portalLabel) {
        const sub =
          id === 'NurlMe'
            ? '我过去的个人网站'
            : '拾八的个人网站';
        portalMount.innerHTML = `
          <a class="identity-portal-banner" href="${withBase(profile.portalHref)}" data-link>
            <span class="ipb-left">
              <span class="ipb-tag">${id.toUpperCase()} // SITE</span>
              <strong>${escapeHtml(sub)}</strong>
            </span>
            <span class="ipb-cta">${ICONS.portal}<span>进入 ${profile.portalLabel}</span></span>
          </a>`;
      } else {
        portalMount.innerHTML = '';
      }
    }

    if (qaTitleEl) qaTitleEl.textContent = profile.qaTitle;
    if (techTitleEl) techTitleEl.textContent = profile.techTitle;

    renderQaList(profile);
    renderTechStack(profile);
    renderInventory(profile);
    renderUnlockSummary();

    if (state && isMotionAllowed()) {
      copyEl?.animate(
        [
          { opacity: 0.5, transform: 'translate3d(0, 10px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 360, easing: SILKY_EASE }
      );
      artInner?.animate(
        [
          { transform: 'scale(0.97) rotate(-1deg)' },
          { transform: 'none' },
        ],
        { duration: 420, easing: SILKY_EASE }
      );
    }
  }

  const onIdentityTrigger = (e: Event) => {
    advanceIdentityEgg(e.currentTarget as HTMLElement);
  };

  const onPointerBlur = (e: PointerEvent) => {
    if (e.pointerType) (e.currentTarget as HTMLElement).blur();
  };

  const onQaClick = (e: Event) => {
    const trigger = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.qa-trigger');
    if (!trigger || !qaListEl) return;
    const itemEl = trigger.closest<HTMLElement>('.qa-item');
    if (!itemEl) return;
    const idx = Number(itemEl.dataset.qaIdx ?? 0);
    const openSet = getOpenedQaSet(activeProfile);
    const nextOpen = !openSet.has(idx);

    animateHeightTransition(
      qaListEl,
      () => {
        if (nextOpen) openSet.add(idx);
        else openSet.delete(idx);

        itemEl.classList.toggle('is-open', nextOpen);
        trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        const plusEl = trigger.querySelector<HTMLElement>('.qa-plus');
        if (plusEl) plusEl.textContent = nextOpen ? '−' : '+';
        const panelEl = itemEl.querySelector<HTMLElement>('.qa-panel');
        if (panelEl) panelEl.hidden = !nextOpen;
      },
      300
    );
  };

  const onChipClick = (e: Event) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.tech-chip');
    if (!btn || !techCloudEl || !techFootnoteEl) return;
    const found = activeProfile.techItems.find((x) => x.name === btn.dataset.tech);
    if (!found) return;
    activeTechName = found.name;
    techCloudEl
      .querySelectorAll<HTMLButtonElement>('.tech-chip')
      .forEach((c) => c.classList.toggle('is-selected', c === btn));
    animateHeightTransition(
      techFootnoteEl,
      () =>
        animateFootnoteSwap(techFootnoteEl, formatTechLabel(found), found.note, false, {
          clicks: currentClicks,
        }),
      260
    );
  };

  const onInventoryChipClick = (e: Event) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.tech-chip');
    if (!btn || !inventoryCloudEl || !inventoryFootnoteEl) return;
    const found = activeProfile.inventoryItems?.find((x) => x.name === btn.dataset.inventory);
    if (!found) return;
    activeInventoryName = found.name;
    inventoryCloudEl
      .querySelectorAll<HTMLButtonElement>('.tech-chip')
      .forEach((c) => c.classList.toggle('is-selected', c === btn));
    animateHeightTransition(
      inventoryFootnoteEl,
      () =>
        animateFootnoteSwap(inventoryFootnoteEl, formatTechLabel(found), found.note, false, {
          clicks: currentClicks,
        }),
      260
    );
  };

  heroWordmarkBtn?.addEventListener('click', onIdentityTrigger);
  heroAvatarBtn?.addEventListener('click', onIdentityTrigger);
  heroWordmarkBtn?.addEventListener('pointerup', onPointerBlur);
  heroAvatarBtn?.addEventListener('pointerup', onPointerBlur);
  qaListEl?.addEventListener('click', onQaClick);
  techCloudEl?.addEventListener('click', onChipClick);
  inventoryCloudEl?.addEventListener('click', onInventoryChipClick);

  applyPersona();
  const offIdentity = subscribeIdentity((s) => applyPersona(s));

  return () => {
    window.clearTimeout(toastTimer);
    delete document.body.dataset.mePersona;
    offIdentity();
    heroWordmarkBtn?.removeEventListener('click', onIdentityTrigger);
    heroAvatarBtn?.removeEventListener('click', onIdentityTrigger);
    heroWordmarkBtn?.removeEventListener('pointerup', onPointerBlur);
    heroAvatarBtn?.removeEventListener('pointerup', onPointerBlur);
    qaListEl?.removeEventListener('click', onQaClick);
    techCloudEl?.removeEventListener('click', onChipClick);
    inventoryCloudEl?.removeEventListener('click', onInventoryChipClick);
  };
}
