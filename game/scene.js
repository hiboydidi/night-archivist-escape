// The Clockwork Conservatory — painted scene.
// The room itself is an AI-generated painting (assets/conservatory.jpg,
// made for this entry); everything interactive is agent-written code on
// top of it: hotspot buttons aligned to the painted objects, brass lock
// fixtures on the door, labelled bloom plaques, and living overlays
// (fireflies, dome rain, lantern glow, mist, dawn spill) drawn with
// CSS and a small canvas.

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* Hotspot rectangles in % of the 16:10 stage, fitted to the painting:
   star chart far left, telescope, fountain lower-left, orrery centre,
   seed cabinet right-of-centre, stone-arched door far right. */
const HOTSPOTS = [
  // id, label, left, top, width, height, marker x%, marker y%
  ['chart', 'Star chart', 4.2, 41.5, 10.4, 27, 9.4, 54],
  ['telescope', 'Brass telescope', 12.6, 47.5, 13.2, 35, 19.2, 58],
  ['fountain', 'Fountain', 21.5, 67.5, 20.5, 27.5, 31.5, 82],
  ['orrery', 'Brass orrery', 49.6, 47.5, 14.2, 33.5, 56.7, 63],
  ['pots', 'Labelled flower pots', 61.8, 47.8, 17.6, 8.6, 70.6, 52],
  ['cabinet', 'Seed cabinet', 61.6, 55.8, 18.2, 34.2, 70.7, 72],
  ['keypad', 'Gate keypad', 79.9, 48.6, 4.1, 13.6, 81.95, 55.4],
  ['door', 'Garden gate', 84.1, 30.5, 11.6, 55.5, 89.9, 44],
  ['deadbolt', 'Deadbolt', 84.2, 57.5, 5.2, 9.5, 86.8, 62.2],
];

/* Painted lantern positions (%) for the flickering glow overlays. */
const LANTERNS = [
  [17.6, 33.5], [31.2, 45.5], [41.3, 44.5], [58.4, 44],
  [65.2, 47.5], [69.4, 40.5], [76.4, 29.5],
];

export function buildScene() {
  const rand = seededRandom(20261222);

  const glows = LANTERNS.map(([x, y], i) =>
    `<div class="lantern-glow" style="left:${x}%;top:${y}%;animation-delay:${(i * 0.7).toFixed(1)}s"></div>`).join('');

  const hotspots = HOTSPOTS.map(([id, label, l, t, w, h, mx, my]) =>
    `<button type="button" class="hotspot" data-hotspot="${id}" data-label="${label}"
       aria-label="${label}"
       style="left:${l}%;top:${t}%;width:${w}%;height:${h}%">
       <span class="hs-dot" style="left:${(((mx - l) / w) * 100).toFixed(1)}%;top:${(((my - t) / h) * 100).toFixed(1)}%"></span>
     </button>`).join('');

  // Three brass bloom plaques resting in the plants atop the seed cabinet —
  // the dial clue, kept visible in the painting's own greenery.
  const plaques = [['Moonflower', 4, -4], ['Jasmine', 7, 2], ['Orchid', 2, -2]]
    .map(([name, n, tilt], i) =>
      `<div class="plaque" style="left:${63.9 + i * 5.15}%;transform:rotate(${tilt}deg)">
         <span>${name}</span><b>${n}</b>
       </div>`).join('');

  // A few CSS fireflies with seeded paths (the canvas adds the rest).
  let flies = '';
  for (let i = 0; i < 14; i++) {
    const x = 6 + rand() * 88, y = 38 + rand() * 52;
    const dx = (rand() - 0.5) * 90, dy = (rand() - 0.5) * 60;
    const dur = 7 + rand() * 9, delay = -rand() * 12;
    flies += `<span class="firefly" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;` +
      `--dx:${dx.toFixed(0)}px;--dy:${dy.toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s"></span>`;
  }

  return `
  <img id="backdrop" src="assets/conservatory.jpg" alt="" draggable="false">
  <div id="paint-shade" aria-hidden="true"></div>
  ${glows}
  <canvas id="fx" aria-hidden="true"></canvas>
  <div class="mist mist-a" aria-hidden="true"></div>
  <div class="mist mist-b" aria-hidden="true"></div>
  <div id="orreryPulse" aria-hidden="true"></div>
  ${plaques}
  <div id="doorFixtures" aria-hidden="true">
    <div id="boltBar"></div>
    <div id="keypadFixture">
      <span id="keypadLight"></span>
      <span class="kf-grid">${'<i></i>'.repeat(12)}</span>
    </div>
    <div id="deadboltPlate"><span></span></div>
  </div>
  <div id="dawnSpill" aria-hidden="true"></div>
  ${flies}
  ${hotspots}`;
}

/* Canvas life: drifting fireflies, rain streaks sliding down the dome,
   and sparkles on the fountain water. One static frame under
   prefers-reduced-motion or in screenshot mode. */
export function initFx() {
  const canvas = document.getElementById('fx');
  if (!canvas) return;
  const stage = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shot = document.body.classList.contains('shot-mode');
  const rand = seededRandom(987654);

  const flies = Array.from({ length: 42 }, () => ({
    x: rand(), y: 0.34 + rand() * 0.6, r: 0.9 + rand() * 1.9,
    p: rand() * Math.PI * 2, sp: 0.25 + rand() * 0.6,
    ax: 0.008 + rand() * 0.02, ay: 0.006 + rand() * 0.014,
  }));
  const drops = Array.from({ length: 46 }, () => ({
    x: 0.14 + rand() * 0.72, y: rand() * 0.42,
    len: 0.014 + rand() * 0.03, sp: 0.05 + rand() * 0.11, w: 0.5 + rand(),
  }));
  const sparks = Array.from({ length: 22 }, () => ({
    x: 0.245 + rand() * 0.155, y: 0.795 + rand() * 0.055,
    p: rand() * Math.PI * 2, sp: 1 + rand() * 2.4,
  }));

  let W = 0, H = 0;
  function size() {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.round(r.width); H = Math.round(r.height);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener('resize', size);

  function frame(t) {
    const s = t / 1000;
    ctx.clearRect(0, 0, W, H);

    // Rain streaks on the glass dome (upper half only).
    ctx.lineCap = 'round';
    for (const d of drops) {
      const y = ((d.y + s * d.sp) % 0.46);
      const x = d.x + y * 0.035;
      const grad = ctx.createLinearGradient(0, y * H, 0, (y + d.len) * H);
      grad.addColorStop(0, 'rgba(190,225,235,0)');
      grad.addColorStop(1, 'rgba(200,232,240,0.34)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = d.w;
      ctx.beginPath();
      ctx.moveTo(x * W, y * H);
      ctx.lineTo((x + d.len * 0.16) * W, (y + d.len) * H);
      ctx.stroke();
    }

    // Fountain sparkles.
    for (const p of sparks) {
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s * p.sp + p.p));
      ctx.fillStyle = `rgba(255,238,190,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fireflies: warm core + soft halo, slow lissajous drift, pulsing.
    for (const f of flies) {
      const x = (f.x + Math.sin(s * f.sp + f.p) * f.ax) * W;
      const y = (f.y + Math.cos(s * f.sp * 0.83 + f.p * 1.7) * f.ay) * H;
      const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(s * (0.7 + f.sp) + f.p * 3));
      const halo = ctx.createRadialGradient(x, y, 0, x, y, f.r * 5.2);
      halo.addColorStop(0, `rgba(255,224,130,${(0.5 * pulse).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(255,224,130,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(x, y, f.r * 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(255,242,190,${(0.95 * pulse).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, f.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  if (reduced || shot) { frame(4200); return; }
  let raf = 0;
  const loop = (t) => { frame(t); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  // Stop cleanly if the scene is rebuilt (reset).
  new MutationObserver(() => {
    if (!document.body.contains(canvas)) cancelAnimationFrame(raf);
  }).observe(document.getElementById('scene'), { childList: true });
}
