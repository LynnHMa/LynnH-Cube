import { isMotionAllowed, SILKY_EASE } from './engine';
import type { IdentityId } from './identity';

/**
 * Renders a creative mechanical split-flap / odometer digit counter
 * that adapts its hardware shell per identity:
 * - LynnHMa: Crisp dual-drum mechanical tally + lock progress pips
 * - LynnH:   Hex register counter [0x01] with architectural corner ticks
 * - NurlMe:  Deep-blue CRT frame counter [F·05]
 * - CunMin18: Minecraft inventory emerald stack slot [16]
 */
export function renderClickCounter(
  host: HTMLElement | null,
  clicks: number,
  identity: IdentityId,
  animate = false
): void {
  if (!host) return;

  const prevClicks = Number(host.dataset.clicks ?? '-1');
  host.dataset.clicks = String(clicks);
  host.dataset.identity = identity;
  host.classList.toggle('is-active', clicks > 0);
  host.classList.toggle('is-milestone', clicks === 5 || clicks === 18);

  // Progress pips toward the two unlock milestones (5 -> NurlMe, 18 -> CunMin18)
  const p1 = clicks >= 5;
  const p2 = clicks >= 18;

  let displayStr = String(clicks).padStart(2, '0');
  let prefix = '#';
  if (identity === 'LynnH') {
    prefix = '0x';
    displayStr = clicks.toString(16).toUpperCase().padStart(2, '0');
  } else if (identity === 'NurlMe') {
    prefix = 'CH·';
    displayStr = String(clicks).padStart(2, '0');
  } else if (identity === 'CunMin18') {
    prefix = '';
    displayStr = String(clicks);
  }

  const digitsHtml = Array.from(displayStr)
    .map((ch) => `<span class="odo-drum"><span class="odo-char">${ch}</span></span>`)
    .join('');

  const iconHtml =
    identity === 'CunMin18'
      ? `<span class="odo-emerald" aria-hidden="true"></span>`
      : prefix
        ? `<span class="odo-prefix">${prefix}</span>`
        : '';

  host.innerHTML = `
    ${iconHtml}
    <span class="odo-digits">${digitsHtml}</span>
    <span class="odo-pips" aria-hidden="true">
      <i class="${p1 ? 'is-lit' : ''}"></i>
      <i class="${p2 ? 'is-lit is-second' : ''}"></i>
    </span>
  `;

  if (animate && prevClicks !== clicks && isMotionAllowed()) {
    host.querySelectorAll<HTMLElement>('.odo-char').forEach((el, i) => {
      el.animate(
        [
          { transform: 'translateY(-100%)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        { duration: 240, delay: i * 28, easing: SILKY_EASE }
      );
    });
  }
}
