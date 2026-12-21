// The Paper Moon Teahouse — painted scene layer with 2.5D parallax.
// The room itself is an AI-generated painting (assets/teahouse.jpg,
// generated for this entry), duplicated into three masked depth layers:
// far (the round moon window), mid (the room, with fixtures and hotspots
// glued to it), near (the tea-table foreground). Mouse movement drifts
// the layers at different rates; dynamic light (lantern flicker, moon
// breathing, a soft mouse-follow glow) and canvas petals/steam sit on
// top. Screenshot mode and reduced-motion keep everything static and
// pixel-aligned with the painting.

const PAINTING_ALT = 'A Japanese teahouse at midnight: a huge round moon window with pine and cranes, paper lanterns, a hanging wave scroll, a low tea table with three painted bowls, a bonsai, a wooden tea cabinet and a shoji sliding door';

export function buildScene() {
  return `
  <div id="paintWrap">
    <div class="layer layer-mid" aria-hidden="true">
      <img class="painting" src="assets/teahouse.jpg" alt="" draggable="false">
    </div>
    <div class="layer layer-far" aria-hidden="true">
      <img class="painting" src="assets/teahouse.jpg" alt="" draggable="false">
    </div>
    <div class="layer layer-near" aria-hidden="true">
      <img class="painting" src="assets/teahouse.jpg" alt="" draggable="false">
    </div>
    <img class="painting-alt" src="assets/teahouse.jpg" alt="${PAINTING_ALT}" draggable="false" aria-hidden="false">

    <div class="layer layer-midfx">
      <div class="moon-glow" aria-hidden="true"></div>
      <div class="lantern-glow glow-a" aria-hidden="true"></div>
      <div class="lantern-glow glow-b" aria-hidden="true"></div>
      <div class="lantern-glow glow-c" aria-hidden="true"></div>

      <div class="kanji-plaque" aria-hidden="true"><span>七</span><span>三</span><span>九</span><span>二</span></div>

      <div class="petal-mark mark-5" aria-hidden="true">${'<i></i>'.repeat(5)}</div>
      <div class="petal-mark mark-2" aria-hidden="true">${'<i></i>'.repeat(2)}</div>
      <div class="petal-mark mark-6" aria-hidden="true">${'<i></i>'.repeat(6)}</div>

      <div class="fixture fuse-fixture" aria-hidden="true">
        <span class="fixture-label">FUSE</span>
        <span class="fuse-slot"></span>
        <span class="fixture-light" id="fuseLight"></span>
      </div>
      <div class="fixture keypad-fixture" aria-hidden="true">
        <span class="fixture-light" id="keypadLight"></span>
        <span class="keypad-keys">${'<i></i>'.repeat(12)}</span>
      </div>
      <div class="bolt-bar" aria-hidden="true"></div>
      <div class="fixture dead-fixture" aria-hidden="true">
        <span class="keyhole"></span>
        <span class="fixture-light" id="deadLight"></span>
      </div>

      <div class="dawn-spill" aria-hidden="true"></div>
    </div>

    <canvas id="fxCanvas" aria-hidden="true"></canvas>
    <div class="mouse-light" aria-hidden="true"></div>
    <div class="vignette" aria-hidden="true"></div>
  </div>`;
}

export function initSceneFx({ reducedMotion = false, shotMode = false } = {}) {
  const wrap = document.getElementById('paintWrap');
  const canvas = document.getElementById('fxCanvas');
  if (!wrap || !canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 1280, H = 800;
  canvas.width = W; canvas.height = H;

  const still = reducedMotion || shotMode;
  if (still) wrap.classList.add('fx-static');

  /* ---- petals with depth: far ones small/pale/slow, near ones big ---- */
  const petals = Array.from({ length: 40 }, (_, i) => {
    const depth = (i % 5) / 4; // 0 far .. 1 near
    return {
      x: (i * 173) % W,
      y: (i * 211) % H,
      depth,
      r: 2.2 + depth * 4.6,
      sway: 0.5 + (i % 5) * 0.2,
      fall: 14 + depth * 30 + (i % 6) * 3, // px per second
      drift: 6 + depth * 14,
      phase: i * 1.37,
      rot: i * 0.7,
      spin: (i % 2 ? 1 : -1) * (0.25 + depth * 0.55),
      alpha: 0.32 + depth * 0.5,
    };
  });
  /* ---- tea steam: curling wisps off the teapot ---- */
  const steam = Array.from({ length: 22 }, (_, i) => ({
    t: i / 22,
    seed: i * 2.39,
    lean: (i % 5 - 2) * 2.4,
  }));

  function drawPetals(time) {
    for (const p of petals) {
      const x = p.x + Math.sin(time * 0.0006 * p.sway + p.phase) * (14 + p.depth * 22);
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot + time * 0.001 * p.spin);
      // near petals get a soft edge via a pale halo pass (cheap depth blur)
      if (p.depth > 0.7) {
        ctx.fillStyle = `rgba(246,183,199,${p.alpha * 0.28})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.7, p.r * 0.95, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = `rgba(248,196,210,${p.alpha})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,232,238,${p.alpha * 0.55})`;
      ctx.beginPath();
      ctx.ellipse(-p.r * 0.25, -p.r * 0.12, p.r * 0.45, p.r * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSteam(time) {
    // teapot sits near 37% x, 74% y of the painting
    const bx = W * 0.372, by = H * 0.735;
    for (const s of steam) {
      const t = (s.t + time * 0.000045) % 1;
      // curl: sway amplitude grows as the wisp rises and thins
      const x = bx + Math.sin(t * 11 + s.seed) * (3 + t * 13) + s.lean * t * 2.2;
      const y = by - t * 96;
      const r = 3.5 + t * 17;
      const a = 0.22 * Math.sin(Math.min(1, t * 3) * Math.PI * 0.5) * (1 - t);
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(246,242,230,${a})`);
      grad.addColorStop(0.6, `rgba(246,242,230,${a * 0.45})`);
      grad.addColorStop(1, 'rgba(246,242,230,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function frame(time) {
    ctx.clearRect(0, 0, W, H);
    drawPetals(time);
    drawSteam(time);
  }

  if (still) { frame(4200); return; }

  /* ---- 2.5D parallax + mouse light, lerped in one rAF loop ---- */
  const stage = document.getElementById('stage');
  const far = wrap.querySelector('.layer-far');
  const mid = wrap.querySelector('.layer-mid');
  const near = wrap.querySelector('.layer-near');
  const midfx = wrap.querySelector('.layer-midfx');
  const hotspots = document.getElementById('hotspots');
  const mouseLight = wrap.querySelector('.mouse-light');

  // px of drift at full mouse deflection; far least, near most, <=10 total
  const DEPTH = [
    { el: far, x: 2.5, y: 1.8, s: 1.008 },
    { el: mid, x: 5, y: 3.5, s: 1.016 },
    { el: midfx, x: 5, y: 3.5, s: 1.016 },
    { el: hotspots, x: 5, y: 3.5, s: 1.016 },
    { el: near, x: 9.5, y: 6.5, s: 1.032 },
  ].filter((d) => d.el);

  let tx = 0, ty = 0;        // target deflection -1..1
  let cx = 0, cy = 0;        // current (lerped)
  let lx = 0.5, ly = 0.42;   // mouse light position, fraction of stage
  let clx = lx, cly = ly;
  let lightOn = false;

  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    const fy = (e.clientY - r.top) / r.height;
    tx = Math.max(-1, Math.min(1, (fx - 0.5) * 2));
    ty = Math.max(-1, Math.min(1, (fy - 0.5) * 2));
    lx = fx; ly = fy;
    if (!lightOn) { lightOn = true; mouseLight.style.opacity = '1'; }
  });
  stage.addEventListener('pointerleave', () => {
    tx = 0; ty = 0;
    lightOn = false;
    mouseLight.style.opacity = '0';
  });

  let last = performance.now();
  function loop(time) {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;

    for (const p of petals) {
      p.y += p.fall * dt;
      p.x -= p.drift * dt;
      if (p.y > H + 14) { p.y = -14; p.x = (p.x + 397) % W; }
      if (p.x < -14) p.x = W + 14;
    }
    frame(time);

    // critically-damped-ish lerp, frame-rate independent
    const k = 1 - Math.exp(-dt * 5.5);
    cx += (tx - cx) * k;
    cy += (ty - cy) * k;
    clx += (lx - clx) * (1 - Math.exp(-dt * 7));
    cly += (ly - cly) * (1 - Math.exp(-dt * 7));

    for (const d of DEPTH) {
      d.el.style.transform =
        `translate3d(${(-cx * d.x).toFixed(2)}px, ${(-cy * d.y).toFixed(2)}px, 0) scale(${d.s})`;
    }
    mouseLight.style.transform =
      `translate3d(${(clx * stage.clientWidth).toFixed(1)}px, ${(cly * stage.clientHeight).toFixed(1)}px, 0) translate(-50%, -50%)`;

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
