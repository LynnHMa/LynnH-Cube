import { withBase } from '../utils/paths';

const STORAGE_KEY = 'lynnhma_motion';
const reduceQuery = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

let userEnabled = typeof localStorage !== 'undefined'
  ? localStorage.getItem(STORAGE_KEY) !== 'off'
  : true;

const listeners = new Set<(allowed: boolean) => void>();

export const SPRING_EASE = 'cubic-bezier(0.2, 0.9, 0.25, 1)';
export const SMOOTH_EASE = 'cubic-bezier(0.22, 0.75, 0.22, 1)';
export const SILKY_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function isMotionAllowed(): boolean {
  return userEnabled && !(reduceQuery?.matches ?? false);
}

export function isUserMotionEnabled(): boolean {
  return userEnabled;
}

export function applyMotionClass(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('motion-disabled', !isMotionAllowed());
}

export function setMotionEnabled(enabled: boolean): void {
  userEnabled = Boolean(enabled);
  try {
    localStorage.setItem(STORAGE_KEY, userEnabled ? 'on' : 'off');
  } catch {
    // Ignore storage errors
  }
  applyMotionClass();
  const allowed = isMotionAllowed();
  for (const fn of listeners) fn(allowed);
}

export function onMotionChange(fn: (allowed: boolean) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

reduceQuery?.addEventListener('change', () => {
  applyMotionClass();
  const allowed = isMotionAllowed();
  for (const fn of listeners) fn(allowed);
});

interface MotionState {
  version: number;
  animations: Animation[];
}

const elementStates = new WeakMap<Element, MotionState>();

function getState(el: Element): MotionState {
  let state = elementStates.get(el);
  if (!state) {
    state = { version: 0, animations: [] };
    elementStates.set(el, state);
  }
  return state;
}

/**
 * Interruptible WAAPI animation with WeakMap version cancellation.
 */
export function springAnimate(
  el: HTMLElement | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions = {}
): Animation | null {
  if (!el || !isMotionAllowed() || typeof el.animate !== 'function') return null;
  const state = getState(el);
  state.version += 1;
  const ticket = state.version;
  for (const a of state.animations) a.cancel();
  state.animations = [];

  const anim = el.animate(keyframes, {
    duration: 280,
    easing: SPRING_EASE,
    fill: 'both',
    ...options,
  });
  state.animations.push(anim);
  anim.finished
    .then(() => {
      if (state.version === ticket) state.animations = [];
    })
    .catch(() => {});
  return anim;
}

/**
 * Slides a flat 2px horizontal underline rail under the active link/tab.
 */
export function moveUnderlineRail(
  container: HTMLElement | null,
  activeEl: HTMLElement | null,
  railEl: HTMLElement | null,
  immediate = false
): void {
  if (!container || !activeEl || !railEl) return;
  const x = activeEl.offsetLeft;
  const w = activeEl.offsetWidth;
  if (w <= 0) return;

  const targetTransform = `translate3d(${x}px, 0, 0)`;
  if (immediate || !isMotionAllowed() || railEl.style.opacity !== '1') {
    railEl.style.width = `${w}px`;
    railEl.style.transform = targetTransform;
    railEl.style.opacity = '1';
    return;
  }

  const cs = getComputedStyle(railEl);
  const fromWidth = cs.width;
  const fromTransform = cs.transform === 'none' ? targetTransform : cs.transform;

  railEl.style.opacity = '1';
  railEl.style.width = `${w}px`;
  railEl.style.transform = targetTransform;

  springAnimate(
    railEl,
    [
      { width: fromWidth, transform: fromTransform },
      { width: `${w}px`, transform: targetTransform },
    ],
    { duration: 280, fill: 'none' }
  );
}

/**
 * Slides a flat 2px vertical rail next to the active blog TOC heading.
 */
export function moveVerticalRail(
  activeEl: HTMLElement | null,
  railEl: HTMLElement | null,
  immediate = false
): void {
  if (!activeEl || !railEl) return;
  const y = activeEl.offsetTop;
  const h = activeEl.offsetHeight;
  if (h <= 0) return;

  const targetTransform = `translate3d(0, ${y}px, 0)`;
  if (immediate || !isMotionAllowed() || railEl.style.opacity !== '1') {
    railEl.style.height = `${h}px`;
    railEl.style.transform = targetTransform;
    railEl.style.opacity = '1';
    return;
  }

  const cs = getComputedStyle(railEl);
  const fromHeight = cs.height;
  const fromTransform = cs.transform === 'none' ? targetTransform : cs.transform;

  railEl.style.opacity = '1';
  railEl.style.height = `${h}px`;
  railEl.style.transform = targetTransform;

  springAnimate(
    railEl,
    [
      { height: fromHeight, transform: fromTransform },
      { height: `${h}px`, transform: targetTransform },
    ],
    { duration: 240, fill: 'none' }
  );
}

/**
 * Magnetic sliding flat highlight block across list rows on pointer hover.
 */
export function mountRowHighlight(
  listEl: HTMLElement | null,
  rowSelector: string,
  highlightEl: HTMLElement | null
): () => void {
  if (!listEl || !highlightEl) return () => {};
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  if (coarsePointer) return () => {};

  let activeRow: HTMLElement | null = null;

  const moveTo = (row: HTMLElement) => {
    const y = row.offsetTop;
    const h = row.offsetHeight;
    if (h <= 0) return;

    const targetTransform = `translate3d(0, ${y}px, 0)`;
    if (!isMotionAllowed() || highlightEl.style.opacity !== '1') {
      highlightEl.style.height = `${h}px`;
      highlightEl.style.transform = targetTransform;
      highlightEl.style.opacity = '1';
      return;
    }

    const cs = getComputedStyle(highlightEl);
    const fromTransform = cs.transform === 'none' ? targetTransform : cs.transform;
    const fromHeight = cs.height;

    highlightEl.style.opacity = '1';
    highlightEl.style.height = `${h}px`;
    highlightEl.style.transform = targetTransform;

    springAnimate(
      highlightEl,
      [
        { height: fromHeight, transform: fromTransform },
        { height: `${h}px`, transform: targetTransform },
      ],
      { duration: 220, fill: 'none' }
    );
  };

  const onMove = (e: PointerEvent) => {
    const row = (e.target as HTMLElement | null)?.closest<HTMLElement>(rowSelector);
    if (!row || !listEl.contains(row)) return;
    if (row === activeRow) return;
    activeRow = row;
    moveTo(row);
  };

  const onLeave = () => {
    activeRow = null;
    highlightEl.style.opacity = '0';
  };

  listEl.addEventListener('pointermove', onMove, { passive: true });
  listEl.addEventListener('pointerleave', onLeave, { passive: true });

  return () => {
    listEl.removeEventListener('pointermove', onMove);
    listEl.removeEventListener('pointerleave', onLeave);
  };
}

export interface RichRenderOptions {
  clicks?: number;
}

const INLINE_TOKEN_SOURCE =
  '`([^`]+)`|\\*\\*([\\s\\S]+?)\\*\\*|~~([\\s\\S]+?)~~|__([\\s\\S]+?)__|==([\\s\\S]+?)==|\\|\\|((?:(?!\\|\\|)[\\s\\S])+?)(?:@(\\d+))?\\|\\||\\*([^*\n]+?)\\*|\\[([^\\]]+)\\]\\((https?:\\/\\/[^\\s)]+|\\/[^\\s)]*)\\)';

function bindLockedSpoiler(el: HTMLElement, clicks: number, required: number): void {
  el.classList.add('is-locked');
  el.setAttribute('role', 'button');
  el.tabIndex = 0;
  el.dataset.lock = `${clicks}/${required}`;
  el.title = '你还得多了解我。';

  let lockTimer = 0;
  const flashLock = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    el.classList.add('is-locked-flash');
    window.clearTimeout(lockTimer);
    lockTimer = window.setTimeout(() => el.classList.remove('is-locked-flash'), 1200);
    springAnimate(
      el,
      [
        { transform: 'translate3d(-3px, 0, 0)' },
        { transform: 'translate3d(3px, 0, 0)' },
        { transform: 'none' },
      ],
      { duration: 180, easing: 'ease-out', fill: 'none' }
    );
  };
  el.addEventListener('click', flashLock);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') flashLock(e);
  });
}

function bindPeekSpoiler(el: HTMLElement): void {
  el.classList.add('is-peek');
  el.setAttribute('role', 'button');
  el.tabIndex = 0;
  el.title = '你知道的太多了';

  const togglePeek = (e: Event) => {
    if ((e.target as HTMLElement | null)?.closest('a, button')) return;
    e.stopPropagation();
    el.classList.toggle('is-revealed');
  };
  el.addEventListener('click', togglePeek);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      togglePeek(e);
    }
  });
}

function createInlineSpoilerElement(
  innerText: string,
  required: number | null,
  options: RichRenderOptions,
  renderInner: (el: HTMLElement, content: string) => void
): HTMLElement {
  const clicks = options.clicks ?? 0;
  const el = document.createElement('span');
  el.className = 'rich-spoiler';

  if (required !== null && required > 0) {
    if (clicks < required) {
      bindLockedSpoiler(el, clicks, required);
      // Plain text only before unlock so hidden links/pills never leak
      el.textContent = innerText;
    } else {
      el.classList.add('is-unlocked');
      el.title = `已于 ${required} 次点击解锁`;
      renderInner(el, innerText);
    }
  } else {
    bindPeekSpoiler(el);
    renderInner(el, innerText);
  }
  return el;
}

/**
 * Append XSS-safe DOM nodes for inline formatting:
 * **bold**, *italic*, ~~strike~~, __underline__, ==highlight==, ||spoiler||, ||secret@N||, `code`, [label](url).
 */
export function appendRichInline(
  target: HTMLElement,
  text: string,
  options: RichRenderOptions = {}
): void {
  // Fresh RegExp instance per call: recursive nesting must never clobber an outer caller's lastIndex.
  const re = new RegExp(INLINE_TOKEN_SOURCE, 'g');
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    if (match.index > lastIdx) {
      target.append(document.createTextNode(text.slice(lastIdx, match.index)));
    }

    if (match[1] !== undefined) {
      const el = document.createElement('code');
      el.textContent = match[1];
      target.append(el);
    } else if (match[2] !== undefined) {
      const el = document.createElement('strong');
      appendRichInline(el, match[2], options);
      target.append(el);
    } else if (match[3] !== undefined) {
      const el = document.createElement('del');
      appendRichInline(el, match[3], options);
      target.append(el);
    } else if (match[4] !== undefined) {
      const el = document.createElement('u');
      appendRichInline(el, match[4], options);
      target.append(el);
    } else if (match[5] !== undefined) {
      const el = document.createElement('mark');
      appendRichInline(el, match[5], options);
      target.append(el);
    } else if (match[6] !== undefined) {
      const required = match[7] !== undefined ? Number(match[7]) : null;
      target.append(
        createInlineSpoilerElement(match[6], required, options, (el, content) =>
          appendRichInline(el, content, options)
        )
      );
    } else if (match[8] !== undefined) {
      const el = document.createElement('em');
      appendRichInline(el, match[8], options);
      target.append(el);
    } else if (match[9] !== undefined && match[10] !== undefined) {
      const href = match[10];
      const el = document.createElement('a');
      if (href.startsWith('/')) {
        el.href = withBase(href);
        el.setAttribute('data-link', '');
      } else {
        el.href = href;
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      }
      el.textContent = match[9];
      target.append(el);
    }

    lastIdx = re.lastIndex > lastIdx ? re.lastIndex : match.index + Math.max(1, match[0].length);
  }

  if (lastIdx < text.length) {
    target.append(document.createTextNode(text.slice(lastIdx)));
  }
}

type RichBlock =
  | { type: 'rule' }
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'code'; lang: string; code: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'spoiler-block'; required: number | null; blocks: RichBlock[] }
  | { type: 'paragraph'; text: string };

function dedentLines(lines: string[]): string {
  const nonEmpty = lines.filter((l) => l.trim().length > 0);
  if (nonEmpty.length === 0) return lines.join('\n').trim();
  const minIndent = Math.min(...nonEmpty.map((l) => /^ */.exec(l)?.[0].length ?? 0));
  return lines
    .map((l) => l.slice(minIndent))
    .join('\n')
    .replace(/^\n+|\n+$/g, '');
}

function parsePlainLinesToBlocks(raw: string): RichBlock[] {
  const lines = raw.split(/\r?\n/);
  const blocks: RichBlock[] = [];
  let inCode = false;
  let codeLang = 'code';
  let codeLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!inCode) {
      if (!trimmed) continue;
      if (trimmed.startsWith('```')) {
        inCode = true;
        codeLang = trimmed.slice(3).trim() || 'code';
        codeLines = [];
        continue;
      }

      // Single-line spoiler wrapping a list item (`||- ...||`) or heading/rule (`||## ...||`):
      // preserve list grouping and [tag] badge syntax instead of downgrading to a raw paragraph.
      const wholeSpoiler = /^\|\|((?:(?!\|\|).)+?)(?:@(\d+))?\|\|$/.exec(trimmed);
      if (wholeSpoiler) {
        const inner = wholeSpoiler[1].trim();
        const suffix = wholeSpoiler[2] !== undefined ? `@${wholeSpoiler[2]}` : '';
        const req = wholeSpoiler[2] !== undefined ? Number(wholeSpoiler[2]) : null;
        const innerUl = /^[-*+]\s+(.+)$/.exec(inner);
        if (innerUl) {
          const last = blocks[blocks.length - 1];
          const itemText = `||${innerUl[1].trim()}${suffix}||`;
          if (last?.type === 'list' && !last.ordered) {
            last.items.push(itemText);
          } else {
            blocks.push({ type: 'list', ordered: false, items: [itemText] });
          }
          continue;
        }
        const innerOl = /^\d+\.\s+(.+)$/.exec(inner);
        if (innerOl) {
          const last = blocks[blocks.length - 1];
          const itemText = `||${innerOl[1].trim()}${suffix}||`;
          if (last?.type === 'list' && last.ordered) {
            last.items.push(itemText);
          } else {
            blocks.push({ type: 'list', ordered: true, items: [itemText] });
          }
          continue;
        }
        if (/^(#{1,3})\s+(.+)$/.test(inner) || inner === '---') {
          blocks.push({ type: 'spoiler-block', required: req, blocks: parsePlainLinesToBlocks(inner) });
          continue;
        }
      }

      if (trimmed === '---') {
        blocks.push({ type: 'rule' });
        continue;
      }
      const hm = /^(#{1,3})\s+(.+)$/.exec(trimmed);
      if (hm) {
        blocks.push({
          type: 'heading',
          level: hm[1].length as 1 | 2 | 3,
          text: hm[2].trim(),
        });
        continue;
      }
      const ulMatch = /^[-*+]\s+(.+)$/.exec(trimmed);
      if (ulMatch) {
        const last = blocks[blocks.length - 1];
        if (last?.type === 'list' && !last.ordered) {
          last.items.push(ulMatch[1].trim());
        } else {
          blocks.push({ type: 'list', ordered: false, items: [ulMatch[1].trim()] });
        }
        continue;
      }
      const olMatch = /^\d+\.\s+(.+)$/.exec(trimmed);
      if (olMatch) {
        const last = blocks[blocks.length - 1];
        if (last?.type === 'list' && last.ordered) {
          last.items.push(olMatch[1].trim());
        } else {
          blocks.push({ type: 'list', ordered: true, items: [olMatch[1].trim()] });
        }
        continue;
      }
      blocks.push({ type: 'paragraph', text: trimmed });
    } else {
      if (trimmed === '```') {
        blocks.push({ type: 'code', lang: codeLang, code: dedentLines(codeLines) });
        inCode = false;
        codeLines = [];
      } else {
        codeLines.push(line);
      }
    }
  }

  if (inCode && codeLines.length > 0) {
    blocks.push({ type: 'code', lang: codeLang, code: dedentLines(codeLines) });
  }
  return blocks;
}

/**
 * Parse string (`\n`, #, ##, ###, -, 1., ---, ```lang ... ```, multiline ||...||) or string[] into ordered rich blocks.
 */
function parseRichBlocks(content: string | string[]): {
  blocks: RichBlock[];
  isRich: boolean;
} {
  const raw = Array.isArray(content) ? content.join('\n') : String(content ?? '');
  const blocks: RichBlock[] = [];

  // Single left-to-right scanner so `||` pairs never cross-match across adjacent single-line spoilers or code fences.
  let pos = 0;
  let plainStart = 0;

  while (pos < raw.length) {
    if (raw.startsWith('```', pos)) {
      const closeFence = raw.indexOf('```', pos + 3);
      if (closeFence !== -1) {
        pos = closeFence + 3;
        continue;
      }
      pos = raw.length;
      break;
    }

    if (raw.startsWith('||', pos)) {
      const closeIdx = raw.indexOf('||', pos + 2);
      if (closeIdx !== -1) {
        const span = raw.slice(pos + 2, closeIdx);
        if (/\r?\n/.test(span)) {
          if (pos > plainStart) {
            blocks.push(...parsePlainLinesToBlocks(raw.slice(plainStart, pos)));
          }
          const reqMatch = /@(\d+)$/.exec(span);
          const innerRaw = reqMatch ? span.slice(0, reqMatch.index) : span;
          const req = reqMatch ? Number(reqMatch[1]) : null;
          const innerBlocks = parsePlainLinesToBlocks(innerRaw);
          if (innerBlocks.length > 0) {
            blocks.push({ type: 'spoiler-block', required: req, blocks: innerBlocks });
          }
          pos = closeIdx + 2;
          plainStart = pos;
          continue;
        }
        // Single-line `||...||`: advance cleanly past closing `||` so it cannot start a later multi-line spoiler.
        pos = closeIdx + 2;
        continue;
      }
    }

    pos += 1;
  }

  if (plainStart < raw.length) {
    blocks.push(...parsePlainLinesToBlocks(raw.slice(plainStart)));
  }

  const hasComplexBlock = blocks.some((b) => b.type !== 'paragraph');
  const firstTextLen = blocks[0]?.type === 'paragraph' ? blocks[0].text.length : 0;
  const isRich =
    hasComplexBlock ||
    blocks.length > 1 ||
    Array.isArray(content) ||
    /\r?\n/.test(raw) ||
    firstTextLen > 72;

  return { blocks, isRich };
}

function appendNoteLine(
  target: HTMLElement,
  text: string,
  options: RichRenderOptions = {}
): void {
  const wholeSpoiler = /^\|\|((?:(?!\|\|)[\s\S])+?)(?:@(\d+))?\|\|$/.exec(text.trim());
  if (wholeSpoiler) {
    const req = wholeSpoiler[2] !== undefined ? Number(wholeSpoiler[2]) : null;
    target.append(
      createInlineSpoilerElement(wholeSpoiler[1], req, options, (el, content) =>
        appendNoteLine(el, content, options)
      )
    );
    return;
  }

  // Optional inline stage prefix: "[阶段] 正文" or "阶段 :: 正文" (do not catch Markdown [link](url))
  const bracketMatch = /^\[([^\]]+)\](?!\()\s*(.+)$/.exec(text);
  const colonMatch = !bracketMatch ? /^([^：:\n]{1,14})\s*::\s*(.+)$/.exec(text) : null;
  const match = bracketMatch || colonMatch;
  if (!match) {
    appendRichInline(target, text, options);
    return;
  }
  const tagEl = document.createElement('strong');
  tagEl.className = 'tf-tag';
  tagEl.textContent = match[1].trim();
  target.append(tagEl);
  appendRichInline(target, match[2].trim(), options);
}

function createCodeBlockElement(lang: string, code: string): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'rich-code';

  const bar = document.createElement('div');
  bar.className = 'rich-code-bar';

  const langEl = document.createElement('span');
  langEl.className = 'rich-code-lang';
  langEl.textContent = lang;

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'rich-code-copy';
  copyBtn.textContent = '复制';
  let resetTimer = 0;
  copyBtn.addEventListener('click', () => {
    void navigator.clipboard?.writeText(code).then(() => {
      copyBtn.textContent = '已复制 ✓';
      copyBtn.classList.add('is-copied');
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyBtn.textContent = '复制';
        copyBtn.classList.remove('is-copied');
      }, 1400);
    }).catch(() => {});
  });

  bar.append(langEl, copyBtn);

  const pre = document.createElement('pre');
  const codeEl = document.createElement('code');
  codeEl.textContent = code;
  pre.append(codeEl);

  wrap.append(bar, pre);
  return wrap;
}

function appendRichBlocks(
  container: HTMLElement,
  blocks: RichBlock[],
  options: RichRenderOptions = {}
): void {
  for (const block of blocks) {
    if (block.type === 'rule') {
      const hr = document.createElement('hr');
      hr.className = 'rich-rule';
      container.append(hr);
    } else if (block.type === 'heading') {
      const tag = block.level === 1 ? 'h3' : block.level === 2 ? 'h4' : 'h5';
      const hEl = document.createElement(tag);
      hEl.className = `rich-h${block.level}`;
      appendRichInline(hEl, block.text, options);
      container.append(hEl);
    } else if (block.type === 'code') {
      container.append(createCodeBlockElement(block.lang, block.code));
    } else if (block.type === 'spoiler-block') {
      const clicks = options.clicks ?? 0;
      const req = block.required;
      const wrap = document.createElement('div');
      wrap.className = 'rich-spoiler-block';
      if (req !== null && req > 0) {
        if (clicks < req) {
          bindLockedSpoiler(wrap, clicks, req);
          appendRichBlocks(wrap, block.blocks, { ...options, clicks: 0 });
        } else {
          wrap.classList.add('is-unlocked');
          wrap.title = `已于 ${req} 次点击解锁`;
          appendRichBlocks(wrap, block.blocks, options);
        }
      } else {
        bindPeekSpoiler(wrap);
        appendRichBlocks(wrap, block.blocks, options);
      }
      container.append(wrap);
    } else if (block.type === 'list') {
      const listEl = document.createElement(block.ordered ? 'ol' : 'ul');
      listEl.className = block.ordered ? 'rich-list is-ordered' : 'rich-list is-bullet';
      for (const item of block.items) {
        const li = document.createElement('li');
        appendNoteLine(li, item, options);
        listEl.append(li);
      }
      container.append(listEl);
    } else {
      const p = document.createElement('p');
      appendNoteLine(p, block.text, options);
      container.append(p);
    }
  }
}

/**
 * Render multi-paragraph rich text (newlines, headings, lists, fenced code blocks, --- rule, [tag] prefix, and inline syntax).
 */
export function renderRichParagraphs(
  container: HTMLElement | null,
  content: string | string[],
  options: RichRenderOptions = {}
): void {
  if (!container) return;
  container.innerHTML = '';
  const { blocks } = parseRichBlocks(content);
  appendRichBlocks(container, blocks, options);
}

/**
 * Quiet micro-slide when updating the tech stack footnote (supports single-line & multi-block notes).
 */
export function animateFootnoteSwap(
  boxEl: HTMLElement | null,
  label: string,
  note: string | string[],
  immediate = false,
  options: RichRenderOptions = {}
): void {
  if (!boxEl) return;
  boxEl.innerHTML = '';

  const { blocks, isRich } = parseRichBlocks(note);
  const visibleCount = blocks.reduce((sum, b) => {
    if (b.type === 'rule') return sum;
    if (b.type === 'list') return sum + b.items.length;
    return sum + 1;
  }, 0);
  boxEl.classList.toggle('is-rich', isRich && visibleCount > 0);

  if (isRich && visibleCount > 0) {
    const head = document.createElement('div');
    head.className = 'tech-footnote-head';
    const nameEl = document.createElement('span');
    nameEl.className = 'tech-footnote-name';
    nameEl.textContent = label;
    head.append(nameEl);

    if (visibleCount > 1) {
      const countEl = document.createElement('span');
      countEl.className = 'tech-footnote-meta';
      countEl.textContent = `${visibleCount} SEG`;
      head.append(countEl);
    }

    const body = document.createElement('div');
    body.className = 'tech-footnote-body rich-text';
    appendRichBlocks(body, blocks, options);

    boxEl.append(head, body);
  } else {
    const nameEl = document.createElement('span');
    nameEl.className = 'tech-footnote-name';
    nameEl.textContent = label;
    const sep = document.createTextNode('— ');
    const textEl = document.createElement('span');
    textEl.className = 'rich-text';
    const first = blocks[0];
    if (first && first.type === 'paragraph') {
      appendRichInline(textEl, first.text, options);
    } else {
      textEl.className = 'tech-footnote-empty';
      textEl.textContent = '暂无补充说明。';
    }
    boxEl.append(nameEl, sep, textEl);
  }

  if (immediate) return;

  springAnimate(
    boxEl,
    [
      { opacity: 0.25, transform: 'translate3d(0, 6px, 0)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 200, easing: SMOOTH_EASE, fill: 'none' }
  );
}

const heightAnimations = new WeakMap<Element, Animation>();

/**
 * Interruptible height glide around any synchronous DOM mutation.
 * Preserves live mid-flight height cleanly without abrupt layout snapping.
 */
export function animateHeightTransition(
  el: HTMLElement | null,
  mutate: () => void,
  duration = 380
): void {
  if (!el) {
    mutate();
    return;
  }

  const running = heightAnimations.get(el);
  const beforeH = el.getBoundingClientRect().height;
  if (running) {
    running.cancel();
    heightAnimations.delete(el);
  }
  el.style.height = '';
  el.style.overflow = '';

  mutate();

  if (!isMotionAllowed() || typeof el.animate !== 'function') {
    return;
  }

  const afterH = el.getBoundingClientRect().height;
  if (Math.abs(afterH - beforeH) < 2) {
    return;
  }

  el.style.overflow = 'hidden';
  el.style.height = `${afterH}px`;

  const anim = el.animate(
    [{ height: `${beforeH}px` }, { height: `${afterH}px` }],
    { duration, easing: SILKY_EASE }
  );
  heightAnimations.set(el, anim);

  const cleanup = () => {
    if (heightAnimations.get(el) !== anim) return;
    heightAnimations.delete(el);
    el.style.height = '';
    el.style.overflow = '';
  };

  anim.finished.then(cleanup).catch(cleanup);
}
