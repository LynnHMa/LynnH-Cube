import { isMotionAllowed, SILKY_EASE } from './engine';

export interface LightboxOptions {
  /** CSS selector matching previewable images inside `container` (defaults to `img`). */
  selector?: string;
  /** Optional theme resolver returning `'lynnhma' | 'lynnh' | 'nurlme' | 'cunmin18'`. */
  getTheme?: () => string;
}

const MIN_SCALE = 0.25;
const MAX_SCALE = 6;

const ICON_CLOSE = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>`;
const ICON_ZOOM_IN = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14M7 5v4M5 7h4"/></svg>`;
const ICON_ZOOM_OUT = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14M5 7h4"/></svg>`;
const ICON_RESET = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.35-3.42"/><path d="M13 2.5v3h-3"/></svg>`;
const ICON_DOWNLOAD = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M8 2.5v7.5M5 7.5L8 10.5l3-3"/><path d="M2.5 12.5h11v1.5h-11z"/></svg>`;
const ICON_PREV = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>`;
const ICON_NEXT = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>`;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function inferDownloadFilename(src: string, alt: string): string {
  const cleanSrc = src.split(/[?#]/)[0] ?? '';
  const rawName = cleanSrc.split('/').pop() ?? '';
  let decoded = rawName;
  try {
    decoded = decodeURIComponent(rawName);
  } catch {
    decoded = rawName;
  }

  // Strip Vite content hash suffix (e.g. "cunmin-CUXQlYUV.png" -> "cunmin.png")
  const unhashed = decoded.replace(/-[A-Za-z0-9_-]{8}(\.[a-z0-9]{2,5})$/i, '$1');
  if (unhashed && /\.[a-z0-9]{2,5}$/i.test(unhashed)) {
    return unhashed;
  }

  const safeAlt = alt.trim().replace(/[\\/:*?"<>|]+/g, '_');
  return safeAlt ? `${safeAlt}.png` : 'image.png';
}

/**
 * Attach an interactive flat-editorial image viewer (drag-pan, wheel/button zoom,
 * 1:1 native scale, prev/next gallery navigation, and direct download) to all matching
 * images inside `container`.
 */
export function bindImageLightbox(
  container: HTMLElement | null,
  options: LightboxOptions = {}
): () => void {
  if (!container) return () => {};
  const selector = options.selector ?? 'img';

  let backdrop: HTMLElement | null = null;
  let stageEl: HTMLElement | null = null;
  let imgEl: HTMLImageElement | null = null;
  let captionEl: HTMLElement | null = null;
  let countEl: HTMLElement | null = null;
  let zoomBadgeEl: HTMLButtonElement | null = null;
  let prevBtn: HTMLButtonElement | null = null;
  let nextBtn: HTMLButtonElement | null = null;
  let downloadBtn: HTMLButtonElement | null = null;

  let isOpen = false;
  let gallery: HTMLImageElement[] = [];
  let currentIdx = 0;
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let prevBodyOverflow = '';

  let isDragging = false;
  let activePointerId: number | null = null;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragBaseTx = 0;
  let dragBaseTy = 0;
  let movedDistance = 0;
  let downloadResetTimer = 0;

  function applyTransform(animate = false): void {
    if (!imgEl || !zoomBadgeEl) return;
    if (animate && isMotionAllowed()) {
      imgEl.style.transition = `transform 180ms ${SILKY_EASE}`;
    } else {
      imgEl.style.transition = 'none';
    }
    imgEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    zoomBadgeEl.textContent = `${Math.round(scale * 100)}%`;
  }

  function resetView(animate = false): void {
    scale = 1;
    tx = 0;
    ty = 0;
    applyTransform(animate);
  }

  function zoomTo(nextScale: number, anchorX?: number, anchorY?: number, animate = false): void {
    const clamped = clamp(nextScale, MIN_SCALE, MAX_SCALE);
    if (clamped === scale) return;

    if (anchorX !== undefined && anchorY !== undefined) {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const px = anchorX - cx;
      const py = anchorY - cy;
      const ratio = clamped / scale;
      tx = px - (px - tx) * ratio;
      ty = py - (py - ty) * ratio;
    }

    scale = clamped;
    applyTransform(animate);
  }

  function zoomToNative(): void {
    if (!imgEl || !imgEl.naturalWidth || !imgEl.offsetWidth) return;
    const nativeRatio = imgEl.naturalWidth / imgEl.offsetWidth;
    if (Math.abs(scale - nativeRatio) < 0.05) {
      resetView(true);
    } else {
      tx = 0;
      ty = 0;
      scale = clamp(nativeRatio, MIN_SCALE, MAX_SCALE);
      applyTransform(true);
    }
  }

  function showSlide(index: number): void {
    if (gallery.length === 0 || !imgEl) return;
    currentIdx = ((index % gallery.length) + gallery.length) % gallery.length;
    const target = gallery[currentIdx];
    const src = target.currentSrc || target.getAttribute('src') || '';
    const alt = target.getAttribute('alt') || '';

    imgEl.src = src;
    imgEl.alt = alt;
    resetView(false);

    if (captionEl) {
      captionEl.textContent =
        alt && alt !== 'alt text' ? alt : inferDownloadFilename(src, alt);
    }

    const multi = gallery.length > 1;
    if (countEl) {
      countEl.textContent = `${currentIdx + 1} / ${gallery.length}`;
      countEl.hidden = !multi;
    }
    if (prevBtn) prevBtn.hidden = !multi;
    if (nextBtn) nextBtn.hidden = !multi;
  }

  async function triggerDownload(): Promise<void> {
    if (!imgEl || !downloadBtn) return;
    const src = imgEl.currentSrc || imgEl.src;
    if (!src) return;

    const filename = inferDownloadFilename(src, imgEl.alt);
    const labelSpan = downloadBtn.querySelector('span');
    const setStatus = (msg: string) => {
      if (labelSpan) labelSpan.textContent = msg;
      window.clearTimeout(downloadResetTimer);
      downloadResetTimer = window.setTimeout(() => {
        if (labelSpan) labelSpan.textContent = '下载';
      }, 1500);
    };

    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      setStatus('已下载 ✓');
    } catch {
      // Cross-origin hosts without CORS fallback cleanly to browser native handling
      const link = document.createElement('a');
      link.href = src;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.append(link);
      link.click();
      link.remove();
      setStatus('已打开');
    }
  }

  function ensureDom(): void {
    if (backdrop) return;

    backdrop = document.createElement('div');
    backdrop.className = 'lightbox-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', '图片预览');
    backdrop.hidden = true;

    backdrop.innerHTML = `
      <div class="lightbox-bar">
        <div class="lightbox-meta">
          <span class="lightbox-count" id="lbCount" hidden>1 / 1</span>
          <span class="lightbox-caption" id="lbCaption"></span>
        </div>
        <div class="lightbox-actions">
          <button type="button" class="lightbox-btn" id="lbPrev" aria-label="上一张" title="上一张 (←)">${ICON_PREV}</button>
          <button type="button" class="lightbox-btn" id="lbNext" aria-label="下一张" title="下一张 (→)">${ICON_NEXT}</button>
          <span class="lightbox-sep" aria-hidden="true"></span>
          <button type="button" class="lightbox-btn" id="lbZoomOut" aria-label="缩小" title="缩小 (-)">${ICON_ZOOM_OUT}</button>
          <button type="button" class="lightbox-btn lightbox-zoom-readout" id="lbZoomReadout" title="点击复位 (0)">100%</button>
          <button type="button" class="lightbox-btn" id="lbZoomIn" aria-label="放大" title="放大 (+)">${ICON_ZOOM_IN}</button>
          <button type="button" class="lightbox-btn" id="lbNative" title="原始 1:1 分辨率">1:1</button>
          <button type="button" class="lightbox-btn" id="lbReset" aria-label="复位视图" title="适应屏幕 (0)">${ICON_RESET}</button>
          <span class="lightbox-sep" aria-hidden="true"></span>
          <button type="button" class="lightbox-btn is-download" id="lbDownload" title="下载图片">${ICON_DOWNLOAD}<span>下载</span></button>
          <button type="button" class="lightbox-btn is-close" id="lbClose" aria-label="关闭预览" title="关闭 (Esc)">${ICON_CLOSE}</button>
        </div>
      </div>

      <div class="lightbox-stage" id="lbStage">
        <img class="lightbox-img" id="lbImg" alt="" draggable="false" />
      </div>
    `;

    document.body.append(backdrop);

    stageEl = backdrop.querySelector<HTMLElement>('#lbStage');
    imgEl = backdrop.querySelector<HTMLImageElement>('#lbImg');
    captionEl = backdrop.querySelector<HTMLElement>('#lbCaption');
    countEl = backdrop.querySelector<HTMLElement>('#lbCount');
    zoomBadgeEl = backdrop.querySelector<HTMLButtonElement>('#lbZoomReadout');
    prevBtn = backdrop.querySelector<HTMLButtonElement>('#lbPrev');
    nextBtn = backdrop.querySelector<HTMLButtonElement>('#lbNext');
    downloadBtn = backdrop.querySelector<HTMLButtonElement>('#lbDownload');

    backdrop.querySelector('#lbClose')?.addEventListener('click', close);
    prevBtn?.addEventListener('click', () => showSlide(currentIdx - 1));
    nextBtn?.addEventListener('click', () => showSlide(currentIdx + 1));
    backdrop.querySelector('#lbZoomOut')?.addEventListener('click', () => zoomTo(scale / 1.25, undefined, undefined, true));
    backdrop.querySelector('#lbZoomIn')?.addEventListener('click', () => zoomTo(scale * 1.25, undefined, undefined, true));
    zoomBadgeEl?.addEventListener('click', () => resetView(true));
    backdrop.querySelector('#lbReset')?.addEventListener('click', () => resetView(true));
    backdrop.querySelector('#lbNative')?.addEventListener('click', zoomToNative);
    downloadBtn?.addEventListener('click', () => void triggerDownload());

    stageEl?.addEventListener('wheel', onStageWheel, { passive: false });
    stageEl?.addEventListener('pointerdown', onStagePointerDown);
    stageEl?.addEventListener('pointermove', onStagePointerMove);
    stageEl?.addEventListener('pointerup', onStagePointerEnd);
    stageEl?.addEventListener('pointercancel', onStagePointerEnd);
    imgEl?.addEventListener('dblclick', onImgDoubleClick);
  }

  function open(clickedImg: HTMLImageElement): void {
    ensureDom();
    if (!backdrop) return;

    const theme = (options.getTheme?.() ?? 'lynnhma').trim().toLowerCase();
    backdrop.dataset.theme = theme;

    gallery = Array.from(container!.querySelectorAll<HTMLImageElement>(selector)).filter((node) =>
      Boolean(node.currentSrc || node.getAttribute('src'))
    );
    const idx = Math.max(0, gallery.indexOf(clickedImg));

    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    isOpen = true;
    backdrop.hidden = false;

    showSlide(idx);

    if (isMotionAllowed() && imgEl) {
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      imgEl.animate(
        [
          { opacity: 0.4, transform: 'scale(0.94)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, easing: SILKY_EASE }
      );
    }
  }

  function close(): void {
    if (!isOpen || !backdrop) return;
    isOpen = false;
    isDragging = false;
    activePointerId = null;
    stageEl?.classList.remove('is-dragging');
    backdrop.hidden = true;
    document.body.style.overflow = prevBodyOverflow;
  }

  function onStageWheel(e: WheelEvent): void {
    if (!isOpen) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
    zoomTo(scale * factor, e.clientX, e.clientY, false);
  }

  function onStagePointerDown(e: PointerEvent): void {
    if (!isOpen || !stageEl) return;
    if (e.button !== 0) return;

    isDragging = true;
    activePointerId = e.pointerId;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragBaseTx = tx;
    dragBaseTy = ty;
    movedDistance = 0;

    if (e.target === imgEl) {
      stageEl.classList.add('is-dragging');
    }
    stageEl.setPointerCapture(e.pointerId);
  }

  function onStagePointerMove(e: PointerEvent): void {
    if (!isDragging || e.pointerId !== activePointerId) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    movedDistance = Math.hypot(dx, dy);

    if (movedDistance > 2) {
      stageEl?.classList.add('is-dragging');
    }
    tx = dragBaseTx + dx;
    ty = dragBaseTy + dy;
    applyTransform(false);
  }

  function onStagePointerEnd(e: PointerEvent): void {
    if (!isDragging || e.pointerId !== activePointerId) return;
    isDragging = false;
    activePointerId = null;
    stageEl?.classList.remove('is-dragging');
    if (stageEl?.hasPointerCapture(e.pointerId)) {
      stageEl.releasePointerCapture(e.pointerId);
    }

    // Single tap on empty stage background closes the viewer cleanly
    if (movedDistance < 5 && e.target === stageEl) {
      close();
    }
  }

  function onImgDoubleClick(e: MouseEvent): void {
    e.stopPropagation();
    if (Math.abs(scale - 1) > 0.08) {
      resetView(true);
    } else {
      zoomTo(2, e.clientX, e.clientY, true);
    }
  }

  const onContainerClick = (e: MouseEvent) => {
    const img = (e.target as HTMLElement | null)?.closest<HTMLImageElement>(selector);
    if (!img || !container.contains(img)) return;
    e.preventDefault();
    e.stopPropagation();
    open(img);
  };

  const onWindowKeyDown = (e: KeyboardEvent) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
      e.preventDefault();
      e.stopPropagation();
      showSlide(currentIdx - 1);
    } else if (e.key === 'ArrowRight' && gallery.length > 1) {
      e.preventDefault();
      e.stopPropagation();
      showSlide(currentIdx + 1);
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      zoomTo(scale * 1.25, undefined, undefined, true);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      zoomTo(scale / 1.25, undefined, undefined, true);
    } else if (e.key === '0') {
      e.preventDefault();
      resetView(true);
    }
  };

  container.addEventListener('click', onContainerClick);
  window.addEventListener('keydown', onWindowKeyDown, true);

  return () => {
    window.clearTimeout(downloadResetTimer);
    if (isOpen) {
      document.body.style.overflow = prevBodyOverflow;
      isOpen = false;
    }
    container.removeEventListener('click', onContainerClick);
    window.removeEventListener('keydown', onWindowKeyDown, true);
    backdrop?.remove();
    backdrop = null;
  };
}
