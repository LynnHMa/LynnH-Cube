import {
  calcCuriosity,
  CORENYAN_DIALS,
  CORENYAN_DOODLES,
  CORENYAN_PROFILE,
  DIAL_GEOM,
  type CoreNyanHealthKey,
  type CoreNyanMode,
} from '../data/corenyan';
import {
  animateHeightTransition,
  isMotionAllowed,
  moveUnderlineRail,
  SILKY_EASE,
} from '../motion/engine';
import { withBase } from '../utils/paths';

function esc(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* ============================================================================
   Bio-signal Math (CoreNyan-Matrix lifeWave & SignalHistory)
   ============================================================================ */
interface WaveProfile {
  bpm: number;
  respirationHz: number;
  amplitude: number;
  intervalVariation: number;
  noise: number;
  activity: number;
}

const WAVE_CONF = {
  seed: 18,
  sampleRate: 120,
  historySeconds: 30,
  pixelsPerSecond: 58,
  headInset: 12,
  bpmMin: 35,
  bpmMax: 180,
  ecgAmplitude: 42,
  respirationAmplitude: 15,
  amplitudeVariation: 0.36,
  widthVariation: 0.16,
  shapeVariation: 0.26,
  baselineDrift: 2.2,
  pulseShape: [
    { center: 0.18, width: 0.028, amplitude: 0.12 },
    { center: 0.365, width: 0.009, amplitude: -0.16 },
    { center: 0.4, width: 0.011, amplitude: 1 },
    { center: 0.435, width: 0.012, amplitude: -0.27 },
    { center: 0.67, width: 0.055, amplitude: 0.25 },
  ],
  gridStep: 28,
};

function computeWaveProfile(mode: CoreNyanMode, mood: number, energy: number): WaveProfile {
  const unit = (v: number) => Math.max(0, Math.min(100, v)) / 100;
  const e = unit(energy);
  const m = unit(mood);
  const asleep = mode === 'Dormancy';
  const tension = 1 - m;
  return {
    bpm: asleep ? 48 + 8 * tension + 4 * (1 - e) : 64 + 14 * e + 12 * tension,
    respirationHz: (asleep ? 10 + 3 * tension : 13 + 4 * e + 3 * tension) / 60,
    amplitude: asleep ? 0.6 : 0.55 + 0.55 * e,
    intervalVariation: asleep ? 0.025 + 0.02 * tension : 0.045 + 0.08 * tension,
    noise: asleep ? 0.3 : 0.5 + 1.5 * tension,
    activity: asleep ? 0 : e * 100,
  };
}

function perlin1D(x: number, seed = WAVE_CONF.seed): number {
  const lattice = Math.floor(x);
  const fraction = x - lattice;
  const grad = (n: number) => {
    let hash = Math.imul(n ^ seed, 0x45d9f3b);
    hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
    return (hash ^ (hash >>> 16)) & 1 ? 1 : -1;
  };
  const fade = fraction ** 3 * (fraction * (fraction * 6 - 15) + 10);
  const a = grad(lattice) * fraction;
  const b = grad(lattice + 1) * (fraction - 1);
  return a + fade * (b - a);
}

class SignalHistory {
  profile: WaveProfile;
  private respirationPhase = 0;
  private randomState: number;
  readonly capacity = WAVE_CONF.sampleRate * WAVE_CONF.historySeconds;
  private readonly ecg: Float64Array;
  private readonly resp: Float64Array;
  count = 0;
  private remainder = 0;
  private phase = 0;
  private beatInterval = 1;
  private beatAmplitude = 1;
  private beatWidth = 1;
  private beatShape = WAVE_CONF.pulseShape.map(() => 1);

  constructor(seed: number, initial: WaveProfile) {
    this.profile = { ...initial };
    this.randomState = seed || WAVE_CONF.seed;
    this.ecg = new Float64Array(this.capacity);
    this.resp = new Float64Array(this.capacity);
    this.nextBeat();
    this.append(this.capacity, initial);
  }

  private rand(): number {
    let x = this.randomState;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.randomState = x >>> 0;
    return this.randomState / 4294967296;
  }

  private nextBeat(): void {
    const v = (amt: number) => 1 + (this.rand() * 2 - 1) * amt;
    this.beatInterval = v(this.profile.intervalVariation);
    this.beatAmplitude = v(WAVE_CONF.amplitudeVariation);
    this.beatWidth = v(WAVE_CONF.widthVariation);
    this.beatShape = WAVE_CONF.pulseShape.map(() => v(WAVE_CONF.shapeVariation));
  }

  append(count: number, input: WaveProfile): void {
    const target = {
      ...input,
      bpm: Math.max(WAVE_CONF.bpmMin, Math.min(WAVE_CONF.bpmMax, input.bpm)),
      activity: Math.max(0, Math.min(100, input.activity)),
    };
    const smoothing = 1 - Math.exp(-1 / (WAVE_CONF.sampleRate * 1.2));
    for (let n = 0; n < count; n++) {
      this.profile.bpm += (target.bpm - this.profile.bpm) * smoothing;
      this.profile.respirationHz += (target.respirationHz - this.profile.respirationHz) * smoothing;
      this.profile.amplitude += (target.amplitude - this.profile.amplitude) * smoothing;
      this.profile.intervalVariation +=
        (target.intervalVariation - this.profile.intervalVariation) * smoothing;
      this.profile.noise += (target.noise - this.profile.noise) * smoothing;
      this.profile.activity += (target.activity - this.profile.activity) * smoothing;

      const time = this.count / WAVE_CONF.sampleRate;
      this.phase += this.profile.bpm / (60 * WAVE_CONF.sampleRate * this.beatInterval);
      if (this.phase >= 1) {
        this.phase %= 1;
        this.nextBeat();
      }
      const pulse = WAVE_CONF.pulseShape.reduce(
        (sum, p, i) =>
          sum +
          p.amplitude *
            this.beatShape[i] *
            Math.exp(-0.5 * ((this.phase - p.center) / (p.width * this.beatWidth)) ** 2),
        0
      );
      const slot = this.count % this.capacity;
      this.ecg[slot] =
        pulse * WAVE_CONF.ecgAmplitude * this.beatAmplitude * this.profile.amplitude +
        perlin1D(time * 8) * this.profile.noise +
        perlin1D(time * 0.6) * WAVE_CONF.baselineDrift;
      this.respirationPhase += (Math.PI * 2 * this.profile.respirationHz) / WAVE_CONF.sampleRate;
      this.resp[slot] =
        Math.sin(this.respirationPhase) * WAVE_CONF.respirationAmplitude +
        perlin1D(time * 0.7) * 2.5;
      this.count++;
    }
  }

  advance(seconds: number, input: WaveProfile): void {
    this.remainder += Math.max(0, seconds) * WAVE_CONF.sampleRate;
    const steps = Math.floor(this.remainder);
    this.remainder -= steps;
    if (steps > 0) this.append(steps, input);
  }

  get(index: number, channel: 'ecg' | 'respiration'): number {
    const slot = index % this.capacity;
    return channel === 'ecg' ? this.ecg[slot] : this.resp[slot];
  }
}

const BANDS = ['δ', 'θ', 'α', 'β', 'γ'];
const BIO_STATES: Record<CoreNyanMode, number[]> = {
  Dormancy: [0.85, 0.5, 0.22, 0.06, 0.02],
  Awake: [0.2, 0.38, 0.72, 0.55, 0.25],
};

function computeBioProfile(mode: CoreNyanMode, mood: number, energy: number) {
  const e = Math.max(0, Math.min(100, energy)) / 100;
  const m = Math.max(0, Math.min(100, mood)) / 100;
  const weights = BIO_STATES[mode];
  const bands = weights.map(
    (w, i) => w * (0.55 + e * (i > 2 ? 0.8 : 0.25)) * (i === 2 ? 0.6 + m * 0.4 : 1)
  );
  const sum = bands.reduce((a, b) => a + b, 0);
  return {
    rate: computeWaveProfile(mode, mood, energy).respirationHz,
    depth: 0.5 + e * 0.5,
    bands: bands.map((v) => v / sum),
  };
}

const STAR_PATH = (() => {
  if (typeof Path2D === 'undefined') return null;
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 ? 0.42 : 1;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  return p;
})();

const DEFAULT_VITALS_ENDPOINT = 'https://123.56.150.177:25999/api/public/vitals';
const RAW_VITALS_ENV = (
  import.meta as ImportMeta & { env?: Record<string, string | undefined> }
).env?.VITE_CORENYAN_VITALS_URL;
const VITALS_ENDPOINT =
  RAW_VITALS_ENV === undefined
    ? DEFAULT_VITALS_ENDPOINT
    : RAW_VITALS_ENV.trim().toLowerCase() === 'off'
      ? ''
      : RAW_VITALS_ENV.trim();

type SyncStatus = 'standby' | 'live' | 'offline';
type ReportTab = 'vitals' | 'profile';

export function mountCoreNyanView(container: HTMLElement): () => void {
  let doodleIdx = Math.floor(Math.random() * CORENYAN_DOODLES.length);
  let activeTab: ReportTab = 'vitals';
  let isSwitching = false;
  let syncStatus: SyncStatus = VITALS_ENDPOINT ? 'offline' : 'standby';
  let lastSyncAt = '';

  const vitals: {
    mode: CoreNyanMode;
    mood: number;
    energy: number;
    bpm: number | null;
    cpu: number | null;
    memory: number | null;
    disk: number | null;
  } = {
    mode: 'Awake',
    mood: 80,
    energy: 85,
    bpm: null,
    cpu: null,
    memory: null,
    disk: null,
  };

  const ticksHtml = Array.from({ length: 24 }, (_, i) => {
    const px = (i + 1) * 64;
    return `<div class="cn-ruler-tick">${String(px).padStart(4, '0')}</div>`;
  }).join('');

  container.innerHTML = `
    <div class="cn-report-shell" id="cnShell">
      <aside class="cn-caliper-ruler" aria-hidden="true">
        ${ticksHtml}
        <div class="cn-ruler-cursor-line" id="cnRulerCursorLine">
          <span class="cn-ruler-cursor-val" id="cnRulerCursorVal">0120PX</span>
        </div>
      </aside>

      <!-- Top Slim Report Header -->
      <header class="cn-report-topbar">
        <div class="cn-top-left">
          <a class="cn-exit-btn" href="${withBase('/me/experiments')}" data-link>← EXPERIMENTS</a>
          <span class="cn-report-id">SPECIMEN REPORT // CN-01</span>
          <span class="cn-brand-mark"><span class="cn-brand-star">*</span>CoreNyan</span>
        </div>

        <div class="cn-top-right">
          <span class="cn-sync-pill" id="cnSyncPill">SYNC // STANDBY</span>
          <button type="button" class="cn-sync-btn" id="cnManualSyncBtn" title="重新同步状态">↻</button>
          <span class="cn-clock" id="cnClock">00:00:00</span>
        </div>
      </header>

      <!-- Clean 2-Column Lab Report Sheet -->
      <main class="cn-report-stage">
        <article class="cn-report-sheet" aria-label="CoreNyan 实验报告">
          <span class="cn-corner tl">+</span><span class="cn-corner tr">+</span>
          <span class="cn-corner bl">+</span><span class="cn-corner br">+</span>

          <!-- Left Column (38%): Subject Random Doodle -->
          <section class="cn-subject-col" aria-label="小可涂鸦对象">
            <header class="cn-col-head">
              <span>FIG. 01 // SUBJECT</span>
              <div class="cn-doodle-controls">
                <span class="cn-doodle-code" id="cnDoodleCode">${CORENYAN_DOODLES[doodleIdx].code}</span>
                <button type="button" class="cn-ghost-btn" id="cnShuffleDoodleBtn">随机涂鸦 ↻</button>
              </div>
            </header>

            <button
              type="button"
              class="cn-doodle-stage"
              id="cnDoodleStageBtn"
              title="点击随机切换小可涂鸦"
              aria-label="随机切换小可白线涂鸦"
            >
              <div class="cn-doodle-frame" id="cnDoodleFrame">
                <img
                  src="${CORENYAN_DOODLES[doodleIdx].img}"
                  alt="CoreNyan 小可白线涂鸦"
                  id="cnDoodleImg"
                />
              </div>
              <span class="cn-doodle-hint">CLICK TO SHUFFLE DOODLE</span>
            </button>

            <dl class="cn-subject-table">
              <div>
                <dt>SUBJECT</dt>
                <dd>CoreNyan / 小可</dd>
              </div>
              <div>
                <dt>STATUS</dt>
                <dd id="cnSubjectStatus">AWAKE · 清醒中</dd>
              </div>
              <div>
                <dt>PULSE</dt>
                <dd id="cnSubjectPulse">72 BPM · 15 /min</dd>
              </div>
            </dl>
          </section>

          <!-- Right Column (62%): Switchable Vitals ⇄ Profile -->
          <section class="cn-data-col" aria-label="体征监测与对象简介">
            <header class="cn-tab-bar" id="cnTabBar" role="tablist">
              <span class="cn-tab-rail" id="cnTabRail" aria-hidden="true"></span>
              <button
                type="button"
                role="tab"
                class="cn-tab-btn is-active"
                data-cn-tab="vitals"
                aria-selected="true"
              >
                <span>01</span> · 生命体征 / VITALS
              </button>
              <button
                type="button"
                role="tab"
                class="cn-tab-btn"
                data-cn-tab="profile"
                aria-selected="false"
              >
                <span>02</span> · 实验体简介 / PROFILE
              </button>
            </header>

            <div class="cn-panel-viewport" id="cnPanelViewport">
              <span class="cn-scan-rule" id="cnScanRule" aria-hidden="true"></span>

              <!-- Panel 01: Vitals -->
              <div class="cn-panel is-active" id="cnPanelVitals" role="tabpanel">
                <div class="cn-osc-box" data-cn-stagger>
                  <canvas id="cnEcgCanvas" width="660" height="176"></canvas>
                  <div class="cn-osc-overlay">
                    <span>WAVE: <strong id="cnWaveMode">SINUS_RHYTHM</strong></span>
                    <span>SOURCE: <strong id="cnWaveSource">STANDBY BASELINE</strong></span>
                  </div>
                </div>

                <div class="cn-bio-grid" data-cn-stagger>
                  <figure class="cn-bio-card">
                    <figcaption><span>RESPIRATION</span><strong id="cnBreathPhase">INHALE</strong></figcaption>
                    <svg viewBox="0 0 240 86" role="img" aria-label="呼吸节律波形">
                      <path class="cn-bio-grid-lines" d="M8 12H232M8 43H232M8 74H232" />
                      <path class="cn-bio-breath-area" id="cnBreathArea" />
                      <path class="cn-bio-breath-line" id="cnBreathLine" />
                      <circle class="cn-bio-breath-tip" id="cnBreathTip" r="2.5" />
                    </svg>
                    <div class="cn-bio-foot">
                      <span>IN</span><span class="cn-breath-track" id="cnBreathTrack"><i></i></span><span>OUT</span>
                    </div>
                  </figure>

                  <figure class="cn-bio-card">
                    <figcaption><span>NEURAL SPECTRUM</span><strong id="cnBrainBand">α</strong></figcaption>
                    <svg viewBox="0 0 240 86" role="img" aria-label="脑电波频谱">
                      <path class="cn-bio-grid-lines" d="M8 12H232M8 43H232M8 74H232" />
                      <g class="cn-bio-spectrum" id="cnSpectrumBars"></g>
                      <path class="cn-bio-envelope" id="cnSpectrumEnv" />
                    </svg>
                    <div class="cn-band-labels" id="cnBandLabels">
                      ${BANDS.map((b) => `<span>${b}</span>`).join('')}
                    </div>
                  </figure>
                </div>

                <div class="cn-dials-row" data-cn-stagger>
                  ${CORENYAN_DIALS.map(
                    (m) => `
                    <figure class="cn-dial" data-cn-dial="${m.key}">
                      <div class="cn-dial-face" role="meter" aria-label="${esc(m.label)}" aria-valuemin="0" aria-valuemax="100">
                        <svg viewBox="0 0 160 160" fill="none" aria-hidden="true">
                          <circle class="cn-dial-sketch" cx="80" cy="80" r="72" />
                          <circle class="cn-dial-ticks" cx="80" cy="80" r="63" pathLength="100" />
                          <path class="cn-dial-track" d="M 40.4 119.6 A 56 56 0 1 1 119.6 119.6" pathLength="100" />
                          <path class="cn-dial-progress" d="M 40.4 119.6 A 56 56 0 1 1 119.6 119.6" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" />
                          <g class="cn-dial-icon" transform="translate(68 38)">${m.icon}</g>
                          <g class="cn-dial-needle"><path d="M 80 136 L 80 130" /></g>
                        </svg>
                        <div class="cn-dial-reading"><strong data-dial-val="${m.key}">--</strong><span>${esc(m.unit)}</span></div>
                      </div>
                      <figcaption>
                        <span class="cn-dial-label">${esc(m.label)}</span>
                        <span class="cn-dial-detail">${esc(m.detail)}</span>
                      </figcaption>
                    </figure>`
                  ).join('')}
                </div>

                <div class="cn-host-strip" data-cn-stagger>
                  <div class="cn-host-cell"><span>CPU LOAD</span><strong id="cnHostCpu">--</strong></div>
                  <div class="cn-host-cell"><span>RAM ALLOC</span><strong id="cnHostMem">--</strong></div>
                  <div class="cn-host-cell"><span>STORAGE</span><strong id="cnHostDisk">--</strong></div>
                </div>
              </div>

              <!-- Panel 02: Profile -->
              <div class="cn-panel" id="cnPanelProfile" role="tabpanel" hidden>
                <div class="cn-profile-abstract" data-cn-stagger>
                  <span class="cn-abstract-tag">ABSTRACT // 摘要</span>
                  <p>${esc(CORENYAN_PROFILE.abstract)}</p>
                </div>

                <div class="cn-profile-list">
                  ${CORENYAN_PROFILE.sections
                    .map(
                      (s) => `
                    <article class="cn-profile-row" data-cn-stagger>
                      <span class="cn-profile-code">${esc(s.code)}</span>
                      <div>
                        <h3>${esc(s.title)}</h3>
                        <p>${esc(s.body)}</p>
                      </div>
                    </article>`
                    )
                    .join('')}
                </div>

                <div class="cn-profile-foot" data-cn-stagger>
                  <span>SCOPE // PUBLIC LAB REPORT</span>
                  <a href="${withBase('/me')}" data-link>返回 →</a>
                </div>
              </div>
            </div>
          </section>
        </article>
      </main>
    </div>
  `;

  const shell = container.querySelector<HTMLElement>('#cnShell')!;
  const rulerLine = container.querySelector<HTMLElement>('#cnRulerCursorLine')!;
  const rulerVal = container.querySelector<HTMLElement>('#cnRulerCursorVal')!;
  const clockEl = container.querySelector<HTMLElement>('#cnClock')!;
  const syncPill = container.querySelector<HTMLElement>('#cnSyncPill')!;
  const manualSyncBtn = container.querySelector<HTMLButtonElement>('#cnManualSyncBtn')!;
  const doodleCodeEl = container.querySelector<HTMLElement>('#cnDoodleCode')!;
  const doodleFrame = container.querySelector<HTMLElement>('#cnDoodleFrame')!;
  const doodleImg = container.querySelector<HTMLImageElement>('#cnDoodleImg')!;
  const doodleStageBtn = container.querySelector<HTMLButtonElement>('#cnDoodleStageBtn')!;
  const shuffleBtn = container.querySelector<HTMLButtonElement>('#cnShuffleDoodleBtn')!;
  const subjectStatus = container.querySelector<HTMLElement>('#cnSubjectStatus')!;
  const subjectPulse = container.querySelector<HTMLElement>('#cnSubjectPulse')!;
  const tabBar = container.querySelector<HTMLElement>('#cnTabBar')!;
  const tabRail = container.querySelector<HTMLElement>('#cnTabRail')!;
  const tabBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-cn-tab]'));
  const panelViewport = container.querySelector<HTMLElement>('#cnPanelViewport')!;
  const scanRule = container.querySelector<HTMLElement>('#cnScanRule')!;
  const panelVitals = container.querySelector<HTMLElement>('#cnPanelVitals')!;
  const panelProfile = container.querySelector<HTMLElement>('#cnPanelProfile')!;
  const ecgCanvas = container.querySelector<HTMLCanvasElement>('#cnEcgCanvas')!;
  const waveModeEl = container.querySelector<HTMLElement>('#cnWaveMode')!;
  const waveSourceEl = container.querySelector<HTMLElement>('#cnWaveSource')!;
  const breathLine = container.querySelector<SVGPathElement>('#cnBreathLine')!;
  const breathArea = container.querySelector<SVGPathElement>('#cnBreathArea')!;
  const breathTip = container.querySelector<SVGCircleElement>('#cnBreathTip')!;
  const breathPhase = container.querySelector<HTMLElement>('#cnBreathPhase')!;
  const breathTrack = container.querySelector<HTMLElement>('#cnBreathTrack')!;
  const spectrumBars = container.querySelector<SVGGElement>('#cnSpectrumBars')!;
  const spectrumEnv = container.querySelector<SVGPathElement>('#cnSpectrumEnv')!;
  const brainBand = container.querySelector<HTMLElement>('#cnBrainBand')!;
  const bandLabels = Array.from(container.querySelectorAll<HTMLElement>('#cnBandLabels span'));
  const hostCpu = container.querySelector<HTMLElement>('#cnHostCpu')!;
  const hostMem = container.querySelector<HTMLElement>('#cnHostMem')!;
  const hostDisk = container.querySelector<HTMLElement>('#cnHostDisk')!;

  const svgNs = 'http://www.w3.org/2000/svg';
  const spectrumRects: SVGRectElement[] = [];
  for (let i = 0; i < 45; i++) {
    const r = document.createElementNS(svgNs, 'rect');
    r.setAttribute('x', String(8 + i * 5));
    r.setAttribute('width', '3');
    r.setAttribute('rx', '1');
    spectrumBars.append(r);
    spectrumRects.push(r);
  }

  function updateClock(): void {
    clockEl.textContent = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  }
  updateClock();
  const clockTimer = window.setInterval(updateClock, 1000);

  function renderVitalsUI(): void {
    const curiosity = calcCuriosity(vitals.mood, vitals.energy);
    const wave = computeWaveProfile(vitals.mode, vitals.mood, vitals.energy);
    const bpm = vitals.bpm ?? Math.round(wave.bpm);
    const respRate = Math.round(wave.respirationHz * 60);

    subjectStatus.textContent =
      vitals.mode === 'Dormancy' ? 'DORMANCY · 休眠中' : 'AWAKE · 清醒中';
    subjectPulse.textContent = `${bpm} BPM · ${respRate} /min`;
    waveModeEl.textContent = vitals.mode === 'Dormancy' ? 'SLOW_REST_WAVE' : 'SINUS_RHYTHM';

    if (syncStatus === 'live') {
      syncPill.textContent = `SYNC // LIVE ${lastSyncAt}`;
      syncPill.dataset.state = 'live';
      waveSourceEl.textContent = 'CORENYAN MATRIX SERVER';
    } else if (syncStatus === 'offline') {
      syncPill.textContent = 'SYNC // OFFLINE';
      syncPill.dataset.state = 'offline';
      waveSourceEl.textContent = 'SERVER UNREACHABLE · BASELINE';
    } else {
      syncPill.textContent = 'SYNC // STANDBY';
      syncPill.dataset.state = 'standby';
      waveSourceEl.textContent = 'STANDBY BASELINE';
    }

    const dialValues: Record<CoreNyanHealthKey, number> = {
      mood: vitals.mood,
      energy: vitals.energy,
      curiosity,
    };

    for (const def of CORENYAN_DIALS) {
      const dial = container.querySelector<HTMLElement>(`[data-cn-dial="${def.key}"]`);
      if (!dial) continue;
      const val = Math.max(0, Math.min(100, dialValues[def.key]));
      const face = dial.querySelector('.cn-dial-face');
      face?.setAttribute('aria-valuenow', String(Math.round(val)));
      const prog = dial.querySelector<SVGPathElement>('.cn-dial-progress');
      const needle = dial.querySelector<SVGGElement>('.cn-dial-needle');
      if (prog) prog.style.strokeDashoffset = String(DIAL_GEOM.max - val);
      if (needle) {
        needle.style.transform = `rotate(${DIAL_GEOM.startAngle + (val / DIAL_GEOM.max) * DIAL_GEOM.sweepAngle}deg)`;
      }
      const valEl = dial.querySelector<HTMLElement>(`[data-dial-val="${def.key}"]`);
      if (valEl) valEl.textContent = `${Math.round(val)}%`;
    }

    hostCpu.textContent = vitals.cpu != null ? `${Math.round(vitals.cpu)}%` : '--';
    hostMem.textContent = vitals.memory != null ? `${Math.round(vitals.memory)}%` : '--';
    hostDisk.textContent = vitals.disk != null ? `${Math.round(vitals.disk)}%` : '--';
  }

  let disposed = false;
  async function syncFromServer(): Promise<void> {
    if (!VITALS_ENDPOINT || disposed) {
      syncStatus = 'standby';
      renderVitalsUI();
      return;
    }

    try {
      const res = await fetch(VITALS_ENDPOINT, {
        cache: 'no-store',
        credentials: 'omit',
        signal: AbortSignal.timeout(4500),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = (await res.json()) as {
        vitals?: { mode?: string; mood?: number; energy?: number; bpm?: number };
        host?: { cpuPercent?: number; memPercent?: number; diskPercent?: number };
      };
      if (disposed) return;

      const v = payload.vitals;
      if (v) {
        vitals.mode = v.mode === 'Dormancy' ? 'Dormancy' : 'Awake';
        if (typeof v.mood === 'number' && Number.isFinite(v.mood)) {
          vitals.mood = Math.max(0, Math.min(100, v.mood));
        }
        if (typeof v.energy === 'number' && Number.isFinite(v.energy)) {
          vitals.energy = Math.max(0, Math.min(100, v.energy));
        }
        vitals.bpm =
          typeof v.bpm === 'number' && Number.isFinite(v.bpm) ? Math.round(v.bpm) : null;
      }
      const h = payload.host;
      vitals.cpu = typeof h?.cpuPercent === 'number' && Number.isFinite(h.cpuPercent) ? h.cpuPercent : null;
      vitals.memory =
        typeof h?.memPercent === 'number' && Number.isFinite(h.memPercent) ? h.memPercent : null;
      vitals.disk =
        typeof h?.diskPercent === 'number' && Number.isFinite(h.diskPercent) ? h.diskPercent : null;

      syncStatus = 'live';
      lastSyncAt = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    } catch {
      if (disposed) return;
      syncStatus = 'offline';
    }
    renderVitalsUI();
  }

  renderVitalsUI();
  void syncFromServer();
  const pollTimer = VITALS_ENDPOINT ? window.setInterval(() => void syncFromServer(), 5000) : 0;

  // Chalk-star particle burst canvas
  const fxCanvas = document.createElement('canvas');
  fxCanvas.className = 'cn-pointer-fx';
  fxCanvas.setAttribute('aria-hidden', 'true');
  shell.appendChild(fxCanvas);
  const fxCtx = fxCanvas.getContext('2d');
  const particles: Array<{
    x: number;
    y: number;
    time: number;
    angle: number;
    speed: number;
    size: number;
    rot: number;
    spin: number;
  }> = [];

  function spawnStars(x: number, y: number): void {
    if (!isMotionAllowed()) return;
    const sec = performance.now() / 1000;
    for (let i = 0; i < 8; i++) {
      particles.push({
        x,
        y,
        time: sec,
        angle: ((i + Math.random() * 0.7) / 8) * Math.PI * 2,
        speed: 170 + Math.random() * 140,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() * 2 - 1) * 4,
      });
    }
  }

  function shuffleDoodle(e?: MouseEvent): void {
    let next = doodleIdx;
    while (next === doodleIdx && CORENYAN_DOODLES.length > 1) {
      next = Math.floor(Math.random() * CORENYAN_DOODLES.length);
    }
    doodleIdx = next;
    const item = CORENYAN_DOODLES[doodleIdx];
    doodleImg.src = item.img;
    doodleCodeEl.textContent = item.code;

    if (e && e.clientX > 0) {
      spawnStars(e.clientX, e.clientY);
    } else {
      const rect = doodleFrame.getBoundingClientRect();
      spawnStars(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    if (isMotionAllowed()) {
      doodleFrame.getAnimations().forEach((a) => a.cancel());
      doodleFrame.animate(
        [
          { clipPath: 'inset(0 100% 0 0)', transform: 'scale(0.96)' },
          { clipPath: 'inset(0 0 0 0)', transform: 'none' },
        ],
        { duration: 360, easing: SILKY_EASE }
      );
    }
  }

  function syncTabRail(immediate = false): void {
    const activeBtn = tabBtns.find((b) => b.dataset.cnTab === activeTab) ?? tabBtns[0];
    tabBtns.forEach((b) => {
      const act = b === activeBtn;
      b.classList.toggle('is-active', act);
      b.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    requestAnimationFrame(() => moveUnderlineRail(tabBar, activeBtn, tabRail, immediate));
  }
  syncTabRail(true);

  function switchTab(next: ReportTab): void {
    if (next === activeTab || isSwitching) return;
    const dir = next === 'profile' ? 1 : -1;
    const outEl = activeTab === 'vitals' ? panelVitals : panelProfile;
    const inEl = next === 'vitals' ? panelVitals : panelProfile;
    activeTab = next;
    syncTabRail(false);

    if (!isMotionAllowed()) {
      outEl.hidden = true;
      outEl.classList.remove('is-active');
      inEl.hidden = false;
      inEl.classList.add('is-active');
      return;
    }

    isSwitching = true;
    outEl.getAnimations().forEach((a) => a.cancel());
    inEl.getAnimations().forEach((a) => a.cancel());
    scanRule.getAnimations().forEach((a) => a.cancel());

    scanRule.animate(
      [
        { opacity: 0.9, transform: 'translate3d(0, 0, 0)' },
        { opacity: 0, transform: 'translate3d(0, 260px, 0)' },
      ],
      { duration: 280, easing: SILKY_EASE }
    );

    const outAnim = outEl.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: `translate3d(${-26 * dir}px, 0, 0)` },
      ],
      { duration: 200, easing: 'ease-out', fill: 'forwards' }
    );

    const enterIncoming = () => {
      outEl.getAnimations().forEach((a) => a.cancel());
      animateHeightTransition(
        panelViewport,
        () => {
          outEl.hidden = true;
          outEl.classList.remove('is-active');
          inEl.hidden = false;
          inEl.classList.add('is-active');
        },
        380
      );

      inEl.animate(
        [
          { opacity: 0, transform: `translate3d(${28 * dir}px, 0, 0)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 420, easing: SILKY_EASE }
      );

      inEl.querySelectorAll<HTMLElement>('[data-cn-stagger]').forEach((el, idx) => {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate(
          [
            { opacity: 0, transform: `translate3d(${14 * dir}px, 8px, 0)` },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 420, delay: 40 + idx * 45, easing: SILKY_EASE, fill: 'backwards' }
        );
      });

      isSwitching = false;
    };

    outAnim.finished.then(enterIncoming).catch(enterIncoming);
  }

  /* ==========================================================================
     ECG Canvas + SVG Biosignals Loop
     ========================================================================== */
  const ecgCtx = ecgCanvas.getContext('2d');
  const signalHistory = new SignalHistory(
    WAVE_CONF.seed,
    computeWaveProfile(vitals.mode, vitals.mood, vitals.energy)
  );

  let rafId = 0;
  let lastFrame = 0;
  let bioTime = 0;
  let breathPhaseVal = 0;
  const currentBio = computeBioProfile(vitals.mode, vitals.mood, vitals.energy);

  const breathCurve = (p: number) => {
    const n = ((p % 1) + 1) % 1;
    const t = n < 0.42 ? n / 0.42 : 1 - (n - 0.42) / 0.58;
    return t * t * (3 - 2 * t);
  };

  function drawFrame(now: number): void {
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
    lastFrame = now;
    const animate = isMotionAllowed();

    if (ecgCtx && !panelVitals.hidden) {
      const w = ecgCanvas.clientWidth || 640;
      const h = ecgCanvas.clientHeight || 176;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (ecgCanvas.width !== Math.round(w * dpr) || ecgCanvas.height !== Math.round(h * dpr)) {
        ecgCanvas.width = Math.round(w * dpr);
        ecgCanvas.height = Math.round(h * dpr);
        ecgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      const targetWave = computeWaveProfile(vitals.mode, vitals.mood, vitals.energy);
      if (animate && dt > 0) signalHistory.advance(dt, targetWave);

      ecgCtx.clearRect(0, 0, w, h);
      ecgCtx.strokeStyle = 'rgba(255,255,255,0.06)';
      ecgCtx.lineWidth = 1;
      ecgCtx.beginPath();
      for (let x = 0; x < w; x += WAVE_CONF.gridStep) {
        ecgCtx.moveTo(x, 0);
        ecgCtx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += WAVE_CONF.gridStep) {
        ecgCtx.moveTo(0, y);
        ecgCtx.lineTo(w, y);
      }
      ecgCtx.stroke();

      const head = w - WAVE_CONF.headInset;
      const step = WAVE_CONF.pixelsPerSecond / WAVE_CONF.sampleRate;
      const first = Math.max(
        signalHistory.count - signalHistory.capacity,
        signalHistory.count - 1 - Math.ceil(head / step)
      );

      const traces: Array<{ baseline: number; color: string; width: number; channel: 'respiration' | 'ecg' }> = [
        { baseline: 0.28, color: '#777777', width: 1.2, channel: 'respiration' },
        { baseline: 0.68, color: '#f4f4f4', width: 1.8, channel: 'ecg' },
      ];

      for (const tr of traces) {
        ecgCtx.beginPath();
        ecgCtx.strokeStyle = tr.color;
        ecgCtx.lineWidth = tr.width;
        for (let i = first; i < signalHistory.count; i++) {
          const x = head - (signalHistory.count - 1 - i) * step;
          const y = h * tr.baseline - signalHistory.get(i, tr.channel);
          if (i === first) ecgCtx.moveTo(x, y);
          else ecgCtx.lineTo(x, y);
        }
        ecgCtx.stroke();
        const headY = h * tr.baseline - signalHistory.get(signalHistory.count - 1, tr.channel);
        ecgCtx.beginPath();
        ecgCtx.fillStyle = tr.color;
        ecgCtx.arc(head, headY, tr.width * 1.5, 0, Math.PI * 2);
        ecgCtx.fill();

        ecgCtx.font = '11px monospace';
        const label =
          tr.channel === 'ecg'
            ? `HEART RATE ${vitals.bpm ?? Math.round(signalHistory.profile.bpm)} BPM`
            : `RESPIRATION ${Math.round(signalHistory.profile.respirationHz * 60)} /min`;
        ecgCtx.fillText(label, 10, Math.max(16, h * tr.baseline - 24));
      }

      const bioTarget = computeBioProfile(vitals.mode, vitals.mood, vitals.energy);
      const blend = dt ? 1 - Math.exp(-dt / 1.2) : 1;
      currentBio.rate += (bioTarget.rate - currentBio.rate) * blend;
      currentBio.depth += (bioTarget.depth - currentBio.depth) * blend;
      for (let i = 0; i < 5; i++) {
        currentBio.bands[i] += (bioTarget.bands[i] - currentBio.bands[i]) * blend;
      }
      if (animate && dt > 0) {
        bioTime += dt;
        breathPhaseVal = (breathPhaseVal + currentBio.rate * dt) % 1;
      }
      const level = breathCurve(breathPhaseVal);
      const amp = 20 + currentBio.depth * 26;
      let dStr = '';
      for (let i = 0; i <= 74; i++) {
        const x = 8 + i * 3;
        const y = 74 - breathCurve(breathPhaseVal - (((74 - i) * 3) / 224) * 1.8) * amp;
        dStr += `${i ? ' L' : 'M'}${x} ${y.toFixed(2)}`;
      }
      breathLine.setAttribute('d', dStr);
      breathArea.setAttribute('d', `${dStr} L230 74 L8 74 Z`);
      breathTip.setAttribute('cx', '230');
      breathTip.setAttribute('cy', String(74 - level * amp));
      breathPhase.textContent = breathPhaseVal < 0.42 ? 'INHALE' : 'EXHALE';
      breathTrack.style.setProperty('--breath-expansion', String(level));

      let peakBand = 0;
      for (let i = 1; i < 5; i++) {
        if (currentBio.bands[i] > currentBio.bands[peakBand]) peakBand = i;
      }
      brainBand.textContent = BANDS[peakBand];
      bandLabels.forEach((el, i) => {
        el.dataset.active = String(i === peakBand);
      });
      let contour = '';
      spectrumRects.forEach((rect, i) => {
        const x = (i / 44) * 4;
        let power = 0;
        for (let b = 0; b < 5; b++) {
          power += currentBio.bands[b] * Math.exp(-Math.pow((x - b) / 0.4, 2) / 2);
        }
        const mod = 0.88 + 0.08 * Math.sin(bioTime * 1.4 + i * 0.47) + 0.04 * Math.sin(bioTime * 2.1 - i * 0.63);
        const barH = 3 + Math.min(1, power * 2.3) * 56 * mod;
        rect.setAttribute('y', (74 - barH).toFixed(2));
        rect.setAttribute('height', barH.toFixed(2));
        contour += `${i ? ' L' : 'M'}${9.5 + i * 5} ${(70 - barH).toFixed(2)}`;
      });
      spectrumEnv.setAttribute('d', contour);
    }

    if (fxCtx && STAR_PATH) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (fxCanvas.width !== Math.round(vw * dpr) || fxCanvas.height !== Math.round(vh * dpr)) {
        fxCanvas.width = Math.round(vw * dpr);
        fxCanvas.height = Math.round(vh * dpr);
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      fxCtx.clearRect(0, 0, vw, vh);
      const sec = now / 1000;
      let keep = 0;
      for (let i = 0; i < particles.length; i++) {
        if (sec - particles[i].time < 0.6) particles[keep++] = particles[i];
      }
      particles.length = keep;
      fxCtx.strokeStyle = 'rgba(238,238,238,1)';
      for (const p of particles) {
        const age = sec - p.time;
        const fade = 1 - age / 0.6;
        const dist = p.size + (p.speed * (1 - Math.exp(-1.4 * age))) / 1.4;
        const px = p.x + Math.cos(p.angle) * dist;
        const py = p.y + Math.sin(p.angle) * dist + 190 * age * age;
        const s = p.size * (0.5 + fade * 0.5);
        fxCtx.save();
        fxCtx.translate(px, py);
        fxCtx.rotate(p.rot + p.spin * age);
        fxCtx.scale(s, s);
        fxCtx.globalAlpha = Math.min(1, fade * 2);
        fxCtx.lineWidth = 1.3 / s;
        fxCtx.stroke(STAR_PATH);
        fxCtx.restore();
      }
    }

    if (animate) {
      rafId = requestAnimationFrame(drawFrame);
    } else {
      rafId = 0;
      lastFrame = 0;
    }
  }

  drawFrame(performance.now());

  const onPointerMove = (e: PointerEvent) => {
    const top = Math.max(40, Math.min(window.innerHeight - 20, e.clientY));
    rulerLine.style.transform = `translate3d(0, ${top - 120}px, 0)`;
    rulerVal.textContent = `${String(Math.round(e.clientY + window.scrollY)).padStart(4, '0')}PX`;
  };

  const onTabClick = (e: Event) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const next = btn.dataset.cnTab as ReportTab;
    if (next) switchTab(next);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === '1') switchTab('vitals');
    else if (e.key === '2') switchTab('profile');
  };

  const onResize = () => syncTabRail(true);
  const onManualSync = () => void syncFromServer();

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onKeyDown);
  doodleStageBtn.addEventListener('click', shuffleDoodle);
  shuffleBtn.addEventListener('click', shuffleDoodle);
  manualSyncBtn.addEventListener('click', onManualSync);
  tabBtns.forEach((b) => b.addEventListener('click', onTabClick));

  return () => {
    disposed = true;
    window.clearInterval(clockTimer);
    if (pollTimer) window.clearInterval(pollTimer);
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('keydown', onKeyDown);
    doodleStageBtn.removeEventListener('click', shuffleDoodle);
    shuffleBtn.removeEventListener('click', shuffleDoodle);
    manualSyncBtn.removeEventListener('click', onManualSync);
    tabBtns.forEach((b) => b.removeEventListener('click', onTabClick));
  };
}
