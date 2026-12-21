// The Clockwork Conservatory — a Victorian glasshouse at night, hand-coded
// as layered SVG. One frame, every clue in plain sight: the star chart by
// the telescope, the bloom labels on the pots, the seed cabinet dial, the
// brass orrery with its empty crank socket, and a stone garden gate held
// by keypad, irrigation bolt and deadbolt. Generated detail (stars, rain
// on glass, leaves, stonework, fireflies) uses a fixed seed so the room
// renders identically on every load. Depth layers carry data-depth for
// mouse parallax; state classes on the root (keypad-open, bolt-open,
// dead-open, cabinet-open, wound, dawn) are toggled by game.js.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const f1 = (n) => n.toFixed(1);

/* ---------- small generated details ---------- */

function stars(rand) {
  let out = '';
  for (let i = 0; i < 150; i++) {
    const cx = rand() * 1280, cy = rand() * 430, r = 0.6 + rand() * 1.7;
    out += `<circle class="star" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="#e8f2ff" style="animation-delay:${f1(rand() * 3)}s;animation-duration:${f1(2.2 + rand() * 2.6)}s"/>`;
  }
  return out;
}

function rainOnGlass(rand) {
  let out = '';
  for (let i = 0; i < 90; i++) {
    const x = rand() * 1280, y = rand() * 470, len = 16 + rand() * 34;
    out += `<line class="rain-line" x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x - 3)}" y2="${f1(y + len)}" stroke="rgba(190,228,255,.45)" stroke-width="${f1(1 + rand())}" stroke-linecap="round" style="animation-delay:${f1(rand() * 1.1)}s;animation-duration:${f1(0.8 + rand() * 0.7)}s"/>`;
  }
  for (let i = 0; i < 70; i++) {
    out += `<circle cx="${f1(rand() * 1280)}" cy="${f1(rand() * 480)}" r="${f1(1 + rand() * 2.2)}" fill="rgba(205,235,255,.35)"/>`;
  }
  return out;
}

function fireflies(rand) {
  let out = '';
  for (let i = 0; i < 34; i++) {
    const cx = 60 + rand() * 1160, cy = 300 + rand() * 380;
    out += `<g class="firefly" style="animation-delay:${f1(rand() * 9)}s;animation-duration:${f1(7 + rand() * 7)}s">` +
      `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="7" fill="url(#flyGlow)"/>` +
      `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="1.9" fill="#ffe98a"/></g>`;
  }
  return out;
}

// One leaf: a pointed-oval blade with a centre vein, rotated into place.
function leaf(x, y, len, angle, fill, vein = 'rgba(255,255,255,.16)') {
  const w = len * 0.34;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(angle)})">` +
    `<path d="M0 0 C ${f1(w)} ${f1(-len * 0.35)}, ${f1(w * 0.72)} ${f1(-len * 0.85)}, 0 ${f1(-len)} ` +
    `C ${f1(-w * 0.72)} ${f1(-len * 0.85)}, ${f1(-w)} ${f1(-len * 0.35)}, 0 0 Z" fill="${fill}"/>` +
    `<path d="M0 -4 L0 ${f1(-len + 6)}" stroke="${vein}" stroke-width="1.6" fill="none"/></g>`;
}

const LEAF_GREENS = ['#256040', '#2e7349', '#3a8a58', '#20543a', '#43a066', '#337a50'];

function leafCluster(rand, cx, cy, spread, count, lenBase) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = cx + (rand() - 0.5) * spread;
    const y = cy + (rand() - 0.5) * spread * 0.45;
    const angle = -55 + rand() * 110;
    const len = lenBase * (0.7 + rand() * 0.65);
    out += leaf(x, y, len, angle, LEAF_GREENS[Math.floor(rand() * LEAF_GREENS.length)]);
  }
  return out;
}

// A fern frond: a curving stem with paired leaflets shrinking to the tip.
function fern(x, y, len, angle, color = '#2e7349') {
  let leaflets = '';
  const steps = 11;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = Math.sin(t * 1.15) * len * 0.34;
    const py = -t * len;
    const ll = len * 0.3 * (1 - t * 0.78);
    leaflets += leaf(px, py, ll, 58 - t * 26, color, 'rgba(255,255,255,.1)');
    leaflets += leaf(px, py, ll, -58 + t * 26, color, 'rgba(255,255,255,.1)');
  }
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(angle)})">` +
    `<path d="M0 0 Q ${f1(len * 0.2)} ${f1(-len * 0.55)}, ${f1(Math.sin(1.15) * len * 0.34)} ${f1(-len)}" stroke="#1d4d33" stroke-width="3" fill="none"/>${leaflets}</g>`;
}

// Hanging vine: a wavy stem with alternating leaves, swaying slowly.
function vine(rand, x, topY, len, delay) {
  let leaves = '';
  const steps = Math.floor(len / 34);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = Math.sin(t * 5.2 + x) * 13;
    const py = t * len;
    const side = i % 2 ? 1 : -1;
    leaves += leaf(px, py, 30 - t * 9, side * (62 + rand() * 24),
      LEAF_GREENS[Math.floor(rand() * LEAF_GREENS.length)]);
  }
  return `<g class="vine" style="animation-delay:${f1(delay)}s" transform="translate(${f1(x)} ${f1(topY)})">` +
    `<path d="M0 0 C 14 ${f1(len * 0.3)}, -14 ${f1(len * 0.62)}, 4 ${f1(len)}" stroke="#1d4d33" stroke-width="3" fill="none"/>${leaves}</g>`;
}

function lantern(x, topY, drop, scale = 1) {
  const cy = topY + drop;
  return `<g class="lantern">` +
    `<line x1="${x}" y1="${topY}" x2="${x}" y2="${cy - 26 * scale}" stroke="#0e2a22" stroke-width="3"/>` +
    `<circle class="lantern-glow" cx="${x}" cy="${cy}" r="${86 * scale}" fill="url(#lampGlow)"/>` +
    `<path d="M${x - 20 * scale} ${cy - 24 * scale} L${x + 20 * scale} ${cy - 24 * scale} L${x + 13 * scale} ${cy - 40 * scale} L${x - 13 * scale} ${cy - 40 * scale} Z" fill="#173c2e"/>` +
    `<rect x="${x - 17 * scale}" y="${cy - 24 * scale}" width="${34 * scale}" height="${46 * scale}" rx="7" fill="url(#lanternGlass)" stroke="#c9a24d" stroke-width="2.4"/>` +
    `<line x1="${x}" y1="${cy - 24 * scale}" x2="${x}" y2="${cy + 22 * scale}" stroke="rgba(120,80,20,.55)" stroke-width="2"/>` +
    `<ellipse class="flame" cx="${x}" cy="${cy + 2 * scale}" rx="${6.5 * scale}" ry="${13 * scale}" fill="#fff3c4"/>` +
    `<rect x="${x - 12 * scale}" y="${cy + 22 * scale}" width="${24 * scale}" height="${7 * scale}" rx="3" fill="#173c2e"/></g>`;
}

function stoneTiles(rand) {
  let out = '';
  const rows = [648, 682, 722, 770, 800];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r], y1 = rows[r + 1];
    const cols = 7 + r;
    for (let c = 0; c < cols; c++) {
      const w = 1280 / cols;
      const x = c * w + (r % 2 ? -w / 2 : 0);
      const shade = 0.9 + rand() * 0.22;
      out += `<rect x="${f1(x + 2)}" y="${y0 + 2}" width="${f1(w - 4)}" height="${y1 - y0 - 4}" rx="5" fill="rgb(${Math.round(38 * shade)},${Math.round(66 * shade)},${Math.round(58 * shade)})"/>`;
      out += `<rect x="${f1(x + 2)}" y="${y0 + 2}" width="${f1(w - 4)}" height="4" rx="2" fill="rgba(255,255,255,.06)"/>`;
    }
  }
  return out;
}

function archNiches() {
  let out = '';
  for (const x of [70, 300, 540, 770]) {
    out += `<path d="M${x} 648 L${x} 520 Q${x + 75} 448 ${x + 150} 520 L${x + 150} 648 Z" fill="rgba(6,26,20,.55)"/>` +
      `<path d="M${x} 648 L${x} 520 Q${x + 75} 448 ${x + 150} 520 L${x + 150} 648" fill="none" stroke="rgba(160,220,190,.14)" stroke-width="5"/>`;
  }
  return out;
}

/* ---------- the big set pieces ---------- */

function dome(rand) {
  let ribs = '';
  for (const tx of [-260, 60, 300, 520, 640, 760, 980, 1220, 1540]) {
    ribs += `<path d="M640 -120 Q${f1((640 + tx) / 2)} 190 ${tx} 520" fill="none" stroke="rgba(14,44,38,.85)" stroke-width="7"/>`;
    ribs += `<path d="M640 -120 Q${f1((640 + tx) / 2)} 190 ${tx} 520" fill="none" stroke="rgba(190,240,215,.15)" stroke-width="2"/>`;
  }
  let rings = '';
  for (const [ry, rx] of [[70, 300], [170, 520], [285, 700], [405, 830]]) {
    rings += `<ellipse cx="640" cy="${ry - 120}" rx="${rx}" ry="${ry}" fill="none" stroke="rgba(16,52,44,.75)" stroke-width="6"/>`;
  }
  return `<g class="layer" data-depth="2">
    <rect x="0" y="0" width="1280" height="800" fill="url(#skyGrad)"/>
    ${stars(rand)}
    <circle cx="438" cy="102" r="118" fill="url(#moonGlow)"/>
    <circle cx="438" cy="102" r="45" fill="url(#moonGrad)"/>
    <circle cx="422" cy="88" r="9" fill="rgba(180,195,215,.5)"/>
    <circle cx="454" cy="116" r="6.5" fill="rgba(180,195,215,.45)"/>
    <circle cx="444" cy="78" r="4.5" fill="rgba(180,195,215,.4)"/>
    <g class="cloud" opacity=".5"><ellipse cx="225" cy="82" rx="115" ry="16" fill="#16283f"/><ellipse cx="910" cy="70" rx="150" ry="15" fill="#14263c"/></g>
    <g class="cloud slow" opacity=".4"><ellipse cx="620" cy="140" rx="180" ry="14" fill="#122238"/></g>
    ${rings}${ribs}
    <polygon points="120,0 330,0 90,520 -60,520" fill="rgba(200,240,255,.045)"/>
    <polygon points="760,0 880,0 700,470 610,470" fill="rgba(200,240,255,.05)"/>
    <polygon points="1080,0 1230,0 1120,430 1030,430" fill="rgba(200,240,255,.04)"/>
    ${rainOnGlass(rand)}
    <circle cx="640" cy="-6" r="30" fill="none" stroke="#c9a24d" stroke-width="5"/>
    <circle cx="640" cy="-6" r="9" fill="#e8c87a"/>
  </g>`;
}

function backWall(rand) {
  return `<g class="layer" data-depth="4">
    <rect x="0" y="452" width="1280" height="206" fill="url(#wallGrad)"/>
    ${archNiches()}
    <rect x="0" y="446" width="1280" height="12" fill="#123528"/>
    <rect x="0" y="446" width="1280" height="3" fill="rgba(232,200,122,.5)"/>
    ${leafCluster(rand, 130, 560, 190, 15, 92)}
    ${leafCluster(rand, 960, 545, 170, 13, 86)}
    ${fern(255, 655, 150, -14)}${fern(300, 658, 118, 10, '#256040')}
    ${fern(905, 655, 132, 12)}${fern(862, 658, 104, -9, '#256040')}
  </g>`;
}

function floorAndMist(rand) {
  return `<g class="layer" data-depth="6">
    <rect x="0" y="646" width="1280" height="154" fill="#1c3a30"/>
    ${stoneTiles(rand)}
    <ellipse cx="640" cy="742" rx="430" ry="46" fill="rgba(10,30,24,.5)"/>
    <ellipse cx="470" cy="726" rx="205" ry="30" fill="rgba(140,220,255,.07)"/>
    <ellipse cx="665" cy="676" rx="130" ry="17" fill="rgba(0,0,0,.4)"/>
    <ellipse cx="878" cy="676" rx="112" ry="15" fill="rgba(0,0,0,.42)"/>
    <ellipse cx="1124" cy="706" rx="150" ry="18" fill="rgba(0,0,0,.45)"/>
    <g class="mist m1"><ellipse cx="330" cy="706" rx="270" ry="26" fill="url(#mistGrad)"/></g>
    <g class="mist m2"><ellipse cx="880" cy="736" rx="330" ry="30" fill="url(#mistGrad)"/></g>
    <g class="mist m3"><ellipse cx="600" cy="668" rx="240" ry="19" fill="url(#mistGrad)"/></g>
  </g>`;
}

function telescopeAndChart(rand) {
  // Constellation lines on the chart board.
  const cons = (pts, x, y, s, color) => {
    const line = pts.map((p) => `${f1(x + p[0] * s)},${f1(y + p[1] * s)}`).join(' ');
    const dots = pts.map((p) =>
      `<circle cx="${f1(x + p[0] * s)}" cy="${f1(y + p[1] * s)}" r="3" fill="${color}"/>`).join('');
    return `<polyline points="${line}" fill="none" stroke="${color}" stroke-width="1.6" opacity=".8"/>${dots}`;
  };
  return `<g class="layer" data-depth="7">
    <!-- star chart easel -->
    <g data-hotspot="chart" tabindex="0" role="button" aria-label="Star chart" class="hotspot">
      <rect class="hs-hit" x="318" y="288" width="196" height="300"/>
      <ellipse class="hs-glow" cx="416" cy="425" rx="112" ry="150" fill="url(#hsGlow)"/>
      <line x1="352" y1="560" x2="330" y2="660" stroke="#4a3220" stroke-width="9" stroke-linecap="round"/>
      <line x1="480" y1="560" x2="502" y2="660" stroke="#4a3220" stroke-width="9" stroke-linecap="round"/>
      <line x1="416" y1="560" x2="416" y2="648" stroke="#3c291a" stroke-width="8" stroke-linecap="round"/>
      <rect x="324" y="292" width="184" height="272" rx="8" fill="url(#woodGrad)" stroke="#2c1d10" stroke-width="3"/>
      <rect x="336" y="304" width="160" height="218" rx="5" fill="url(#chartGrad)"/>
      ${cons([[0, 0], [1, 1], [2, 0.6], [2.6, 1.8], [1.6, 2.4]], 356, 326, 15, '#ffe9a8')}
      ${cons([[0, 2], [1, 1], [2, 0], [2, 1.6], [3, 2.6]], 436, 322, 13, '#bfe3ff')}
      ${cons([[0, 0], [1.2, 0.9], [2.4, 0.4], [3.2, 1.6]], 350, 404, 14, '#ffc9d6')}
      ${cons([[0, 1.8], [1, 0.6], [2.2, 0], [3, 1.2], [2.2, 2.2]], 428, 398, 13, '#c9ffd9')}
      <text x="416" y="478" text-anchor="middle" font-family="Georgia,serif" font-size="15" letter-spacing="2" fill="#e8c87a">✦ THE FOUR WATCHERS ✦</text>
      <rect x="344" y="528" width="144" height="30" rx="5" fill="#173c2e" stroke="#c9a24d" stroke-width="1.6"/>
      <text x="416" y="548" text-anchor="middle" font-family="Georgia,serif" font-size="13.5" fill="#ffe9b8">count their bright stars</text>
    </g>
    <!-- brass telescope -->
    <g data-hotspot="telescope" tabindex="0" role="button" aria-label="Brass telescope" class="hotspot">
      <rect class="hs-hit" x="66" y="318" width="258" height="348"/>
      <ellipse class="hs-glow" cx="196" cy="486" rx="128" ry="168" fill="url(#hsGlow)"/>
      <line x1="196" y1="520" x2="116" y2="668" stroke="#5a3d22" stroke-width="10" stroke-linecap="round"/>
      <line x1="196" y1="520" x2="282" y2="668" stroke="#5a3d22" stroke-width="10" stroke-linecap="round"/>
      <line x1="196" y1="520" x2="198" y2="672" stroke="#4a3220" stroke-width="9" stroke-linecap="round"/>
      <line x1="140" y1="612" x2="258" y2="612" stroke="#4a3220" stroke-width="5"/>
      <circle cx="196" cy="516" r="17" fill="url(#brassGrad)" stroke="#7a5a1e" stroke-width="2.5"/>
      <g transform="rotate(-38 196 500)">
        <rect x="196" y="478" width="178" height="40" rx="17" fill="url(#brassGrad)" stroke="#7a5a1e" stroke-width="2.5"/>
        <rect x="196" y="478" width="178" height="12" rx="6" fill="rgba(255,255,255,.35)"/>
        <rect x="252" y="474" width="13" height="48" rx="5" fill="#8a6a2a"/>
        <rect x="316" y="474" width="13" height="48" rx="5" fill="#8a6a2a"/>
        <ellipse cx="374" cy="498" rx="9" ry="21" fill="#274b57" stroke="#e8c87a" stroke-width="3"/>
        <ellipse cx="374" cy="498" rx="4.5" ry="13" fill="#9fd8e8"/>
        <rect x="158" y="489" width="42" height="18" rx="8" fill="#6e5220"/>
        <circle cx="156" cy="498" r="8" fill="#3c2c10"/>
      </g>
      <path d="M196 533 q6 44 -14 66" stroke="#c9a24d" stroke-width="3" fill="none" stroke-dasharray="5 5"/>
      <circle cx="181" cy="604" r="6" fill="#e8c87a"/>
    </g>
    ${leafCluster(rand, 300, 640, 130, 9, 74)}
  </g>`;
}

function fountain() {
  const arcs = [-1, -0.55, 0, 0.55, 1].map((k) => {
    const x2 = 470 + k * 118;
    return `<path class="water-arc" d="M470 566 Q${f1(470 + k * 62)} ${f1(596 - Math.abs(k) * 6)} ${f1(x2)} 690" fill="none" stroke="rgba(185,235,255,.72)" stroke-width="3.6" stroke-linecap="round"/>`;
  }).join('');
  return `<g class="layer" data-depth="9">
    <g data-hotspot="fountain" tabindex="0" role="button" aria-label="Fountain" class="hotspot">
      <rect class="hs-hit" x="292" y="540" width="356" height="212"/>
      <ellipse class="hs-glow" cx="470" cy="652" rx="182" ry="104" fill="url(#hsGlow)"/>
      <ellipse cx="470" cy="716" rx="178" ry="40" fill="url(#stoneGrad)" stroke="#0f2c22" stroke-width="3"/>
      <ellipse cx="470" cy="704" rx="162" ry="33" fill="url(#waterGrad)"/>
      <ellipse class="ripple" cx="470" cy="704" rx="60" ry="12" fill="none" stroke="rgba(220,245,255,.65)" stroke-width="2"/>
      <ellipse class="ripple r2" cx="470" cy="704" rx="60" ry="12" fill="none" stroke="rgba(220,245,255,.5)" stroke-width="2"/>
      <ellipse class="ripple r3" cx="408" cy="712" rx="34" ry="7" fill="none" stroke="rgba(220,245,255,.45)" stroke-width="1.8"/>
      <path d="M446 704 L456 622 L484 622 L494 704 Z" fill="url(#stoneGrad)" stroke="#0f2c22" stroke-width="2.5"/>
      <ellipse cx="470" cy="622" rx="74" ry="17" fill="url(#stoneGrad)" stroke="#0f2c22" stroke-width="2.5"/>
      <ellipse cx="470" cy="616" rx="62" ry="13" fill="url(#waterGrad)"/>
      <path d="M462 616 L466 572 L474 572 L478 616 Z" fill="url(#stoneGrad)"/>
      <circle cx="470" cy="564" r="11" fill="url(#brassGrad)" stroke="#7a5a1e" stroke-width="2"/>
      ${arcs}
      <g class="lily"><path d="M352 700 a26 10 0 1 0 30 8 l-14 -4 Z" fill="#2e7349"/><circle cx="364" cy="694" r="6" fill="#ffb7cf"/><circle cx="364" cy="694" r="2.6" fill="#ffe9a8"/></g>
      <g class="lily l2"><path d="M548 712 a22 9 0 1 0 26 7 l-12 -3 Z" fill="#256040"/><circle cx="558" cy="707" r="5" fill="#ffd1e0"/></g>
      <circle id="lensGlint" class="glint" cx="512" cy="714" r="5" fill="#cfeeff"/>
      <path class="glint" d="M512 702 l2.6 7.4 L522 712 l-7.4 2.6 L512 722 l-2.6 -7.4 L502 712 l7.4 -2.6 Z" fill="#eaf8ff"/>
    </g>
  </g>`;
}

function orrery(rand) {
  const planet = (cx, cy, r, fill) =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="rgba(0,0,0,.35)" stroke-width="1.4"/>` +
    `<circle cx="${cx - r * 0.35}" cy="${cy - r * 0.4}" r="${f1(r * 0.38)}" fill="rgba(255,255,255,.5)"/>`;
  return `<g class="layer" data-depth="8">
    <g data-hotspot="orrery" tabindex="0" role="button" aria-label="Brass orrery" class="hotspot">
      <rect class="hs-hit" x="498" y="196" width="334" height="486"/>
      <ellipse class="hs-glow" cx="665" cy="430" rx="172" ry="238" fill="url(#hsGlow)"/>
      <ellipse cx="665" cy="352" rx="196" ry="196" fill="url(#orreryGlow)"/>
      <!-- pedestal table -->
      <path d="M566 668 L586 556 L744 556 L764 668 Z" fill="url(#woodGrad)" stroke="#2c1d10" stroke-width="3"/>
      <rect x="552" y="538" width="226" height="22" rx="7" fill="url(#brassGrad)" stroke="#7a5a1e" stroke-width="2.5"/>
      <rect x="590" y="584" width="116" height="58" rx="7" fill="rgba(20,12,6,.45)" stroke="rgba(232,200,122,.4)" stroke-width="2"/>
      <text x="648" y="610" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" letter-spacing="2" fill="#e8c87a">THE ORRERY</text>
      <text x="648" y="630" text-anchor="middle" font-family="Georgia,serif" font-size="10.5" fill="#cdb98a">wind it, and the pipes wake</text>
      <!-- crank socket -->
      <circle id="crankSocket" cx="748" cy="612" r="15" fill="#241608" stroke="#e8c87a" stroke-width="3.4"/>
      <rect x="743" y="607" width="10" height="10" fill="#0e0803"/>
      <g id="crankArm">
        <line x1="748" y1="612" x2="748" y2="574" stroke="#c9a24d" stroke-width="7" stroke-linecap="round"/>
        <circle cx="748" cy="568" r="9" fill="url(#woodGrad)" stroke="#2c1d10" stroke-width="2"/>
      </g>
      <!-- column -->
      <path d="M652 538 L658 452 L672 452 L678 538 Z" fill="url(#brassGrad)" stroke="#7a5a1e" stroke-width="2"/>
      <ellipse cx="665" cy="452" rx="34" ry="9" fill="#8a6a2a"/>
      <!-- rings -->
      <g id="orreryRings">
        <g class="ring ring-outer">
          <circle cx="665" cy="352" r="148" fill="none" stroke="url(#brassGrad)" stroke-width="5"/>
          <circle cx="665" cy="352" r="148" fill="none" stroke="rgba(255,240,200,.5)" stroke-width="1.6" stroke-dasharray="3 14"/>
          ${planet(665, 204, 15, '#7fb2d9')}
          ${planet(793, 426, 11, '#d98a6a')}
        </g>
        <g class="ring ring-mid">
          <ellipse cx="665" cy="352" rx="112" ry="112" fill="none" stroke="#c9a24d" stroke-width="4" transform="rotate(-24 665 352)"/>
          ${planet(578, 278, 12, '#a8d98a')}
          ${planet(742, 438, 9, '#e8c87a')}
        </g>
        <g class="ring ring-inner">
          <ellipse cx="665" cy="352" rx="76" ry="76" fill="none" stroke="#e8c87a" stroke-width="3.4" transform="rotate(31 665 352)"/>
          ${planet(716, 300, 8.5, '#ffb7cf')}
        </g>
        <g class="ring ring-tilt">
          <ellipse cx="665" cy="352" rx="132" ry="44" fill="none" stroke="rgba(232,200,122,.75)" stroke-width="3"/>
        </g>
      </g>
      <circle cx="665" cy="352" r="27" fill="url(#sunGrad)"/>
      <circle cx="665" cy="352" r="40" fill="url(#sunGlow)"/>
      ${leafCluster(rand, 566, 668, 90, 6, 56)}
    </g>
  </g>`;
}

function seedCabinet(rand) {
  let drawers = '';
  const packetColors = ['#c96a4a', '#4a7a9e', '#7a9e4a', '#b0526e', '#c9a24d', '#5a6eb0', '#8a5aa0', '#4a9e8a'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = 806 + col * 52, y = 404 + row * 46;
      const c = packetColors[Math.floor(rand() * packetColors.length)];
      drawers += `<rect x="${x}" y="${y}" width="46" height="40" rx="4" fill="rgba(16,34,28,.85)" stroke="#2c1d10" stroke-width="2"/>` +
        `<rect x="${x + 7}" y="${y + 6}" width="20" height="28" rx="2" fill="${c}" transform="rotate(-4 ${x + 17} ${y + 20})"/>` +
        `<rect x="${x + 22}" y="${y + 8}" width="17" height="24" rx="2" fill="${packetColors[Math.floor(rand() * packetColors.length)]}" transform="rotate(5 ${x + 30} ${y + 20})"/>` +
        `<circle cx="${x + 23}" cy="${y + 35}" r="3.2" fill="#e8c87a"/>` +
        `<rect x="${x + 3}" y="${y + 3}" width="16" height="34" fill="rgba(210,245,255,.13)"/>`;
    }
  }
  return `<g class="layer" data-depth="8">
    <g data-hotspot="cabinet" tabindex="0" role="button" aria-label="Seed cabinet with brass dial" class="hotspot">
      <rect class="hs-hit" x="782" y="330" width="196" height="356"/>
      <ellipse class="hs-glow" cx="880" cy="508" rx="108" ry="178" fill="url(#hsGlow)"/>
      <path d="M792 686 L792 386 Q880 338 968 386 L968 686 Z" fill="url(#woodGrad)" stroke="#2c1d10" stroke-width="3.5"/>
      <path d="M792 386 Q880 338 968 386" fill="none" stroke="#e8c87a" stroke-width="3" opacity=".65"/>
      <rect x="818" y="356" width="124" height="30" rx="6" fill="#173c2e" stroke="#c9a24d" stroke-width="1.8"/>
      <text x="880" y="376" text-anchor="middle" font-family="Georgia,serif" font-size="15" letter-spacing="2.5" fill="#ffe9b8">SEEDS</text>
      ${drawers}
      <g id="cabinetDoor">
        <rect x="806" y="548" width="148" height="122" rx="7" fill="url(#woodDark)" stroke="#2c1d10" stroke-width="3"/>
        <rect x="820" y="562" width="120" height="94" rx="6" fill="none" stroke="rgba(232,200,122,.45)" stroke-width="2.4"/>
        <circle cx="880" cy="609" r="37" fill="url(#brassGrad)" stroke="#7a5a1e" stroke-width="3"/>
        <circle cx="880" cy="609" r="27" fill="#173c2e" stroke="#e8c87a" stroke-width="2"/>
        <g id="cabinetDialTicks">${Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
          return `<text x="${f1(880 + Math.cos(a) * 19)}" y="${f1(613 + Math.sin(a) * 19)}" text-anchor="middle" font-family="Georgia,serif" font-size="11" fill="#ffe9b8">${i}</text>`;
        }).join('')}</g>
        <circle cx="880" cy="609" r="6" fill="#e8c87a"/>
        <path d="M880 566 l7 12 h-14 Z" fill="#ffd97a"/>
      </g>
      <g id="cabinetLoot" transform="translate(0 -32)">
        <circle cx="848" cy="606" r="13" fill="none" stroke="#ffd97a" stroke-width="5"/>
        <line x1="858" y1="616" x2="884" y2="642" stroke="#ffd97a" stroke-width="6" stroke-linecap="round"/>
        <line x1="876" y1="634" x2="888" y2="630" stroke="#ffd97a" stroke-width="5" stroke-linecap="round"/>
        <path d="M918 592 v34 h22" fill="none" stroke="#e8c87a" stroke-width="7" stroke-linecap="round"/>
        <circle cx="918" cy="586" r="8" fill="url(#woodGrad)" stroke="#2c1d10" stroke-width="2"/>
      </g>
    </g>
  </g>`;
}

function labelledPots(rand) {
  const pot = (x, y, name, count, flower) => {
    let blooms = '';
    for (let i = 0; i < count; i++) {
      const bx = x - 30 + (i % 4) * 20 + rand() * 6;
      const by = y - 54 - Math.floor(i / 4) * 18 - rand() * 7;
      blooms += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="7.5" fill="${flower}"/><circle cx="${f1(bx)}" cy="${f1(by)}" r="2.8" fill="#ffe9a8"/>`;
    }
    return `<g>${leafCluster(rand, x, y - 26, 68, 7, 46)}${blooms}
      <path d="M${x - 34} ${y} L${x + 34} ${y} L${x + 26} ${y + 46} L${x - 26} ${y + 46} Z" fill="url(#terraGrad)" stroke="#5a2c18" stroke-width="2.5"/>
      <rect x="${x - 38}" y="${y - 10}" width="76" height="14" rx="5" fill="#a85a38" stroke="#5a2c18" stroke-width="2"/>
      <rect x="${x - 40}" y="${y + 12}" width="80" height="25" rx="4" fill="#f3e6c8" stroke="#8a6a3a" stroke-width="1.6" transform="rotate(-2 ${x} ${y + 24})"/>
      <text x="${x}" y="${y + 29}" text-anchor="middle" font-family="Georgia,serif" font-size="13.5" fill="#4a3220">${name} ${count}</text></g>`;
  };
  return `<g class="layer" data-depth="10">
    <g data-hotspot="pots" tabindex="0" role="button" aria-label="Labelled flower pots" class="hotspot">
      <rect class="hs-hit" x="676" y="560" width="330" height="182"/>
      <ellipse class="hs-glow" cx="841" cy="648" rx="168" ry="88" fill="url(#hsGlow)"/>
      <rect x="676" y="694" width="330" height="13" rx="5" fill="url(#woodGrad)" stroke="#2c1d10" stroke-width="2.4"/>
      <rect x="694" y="707" width="14" height="34" fill="#4a3220"/><rect x="974" y="707" width="14" height="34" fill="#4a3220"/>
      ${pot(732, 652, 'Moonflower', 4, '#f6f0ff')}
      ${pot(832, 652, 'Jasmine', 7, '#fff6d8')}
      ${pot(932, 652, 'Orchid', 2, '#e89ac2')}
    </g>
  </g>`;
}

function gardenGate(rand) {
  let stones = '<path d="M1000 706 L1000 340 Q1124 180 1248 340 L1248 706" fill="none" stroke="rgba(220,255,235,.16)" stroke-width="7"/>' +
    '<path d="M1036 706 L1036 348 Q1124 222 1212 348 L1212 706" fill="none" stroke="rgba(8,28,22,.5)" stroke-width="5"/>';
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI - (i / 8) * Math.PI;
    const cx = 1124 + Math.cos(a) * 124, cy = 336 - Math.sin(a) * 140;
    const rot = 90 - (a * 180) / Math.PI;
    stones += `<rect x="${f1(cx - 26)}" y="${f1(cy - 17)}" width="52" height="34" rx="8" fill="url(#stoneGrad)" stroke="#0f2c22" stroke-width="2.4" transform="rotate(${f1(rot)} ${f1(cx)} ${f1(cy)})"/>`;
  }
  stones += '<path d="M1106 168 L1142 168 L1134 214 L1114 214 Z" fill="#5d826e" stroke="#0f2c22" stroke-width="2.6"/>' +
    '<circle cx="1124" cy="190" r="7" fill="#e8c87a"/>';
  let rivets = '';
  for (const y of [300, 392, 484, 576, 656]) {
    rivets += `<circle cx="1046" cy="${y}" r="5" fill="#2c2c34"/><circle cx="1044.5" cy="${y - 1.5}" r="1.8" fill="rgba(255,255,255,.55)"/>` +
      `<circle cx="1202" cy="${y}" r="5" fill="#2c2c34"/><circle cx="1200.5" cy="${y - 1.5}" r="1.8" fill="rgba(255,255,255,.55)"/>`;
  }
  let keypadDots = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    keypadDots += `<circle cx="${1052 + c * 17}" cy="${452 + r * 17}" r="5.4" fill="#e8c87a" stroke="#7a5a1e" stroke-width="1.2"/>`;
  }
  return `<g class="layer" data-depth="8">
    <!-- dawn garden behind the gate -->
    <g id="dawnGarden">
      <path d="M1018 700 L1018 330 Q1124 196 1230 330 L1230 700 Z" fill="url(#dawnGrad)"/>
      <circle cx="1124" cy="560" r="58" fill="#fff6d8"/>
      <circle cx="1124" cy="560" r="96" fill="url(#sunGlow)"/>
      <path d="M1018 700 Q1080 606 1140 648 Q1196 606 1230 652 L1230 700 Z" fill="#3d7a4a"/>
      <path d="M1018 700 Q1100 640 1230 686 L1230 700 Z" fill="#2e5f3a"/>
      <path d="M1064 372 q10 -9 20 0 q10 -9 20 0" fill="none" stroke="#5a4632" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M1148 330 q8 -7 16 0 q8 -7 16 0" fill="none" stroke="#5a4632" stroke-width="3" stroke-linecap="round"/>
      ${leafCluster(rand, 1052, 690, 90, 7, 62)}
      ${leafCluster(rand, 1206, 692, 80, 6, 56)}
    </g>
    <!-- stone arch -->
    <path d="M982 706 L982 336 Q1124 158 1266 336 L1266 706 L1230 706 L1230 340 Q1124 202 1018 340 L1018 706 Z" fill="url(#stoneGrad)" stroke="#0f2c22" stroke-width="3"/>
    ${stones}
    ${leafCluster(rand, 1006, 300, 90, 8, 66)}
    ${leafCluster(rand, 1246, 420, 70, 7, 60)}
    <!-- door leaf -->
    <g data-hotspot="door" tabindex="0" role="button" aria-label="Stone garden gate" class="hotspot">
      <rect class="hs-hit" x="1006" y="196" width="252" height="514"/>
      <ellipse class="hs-glow" cx="1124" cy="470" rx="126" ry="252" fill="url(#hsGlow)"/>
      <g id="doorLeaf">
        <path d="M1022 700 L1022 336 Q1124 212 1226 336 L1226 700 Z" fill="url(#doorGrad)" stroke="#241608" stroke-width="4"/>
        <path d="M1052 700 L1052 352 Q1124 256 1196 352 L1196 700" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="4"/>
        <path d="M1082 700 L1082 372 Q1124 306 1166 372 L1166 700" fill="none" stroke="rgba(255,220,160,.14)" stroke-width="3"/>
        <rect x="1022" y="420" width="204" height="17" fill="#33333c"/>
        <rect x="1022" y="606" width="204" height="17" fill="#33333c"/>
        ${rivets}
        <circle cx="1124" cy="330" r="34" fill="none" stroke="#c9a24d" stroke-width="4"/>
        <path d="M1104 338 Q1124 306 1144 338 Q1124 326 1104 338Z" fill="#e8c87a"/>
        <circle cx="1178" cy="516" r="21" fill="none" stroke="url(#brassGrad)" stroke-width="7"/>
        <circle cx="1178" cy="492" r="9" fill="#8a6a2a"/>
      </g>
    </g>
    <!-- irrigation bolt bar -->
    <g id="boltBar">
      <rect x="996" y="462" width="256" height="26" rx="8" fill="url(#steelGrad)" stroke="#14141c" stroke-width="3"/>
      <rect x="996" y="462" width="256" height="8" rx="4" fill="rgba(255,255,255,.4)"/>
      <circle cx="1016" cy="475" r="6" fill="#2c2c34"/><circle cx="1232" cy="475" r="6" fill="#2c2c34"/>
    </g>
    <g id="boltPipe" pointer-events="none">
      <path d="M1002 488 V404 q0 -16 -16 -16 h-6" fill="none" stroke="#7a5a1e" stroke-width="9"/>
      <circle id="boltValve" cx="972" cy="372" r="16" fill="none" stroke="#c96a4a" stroke-width="6"/>
      <line x1="959" y1="372" x2="985" y2="372" stroke="#c96a4a" stroke-width="5"/>
      <line x1="972" y1="359" x2="972" y2="385" stroke="#c96a4a" stroke-width="5"/>
    </g>
    <!-- keypad panel -->
    <g id="keypadPanel" data-hotspot="keypad" tabindex="0" role="button" aria-label="Gate keypad" class="hotspot">
      <rect class="hs-hit" x="1018" y="402" width="92" height="126"/>
      <ellipse class="hs-glow" cx="1064" cy="465" rx="54" ry="68" fill="url(#hsGlow)"/>
      <rect x="1030" y="408" width="68" height="112" rx="11" fill="#14261f" stroke="#c9a24d" stroke-width="2.6"/>
      <circle id="keypadLight" cx="1064" cy="426" r="7" fill="#ff7a5c"/>
      ${keypadDots}
    </g>
    <!-- deadbolt plate -->
    <g id="deadPanel" data-hotspot="deadbolt" tabindex="0" role="button" aria-label="Deadbolt" class="hotspot">
      <rect class="hs-hit" x="1140" y="536" width="96" height="96"/>
      <ellipse class="hs-glow" cx="1188" cy="584" rx="54" ry="54" fill="url(#hsGlow)"/>
      <rect x="1158" y="552" width="60" height="64" rx="11" fill="#1d2b26" stroke="#c9a24d" stroke-width="2.6"/>
      <circle cx="1188" cy="578" r="11" fill="#0a0f0d" stroke="#e8c87a" stroke-width="2.4"/>
      <path d="M1183 584 h10 l3 17 h-16 Z" fill="#0a0f0d"/>
      <circle id="deadLight" cx="1188" cy="632" r="6" fill="#ff7a5c" transform="translate(0 -26)"/>
    </g>
  </g>`;
}

function foreground(rand) {
  return `<g class="layer fg" data-depth="13">
    ${vine(rand, 96, -6, 300, 0)}${vine(rand, 512, -6, 210, 1.7)}
    ${vine(rand, 906, -6, 250, 3.1)}${vine(rand, 1252, -6, 330, 0.9)}
    ${lantern(238, 26, 118, 0.82)}${lantern(404, 60, 150, 1)}${lantern(706, 30, 128, 0.86)}${lantern(918, 84, 158, 0.94)}
    <!-- monstera, front left -->
    <g class="sway">
      ${leaf(40, 806, 270, -38, '#17402b')}${leaf(96, 810, 300, -16, '#1d4d33')}
      ${leaf(150, 806, 252, 8, '#256040')}${leaf(196, 812, 196, 30, '#1a4230')}
      ${leaf(70, 812, 190, -58, '#2a6b45')}
    </g>
    <g class="sway slow">
      ${leaf(1246, 810, 210, 34, '#17402b')}${leaf(1196, 812, 168, 12, '#1d4d33')}
    </g>
    ${fern(238, 800, 168, -18)}${fern(1024, 802, 140, 16, '#256040')}
    ${fireflies(rand)}
  </g>`;
}

const DEFS = `<defs>
  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#10233f"/><stop offset=".45" stop-color="#14384a"/>
    <stop offset=".78" stop-color="#17473e"/><stop offset="1" stop-color="#12362c"/>
  </linearGradient>
  <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1f5340"/><stop offset="1" stop-color="#143a2c"/>
  </linearGradient>
  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#16283f"/><stop offset="1" stop-color="#0e1e30"/>
  </linearGradient>
  <linearGradient id="woodGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6e4a2a"/><stop offset=".5" stop-color="#8a5f36"/><stop offset="1" stop-color="#5d3d22"/>
  </linearGradient>
  <linearGradient id="woodDark" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#4e3319"/><stop offset=".5" stop-color="#654325"/><stop offset="1" stop-color="#422b15"/>
  </linearGradient>
  <linearGradient id="doorGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#5d3d22"/><stop offset=".45" stop-color="#7d5630"/>
    <stop offset=".78" stop-color="#6e4a2a"/><stop offset="1" stop-color="#4e3319"/>
  </linearGradient>
  <linearGradient id="brassGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f2d98c"/><stop offset=".45" stop-color="#c9a24d"/><stop offset="1" stop-color="#8a6a2a"/>
  </linearGradient>
  <linearGradient id="steelGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#aebfd0"/><stop offset=".5" stop-color="#6e8296"/><stop offset="1" stop-color="#46586a"/>
  </linearGradient>
  <linearGradient id="stoneGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4a6b5e"/><stop offset="1" stop-color="#2c4a3e"/>
  </linearGradient>
  <linearGradient id="terraGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b96a42"/><stop offset="1" stop-color="#8a4a2a"/>
  </linearGradient>
  <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3a87a8"/><stop offset="1" stop-color="#1a4c66"/>
  </linearGradient>
  <linearGradient id="dawnGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffe3a8"/><stop offset=".55" stop-color="#ffca7a"/><stop offset="1" stop-color="#f2a65e"/>
  </linearGradient>
  <radialGradient id="moonGrad" cx=".4" cy=".38" r=".85">
    <stop offset="0" stop-color="#fdf6e0"/><stop offset=".75" stop-color="#e8dfc2"/><stop offset="1" stop-color="#c9bd9a"/>
  </radialGradient>
  <radialGradient id="moonGlow"><stop offset="0" stop-color="rgba(240,240,210,.5)"/><stop offset="1" stop-color="rgba(240,240,210,0)"/></radialGradient>
  <radialGradient id="lampGlow"><stop offset="0" stop-color="rgba(255,205,110,.55)"/><stop offset=".55" stop-color="rgba(255,180,80,.18)"/><stop offset="1" stop-color="rgba(255,180,80,0)"/></radialGradient>
  <radialGradient id="lanternGlass" cx=".5" cy=".42" r=".8">
    <stop offset="0" stop-color="#fff0bc"/><stop offset=".6" stop-color="#ffc96e"/><stop offset="1" stop-color="#e89a3c"/>
  </radialGradient>
  <radialGradient id="sunGrad" cx=".42" cy=".4" r=".85">
    <stop offset="0" stop-color="#fff6d8"/><stop offset=".65" stop-color="#ffd97a"/><stop offset="1" stop-color="#e89a3c"/>
  </radialGradient>
  <radialGradient id="sunGlow"><stop offset="0" stop-color="rgba(255,217,122,.65)"/><stop offset="1" stop-color="rgba(255,217,122,0)"/></radialGradient>
  <radialGradient id="orreryGlow"><stop offset="0" stop-color="rgba(255,220,150,.20)"/><stop offset="1" stop-color="rgba(255,220,150,0)"/></radialGradient>
  <radialGradient id="flyGlow"><stop offset="0" stop-color="rgba(255,233,138,.8)"/><stop offset="1" stop-color="rgba(255,233,138,0)"/></radialGradient>
  <radialGradient id="hsGlow"><stop offset="0" stop-color="rgba(255,233,170,.34)"/><stop offset=".7" stop-color="rgba(255,233,170,.12)"/><stop offset="1" stop-color="rgba(255,233,170,0)"/></radialGradient>
  <radialGradient id="mistGrad"><stop offset="0" stop-color="rgba(205,240,225,.20)"/><stop offset="1" stop-color="rgba(205,240,225,0)"/></radialGradient>
</defs>`;

export function buildScene() {
  const rand = rng(20261222);
  return `<svg id="sceneSvg" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" role="group" aria-label="A Victorian glasshouse at night with a telescope, star chart, fountain, brass orrery, seed cabinet, labelled flower pots and a stone garden gate with three locks">
    ${DEFS}
    ${dome(rand)}
    ${backWall(rand)}
    ${floorAndMist(rand)}
    ${telescopeAndChart(rand)}
    ${orrery(rand)}
    ${seedCabinet(rand)}
    ${gardenGate(rand)}
    ${fountain()}
    ${labelledPots(rand)}
    ${foreground(rand)}
  </svg>`;
}
