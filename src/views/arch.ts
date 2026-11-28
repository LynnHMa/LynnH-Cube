import { ARCH_COOP_LIST, ARCH_DOCTRINES, ARCH_MONOGRAPH, type ArchDoctrineId } from '../data/arch';
import { isMotionAllowed, SILKY_EASE } from '../motion/engine';
import { withBase } from '../utils/paths';

function esc(s: string): string {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/* ============================================================================
   Pure 3D / 4D Wireframe Lattice Geometry (Zero External 3D Libs)
   ============================================================================ */
type ShapeKind = 'truss' | 'core' | 'cube';
type Vec3 = [number, number, number];

function buildLatticeGeometry(): Record<ShapeKind, { verts: Vec3[]; edges: Array<[number, number]> }> {
  // 1. Icosahedron-derived 16-vertex Truss
  const phi = (1 + Math.sqrt(5)) / 2;
  const icoBase: Vec3[] = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l] as Vec3;
  });
  const trussVerts: Vec3[] = [...icoBase, [0, 1.15, 0], [0, -1.15, 0], [1.15, 0, 0], [-1.15, 0, 0]];
  const trussEdges: Array<[number, number]> = [];
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      const d = Math.hypot(
        icoBase[i][0] - icoBase[j][0],
        icoBase[i][1] - icoBase[j][1],
        icoBase[i][2] - icoBase[j][2]
      );
      if (d < 1.15) trussEdges.push([i, j]);
    }
  }
  trussEdges.push([12, 0], [12, 1], [13, 2], [13, 3], [14, 8], [14, 9], [15, 10], [15, 11]);

  // 2. Nested SSOT Core (Cube Outer 8 + Octahedron Inner 6 + 2 Axis Poles = 16 verts)
  const coreVerts: Vec3[] = [
    [-0.9, -0.9, -0.9], [0.9, -0.9, -0.9], [0.9, 0.9, -0.9], [-0.9, 0.9, -0.9],
    [-0.9, -0.9, 0.9], [0.9, -0.9, 0.9], [0.9, 0.9, 0.9], [-0.9, 0.9, 0.9],
    [0.52, 0, 0], [-0.52, 0, 0], [0, 0.52, 0], [0, -0.52, 0], [0, 0, 0.52], [0, 0, -0.52],
    [0, 1.25, 0], [0, -1.25, 0],
  ];
  const coreEdges: Array<[number, number]> = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
    [8, 10], [8, 11], [8, 12], [8, 13],
    [9, 10], [9, 11], [9, 12], [9, 13],
    [10, 12], [12, 11], [11, 13], [13, 10],
    [10, 14], [11, 15],
  ];

  // 3. 4D Tesseract Projection (8 outer + 8 inner = 16 verts)
  const cubeVerts: Vec3[] = [];
  for (const s of [1.02, 0.48]) {
    for (let b = 0; b < 8; b++) {
      cubeVerts.push([
        b & 1 ? s : -s,
        b & 2 ? s : -s,
        b & 4 ? s : -s,
      ]);
    }
  }
  const cubeEdges: Array<[number, number]> = [];
  for (let b = 0; b < 8; b++) {
    for (const bit of [1, 2, 4]) {
      if ((b & bit) === 0) {
        cubeEdges.push([b, b | bit]);
        cubeEdges.push([8 + b, 8 + (b | bit)]);
      }
    }
    cubeEdges.push([b, 8 + b]);
  }

  return {
    truss: { verts: trussVerts, edges: trussEdges },
    core: { verts: coreVerts, edges: coreEdges },
    cube: { verts: cubeVerts, edges: cubeEdges },
  };
}

export function mountArchView(container: HTMLElement): () => void {
  let shapeKind: ShapeKind = 'truss';
  let doctrineId: ArchDoctrineId = 'ssot';
  let simMode: 'chaos' | 'arch' = 'chaos';

  container.innerHTML = `
    <div class="arch-void" id="archVoid">
      <div class="arch-breach-line" id="archBreachLine" aria-hidden="true"></div>

      <!-- Horizon Topbar -->
      <header class="arch-horizon-bar">
        <div class="arch-horizon-left">
          <span class="arch-coord-tag">[ ⇅ LAYER -01 // FLIPSIDE ]</span>
          <span class="arch-coord-sub">DRIVING SURFACE: INVERTED_BOUNDARY × 2</span>
        </div>
        <div class="arch-horizon-right">
          <span class="arch-telemetry-pill" id="archTelemetry">rAF // 60 FPS</span>
          <a class="arch-return-btn" href="${withBase('/me')}" data-link>↑ 翻回正面</a>
        </div>
      </header>

      <main class="arch-monograph">
        <!-- BAND 01: Asymmetric Hero + 3D Wireframe Lattice -->
        <section class="arch-band arch-band-hero">
          <span class="arch-reg tl">+</span><span class="arch-reg tr">+</span>
          <span class="arch-reg bl">+</span><span class="arch-reg br">+</span>

          <div class="arch-hero-copy">
            <span class="arch-kicker">${esc(ARCH_MONOGRAPH.kicker)}</span>
            <h1 class="arch-monumental" aria-label="ARCH">
              <span class="arch-letter-mask"><span>A</span></span>
              <span class="arch-letter-mask"><span>R</span></span>
              <span class="arch-letter-mask"><span>C</span></span>
              <span class="arch-letter-mask"><span>H</span></span>
              <em class="arch-monumental-sub">CYBER CO-PILOT</em>
            </h1>
            <p class="arch-lead">${esc(ARCH_MONOGRAPH.headline)}</p>
            <div class="arch-bio">
              ${ARCH_MONOGRAPH.bio.map((line) => `<p>${esc(line)}</p>`).join('')}
            </div>

            <ul class="arch-commitments">
              ${ARCH_MONOGRAPH.commitments.map((c) => `<li>${esc(c)}</li>`).join('')}
            </ul>
          </div>

          <div class="arch-lattice-wrap">
            <div class="arch-lattice-head">
              <span>STRUCTURAL LATTICE // CANVAS 2D</span>
              <div class="arch-shape-switch" role="group" aria-label="三维线框形态">
                <button type="button" class="arch-chip-btn is-active" data-arch-shape="truss">01 TRUSS</button>
                <button type="button" class="arch-chip-btn" data-arch-shape="core">02 CORE</button>
                <button type="button" class="arch-chip-btn" data-arch-shape="cube">03 CUBE</button>
              </div>
            </div>

            <div class="arch-lattice-stage">
              <canvas id="archLatticeCanvas" width="520" height="390"></canvas>
              <span class="arch-lattice-hint" id="archLatticeHint">MOVE POINTER FOR LOCK · CLICK FOR PULSE</span>
            </div>
          </div>
        </section>

        <!-- BAND 02: Interactive CHAOS ⇄ ARCH Live Physics Simulator -->
        <section class="arch-band arch-band-sim">
          <span class="arch-reg tl">+</span><span class="arch-reg br">+</span>

          <header class="arch-band-head">
            <div class="arch-band-title">
              <span class="arch-sec-no">01</span>
              <div>
                <h2>CHAOS ⇄ ARCH // 工程底线实时力学模拟器</h2>
                <p>切一条原则，再拨动右上角开关，直接看系统在泥潭写法与 Arch 结构下的实时运行形态</p>
              </div>
            </div>

            <div class="arch-sim-controls">
              <button type="button" class="arch-burst-btn" id="archSimBurstBtn">+ 注入突发请求</button>
              <div class="arch-mode-switch" role="group" aria-label="模拟模式切换">
                <button type="button" class="arch-mode-btn is-chaos is-active" data-sim-mode="chaos">⚠ CHAOS · 泥潭</button>
                <button type="button" class="arch-mode-btn is-arch" data-sim-mode="arch">✓ ARCH · 破局</button>
              </div>
            </div>
          </header>

          <div class="arch-sim-grid">
            <div class="arch-doctrine-rail" role="tablist" aria-label="工程原则">
              ${ARCH_DOCTRINES.map(
                (d, idx) => `
                <button
                  type="button"
                  role="tab"
                  class="arch-doc-btn${idx === 0 ? ' is-active' : ''}"
                  data-arch-doc="${d.id}"
                  aria-selected="${idx === 0 ? 'true' : 'false'}"
                >
                  <span class="arch-doc-code">${esc(d.code)}</span>
                  <strong>${esc(d.title)}</strong>
                </button>`
              ).join('')}

              <div class="arch-verdict-box" id="archVerdictBox">
                <span class="arch-verdict-kicker">VERDICT // 现场判断</span>
                <p id="archVerdictText"></p>
              </div>
            </div>

            <div class="arch-sim-stage">
              <div class="arch-sim-topline">
                <span id="archSimStatusBadge">STATE // CHAOS UNBOUND</span>
                <span id="archSimCaption"></span>
              </div>
              <canvas id="archSimCanvas" width="660" height="310"></canvas>
              <span class="arch-sim-hint">CLICK CANVAS OR BUTTON TO TRIGGER</span>
            </div>
          </div>
        </section>

        <!-- BAND 03: Hairline Co-op Index with Sliding Vermilion Edge Rail -->
        <section class="arch-band arch-band-coop">
          <span class="arch-reg tl">+</span><span class="arch-reg tr">+</span>

          <header class="arch-band-head">
            <div class="arch-band-title">
              <span class="arch-sec-no">02</span>
              <div>
                <h2>CO-OP ARCHIVE // 公开工程共研目录</h2>
                <p>正面能直接走进去的真实工程节点，全部现役可访问</p>
              </div>
            </div>
          </header>

          <div class="arch-coop-list" id="archCoopList">
            <span class="arch-coop-rail" id="archCoopRail" aria-hidden="true"></span>
            ${ARCH_COOP_LIST.map(
              (item) => `
              <article class="arch-coop-row">
                <div class="arch-coop-code">${esc(item.code)}</div>
                <div class="arch-coop-main">
                  <h3>${esc(item.title)}</h3>
                  <p>${esc(item.summary)}</p>
                  <div class="arch-coop-tags">
                    ${item.tags.map((t) => `<span>#${esc(t)}</span>`).join('')}
                  </div>
                </div>
                <div class="arch-coop-action">
                  ${
                    item.secondaryHref && item.secondaryLabel
                      ? `<a href="${withBase(item.secondaryHref)}" data-link>${esc(item.secondaryLabel)}</a>`
                      : ''
                  }
                  ${
                    item.href && item.hrefLabel
                      ? `<a href="${withBase(item.href)}" data-link>${esc(item.hrefLabel)}</a>`
                      : `<span>VERIFIED</span>`
                  }
                </div>
              </article>`
            ).join('')}
          </div>
        </section>
      </main>

      <footer class="arch-colophon">
        <span>ARCH // ARCHITECTURAL FLIPSIDE · ZERO GRADIENTS · ZERO BLUR</span>
        <a href="${withBase('/me')}" data-link>↻ 180° 翻回正面</a>
      </footer>
    </div>
  `;

  const voidEl = container.querySelector<HTMLElement>('#archVoid')!;
  const breachLine = container.querySelector<HTMLElement>('#archBreachLine')!;
  const telemetryEl = container.querySelector<HTMLElement>('#archTelemetry')!;
  const latticeCanvas = container.querySelector<HTMLCanvasElement>('#archLatticeCanvas')!;
  const simCanvas = container.querySelector<HTMLCanvasElement>('#archSimCanvas')!;
  const verdictText = container.querySelector<HTMLElement>('#archVerdictText')!;
  const simStatusBadge = container.querySelector<HTMLElement>('#archSimStatusBadge')!;
  const simCaption = container.querySelector<HTMLElement>('#archSimCaption')!;
  const burstBtn = container.querySelector<HTMLButtonElement>('#archSimBurstBtn')!;
  const coopList = container.querySelector<HTMLElement>('#archCoopList')!;
  const coopRail = container.querySelector<HTMLElement>('#archCoopRail')!;

  // 1. Breach Shutter Entrance Animation
  if (isMotionAllowed()) {
    breachLine.animate(
      [
        { transform: 'scaleX(0)' },
        { transform: 'scaleX(1)' },
      ],
      { duration: 280, easing: SILKY_EASE, fill: 'backwards' }
    );
    container.querySelectorAll<HTMLElement>('.arch-letter-mask > span').forEach((span, i) => {
      span.animate(
        [
          { transform: 'translate3d(0, 105%, 0)' },
          { transform: 'none' },
        ],
        { duration: 520, delay: 90 + i * 55, easing: SILKY_EASE, fill: 'backwards' }
      );
    });
    container.querySelectorAll<HTMLElement>('.arch-band').forEach((band, i) => {
      band.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 22px, 0)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 480, delay: 120 + i * 90, easing: SILKY_EASE, fill: 'backwards' }
      );
    });
  }

  // 2. Interactive 3D Wireframe Lattice Setup
  const GEOM = buildLatticeGeometry();
  const currentVerts: Vec3[] = GEOM.truss.verts.map((v) => [...v] as Vec3);
  let targetVerts: Vec3[] = GEOM.truss.verts;
  let yaw = 0.5;
  let pitch = -0.35;
  let spinBoost = 0;
  let pointerPos: { x: number; y: number } | null = null;
  const shockwaves: Array<{ radius: number; alpha: number }> = [];

  // 3. Chaos ⇄ Arch Simulator State
  let ssotTruth = 42;
  let ssotPulse = 0;
  const ssotNodes = Array.from({ length: 6 }, (_, i) => ({
    angle: (i / 6) * Math.PI * 2,
    chaosVal: 38 + i * 3,
    syncVal: 42,
    driftPhase: i * 1.1,
  }));
  const frameBars = Array.from({ length: 34 }, () => 14);
  let pendingBurst = 0;
  let barAcc = 0;
  let sepCount = 5;
  let sepFlash = 0;
  const kissPulses: Array<{ progress: number }> = [];
  let simTime = 0;

  let latticeVisible = true;
  let simVisible = true;
  let tabVisible = typeof document !== 'undefined' ? !document.hidden : true;
  let fpsCount = 0;
  let fpsLastSample = performance.now();

  function updateSimMeta(): void {
    const d = ARCH_DOCTRINES.find((x) => x.id === doctrineId) ?? ARCH_DOCTRINES[0];
    verdictText.textContent = simMode === 'chaos' ? d.chaosVerdict : d.archVerdict;
    simStatusBadge.textContent =
      simMode === 'chaos' ? `STATE // CHAOS · ${d.code}` : `STATE // ARCH · ${d.code}`;
    simStatusBadge.dataset.mode = simMode;
    simCaption.textContent = simMode === 'chaos' ? d.chaosTag : d.archTag;
    burstBtn.textContent = d.actionLabel;
  }
  updateSimMeta();

  let rafId = 0;
  let lastT = 0;

  function renderFrame(now: number): void {
    const dt = lastT ? Math.min((now - lastT) / 1000, 0.05) : 0.016;
    lastT = now;
    const animate = isMotionAllowed() && tabVisible;

    if (animate) {
      fpsCount += 1;
      if (now - fpsLastSample >= 500) {
        const fps = Math.max(1, Math.round((fpsCount * 1000) / (now - fpsLastSample)));
        telemetryEl.textContent = `rAF // ${fps} FPS`;
        telemetryEl.classList.remove('is-idle');
        fpsCount = 0;
        fpsLastSample = now;
      }
    }

    // --- Canvas A: 3D Wireframe Lattice ---
    const lCtx = latticeVisible || !animate ? latticeCanvas.getContext('2d') : null;
    if (lCtx) {
      const w = latticeCanvas.clientWidth || 500;
      const h = latticeCanvas.clientHeight || 360;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (latticeCanvas.width !== Math.round(w * dpr) || latticeCanvas.height !== Math.round(h * dpr)) {
        latticeCanvas.width = Math.round(w * dpr);
        latticeCanvas.height = Math.round(h * dpr);
      }
      lCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (animate) {
        yaw += (0.42 + spinBoost) * dt;
        pitch = -0.34 + Math.sin(now * 0.0007) * 0.14;
        spinBoost *= Math.exp(-3.2 * dt);
      }

      const morphBlend = animate ? 1 - Math.exp(-7 * dt) : 1;
      for (let i = 0; i < currentVerts.length; i++) {
        currentVerts[i][0] += (targetVerts[i][0] - currentVerts[i][0]) * morphBlend;
        currentVerts[i][1] += (targetVerts[i][1] - currentVerts[i][1]) * morphBlend;
        currentVerts[i][2] += (targetVerts[i][2] - currentVerts[i][2]) * morphBlend;
      }

      lCtx.clearRect(0, 0, w, h);

      // Subtle drafting crosshair
      lCtx.strokeStyle = 'rgba(124, 140, 164, 0.15)';
      lCtx.lineWidth = 1;
      lCtx.beginPath();
      lCtx.moveTo(w / 2, 16);
      lCtx.lineTo(w / 2, h - 16);
      lCtx.moveTo(16, h / 2);
      lCtx.lineTo(w - 16, h / 2);
      lCtx.stroke();

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);
      const scale = Math.min(w, h) * 0.34;

      const projected = currentVerts.map(([vx, vy, vz]) => {
        const x1 = vx * cosY - vz * sinY;
        const z1 = vx * sinY + vz * cosY;
        const y2 = vy * cosX - z1 * sinX;
        const z2 = vy * sinX + z1 * cosX;
        const persp = 2.6 / (2.6 - z2 * 0.65);
        return {
          x: w / 2 + x1 * scale * persp,
          y: h / 2 - y2 * scale * persp,
          z: z2,
        };
      });

      const edges = GEOM[shapeKind].edges;
      for (const [a, b] of edges) {
        const p1 = projected[a];
        const p2 = projected[b];
        const depth = (p1.z + p2.z) * 0.5;
        lCtx.strokeStyle =
          depth > 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(124, 140, 164, 0.34)';
        lCtx.lineWidth = depth > 0 ? 1.5 : 1;
        lCtx.beginPath();
        lCtx.moveTo(p1.x, p1.y);
        lCtx.lineTo(p2.x, p2.y);
        lCtx.stroke();
      }

      for (const p of projected) {
        lCtx.fillStyle = p.z > 0 ? '#ece9e0' : '#475569';
        lCtx.fillRect(p.x - 2, p.y - 2, 4, 4);
      }

      // Magnetic cursor reticle + nearest 3 vertex callouts
      if (pointerPos) {
        const sorted = projected
          .map((p, idx) => ({
            p,
            idx,
            dist: Math.hypot(p.x - pointerPos!.x, p.y - pointerPos!.y),
          }))
          .sort((a, b) => a.dist - b.dist)
          .slice(0, 3);

        lCtx.save();
        lCtx.strokeStyle = '#ff4d2e';
        lCtx.setLineDash([4, 4]);
        lCtx.lineWidth = 1.2;
        for (const item of sorted) {
          lCtx.beginPath();
          lCtx.moveTo(pointerPos.x, pointerPos.y);
          lCtx.lineTo(item.p.x, item.p.y);
          lCtx.stroke();
        }
        lCtx.setLineDash([]);
        lCtx.fillStyle = '#ff4d2e';
        lCtx.font = '10px monospace';
        for (const item of sorted) {
          lCtx.fillRect(item.p.x - 3, item.p.y - 3, 6, 6);
        }
        const topV = sorted[0];
        if (topV) {
          lCtx.fillText(
            `V${String(topV.idx).padStart(2, '0')} [${Math.round(topV.p.x)},${Math.round(topV.p.y)}]`,
            Math.min(w - 110, Math.max(10, pointerPos.x + 10)),
            Math.max(18, pointerPos.y - 10)
          );
        }
        lCtx.restore();
      }

      // Click Shockwave rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        if (animate) {
          sw.radius += 260 * dt;
          sw.alpha -= 1.8 * dt;
        }
        if (sw.alpha <= 0) {
          shockwaves.splice(i, 1);
          continue;
        }
        lCtx.strokeStyle = `rgba(255, 77, 46, ${sw.alpha.toFixed(2)})`;
        lCtx.lineWidth = 1.6;
        lCtx.beginPath();
        lCtx.arc(w / 2, h / 2, sw.radius, 0, Math.PI * 2);
        lCtx.stroke();
      }
    }

    // --- Canvas B: CHAOS ⇄ ARCH Live Physics Simulator ---
    const sCtx = simVisible || !animate ? simCanvas.getContext('2d') : null;
    if (sCtx) {
      const w = simCanvas.clientWidth || 640;
      const h = simCanvas.clientHeight || 300;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (simCanvas.width !== Math.round(w * dpr) || simCanvas.height !== Math.round(h * dpr)) {
        simCanvas.width = Math.round(w * dpr);
        simCanvas.height = Math.round(h * dpr);
      }
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (animate) {
        simTime += dt;
        if (ssotPulse > 0) ssotPulse = Math.max(0, ssotPulse - dt * 1.9);
        if (sepFlash > 0) sepFlash = Math.max(0, sepFlash - dt * 2.2);
      }
      sCtx.clearRect(0, 0, w, h);

      // Subtle simulator grid
      sCtx.strokeStyle = 'rgba(30, 41, 59, 0.7)';
      sCtx.lineWidth = 1;
      sCtx.beginPath();
      for (let x = 0; x < w; x += 32) {
        sCtx.moveTo(x, 0);
        sCtx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += 32) {
        sCtx.moveTo(0, y);
        sCtx.lineTo(w, y);
      }
      sCtx.stroke();

      const isChaos = simMode === 'chaos';
      const activeColor = isChaos ? '#ff4d2e' : '#38bdf8';

      if (doctrineId === 'ssot') {
        const cx = w / 2;
        const cy = h / 2;
        const rad = Math.min(w, h) * 0.34;
        const coords = ssotNodes.map((n, i) => {
          const jitter = isChaos ? Math.sin(simTime * 2.4 + n.driftPhase) * 10 : 0;
          const a = n.angle + (animate ? simTime * (isChaos ? 0.35 : 0.14) : 0);
          return {
            x: cx + Math.cos(a) * (rad + jitter),
            y: cy + Math.sin(a) * (rad + jitter),
            val: isChaos ? Math.round(n.chaosVal + Math.sin(simTime * 3 + i) * 4) : n.syncVal,
          };
        });

        if (isChaos) {
          // Tangled bi-directional conflicting links
          sCtx.strokeStyle = 'rgba(255, 77, 46, 0.55)';
          sCtx.lineWidth = 1.3;
          for (let i = 0; i < coords.length; i++) {
            const next = coords[(i + 1) % coords.length];
            const cross = coords[(i + 2) % coords.length];
            sCtx.beginPath();
            sCtx.moveTo(coords[i].x, coords[i].y);
            sCtx.lineTo(next.x, next.y);
            sCtx.moveTo(coords[i].x, coords[i].y);
            sCtx.lineTo(cross.x, cross.y);
            sCtx.stroke();

            const t = (simTime * 1.4 + i * 0.27) % 1;
            const px = coords[i].x + (cross.x - coords[i].x) * t;
            const py = coords[i].y + (cross.y - coords[i].y) * t;
            sCtx.fillStyle = '#ff4d2e';
            sCtx.fillRect(px - 3, py - 3, 6, 6);
          }
        } else {
          if (ssotPulse > 0) {
            sCtx.strokeStyle = `rgba(56, 189, 248, ${ssotPulse.toFixed(2)})`;
            sCtx.lineWidth = 2;
            sCtx.beginPath();
            sCtx.arc(cx, cy, 26 + (1 - ssotPulse) * rad * 1.15, 0, Math.PI * 2);
            sCtx.stroke();
          }

          // Single central Truth Core broadcasting radially
          for (let i = 0; i < coords.length; i++) {
            sCtx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
            sCtx.lineWidth = 1.5;
            sCtx.beginPath();
            sCtx.moveTo(cx, cy);
            sCtx.lineTo(coords[i].x, coords[i].y);
            sCtx.stroke();

            const t = (simTime * 1.1) % 1;
            const px = cx + (coords[i].x - cx) * t;
            const py = cy + (coords[i].y - cy) * t;
            sCtx.fillStyle = '#38bdf8';
            sCtx.fillRect(px - 3, py - 3, 6, 6);
          }
          sCtx.fillStyle = '#080b10';
          sCtx.strokeStyle = '#38bdf8';
          sCtx.lineWidth = 2;
          sCtx.beginPath();
          sCtx.arc(cx, cy, 26, 0, Math.PI * 2);
          sCtx.fill();
          sCtx.stroke();
          sCtx.fillStyle = '#ece9e0';
          sCtx.font = 'bold 11px monospace';
          sCtx.textAlign = 'center';
          sCtx.fillText('SSOT', cx, cy - 2);
          sCtx.fillStyle = '#38bdf8';
          sCtx.fillText(String(ssotTruth), cx, cy + 12);
        }

        for (const c of coords) {
          sCtx.fillStyle = '#080b10';
          sCtx.strokeStyle = activeColor;
          sCtx.lineWidth = 1.6;
          sCtx.beginPath();
          sCtx.arc(c.x, c.y, 17, 0, Math.PI * 2);
          sCtx.fill();
          sCtx.stroke();
          sCtx.fillStyle = '#ece9e0';
          sCtx.font = 'bold 11px monospace';
          sCtx.textAlign = 'center';
          sCtx.fillText(String(c.val), c.x, c.y + 4);
        }
        sCtx.textAlign = 'start';
      } else if (doctrineId === 'zero-block') {
        if (animate) {
          barAcc += dt;
          if (barAcc > 0.14) {
            barAcc = 0;
            frameBars.shift();
            let nextMs = isChaos ? 18 + Math.random() * 14 : 9 + Math.random() * 4;
            if (isChaos && (pendingBurst > 0 || Math.random() < 0.22)) {
              nextMs = 78 + Math.random() * 52;
              if (pendingBurst > 0) pendingBurst -= 1;
            } else if (!isChaos && pendingBurst > 0) {
              // Debounced smoothly inside single 16.6ms frame budget
              nextMs = 13.5 + Math.random() * 2.4;
              pendingBurst = 0;
            }
            frameBars.push(nextMs);
          }
        }

        const budgetY = h - 42 - (16.6 / 140) * (h - 74);
        sCtx.strokeStyle = '#38bdf8';
        sCtx.setLineDash([5, 5]);
        sCtx.beginPath();
        sCtx.moveTo(16, budgetY);
        sCtx.lineTo(w - 16, budgetY);
        sCtx.stroke();
        sCtx.setLineDash([]);
        sCtx.fillStyle = '#38bdf8';
        sCtx.font = '10px monospace';
        sCtx.fillText(w < 460 ? '16.6ms BUDGET (60FPS)' : '16.6ms FRAME BUDGET LINE (60 FPS)', 18, budgetY - 6);

        const bw = (w - 40) / frameBars.length;
        frameBars.forEach((val, i) => {
          const bh = Math.min(h - 74, (val / 140) * (h - 74));
          const x = 20 + i * bw;
          const y = h - 42 - bh;
          const over = val > 20;
          sCtx.fillStyle = over ? '#ff4d2e' : '#38bdf8';
          sCtx.fillRect(x, y, Math.max(4, bw - 4), bh);
        });

        sCtx.fillStyle = '#7c8ca4';
        sCtx.font = w < 460 ? '10px monospace' : '11px monospace';
        sCtx.fillText(
          w < 460
            ? isChaos
              ? 'NO DEBOUNCE: SPIKES >100ms'
              : 'SCOPE DEBOUNCE <= 16.6ms'
            : isChaos
              ? 'NO DEBOUNCE: BURSTS BLOCK MAIN THREAD (SPIKES > 100ms)'
              : 'SCOPE DEBOUNCE: BURSTS COALESCE INTO ONE COMMIT <= 16.6ms',
          18,
          h - 16
        );
      } else if (doctrineId === 'separation') {
        if (isChaos) {
          const cx = w / 2;
          const cy = h / 2;
          const total = sepCount * 2;
          const pts = Array.from({ length: total }, (_, i) => {
            const a = (i / total) * Math.PI * 2 + simTime * 0.45;
            const r = (w < 460 ? 52 : 68) + Math.sin(simTime * 2.1 + i * 1.3) * 28;
            return { x: cx + Math.cos(a) * r * (w < 460 ? 1.15 : 1.4), y: cy + Math.sin(a) * r * 0.82, i };
          });
          sCtx.strokeStyle =
            sepFlash > 0 ? 'rgba(255, 77, 46, 0.85)' : 'rgba(255, 77, 46, 0.52)';
          sCtx.lineWidth = 1.2;
          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j += 2) {
              sCtx.beginPath();
              sCtx.moveTo(pts[i].x, pts[i].y);
              sCtx.lineTo(pts[j].x, pts[j].y);
              sCtx.stroke();
            }
          }
          for (const p of pts) {
            sCtx.fillStyle = '#080b10';
            sCtx.strokeStyle = '#ff4d2e';
            sCtx.fillRect(p.x - 16, p.y - 10, 32, 20);
            sCtx.strokeRect(p.x - 16, p.y - 10, 32, 20);
            sCtx.fillStyle = '#ece9e0';
            sCtx.font = '9px monospace';
            sCtx.fillText('MIX', p.x - 9, p.y + 3);
          }
        } else {
          const leftX = w < 460 ? w * 0.24 : w * 0.25;
          const rightX = w < 460 ? w * 0.76 : w * 0.75;
          const boxW = w < 460 ? 84 : 108;
          const halfW = boxW / 2;
          const rowGap = Math.min(46, (h - 78) / Math.max(1, sepCount));
          sCtx.fillStyle = '#7c8ca4';
          sCtx.font = '10px monospace';
          sCtx.fillText(w < 460 ? 'GUID TABLE' : 'FLAT GUID TABLE', leftX - halfW, 28);
          sCtx.fillText(w < 460 ? 'VIEW LAYER' : 'LAZY VIEW PROJECTION', rightX - halfW, 28);

          for (let i = 0; i < sepCount; i++) {
            const y = 56 + i * rowGap;
            sCtx.strokeStyle = sepFlash > 0 ? '#38bdf8' : 'rgba(56, 189, 248, 0.5)';
            sCtx.lineWidth = 1.4;
            sCtx.beginPath();
            sCtx.moveTo(leftX + halfW, y);
            sCtx.lineTo(rightX - halfW, y);
            sCtx.stroke();

            const span = Math.max(20, rightX - leftX - boxW);
            const pulseX = leftX + halfW + ((simTime * 110 + i * 26) % span);
            sCtx.fillStyle = '#38bdf8';
            sCtx.fillRect(pulseX - 3, y - 3, 6, 6);

            sCtx.fillStyle = '#080b10';
            sCtx.strokeStyle = '#38bdf8';
            sCtx.fillRect(leftX - halfW, y - 13, boxW, 26);
            sCtx.strokeRect(leftX - halfW, y - 13, boxW, 26);
            sCtx.fillRect(rightX - halfW, y - 13, boxW, 26);
            sCtx.strokeRect(rightX - halfW, y - 13, boxW, 26);

            sCtx.fillStyle = '#ece9e0';
            sCtx.font = '10px monospace';
            sCtx.fillText(`ID: 0x0${i + 1}`, leftX - halfW + 10, y + 4);
            sCtx.fillText(`DOM #0${i + 1}`, rightX - halfW + 10, y + 4);
          }
        }
      } else {
        // KISS: multi-hop zigzag detour vs 3-stage direct beam + interactive tracer packets
        if (animate) {
          const speed = isChaos ? 1.5 : 1.9;
          const limit = isChaos ? (w < 460 ? 6 : 8) : 1;
          for (let i = kissPulses.length - 1; i >= 0; i--) {
            kissPulses[i].progress += dt * speed;
            if (kissPulses[i].progress >= limit) {
              kissPulses.splice(i, 1);
            }
          }
        }

        if (isChaos) {
          const hopCount = w < 460 ? 7 : 9;
          const boxW = w < 460 ? 28 : 36;
          const margin = w < 460 ? 34 : 56;
          const hops: Array<{ x: number; y: number }> = [];
          for (let i = 0; i < hopCount; i++) {
            hops.push({
              x: margin + (i / (hopCount - 1)) * (w - margin * 2),
              y: h / 2 + (i % 2 === 0 ? -56 : 56),
            });
          }
          sCtx.strokeStyle = 'rgba(255, 77, 46, 0.65)';
          sCtx.lineWidth = 1.5;
          sCtx.beginPath();
          hops.forEach((p, idx) => (idx === 0 ? sCtx.moveTo(p.x, p.y) : sCtx.lineTo(p.x, p.y)));
          sCtx.stroke();

          // Continuous slow pulse + user-injected tracer packets
          const totalSegs = hops.length - 1;
          const drawHopPulse = (prog: number, radius: number, color: string) => {
            const clamped = Math.min(totalSegs - 0.001, Math.max(0, prog));
            const seg = Math.floor(clamped);
            const frac = clamped - seg;
            const px = hops[seg].x + (hops[seg + 1].x - hops[seg].x) * frac;
            const py = hops[seg].y + (hops[seg + 1].y - hops[seg].y) * frac;
            sCtx.fillStyle = color;
            sCtx.beginPath();
            sCtx.arc(px, py, radius, 0, Math.PI * 2);
            sCtx.fill();
          };
          drawHopPulse((simTime * 1.1) % totalSegs, 5, '#ff4d2e');
          for (const kp of kissPulses) {
            drawHopPulse(kp.progress, 6.5, '#ece9e0');
          }

          hops.forEach((p, i) => {
            sCtx.fillStyle = '#080b10';
            sCtx.strokeStyle = '#ff4d2e';
            sCtx.fillRect(p.x - boxW / 2, p.y - 12, boxW, 24);
            sCtx.strokeRect(p.x - boxW / 2, p.y - 12, boxW, 24);
            sCtx.fillStyle = '#ece9e0';
            sCtx.font = '9px monospace';
            sCtx.fillText(`F${i + 1}`, p.x - 6, p.y + 3);
          });
        } else {
          const boxW = w < 460 ? 58 : 72;
          const nodes = [
            { x: w * 0.2, y: h / 2, label: 'IN' },
            { x: w * 0.5, y: h / 2, label: 'PURE' },
            { x: w * 0.8, y: h / 2, label: 'OUT' },
          ];
          sCtx.strokeStyle = '#38bdf8';
          sCtx.lineWidth = 2;
          sCtx.beginPath();
          sCtx.moveTo(nodes[0].x, nodes[0].y);
          sCtx.lineTo(nodes[2].x, nodes[2].y);
          sCtx.stroke();

          const span = nodes[2].x - nodes[0].x;
          const px = nodes[0].x + ((simTime * 340) % span);
          sCtx.fillStyle = '#ece9e0';
          sCtx.fillRect(px - 5, h / 2 - 5, 10, 10);

          for (const kp of kissPulses) {
            const bx = nodes[0].x + Math.min(1, kp.progress) * span;
            sCtx.fillStyle = '#38bdf8';
            sCtx.fillRect(bx - 6, h / 2 - 6, 12, 12);
          }

          for (const n of nodes) {
            sCtx.fillStyle = '#080b10';
            sCtx.strokeStyle = '#38bdf8';
            sCtx.lineWidth = 2;
            sCtx.fillRect(n.x - boxW / 2, n.y - 20, boxW, 40);
            sCtx.strokeRect(n.x - boxW / 2, n.y - 20, boxW, 40);
            sCtx.fillStyle = '#ece9e0';
            sCtx.font = 'bold 12px monospace';
            sCtx.textAlign = 'center';
            sCtx.fillText(n.label, n.x, n.y + 4);
          }
          sCtx.textAlign = 'start';
        }
      }
    }

    if (animate && (latticeVisible || simVisible)) {
      rafId = requestAnimationFrame(renderFrame);
    } else {
      rafId = 0;
      lastT = 0;
    }
  }

  function syncLoop(): void {
    const shouldRun = isMotionAllowed() && tabVisible && (latticeVisible || simVisible);
    if (shouldRun && !rafId) {
      lastT = 0;
      fpsCount = 0;
      fpsLastSample = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    } else if (!shouldRun && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastT = 0;
      telemetryEl.textContent = 'rAF // IDLE';
      telemetryEl.classList.add('is-idle');
    } else if (!isMotionAllowed()) {
      telemetryEl.textContent = 'rAF // IDLE';
      telemetryEl.classList.add('is-idle');
    }
  }

  function triggerDoctrineAction(): void {
    if (doctrineId === 'ssot') {
      let nextTruth = 10 + Math.floor(Math.random() * 89);
      if (nextTruth === ssotTruth) nextTruth = ((ssotTruth + 7) % 89) + 10;
      ssotTruth = nextTruth;
      ssotPulse = 1;
      for (const n of ssotNodes) n.syncVal = nextTruth;
      // Mutate only 2 nodes in chaos mode so torn states stay visible
      const i1 = Math.floor(Math.random() * ssotNodes.length);
      const i2 = (i1 + 3) % ssotNodes.length;
      ssotNodes[i1].chaosVal = nextTruth;
      ssotNodes[i2].chaosVal = ((nextTruth + 19) % 89) + 10;
    } else if (doctrineId === 'zero-block') {
      pendingBurst += 6;
    } else if (doctrineId === 'separation') {
      sepCount = sepCount >= 6 ? 3 : sepCount + 1;
      sepFlash = 1;
    } else {
      kissPulses.push({ progress: 0 });
    }
    if (!isMotionAllowed()) renderFrame(performance.now());
  }

  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.target === latticeCanvas) latticeVisible = en.isIntersecting;
          if (en.target === simCanvas) simVisible = en.isIntersecting;
        }
        syncLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(latticeCanvas);
    io.observe(simCanvas);
  }

  const onVisibilityChange = () => {
    tabVisible = !document.hidden;
    syncLoop();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  renderFrame(performance.now());
  syncLoop();

  // Event handlers
  const onLatticeMove = (e: PointerEvent) => {
    const r = latticeCanvas.getBoundingClientRect();
    pointerPos = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onLatticeLeave = () => {
    pointerPos = null;
  };

  const onLatticeClick = () => {
    spinBoost = 3.2;
    shockwaves.push({ radius: 12, alpha: 0.95 });
  };

  const onVoidClick = (e: MouseEvent) => {
    const t = e.target as HTMLElement;

    const shapeBtn = t.closest<HTMLButtonElement>('[data-arch-shape]');
    if (shapeBtn?.dataset.archShape) {
      shapeKind = shapeBtn.dataset.archShape as ShapeKind;
      targetVerts = GEOM[shapeKind].verts;
      container.querySelectorAll('[data-arch-shape]').forEach((b) =>
        b.classList.toggle('is-active', b === shapeBtn)
      );
      spinBoost = 1.6;
      return;
    }

    const modeBtn = t.closest<HTMLButtonElement>('[data-sim-mode]');
    if (modeBtn?.dataset.simMode) {
      simMode = modeBtn.dataset.simMode as 'chaos' | 'arch';
      container.querySelectorAll('[data-sim-mode]').forEach((b) =>
        b.classList.toggle('is-active', b === modeBtn)
      );
      updateSimMeta();
      if (!isMotionAllowed()) renderFrame(performance.now());
      return;
    }

    const docBtn = t.closest<HTMLButtonElement>('[data-arch-doc]');
    if (docBtn?.dataset.archDoc) {
      doctrineId = docBtn.dataset.archDoc as ArchDoctrineId;
      container.querySelectorAll<HTMLButtonElement>('[data-arch-doc]').forEach((b) => {
        const act = b === docBtn;
        b.classList.toggle('is-active', act);
        b.setAttribute('aria-selected', act ? 'true' : 'false');
      });
      updateSimMeta();
      if (!isMotionAllowed()) renderFrame(performance.now());
      return;
    }

    if (t.closest('#archSimBurstBtn') || t === simCanvas) {
      triggerDoctrineAction();
      return;
    }
  };

  // Vertical sliding Vermilion rail on Co-op list
  const onCoopMove = (e: MouseEvent) => {
    const row = (e.target as HTMLElement | null)?.closest<HTMLElement>('.arch-coop-row');
    if (!row) return;
    coopRail.style.opacity = '1';
    coopRail.style.height = `${row.offsetHeight}px`;
    coopRail.style.transform = `translate3d(0, ${row.offsetTop}px, 0)`;
  };
  const onCoopLeave = () => {
    coopRail.style.opacity = '0';
  };

  latticeCanvas.addEventListener('pointermove', onLatticeMove, { passive: true });
  latticeCanvas.addEventListener('pointerleave', onLatticeLeave);
  latticeCanvas.addEventListener('click', onLatticeClick);
  voidEl.addEventListener('click', onVoidClick);
  coopList.addEventListener('mousemove', onCoopMove);
  coopList.addEventListener('mouseleave', onCoopLeave);

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    io?.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    latticeCanvas.removeEventListener('pointermove', onLatticeMove);
    latticeCanvas.removeEventListener('pointerleave', onLatticeLeave);
    latticeCanvas.removeEventListener('click', onLatticeClick);
    voidEl.removeEventListener('click', onVoidClick);
    coopList.removeEventListener('mousemove', onCoopMove);
    coopList.removeEventListener('mouseleave', onCoopLeave);
  };
}
