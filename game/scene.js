// The Paper Moon Teahouse — painted scene layer.
// The room itself is an AI-generated painting (assets/teahouse.jpg,
// generated for this entry). Code adds what a painting cannot: hotspot
// alignment lives in game.js; here we layer drifting petals, lantern
// flicker, tea steam, moon glow, the kanji clue plaque, bowl petal
// markers, brass lock fixtures on the shoji door, and the dawn spill.

export function buildScene() {
  return `
  <div id="paintWrap">
    <img class="painting" src="assets/teahouse.jpg" alt="A Japanese teahouse at midnight: a huge round moon window with pine and cranes, paper lanterns, a hanging wave scroll, a low tea table with three painted bowls, a bonsai, a wooden tea cabinet and a shoji sliding door" draggable="false">
    <div class="moon-glow" aria-hidden="true"></div>
    <div class="lantern-glow glow-a" aria-hidden="true"></div>
    <div class="lantern-glow glow-b" aria-hidden="true"></div>
    <div class="lantern-glow glow-c" aria-hidden="true"></div>
    <canvas id="fxCanvas" aria-hidden="true"></canvas>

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
    <div class="vignette" aria-hidden="true"></div>
  </div>`;
}

export function initSceneFx({ reducedMotion = false, shotMode = false } = {}) {
  const canvas = document.getElementById('fxCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 1280, H = 800;
  canvas.width = W; canvas.height = H;

  const petals = Array.from({ length: 34 }, (_, i) => ({
    x: (i * 173) % W,
    y: (i * 211) % H,
    r: 3 + (i % 4),
    sway: 0.6 + (i % 5) * 0.22,
    fall: 0.35 + (i % 6) * 0.11,
    phase: i * 1.37,
    rot: i * 0.7,
  }));
  const steam = Array.from({ length: 14 }, (_, i) => ({
    t: i / 14,
    drift: (i % 5 - 2) * 3,
  }));

  function drawPetals(time) {
    for (const p of petals) {
      const x = p.x + Math.sin(time * 0.0006 * p.sway + p.phase) * 26;
      const y = p.y;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot + time * 0.0004 * p.sway);
      ctx.fillStyle = 'rgba(246,183,199,0.75)';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSteam(time) {
    // teapot sits near 37% x, 74% y of the painting
    const bx = W * 0.372, by = H * 0.735;
    for (const s of steam) {
      const t = (s.t + time * 0.00006) % 1;
      const x = bx + Math.sin(t * 9 + s.drift) * 7 + s.drift * t;
      const y = by - t * 74;
      const r = 4 + t * 13;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgba(245,240,228,${0.20 * (1 - t)})`);
      grad.addColorStop(1, 'rgba(245,240,228,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function frame(time) {
    ctx.clearRect(0, 0, W, H);
    drawPetals(time);
    drawSteam(time);
  }

  if (reducedMotion || shotMode) { frame(4200); return; }

  let last = 0;
  function loop(time) {
    if (time - last > 33) {
      last = time;
      for (const p of petals) {
        p.y += p.fall;
        p.x -= 0.22;
        if (p.y > H + 12) { p.y = -12; p.x = (p.x + 397) % W; }
        if (p.x < -12) p.x = W + 12;
      }
      frame(time);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
