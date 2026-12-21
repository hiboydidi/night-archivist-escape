// The archive room, hand-coded as layered SVG. One frame, everything the
// puzzles need is visible in plain sight: brass-banded books, the watering
// chart on the plant pot, a stopped clock, a safe, a fuse box and a door
// with three locks. Generated rows (book spines, rain, stars, dust) use a
// fixed seed so the room renders identically on every load.

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const BOOK_COLORS = ['#7a3b2e', '#2e5a6b', '#8a6a34', '#4a6741', '#5d3a6e', '#93502f',
  '#31556e', '#7d2f3f', '#6e5a2e', '#3f6b5a', '#54426e', '#8c4a3a', '#2f4a5e', '#77683a'];

function bookRow(rand, x, yBase, width, brassAt = {}) {
  let out = '', xCursor = x, i = 0;
  while (xCursor < x + width - 14) {
    const w = 15 + rand() * 13, h = 62 + rand() * 26;
    const brass = brassAt[i];
    const color = brass ? '#274b57' : BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
    const lean = rand() < 0.06 ? ` transform="rotate(-7 ${xCursor + w / 2} ${yBase})"` : '';
    out += `<g${lean}><rect x="${xCursor.toFixed(1)}" y="${(yBase - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2.5" fill="${color}"/>`;
    out += `<rect x="${xCursor.toFixed(1)}" y="${(yBase - h).toFixed(1)}" width="3" height="${h.toFixed(1)}" fill="rgba(255,255,255,.13)"/>`;
    if (brass) {
      out += `<rect x="${xCursor.toFixed(1)}" y="${(yBase - h + 9).toFixed(1)}" width="${w.toFixed(1)}" height="5" fill="#e8c87a"/>`;
      out += `<rect x="${xCursor.toFixed(1)}" y="${(yBase - 14).toFixed(1)}" width="${w.toFixed(1)}" height="5" fill="#e8c87a"/>`;
      out += `<text x="${(xCursor + w / 2).toFixed(1)}" y="${(yBase - h / 2 + 6).toFixed(1)}" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="bold" fill="#ffd97a">${brass}</text>`;
    } else if (rand() < 0.75) {
      const bandY = yBase - h + 8 + rand() * 10;
      out += `<rect x="${(xCursor + 2).toFixed(1)}" y="${bandY.toFixed(1)}" width="${(w - 4).toFixed(1)}" height="2.4" fill="rgba(232,200,122,.55)"/>`;
      out += `<rect x="${(xCursor + 2).toFixed(1)}" y="${(yBase - 12).toFixed(1)}" width="${(w - 4).toFixed(1)}" height="2.4" fill="rgba(232,200,122,.4)"/>`;
    }
    out += '</g>';
    xCursor += w + 1.6; i++;
  }
  return out;
}

function rainAndStars(rand) {
  let stars = '', rain = '';
  for (let i = 0; i < 42; i++) {
    const cx = 86 + rand() * 196, cy = 96 + rand() * 300, r = 0.8 + rand() * 1.5;
    stars += `<circle class="star" cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(1)}" fill="#eaf4ff" style="animation-delay:${(rand() * 2.8).toFixed(2)}s"/>`;
  }
  for (let i = 0; i < 46; i++) {
    const x = 82 + rand() * 210, y = 92 + rand() * 330, len = 13 + rand() * 17;
    rain += `<line class="rain-line" x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x - 4).toFixed(0)}" y2="${(y + len).toFixed(0)}" stroke="rgba(190,225,255,.5)" stroke-width="1.6" stroke-linecap="round" style="animation-delay:${(rand() * 0.85).toFixed(2)}s;animation-duration:${(0.65 + rand() * 0.5).toFixed(2)}s"/>`;
  }
  return { stars, rain };
}

function dustMotes(rand) {
  let out = '';
  for (let i = 0; i < 26; i++) {
    const cx = 330 + rand() * 560, cy = 130 + rand() * 380;
    out += `<circle class="dust" cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${(1 + rand() * 1.8).toFixed(1)}" fill="#ffe9b8" style="animation-delay:${(rand() * 8).toFixed(1)}s;animation-duration:${(7 + rand() * 6).toFixed(1)}s"/>`;
  }
  return out;
}

function hotspot(id, label, x, y, w, h, rx = 14) {
  return `<g class="hotspot" data-hotspot="${id}" tabindex="0" role="button" aria-label="${label}">
    <rect class="halo" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(0,0,0,0)"/>
  </g>`;
}

export function buildScene() {
  const rand = rng(20261222);
  const { stars, rain } = rainAndStars(rand);
  const shelfRows = [
    bookRow(rand, 352, 238, 228, { 3: '2', 9: '7' }),
    bookRow(rand, 352, 336, 228, { 5: '4', 11: '1' }),
    bookRow(rand, 352, 434, 228),
    bookRow(rand, 352, 532, 228),
  ];
  let floorBoards = '';
  for (let i = 0; i < 9; i++) {
    const y = 566 + i * 19;
    floorBoards += `<line x1="0" y1="${y}" x2="1280" y2="${y}" stroke="rgba(0,0,0,.28)" stroke-width="2"/>`;
  }
  for (let i = 0; i < 14; i++) {
    const x = i * 98 - 30;
    floorBoards += `<line x1="${x}" y1="556" x2="${x - 46}" y2="720" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`;
  }

  return `
<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img"
     aria-label="A moonlit archive room: arched window, tall bookshelf, desk with a brass lamp, a safe, a sleeping cat and a heavy locked door.">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#17505e"/><stop offset=".55" stop-color="#0f3d4a"/>
      <stop offset="1" stop-color="#0a2e3a"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a4030"/><stop offset="1" stop-color="#33231a"/>
    </linearGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1e3e"/><stop offset=".7" stop-color="#16355e"/>
      <stop offset="1" stop-color="#1d4470"/>
    </linearGradient>
    <radialGradient id="lampHalo" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffd97a" stop-opacity=".85"/>
      <stop offset=".45" stop-color="#ffb85c" stop-opacity=".34"/>
      <stop offset="1" stop-color="#ffb85c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffdf9a" stop-opacity=".4"/>
      <stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#eaf2ff" stop-opacity=".8"/>
      <stop offset="1" stop-color="#eaf2ff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="woodDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6b4a2f"/><stop offset="1" stop-color="#45301e"/>
    </linearGradient>
    <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5d3f27"/><stop offset=".5" stop-color="#75522f"/>
      <stop offset="1" stop-color="#4c331e"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8c87a"/><stop offset="1" stop-color="#9a742f"/>
    </linearGradient>
    <linearGradient id="dawn" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff3cf"/><stop offset=".55" stop-color="#ffd9a0" stop-opacity=".75"/>
      <stop offset="1" stop-color="#ffb37a" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="vignette" cx=".5" cy=".44" r=".78">
      <stop offset=".58" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".46"/>
    </radialGradient>
    <clipPath id="windowClip">
      <path d="M92 452 L92 196 Q92 92 184 92 Q276 92 276 196 L276 452 Z"/>
    </clipPath>
  </defs>

  <!-- walls & floor -->
  <rect x="0" y="0" width="1280" height="560" fill="url(#wall)"/>
  <rect x="0" y="0" width="1280" height="26" fill="rgba(0,0,0,.32)"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${36 + i * 212}" y="44" width="168" height="430" rx="6" fill="none" stroke="rgba(255,255,255,.055)" stroke-width="3"/>`).join('')}
  <rect x="0" y="516" width="1280" height="44" fill="#0b2c36"/>
  <rect x="0" y="516" width="1280" height="5" fill="rgba(232,200,122,.28)"/>
  <rect x="0" y="556" width="1280" height="164" fill="url(#floor)"/>
  ${floorBoards}
  <ellipse cx="640" cy="648" rx="430" ry="62" fill="#5d2f35"/>
  <ellipse cx="640" cy="648" rx="392" ry="52" fill="none" stroke="#c9a254" stroke-width="3" stroke-dasharray="10 7" opacity=".65"/>
  <ellipse cx="640" cy="648" rx="330" ry="40" fill="#6b3940"/>
  <ellipse cx="640" cy="648" rx="330" ry="40" fill="none" stroke="rgba(232,200,122,.4)" stroke-width="2"/>

  <!-- arched window, moon, rain -->
  <g>
    <path d="M80 464 L80 196 Q80 80 184 80 Q288 80 288 196 L288 464 Z" fill="#3a2a1a"/>
    <g clip-path="url(#windowClip)">
      <rect x="80" y="80" width="208" height="384" fill="url(#nightSky)"/>
      ${stars}
      <circle cx="222" cy="158" r="74" fill="url(#moonGlow)"/>
      <circle cx="222" cy="158" r="34" fill="#f4ecd2"/>
      <circle cx="210" cy="148" r="7" fill="#ddd2ae"/><circle cx="234" cy="170" r="5" fill="#e2d6b4"/>
      <circle cx="226" cy="140" r="4" fill="#e2d6b4"/>
      <path d="M80 452 L128 392 L168 428 L214 380 L252 420 L288 392 L288 464 L80 464 Z" fill="#0a2036" opacity=".9"/>
      ${rain}
      <polygon points="96,452 196,120 238,120 150,452" fill="rgba(220,240,255,.07)"/>
    </g>
    <path d="M92 452 L92 196 Q92 92 184 92 Q276 92 276 196 L276 452" fill="none" stroke="#57402a" stroke-width="7"/>
    <line x1="184" y1="92" x2="184" y2="452" stroke="#57402a" stroke-width="6"/>
    <line x1="92" y1="272" x2="276" y2="272" stroke="#57402a" stroke-width="6"/>
    <line x1="92" y1="366" x2="276" y2="366" stroke="#57402a" stroke-width="5"/>
    <rect x="66" y="458" width="236" height="14" rx="4" fill="#4a3520"/>
    <path d="M66 96 Q44 280 62 470 L96 470 Q82 280 96 110 Z" fill="#274b57"/>
    <path d="M302 96 Q324 280 306 470 L272 470 Q286 280 272 110 Z" fill="#274b57"/>
    <path d="M66 96 Q44 280 62 470" fill="none" stroke="rgba(232,200,122,.5)" stroke-width="3"/>
    <path d="M302 96 Q324 280 306 470" fill="none" stroke="rgba(232,200,122,.5)" stroke-width="3"/>
    <polygon points="92,452 276,452 430,640 180,640" fill="rgba(190,220,255,.055)"/>
  </g>

  <!-- framed star chart -->
  <g>
    <rect x="640" y="86" width="128" height="96" rx="4" fill="#2c1e10"/>
    <rect x="648" y="94" width="112" height="80" fill="#12283e"/>
    <circle cx="704" cy="134" r="26" fill="none" stroke="#c9a254" stroke-width="1.6"/>
    <circle cx="704" cy="134" r="15" fill="none" stroke="#7fa8c9" stroke-width="1.2"/>
    <path d="M664 160 L688 128 L712 142 L736 112" fill="none" stroke="#e8c87a" stroke-width="1.6"/>
    ${[[664, 160], [688, 128], [712, 142], [736, 112], [676, 108], [728, 158]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#ffe9b8"/>`).join('')}
  </g>

  <!-- wall clock, stopped at 11:47 -->
  <g id="clockArt">
    <circle cx="838" cy="150" r="56" fill="#3a2a1a"/>
    <circle cx="838" cy="150" r="48" fill="#f1e4c4"/>
    <circle cx="838" cy="150" r="48" fill="none" stroke="#c9a254" stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = i * Math.PI / 6, x1 = 838 + Math.sin(a) * 40, y1 = 150 - Math.cos(a) * 40;
      const x2 = 838 + Math.sin(a) * 45, y2 = 150 - Math.cos(a) * 45;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#5a4632" stroke-width="${i % 3 === 0 ? 3.4 : 1.8}"/>`;
    }).join('')}
    <text x="838" y="122" text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#5a4632">XII</text>
    <line x1="838" y1="150" x2="830" y2="122" stroke="#33241a" stroke-width="6" stroke-linecap="round"/>
    <line x1="838" y1="150" x2="866" y2="172" stroke="#33241a" stroke-width="4.4" stroke-linecap="round"/>
    <g transform="translate(838 150)"><g class="second-hand">
      <line x1="0" y1="10" x2="0" y2="-40" stroke="#b04a3a" stroke-width="2"/>
    </g></g>
    <circle cx="838" cy="150" r="5" fill="url(#brass)"/>
    <path d="M812 196 Q838 214 864 196 L858 232 Q838 244 818 232 Z" fill="#3a2a1a"/>
    <circle cx="838" cy="226" r="10" fill="url(#brass)"/>
  </g>

  <!-- bookshelf -->
  <g id="shelfArt">
    <rect x="336" y="108" width="262" height="452" rx="6" fill="#2e2013"/>
    <rect x="346" y="118" width="242" height="432" fill="#1d1409"/>
    ${shelfRows.map((row, i) => `${row}<rect x="346" y="${238 + i * 98}" width="242" height="10" fill="url(#woodDark)"/>`).join('')}
    <rect x="336" y="108" width="262" height="16" rx="5" fill="#4a3520"/>
    <circle cx="467" cy="100" r="13" fill="url(#brass)"/>
    <path d="M467 87 L467 74 M456 80 L478 80" stroke="#c9a254" stroke-width="3"/>
    <g opacity=".92">
      <rect x="512" y="452" width="52" height="66" rx="4" fill="#274b57" transform="rotate(4 538 485)"/>
      <circle cx="538" cy="478" r="14" fill="none" stroke="#e8c87a" stroke-width="2"/>
      <path d="M530 492 L538 466 L546 492" fill="none" stroke="#e8c87a" stroke-width="2"/>
    </g>
  </g>

  <!-- desk, lamp, papers, drawer -->
  <g id="deskArt">
    <ellipse cx="500" cy="612" rx="250" ry="20" fill="rgba(0,0,0,.4)"/>
    <rect x="286" y="486" width="430" height="20" rx="5" fill="url(#woodDark)"/>
    <rect x="286" y="486" width="430" height="6" rx="3" fill="rgba(255,230,180,.22)"/>
    <rect x="306" y="506" width="150" height="96" fill="#3d2a19"/>
    <g id="drawerFront">
      <rect x="316" y="516" width="130" height="52" rx="5" fill="#54391f" stroke="#2c1e10" stroke-width="2"/>
      <rect x="326" y="525" width="110" height="34" rx="4" fill="none" stroke="rgba(232,200,122,.4)" stroke-width="2"/>
      <circle cx="381" cy="542" r="7" fill="url(#brass)"/>
    </g>
    <rect x="316" y="576" width="130" height="18" rx="4" fill="#33241a"/>
    <rect x="668" y="506" width="26" height="100" fill="#33241a"/>
    <rect x="306" y="600" width="150" height="10" fill="#241812"/>
    <!-- papers -->
    <g id="papersArt">
      <rect x="348" y="452" width="118" height="40" rx="3" fill="#e9dcbc" transform="rotate(-4 407 472)"/>
      <rect x="362" y="446" width="118" height="40" rx="3" fill="#f4ecd2" transform="rotate(3 421 466)"/>
      ${[0, 1, 2, 3].map(i => `<line x1="376" y1="${456 + i * 8}" x2="${448 - i * 14}" y2="${458 + i * 8}" stroke="#8a7a5c" stroke-width="2.4" stroke-linecap="round"/>`).join('')}
      <circle cx="462" cy="478" r="9" fill="none" stroke="#b04a3a" stroke-width="2.4" opacity=".8"/>
      <g id="openerOnDesk">
        <path d="M486 484 L534 462 L540 468 L498 490 Q488 492 486 484Z" fill="url(#brass)"/>
        <circle cx="492" cy="486" r="4" fill="#6b4f22"/>
      </g>
    </g>
    <!-- inkwell, quill, teacup, globe -->
    <rect x="556" y="466" width="26" height="20" rx="4" fill="#12283e"/>
    <path d="M570 468 Q596 430 612 434 Q600 462 576 472Z" fill="#e9e2d2"/>
    <path d="M570 468 Q592 448 608 438" fill="none" stroke="#b8ac92" stroke-width="2"/>
    <g>
      <ellipse cx="330" cy="484" rx="20" ry="5" fill="#d8cbb0"/>
      <path d="M314 466 L346 466 L342 484 L318 484Z" fill="#e8eef2"/>
      <path d="M346 470 Q358 472 346 480" fill="none" stroke="#e8eef2" stroke-width="3.4"/>
      <path d="M324 458 Q320 448 325 440 M336 458 Q332 448 337 440" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <g>
      <circle cx="640" cy="452" r="27" fill="#2e6b7a"/>
      <path d="M622 438 Q640 428 652 442 Q644 456 626 452Z M632 468 Q648 462 656 472 Q644 482 634 476Z" fill="#c9b078"/>
      <path d="M613 452 A27 27 0 0 1 667 452" fill="none" stroke="#c9a254" stroke-width="3"/>
      <rect x="634" y="478" width="12" height="9" fill="#6b4a2f"/>
    </g>
    <!-- brass lamp -->
    <polygon class="lamp-glow" points="668,398 756,398 812,560 612,560" fill="url(#lampCone)"/>
    <circle class="lamp-glow" cx="712" cy="412" r="118" fill="url(#lampHalo)"/>
    <ellipse cx="712" cy="490" rx="34" ry="8" fill="#6b4f22"/>
    <path d="M712 488 Q700 446 712 420" fill="none" stroke="url(#brass)" stroke-width="7" stroke-linecap="round"/>
    <path d="M676 420 L748 420 L730 376 L694 376Z" fill="#1f5a4a"/>
    <path d="M676 420 L748 420 L744 408 L680 408Z" fill="#ffd97a" opacity=".9"/>
    <ellipse cx="712" cy="421" rx="36" ry="6" fill="#ffe9a8"/>
  </g>

  <!-- plant with watering chart -->
  <g id="plantArt">
    <ellipse cx="176" cy="632" rx="72" ry="13" fill="rgba(0,0,0,.42)"/>
    <path d="M138 556 L214 556 L202 628 L150 628Z" fill="#9a5138"/>
    <rect x="132" y="544" width="88" height="18" rx="5" fill="#b06040"/>
    <path d="M176 548 Q150 496 108 478 Q150 470 170 512 Q168 462 140 428 Q178 448 180 504 Q196 452 232 434 Q214 486 190 516 Q224 492 252 500 Q218 532 186 540Z" fill="#2f6b4a"/>
    <path d="M176 548 Q160 500 128 484 M180 520 Q196 478 224 452 M182 536 Q212 514 238 508" fill="none" stroke="#57a06e" stroke-width="3.4" stroke-linecap="round"/>
    <g transform="rotate(-5 176 592)">
      <rect x="146" y="570" width="62" height="44" rx="4" fill="#f1e4c4"/>
      <text x="177" y="584" text-anchor="middle" font-family="Georgia,serif" font-size="9.5" fill="#5a4632">WATERING</text>
      <text x="177" y="598" text-anchor="middle" font-family="Georgia,serif" font-size="11.5" font-weight="bold" fill="#274b57">M3 · W1 · F4</text>
      <text x="177" y="610" text-anchor="middle" font-family="Georgia,serif" font-size="8.5" fill="#8a7a5c">cups, no more</text>
    </g>
  </g>

  <!-- safe -->
  <g id="safeArt">
    <ellipse cx="782" cy="612" rx="86" ry="14" fill="rgba(0,0,0,.45)"/>
    <rect x="712" y="438" width="140" height="168" rx="12" fill="#22333c"/>
    <rect x="712" y="438" width="140" height="168" rx="12" fill="none" stroke="#42565f" stroke-width="3"/>
    <rect x="726" y="452" width="112" height="140" rx="9" fill="#101d24"/>
    <g id="safeContents" opacity="0">
      <rect x="734" y="520" width="96" height="8" fill="#2c3e47"/>
      <circle cx="756" cy="498" r="13" fill="none" stroke="#e8c87a" stroke-width="5"/>
      <line x1="766" y1="508" x2="792" y2="520" stroke="#e8c87a" stroke-width="6" stroke-linecap="round"/>
      <line x1="784" y1="512" x2="784" y2="524" stroke="#e8c87a" stroke-width="5"/>
      <rect x="800" y="486" width="16" height="34" rx="5" fill="#cfe8e2"/>
      <rect x="800" y="486" width="16" height="9" fill="#9a742f"/><rect x="800" y="511" width="16" height="9" fill="#9a742f"/>
      <path d="M808 495 L808 511" stroke="#ff9a5c" stroke-width="3"/>
    </g>
    <g id="safeDoor">
      <rect x="726" y="452" width="112" height="140" rx="9" fill="#2b404b"/>
      <rect x="726" y="452" width="112" height="140" rx="9" fill="none" stroke="#546b75" stroke-width="2.4"/>
      <circle cx="782" cy="508" r="34" fill="#18262e" stroke="url(#brass)" stroke-width="5"/>
      ${Array.from({ length: 10 }, (_, i) => {
        const a = i * Math.PI / 5;
        return `<text x="${(782 + Math.sin(a) * 25).toFixed(1)}" y="${(512 - Math.cos(a) * 25).toFixed(1)}" text-anchor="middle" font-size="11" font-family="Georgia,serif" fill="#cfe0d8">${i}</text>`;
      }).join('')}
      <circle cx="782" cy="508" r="9" fill="url(#brass)"/>
      <path d="M782 508 L782 482" stroke="#ffe9b8" stroke-width="3.4" stroke-linecap="round"/>
      <rect x="768" y="556" width="28" height="10" rx="5" fill="url(#brass)"/>
      <circle cx="740" cy="466" r="4" fill="#546b75"/><circle cx="824" cy="466" r="4" fill="#546b75"/>
      <circle cx="740" cy="578" r="4" fill="#546b75"/><circle cx="824" cy="578" r="4" fill="#546b75"/>
    </g>
    <rect x="712" y="414" width="140" height="20" rx="10" fill="rgba(6,22,28,.78)"/><text x="782" y="429" text-anchor="middle" font-family="Georgia,serif" font-size="12.5" letter-spacing="3" fill="#cfe0d8">ARCHIVE SAFE</text>
  </g>

  <!-- sleeping cat on the rug -->
  <g id="catArt" transform="translate(498 604)">
    <ellipse cx="0" cy="26" rx="86" ry="14" fill="rgba(0,0,0,.35)"/>
    <g class="cat-body">
      <path d="M-72 18 Q-78 -22 -30 -32 Q34 -42 66 -14 Q84 4 70 20 Q30 34 -30 30 Q-64 28 -72 18Z" fill="#3d3a4a"/>
      <path d="M-58 -8 Q-30 -24 8 -24 M-62 6 Q-24 -10 30 -10" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="5" stroke-linecap="round"/>
      <circle cx="58" cy="-12" r="27" fill="#454256"/>
      <path d="M40 -32 L44 -52 L58 -38Z M66 -38 L80 -52 L82 -30Z" fill="#454256"/>
      <path d="M45 -36 L47 -46 L54 -38Z M70 -39 L78 -47 L79 -34Z" fill="#c98a94"/>
      <path d="M46 -12 Q52 -8 58 -12 M66 -12 Q72 -8 78 -12" fill="none" stroke="#191722" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 -2 Q63 1 66 -2" fill="none" stroke="#c98a94" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="30" cy="24" rx="20" ry="8" fill="#35323f"/>
      <path d="M18 22 L18 28 M30 21 L30 28 M42 22 L42 28" stroke="rgba(255,255,255,.2)" stroke-width="2"/>
    </g>
    <g transform="translate(-66 14)"><g class="cat-tail">
      <path d="M0 0 Q-44 6 -58 -18" fill="none" stroke="#3d3a4a" stroke-width="13" stroke-linecap="round"/>
      <path d="M-52 -12 Q-56 -16 -58 -18" fill="none" stroke="#e8e2d2" stroke-width="13" stroke-linecap="round"/>
    </g></g>
    <text x="96" y="-44" font-family="Georgia,serif" font-style="italic" font-size="19" fill="rgba(220,235,255,.75)">z</text>
    <text x="110" y="-62" font-family="Georgia,serif" font-style="italic" font-size="25" fill="rgba(220,235,255,.55)">z</text>
    <text x="128" y="-86" font-family="Georgia,serif" font-style="italic" font-size="32" fill="rgba(220,235,255,.38)">z</text>
  </g>

  <!-- fuse box -->
  <g id="fuseArt">
    <rect x="884" y="252" width="66" height="104" rx="8" fill="#31424c"/>
    <rect x="884" y="252" width="66" height="104" rx="8" fill="none" stroke="#5a707c" stroke-width="2.4"/>
    <text x="917" y="272" text-anchor="middle" font-size="10.5" letter-spacing="1.6" fill="#cfe0d8">FUSE</text>
    <rect x="902" y="282" width="30" height="46" rx="6" fill="#101d24"/>
    <g id="fuseInserted" opacity="0">
      <rect x="908" y="288" width="18" height="34" rx="5" fill="#cfe8e2"/>
      <rect x="908" y="288" width="18" height="8" fill="#9a742f"/><rect x="908" y="314" width="18" height="8" fill="#9a742f"/>
      <path d="M917 296 L917 314" stroke="#ffb85c" stroke-width="3"/>
    </g>
    <circle id="boltLight" cx="917" cy="342" r="6" fill="#ff7a5c"/>
    <path d="M884 300 Q862 330 866 380" fill="none" stroke="#1c2b33" stroke-width="6"/>
  </g>

  <!-- the door and its three locks -->
  <g id="doorArt">
    <polygon id="dawnSpill" points="972,150 1188,150 1280,720 760,720" fill="url(#dawn)"/>
    <rect x="958" y="128" width="232" height="520" rx="8" fill="#2c1e10"/>
    <rect x="968" y="138" width="212" height="500" fill="#160f08"/>
    <g id="dawnDoor">
      <rect x="968" y="138" width="212" height="500" fill="#ffe9bb"/>
      <rect x="968" y="138" width="212" height="500" fill="url(#dawn)"/>
      <circle cx="1074" cy="470" r="86" fill="#fff6d8" opacity=".85"/>
      <circle cx="1074" cy="470" r="46" fill="#fffdf2"/>
      <path d="M968 560 Q1030 500 1090 548 Q1140 512 1180 544 L1180 638 L968 638Z" fill="#c97e4a" opacity=".8"/>
      <path d="M968 600 Q1050 548 1180 596 L1180 638 L968 638Z" fill="#8a5636"/>
      <path d="M1018 300 q10 -9 20 0 q10 -9 20 0 M1096 252 q8 -7 16 0 q8 -7 16 0" fill="none" stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g id="doorLeaf">
      <rect x="972" y="142" width="204" height="496" rx="5" fill="url(#doorWood)"/>
      ${[0, 1, 2].map(i => `<rect x="996" y="${176 + i * 142}" width="156" height="112" rx="7" fill="none" stroke="rgba(0,0,0,.42)" stroke-width="5"/>
        <rect x="1004" y="${184 + i * 142}" width="140" height="96" rx="6" fill="rgba(255,225,170,.06)"/>`).join('')}
      <circle cx="1074" cy="226" r="34" fill="none" stroke="rgba(232,200,122,.65)" stroke-width="3"/>
      <path d="M1052 244 Q1074 206 1096 244 Q1074 232 1052 244Z" fill="rgba(232,200,122,.5)"/>
      <rect id="boltBar" x="972" y="330" width="204" height="17" fill="#546b75"/>
      <rect x="972" y="330" width="204" height="5" fill="rgba(255,255,255,.28)"/>
      <circle cx="1140" cy="406" r="17" fill="url(#brass)"/>
      <circle cx="1140" cy="406" r="8" fill="#6b4f22"/>
      <g id="deadbolt">
        <rect x="1112" y="448" width="46" height="34" rx="7" fill="#31424c" stroke="#c9a254" stroke-width="2.4"/>
        <circle cx="1135" cy="461" r="7" fill="#0d1a20"/>
        <rect x="1132" y="461" width="6" height="12" rx="3" fill="#0d1a20"/>
      </g>
      <circle id="deadLight" cx="1135" cy="494" r="6" fill="#ff7a5c"/>
    </g>
    <!-- keypad beside the door -->
    <g id="keypadArt">
      <rect x="894" y="392" width="54" height="84" rx="9" fill="#1c2b33" stroke="#546b75" stroke-width="2.4"/>
      <rect x="902" y="401" width="38" height="17" rx="4" fill="#0a2e22"/>
      <circle id="keypadLight" cx="921" cy="409" r="5" fill="#ff7a5c"/>
      ${[0, 1, 2].map(r => [0, 1, 2].map(c =>
        `<circle cx="${908 + c * 13}" cy="${432 + r * 14}" r="4.6" fill="url(#brass)"/>`).join('')).join('')}
    </g>
  </g>

  ${dustMotes(rand)}
  <rect x="0" y="0" width="1280" height="720" fill="url(#vignette)" pointer-events="none"/>

  <!-- hotspots -->
  ${hotspot('window', 'Examine the window', 78, 84, 212, 386)}
  ${hotspot('plant', 'Examine the plant and its watering chart', 96, 420, 168, 216)}
  ${hotspot('bookshelf', 'Examine the bookshelf', 338, 112, 258, 444)}
  ${hotspot('papers', 'Examine the papers on the desk', 336, 436, 216, 62)}
  ${hotspot('drawer', 'Try the desk drawer', 310, 510, 142, 66)}
  ${hotspot('lamp', 'Examine the brass lamp', 660, 366, 104, 128)}
  ${hotspot('clock', 'Examine the stopped clock', 776, 88, 124, 156)}
  ${hotspot('safe', 'Examine the safe', 706, 430, 152, 182)}
  ${hotspot('cat', 'Pet the sleeping cat', 496, 566, 252, 96)}
  ${hotspot('fusebox', 'Examine the fuse box', 878, 246, 78, 116)}
  ${hotspot('keypad', 'Use the door keypad', 888, 386, 66, 96)}
  ${hotspot('door', 'Try the archive door', 968, 138, 214, 504)}
</svg>`;
}
