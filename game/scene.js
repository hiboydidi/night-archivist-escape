// The teahouse, hand-coded as layered SVG in a woodblock idiom: bold flat
// shapes, a limited ink palette (indigo, vermilion, cream, gold), print
// grain, and one memorable element — the giant paper moon. Every puzzle
// clue is visible in plain sight: the scroll's numerals, the painted bowls,
// the cabinet dial, the fuse box and the three locks on the sliding door.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function stars(rand, cx, cy, r, n) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * (r - 18);
    const x = cx + Math.cos(a) * d;
    const y = cy + Math.sin(a) * d;
    const s = 1.2 + rand() * 2.2;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(1)}" fill="#f2e8d5" opacity="${(0.35 + rand() * 0.6).toFixed(2)}"/>`;
  }
  return out;
}

function petals(rand, n) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = 60 + rand() * 1160;
    const delay = (rand() * 14).toFixed(1);
    const dur = (11 + rand() * 9).toFixed(1);
    const s = 5 + rand() * 6;
    out += `<path class="petal" style="animation-delay:-${delay}s;animation-duration:${dur}s" transform="translate(${x.toFixed(0)} -30)" d="M0 ${-s} Q ${s} 0 0 ${s} Q ${-s} 0 0 ${-s}" fill="#e8a7b8" opacity="0.75"/>`;
  }
  return out;
}

function pineBranch() {
  // Silhouette branch sweeping across the moon, needle clusters as fans.
  let needles = '';
  const clusters = [
    [150, 235, 1.15], [235, 205, 1.3], [330, 215, 1.1], [420, 255, 0.95],
    [195, 285, 0.9], [300, 275, 1.0], [395, 320, 0.8], [120, 300, 0.85],
  ];
  for (const [x, y, s] of clusters) {
    for (let i = 0; i < 9; i++) {
      const a = (-160 + i * 20) * Math.PI / 180;
      const len = 30 * s;
      needles += `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(a) * len).toFixed(1)}" y2="${(y + Math.sin(a) * len * 0.72).toFixed(1)}" stroke="#14263c" stroke-width="4.6" stroke-linecap="round"/>`;
    }
    needles += `<circle cx="${x}" cy="${y}" r="${7 * s}" fill="#14263c"/>`;
  }
  return `
    <path d="M60 360 C 180 300, 300 235, 470 235 C 400 255, 300 300, 210 345 C 150 375, 95 380, 60 375 Z" fill="#14263c"/>
    <path d="M210 330 C 260 300, 330 285, 410 300 C 340 315, 275 335, 235 350 Z" fill="#14263c"/>
    ${needles}`;
}

function crane(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="#f7f1e0" stroke="#1a1a22" stroke-width="2.4">
    <path d="M0 0 Q 26 -14 52 -6 Q 30 4 12 8 Q 34 10 58 26 Q 30 26 8 16 Q -6 10 0 0 Z"/>
    <path d="M52 -6 L 78 -16 L 56 2 Z" fill="#f7f1e0"/>
    <circle cx="60" cy="-9" r="4.5" fill="#c73e2e" stroke="none"/>
    <path d="M8 14 L -26 34 M14 16 L -12 40" stroke="#1a1a22" stroke-width="2.6" fill="none"/>
  </g>`;
}

function lantern(x, y, s, color, delay) {
  let ribs = '';
  for (let i = -3; i <= 3; i++) {
    ribs += `<path d="M ${i * 11} -34 Q ${i * 16} 0 ${i * 11} 34" fill="none" stroke="#00000033" stroke-width="2"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="lantern" style="animation-delay:-${delay}s">
    <line x1="0" y1="-150" x2="0" y2="-40" stroke="#0f1c2e" stroke-width="3"/>
    <ellipse cx="0" cy="0" rx="42" ry="40" fill="${color}"/>
    <ellipse cx="0" cy="0" rx="42" ry="40" fill="url(#lanternGlow)"/>
    ${ribs}
    <rect x="-14" y="-46" width="28" height="9" rx="2" fill="#1a1a22"/>
    <rect x="-14" y="37" width="28" height="9" rx="2" fill="#1a1a22"/>
    <path d="M0 46 L0 66 M-6 66 L6 66" stroke="#c9a227" stroke-width="3"/>
    <text x="0" y="10" text-anchor="middle" font-size="26" fill="#f2e8d5" font-family="Georgia,'Hiragino Mincho ProN','Yu Mincho',serif">茶</text>
  </g></g>`;
}

function bowl(x, y, petalsCount, color) {
  let dots = '';
  for (let i = 0; i < petalsCount; i++) {
    const a = (i / petalsCount) * Math.PI * 2 - Math.PI / 2;
    dots += `<circle cx="${(x + Math.cos(a) * 13).toFixed(1)}" cy="${(y - 4 + Math.sin(a) * 5).toFixed(1)}" r="3.4" fill="${color}"/>`;
  }
  return `<g>
    <path d="M ${x - 30} ${y - 12} Q ${x} ${y + 22} ${x + 30} ${y - 12} Q ${x} ${y - 2} ${x - 30} ${y - 12} Z" fill="#20344d" stroke="#c9a227" stroke-width="2"/>
    <ellipse cx="${x}" cy="${y - 12}" rx="30" ry="7" fill="#7fa36b"/>
    ${dots}
    <rect x="${x - 11}" y="${y + 12}" width="22" height="6" fill="#16283f"/>
  </g>`;
}

export function buildScene() {
  const rand = seeded(20261222);
  return `
<svg id="roomSvg" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A woodblock teahouse room under a giant paper moon">
  <defs>
    <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d3557"/><stop offset="0.62" stop-color="#182c49"/><stop offset="1" stop-color="#122238"/>
    </linearGradient>
    <radialGradient id="moonGrad" cx="0.5" cy="0.42" r="0.65">
      <stop offset="0" stop-color="#fbf3dd"/><stop offset="0.75" stop-color="#f2e3c2"/><stop offset="1" stop-color="#e3cd9c"/>
    </radialGradient>
    <radialGradient id="moonHalo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0.62" stop-color="#f2e8d5" stop-opacity="0.20"/><stop offset="1" stop-color="#f2e8d5" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lanternGlow" cx="0.5" cy="0.5" r="0.55">
      <stop offset="0" stop-color="#ffe9b0" stop-opacity="0.85"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="dawnGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f7d9a0"/><stop offset="0.55" stop-color="#f2b880"/><stop offset="1" stop-color="#c96f4a"/>
    </linearGradient>
    <pattern id="seigaiha" width="56" height="28" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="#f2e8d5" stroke-opacity="0.5" stroke-width="2.4">
        <circle cx="0" cy="28" r="28"/><circle cx="0" cy="28" r="19"/><circle cx="0" cy="28" r="10"/>
        <circle cx="56" cy="28" r="28"/><circle cx="56" cy="28" r="19"/><circle cx="56" cy="28" r="10"/>
        <circle cx="28" cy="0" r="28"/><circle cx="28" cy="0" r="19"/><circle cx="28" cy="0" r="10"/>
      </g>
    </pattern>
    <pattern id="tatami" width="160" height="80" patternUnits="userSpaceOnUse">
      <rect width="160" height="80" fill="#8a7a4e"/>
      <rect width="160" height="80" fill="none" stroke="#5d5133" stroke-width="5"/>
      <path d="M0 16 H160 M0 32 H160 M0 48 H160 M0 64 H160" stroke="#77683f" stroke-width="2"/>
    </pattern>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.55 0.55 0.55 0 0"/></filter>
    <clipPath id="moonClip"><circle cx="335" cy="335" r="208"/></clipPath>
    <clipPath id="doorClip"><rect x="1006" y="128" width="238" height="592"/></clipPath>
  </defs>

  <rect width="1280" height="800" fill="url(#wallGrad)"/>
  <!-- shoji wall panels -->
  <g stroke="#0f1c2e" stroke-width="4" opacity="0.55">
    <path d="M590 0 V640 M880 0 V640 M0 150 H1280" fill="none"/>
  </g>
  <g fill="#f2e8d5" opacity="0.05">
    <rect x="596" y="8" width="278" height="138"/><rect x="886" y="8" width="386" height="138"/>
  </g>

  <!-- the paper moon: the room's one memorable element -->
  <circle cx="335" cy="335" r="272" fill="url(#moonHalo)" class="moon-halo"/>
  <circle cx="335" cy="335" r="222" fill="#3a2a1c"/>
  <circle cx="335" cy="335" r="210" fill="url(#moonGrad)"/>
  <g clip-path="url(#moonClip)">
    <circle cx="335" cy="335" r="210" fill="#223c5e" opacity="0.05"/>
    ${stars(rand, 335, 335, 205, 46)}
    <circle cx="415" cy="245" r="34" fill="#fbf3dd" opacity="0.9"/>
    <circle cx="415" cy="245" r="34" fill="none" stroke="#c9a227" stroke-width="2" opacity="0.6"/>
    ${pineBranch()}
    ${crane(372, 402, 1.45)}
    <path d="M110 505 Q 180 465 250 505 T 390 505 T 530 505 L 560 560 L 110 560 Z" fill="#1d3557"/>
    <path d="M110 505 Q 180 465 250 505 T 390 505 T 530 505" fill="none" stroke="#f2e8d5" stroke-width="4"/>
    <path d="M150 528 Q 210 498 270 528 T 390 528" fill="none" stroke="#f2e8d5" stroke-width="3" opacity="0.7"/>
  </g>
  <circle cx="335" cy="335" r="210" fill="none" stroke="#0f1c2e" stroke-width="5"/>
  <circle cx="335" cy="335" r="196" fill="none" stroke="#c73e2e" stroke-width="3" opacity="0.75"/>

  <!-- hanging scroll with the keypad numerals -->
  <g id="scrollArt">
    <rect x="606" y="96" width="118" height="332" fill="#2e5e4e"/>
    <rect x="618" y="112" width="94" height="300" fill="#f2e8d5"/>
    <rect x="596" y="88" width="138" height="14" rx="6" fill="#3a2a1c"/>
    <rect x="596" y="422" width="138" height="14" rx="6" fill="#3a2a1c"/>
    <g font-family="Georgia,'Hiragino Mincho ProN','Yu Mincho',serif" fill="#1a1a22" text-anchor="middle">
      <text x="665" y="168" font-size="44">七</text>
      <text x="665" y="232" font-size="44">三</text>
      <text x="665" y="296" font-size="44">九</text>
      <text x="665" y="360" font-size="44">二</text>
    </g>
    <g stroke="#1a1a22" stroke-width="2" opacity="0.35">
      <path d="M632 140 v250 M698 140 v250"/>
    </g>
    <rect x="682" y="378" width="24" height="24" fill="#c73e2e"/>
    <text x="694" y="396" text-anchor="middle" font-size="15" fill="#f2e8d5" font-family="Georgia,serif">月</text>
  </g>

  ${lantern(790, 205, 1.0, '#c73e2e', 0)}
  ${lantern(552, 196, 0.78, '#e8dcc0', 2.4)}

  <!-- noren curtain -->
  <g>
    <rect x="752" y="58" width="196" height="10" fill="#3a2a1c"/>
    <path d="M758 68 h58 v92 q-29 14 -58 0 Z" fill="#274b73"/>
    <path d="M822 68 h58 v92 q-29 14 -58 0 Z" fill="#274b73"/>
    <path d="M886 68 h56 v92 q-28 14 -56 0 Z" fill="#274b73"/>
    <circle cx="851" cy="112" r="17" fill="none" stroke="#f2e8d5" stroke-width="4.6"/>
  </g>

  <!-- floor: tatami + wave rug -->
  <rect x="0" y="638" width="1280" height="162" fill="url(#tatami)"/>
  <rect x="0" y="638" width="1280" height="10" fill="#3a2a1c"/>
  <g>
    <ellipse cx="600" cy="728" rx="360" ry="52" fill="#274b73"/>
    <ellipse cx="600" cy="728" rx="360" ry="52" fill="url(#seigaiha)"/>
    <ellipse cx="600" cy="728" rx="360" ry="52" fill="none" stroke="#c9a227" stroke-width="3"/>
  </g>

  <!-- bonsai -->
  <g id="bonsaiArt">
    <rect x="88" y="640" width="190" height="16" fill="#3a2a1c"/>
    <rect x="104" y="656" width="14" height="52" fill="#2c1f14"/><rect x="248" y="656" width="14" height="52" fill="#2c1f14"/>
    <path d="M118 640 L248 640 L232 596 L134 596 Z" fill="#274b73"/>
    <path d="M118 640 L248 640 L244 622 L122 622 Z" fill="#c73e2e"/>
    <path d="M183 596 C 175 555, 195 535, 178 500 C 168 478, 188 460, 205 448" fill="none" stroke="#3a2a1c" stroke-width="17" stroke-linecap="round"/>
    <path d="M186 540 C 150 525, 125 530, 100 512 M192 505 C 225 492, 252 498, 278 482" fill="none" stroke="#3a2a1c" stroke-width="10" stroke-linecap="round"/>
    <g fill="#2e5e4e">
      <ellipse cx="100" cy="500" rx="58" ry="26"/><ellipse cx="282" cy="470" rx="62" ry="27"/>
      <ellipse cx="208" cy="432" rx="70" ry="30"/><ellipse cx="150" cy="462" rx="52" ry="23"/>
    </g>
    <g fill="#3c7a5f" opacity="0.85">
      <ellipse cx="92" cy="492" rx="40" ry="17"/><ellipse cx="276" cy="462" rx="44" ry="18"/>
      <ellipse cx="200" cy="424" rx="50" ry="20"/>
    </g>
  </g>

  <!-- low tea table with tray, teapot and the three painted bowls -->
  <g id="teaTableArt">
    <rect x="398" y="652" width="372" height="20" rx="4" fill="#3a2a1c"/>
    <rect x="420" y="672" width="18" height="44" fill="#2c1f14"/><rect x="730" y="672" width="18" height="44" fill="#2c1f14"/>
    <rect x="430" y="632" width="308" height="22" rx="6" fill="#5a3d24"/>
    <rect x="430" y="632" width="308" height="7" rx="3" fill="#c9a227" opacity="0.55"/>
    <!-- teapot -->
    <g>
      <ellipse cx="505" cy="612" rx="46" ry="30" fill="#1a1a22"/>
      <path d="M462 604 Q 430 592 424 566 Q 448 574 466 590 Z" fill="#1a1a22"/>
      <path d="M548 596 Q 582 580 578 548" fill="none" stroke="#1a1a22" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="505" cy="586" rx="20" ry="7" fill="#2c2c38"/>
      <circle cx="505" cy="580" r="6" fill="#c9a227"/>
      <path class="steam" d="M492 566 q -8 -22 2 -38 q 10 -16 2 -34" fill="none" stroke="#f2e8d5" stroke-width="4" stroke-linecap="round" opacity="0.75"/>
      <path class="steam steam-b" d="M518 566 q 8 -22 -2 -38 q -10 -16 -2 -34" fill="none" stroke="#f2e8d5" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
    </g>
    ${bowl(600, 622, 5, '#e8a7b8')}
    ${bowl(672, 622, 2, '#f2e8d5')}
    ${bowl(738, 622, 6, '#c73e2e')}
    <!-- bamboo whisk -->
    <g transform="translate(452 626) rotate(-18)">
      <rect x="-4" y="-34" width="8" height="30" fill="#c9a86a"/>
      <path d="M-13 16 Q -12 -8 0 -6 Q 12 -8 13 16 Q 0 8 -13 16Z" fill="#e3cd9c" stroke="#a8894e" stroke-width="2"/>
    </g>
  </g>

  <!-- tea cabinet with rotary dial -->
  <g id="cabinetArt">
    <rect x="776" y="428" width="158" height="252" rx="8" fill="#22161c"/>
    <rect x="776" y="428" width="158" height="252" rx="8" fill="none" stroke="#c73e2e" stroke-width="4"/>
    <rect x="792" y="446" width="126" height="60" fill="#2e1e28" stroke="#c9a227" stroke-width="2"/>
    <g font-family="Georgia,serif" fill="#e3cd9c" text-anchor="middle">
      <text x="822" y="486" font-size="24">茶</text><text x="855" y="486" font-size="24">道</text><text x="888" y="486" font-size="24">一</text>
    </g>
    <circle cx="855" cy="582" r="56" fill="#16283f" stroke="#c9a227" stroke-width="5"/>
    <circle cx="855" cy="582" r="38" fill="none" stroke="#f2e8d5" stroke-width="2" opacity="0.6"/>
    <g id="cabinetDialNums" font-family="Georgia,serif" font-size="17" fill="#f2e8d5" text-anchor="middle"></g>
    <circle cx="855" cy="582" r="13" fill="#c73e2e"/>
    <path d="M855 540 L848 522 L862 522 Z" fill="#c9a227"/>
    <rect x="818" y="654" width="74" height="10" rx="5" fill="#c9a227"/>
  </g>

  <!-- dawn garden behind the door -->
  <g clip-path="url(#doorClip)">
    <rect x="1006" y="128" width="238" height="592" fill="url(#dawnGrad)"/>
    <circle cx="1125" cy="560" r="74" fill="#fff3d6"/>
    <g fill="#7a3b2e">
      <rect x="1052" y="330" width="146" height="16" rx="4"/>
      <path d="M1040 330 Q 1125 306 1210 330 L 1202 344 Q 1125 324 1048 344 Z"/>
      <rect x="1072" y="346" width="15" height="220"/><rect x="1163" y="346" width="15" height="220"/>
      <rect x="1064" y="392" width="122" height="12"/>
    </g>
    <path d="M1006 720 L1050 620 L1125 668 L1200 612 L1244 720 Z" fill="#5d5133"/>
    <ellipse cx="1085" cy="688" rx="42" ry="15" fill="#8a7a4e"/><ellipse cx="1175" cy="700" rx="52" ry="17" fill="#77683f"/>
  </g>

  <!-- sliding door with three locks -->
  <g id="doorGroup">
    <rect x="1006" y="128" width="238" height="592" fill="#e9dcbc"/>
    <g stroke="#3a2a1c" stroke-width="7">
      <rect x="1006" y="128" width="238" height="592" fill="none"/>
      <path d="M1006 276 H1244 M1006 424 H1244 M1006 572 H1244 M1125 128 V720" fill="none"/>
    </g>
    <circle cx="1125" cy="352" r="54" fill="#274b73"/>
    <circle cx="1125" cy="352" r="54" fill="url(#seigaiha)"/>
    <circle cx="1125" cy="352" r="54" fill="none" stroke="#c73e2e" stroke-width="5"/>
    <rect id="boltBar" x="1006" y="452" width="238" height="26" fill="#274b73"/>
    <rect id="boltBarTrim" x="1006" y="452" width="238" height="6" fill="#c9a227"/>
    <circle cx="1042" cy="540" r="17" fill="#3a2a1c"/>
    <circle cx="1042" cy="540" r="8" fill="#c9a227"/>
  </g>
  <rect x="996" y="118" width="258" height="612" fill="none" stroke="#0f1c2e" stroke-width="6"/>

  <!-- fuse box + keypad + deadbolt plate beside the door -->
  <g id="fuseArt">
    <rect x="928" y="300" width="62" height="92" rx="8" fill="#20344d" stroke="#c9a227" stroke-width="3"/>
    <text x="959" y="324" text-anchor="middle" font-size="13" fill="#f2e8d5" font-family="Georgia,serif" letter-spacing="2">FUSE</text>
    <rect id="fuseSlot" x="945" y="334" width="28" height="34" rx="4" fill="#0f1c2e"/>
    <circle id="fuseLight" cx="959" cy="382" r="6" fill="#c73e2e"/>
  </g>
  <g id="keypadArt">
    <rect x="928" y="412" width="62" height="96" rx="8" fill="#20344d" stroke="#c9a227" stroke-width="3"/>
    <circle id="keypadLight" cx="959" cy="432" r="6" fill="#c73e2e"/>
    <g fill="#e3cd9c">
      ${[0,1,2].map(r => [0,1,2].map(c => `<circle cx="${944 + c * 15}" cy="${452 + r * 16}" r="5"/>`).join('')).join('')}
    </g>
  </g>
  <g id="deadArt">
    <rect x="1022" y="512" width="44" height="56" rx="8" fill="#20344d" stroke="#c9a227" stroke-width="3"/>
    <circle cx="1044" cy="534" r="9" fill="#0f1c2e"/>
    <rect x="1040" y="534" width="8" height="16" fill="#0f1c2e"/>
    <circle id="deadLight" cx="1044" cy="582" r="6" fill="#c73e2e"/>
  </g>

  ${petals(rand, 16)}
  <rect width="1280" height="800" filter="url(#grain)" opacity="0.07" pointer-events="none"/>
  <rect width="1280" height="800" fill="none" stroke="#0a1420" stroke-width="26" opacity="0.55" pointer-events="none"/>
</svg>`;
}

export function paintCabinetDial(svgRoot) {
  const g = svgRoot.querySelector('#cabinetDialNums');
  if (!g) return;
  let out = '';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    out += `<text x="${(855 + Math.cos(a) * 46).toFixed(1)}" y="${(582 + Math.sin(a) * 46 + 6).toFixed(1)}">${i}</text>`;
  }
  g.innerHTML = out;
}
