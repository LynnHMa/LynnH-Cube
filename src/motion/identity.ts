import { isMotionAllowed } from './engine';
import { playSignalGlitch } from './glitch';
import { withBase } from '../utils/paths';

export type IdentityId = 'LynnHMa' | 'LynnH' | 'NurlMe' | 'CunMin18';
export type UnlockableIdentity = 'NurlMe' | 'CunMin18';

export interface IdentityMeta {
  id: IdentityId;
  tabTitle: string;
  avatar: string;
  portalHref?: string;
  portalLabel?: string;
}

export const IDENTITY_META: Record<IdentityId, IdentityMeta> = {
  LynnHMa: {
    id: 'LynnHMa',
    tabTitle: 'LynnH_Ma',
    avatar: withBase('/avatars/lynnhma.png'),
  },
  LynnH: {
    id: 'LynnH',
    tabTitle: 'LynnH',
    avatar: withBase('/avatars/lynnhma.png'),
  },
  NurlMe: {
    id: 'NurlMe',
    tabTitle: 'NurlMe',
    avatar: withBase('/avatars/nurlme.png'),
    portalHref: withBase('/nurlme'),
    portalLabel: 'NurlMe 归档页 →',
  },
  CunMin18: {
    id: 'CunMin18',
    tabTitle: 'CunMin18',
    avatar: withBase('/avatars/cunmin18.png'),
    portalHref: withBase('/cunmin18'),
    portalLabel: '村民拾八 个人站 →',
  },
};

export interface IdentityState {
  clicks: number;
  current: IdentityId;
  prev: IdentityId;
  glitchLevel: 'none' | 'medium' | 'heavy';
  justUnlocked?: UnlockableIdentity;
}

const UNLOCK_COOKIE = 'lynnhma_unlocked';
const COOKIE_MAX_AGE = 31536000;

export function getUnlockedIdentities(): Set<UnlockableIdentity> {
  const result = new Set<UnlockableIdentity>();
  if (typeof document === 'undefined') return result;

  const pairs = document.cookie ? document.cookie.split('; ') : [];
  const entry = pairs.find((row) => row.startsWith(`${UNLOCK_COOKIE}=`));
  if (!entry) return result;

  const raw = decodeURIComponent(entry.slice(UNLOCK_COOKIE.length + 1));
  for (const token of raw.split(',')) {
    const trimmed = token.trim();
    if (trimmed === 'NurlMe' || trimmed === 'CunMin18') {
      result.add(trimmed);
    }
  }
  return result;
}

export function isIdentityUnlocked(id: UnlockableIdentity): boolean {
  return getUnlockedIdentities().has(id);
}

export function unlockIdentityCookie(id: UnlockableIdentity): boolean {
  if (typeof document === 'undefined') return false;
  const currentSet = getUnlockedIdentities();
  if (currentSet.has(id)) return false;

  currentSet.add(id);
  const val = encodeURIComponent(Array.from(currentSet).join(','));
  document.cookie = `${UNLOCK_COOKIE}=${val}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
  return true;
}

export function clearUnlockedIdentitiesCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${UNLOCK_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

let clicks = 0;
let current: IdentityId = 'LynnHMa';
const listeners = new Set<(state: IdentityState) => void>();

export function getIdentityClicks(): number {
  return clicks;
}

export function getCurrentIdentity(): IdentityId {
  return current;
}

export function resolveIdentityForClicks(n: number): IdentityId {
  if (n <= 0) return 'LynnHMa';
  if (n <= 4) return 'LynnH';
  if (n === 5) return 'NurlMe';
  if (n <= 17) {
    const seq: IdentityId[] = ['LynnH', 'LynnHMa', 'NurlMe'];
    return seq[(n - 6) % 3];
  }
  const fullSeq: IdentityId[] = ['CunMin18', 'LynnH', 'LynnHMa', 'NurlMe'];
  return fullSeq[(n - 18) % 4];
}

export function subscribeIdentity(fn: (state: IdentityState) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function advanceIdentityEgg(triggerEl?: HTMLElement | null): IdentityState {
  const prev = current;
  clicks += 1;
  current = resolveIdentityForClicks(clicks);

  let glitchLevel: IdentityState['glitchLevel'] = 'none';
  if (current === 'NurlMe') glitchLevel = 'medium';
  if (current === 'CunMin18') glitchLevel = 'heavy';

  let justUnlocked: UnlockableIdentity | undefined;
  if (current === 'NurlMe' && unlockIdentityCookie('NurlMe')) {
    justUnlocked = 'NurlMe';
  } else if (current === 'CunMin18' && unlockIdentityCookie('CunMin18')) {
    justUnlocked = 'CunMin18';
  }

  if (glitchLevel !== 'none') {
    playSignalGlitch(glitchLevel);
  } else if (clicks >= 2 && clicks <= 4 && triggerEl && isMotionAllowed()) {
    const amp = clicks - 1;
    triggerEl.animate(
      [
        { transform: 'translate3d(0, 0, 0)' },
        { transform: `translate3d(-${amp}px, 0, 0)` },
        { transform: `translate3d(${amp}px, 0, 0)` },
        { transform: 'none' },
      ],
      { duration: 150, easing: 'ease-out' }
    );
  }

  const state: IdentityState = { clicks, current, prev, glitchLevel, justUnlocked };
  for (const fn of listeners) fn(state);
  return state;
}
