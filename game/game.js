// The Clockwork Conservatory — game logic.
// Puzzle chain, all clues hidden in plain sight in the one glasshouse:
//   fountain (star lens) -> telescope + star chart -> constellations
//     Lyra 5, Cygnus 2, Aquila 8, Pegasus 3 -> gate keypad 5283 (lock 1)
//   bloom labels Moonflower 4, Jasmine 7, Orchid 2 -> seed cabinet dial
//     4-7-2 -> brass key + crank handle
//   crank winds the orrery -> irrigation pipes wake -> bolt (lock 2)
//   brass key -> deadbolt (lock 3) -> gate opens onto the dawn garden.

import { buildScene } from './scene.js';
import { ConservatoryAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const sceneEl = $('scene');
const audio = new ConservatoryAudio();

const KEYPAD_CODE = '5283';
const DIAL_CODE = [4, 7, 2];

const ITEMS = {
  lens: { name: 'Star lens', icon: '◎', blurb: 'A polished brass-rimmed lens, fished from the fountain. It belongs on the telescope.' },
  note: { name: 'Star chart', icon: '✦', blurb: 'The four watchers, in order: <b>Lyra · Cygnus · Aquila · Pegasus</b>. Count their bright stars.' },
  key: { name: 'Brass key', icon: '⚷', blurb: 'Heavy, warm from the cabinet, cut like a leaf. The deadbolt will know it.' },
  crank: { name: 'Crank handle', icon: '⚙', blurb: 'A squared socket and a wooden grip. Something in here wants winding.' },
};

let state;
let timerId = null;
let typeTimer = null;

function freshState() {
  return {
    started: false, escaped: false, seconds: 0, hints: 0,
    inventory: [], keypadOpen: false, boltOpen: false, deadOpen: false,
    cabinetOpen: false, wound: false, sawChart: false, sawPots: false,
  };
}
state = freshState();

/* ---------------- examine panel + objective ---------------- */

function examine(title, html) {
  $('examineTitle').textContent = title;
  const el = $('examineText');
  clearInterval(typeTimer);
  const plain = html.replace(/<[^>]+>/g, '');
  if (plain.length < 30 || document.body.classList.contains('shot-mode')) {
    el.innerHTML = html;
    return;
  }
  // Gentle typewriter that keeps the <b> highlights at the end.
  let i = 0;
  el.textContent = '';
  typeTimer = setInterval(() => {
    i += 3;
    el.textContent = plain.slice(0, i);
    if (i >= plain.length) { clearInterval(typeTimer); el.innerHTML = html; }
  }, 12);
}

function objective() {
  const left = [];
  if (!state.keypadOpen) left.push('keypad');
  if (!state.boltOpen) left.push('irrigation bolt');
  if (!state.deadOpen) left.push('deadbolt');
  let text;
  if (state.escaped) text = 'Dawn. You are out.';
  else if (!state.started) text = 'Find a way out before dawn.';
  else if (left.length === 3) text = 'Three locks: keypad, irrigation bolt, deadbolt. Read the room.';
  else if (left.length === 0) text = 'Every lock is open. Push the gate.';
  else text = `${left.length === 2 ? 'Two locks' : 'One lock'} to go — the ${left.join(' and the ')}.`;
  $('objective').textContent = text;
}

function refreshLocks() {
  $('lockKeypad').classList.toggle('open', state.keypadOpen);
  $('lockBolt').classList.toggle('open', state.boltOpen);
  $('lockDead').classList.toggle('open', state.deadOpen);
  const svg = $('sceneSvg');
  if (svg) {
    svg.classList.toggle('keypad-open', state.keypadOpen);
    svg.classList.toggle('bolt-open', state.boltOpen);
    svg.classList.toggle('dead-open', state.deadOpen);
    svg.classList.toggle('cabinet-open', state.cabinetOpen);
    svg.classList.toggle('wound', state.wound);
  }
  objective();
}

/* ---------------- inventory ---------------- */

function renderInventory(popId = null) {
  const wrap = $('invSlots');
  wrap.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const id = state.inventory[i];
    if (!id) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      slot.textContent = 'empty';
      wrap.appendChild(slot);
    } else {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'inv-slot filled' + (id === popId ? ' pop' : '');
      slot.dataset.item = id;
      slot.setAttribute('aria-label', `Use ${ITEMS[id].name}`);
      slot.innerHTML = `<span class="inv-ico">${ITEMS[id].icon}</span><span>${ITEMS[id].name}</span>`;
      slot.addEventListener('click', () => useItem(id));
      wrap.appendChild(slot);
    }
  }
}

function give(id) {
  if (!state.inventory.includes(id)) {
    state.inventory.push(id);
    renderInventory(id);
    audio.pickup();
  }
}
const has = (id) => state.inventory.includes(id);

function useItem(id) {
  audio.click();
  if (id === 'lens') return tryTelescope();
  if (id === 'key') return tryDeadbolt();
  if (id === 'crank') return tryOrrery();
  examine(ITEMS[id].name, ITEMS[id].blurb);
}

/* ---------------- puzzle actions ---------------- */

function tryFountain() {
  if (!has('lens')) {
    give('lens');
    audio.splash();
    examine('The fountain', 'Among the lily pads something glints. You fish out a <b>star lens</b> in a brass ring — the telescope upstairs of it has been missing exactly this.');
  } else {
    audio.splash();
    examine('The fountain', 'Water threads down through the tiers, patient as clockwork. The lily pads bob; nothing else glints.');
  }
}

function tryChart() {
  if (!state.sawChart) {
    state.sawChart = true;
    give('note');
  }
  examine('Star chart', 'Four constellations are inked and labelled, in order: <b>Lyra · Cygnus · Aquila · Pegasus</b>. A pencilled note says <i>count their bright stars</i>. The telescope will see them properly — with its lens.');
}

function tryTelescope() {
  if (!has('lens')) {
    examine('Brass telescope', 'A beautiful instrument, aimed at the dome — but its front lens is missing, and the stars smear into fog. Something round and glassy is wanted. Perhaps it fell somewhere wet.');
    return;
  }
  audio.leaf();
  examine('Through the telescope', 'The lens clicks home. Four watchers sharpen overhead: <b>Lyra</b> burns with <b>5</b> bright stars, <b>Cygnus</b> with <b>2</b>, <b>Aquila</b> with <b>8</b>, <b>Pegasus</b> with <b>3</b>. The gate keypad is listening.');
}

function tryPots() {
  state.sawPots = true;
  examine('Bloom labels', 'Three pots in a row, each labelled in a careful hand: <b>Moonflower 4 · Jasmine 7 · Orchid 2</b>. The numbers match the blooms. Gardeners keep their combinations where the plants can guard them.');
}

function tryCabinet() {
  if (state.cabinetOpen) {
    examine('Seed cabinet', 'Rows of seed packets in the glass drawers, and the deep drawer below stands open and empty. Spring is well provided for.');
    return;
  }
  openSafe();
}

function tryOrrery() {
  if (state.boltOpen) {
    examine('The orrery', 'Planets wheel on brass rings, and somewhere in the walls the irrigation pipes hum. The gate bolt has drawn back.');
    return;
  }
  if (!has('crank')) {
    examine('The orrery', 'A brass solar system, stalled mid-orbit. On its pedestal is a <b>squared crank socket</b>, empty. Wind it, says the plaque, <i>and the pipes wake</i> — the irrigation bolt is plumbed into this machine.');
    return;
  }
  state.wound = true;
  state.boltOpen = true;
  audio.windUp();
  setTimeout(() => audio.clunk(), 1050);
  refreshLocks();
  examine('The orrery wakes', 'The crank turns, gears catch, and the planets swing into motion. Water rushes through hidden pipes, a valve wheel spins by the gate — and the <b>irrigation bolt</b> slides back with a deep clunk.');
}

function tryDeadbolt() {
  if (state.deadOpen) {
    examine('Deadbolt', 'Open. The brass key turned like it had been waiting all winter.');
    return;
  }
  if (!has('key')) {
    examine('Deadbolt', 'A heavy brass deadbolt with a leaf-cut keyhole. No key in your satchel fits it — yet. Locked drawers in glasshouses usually keep such things.');
    audio.buzz();
    return;
  }
  state.deadOpen = true;
  audio.unlock();
  refreshLocks();
  examine('Deadbolt', 'The brass key slides in and turns with a leafy click. The <b>deadbolt</b> is open.');
}

function tryKeypad() {
  if (state.keypadOpen) {
    examine('Gate keypad', 'The little lamp glows green. One lock down, remembered by the stars.');
    return;
  }
  openKeypad();
}

function tryDoor() {
  const left = [];
  if (!state.keypadOpen) left.push('the keypad');
  if (!state.boltOpen) left.push('the irrigation bolt');
  if (!state.deadOpen) left.push('the deadbolt');
  if (left.length) {
    audio.clunk();
    examine('The garden gate', `Stone, iron and old oak. Still held by ${left.join(', ').replace(/, ([^,]*)$/, ' and $1')}. The garden beyond is only a rumour of dawn.`);
    return;
  }
  escape();
}

function rating() {
  const score = state.seconds + state.hints * 45;
  if (score <= 240) return 'Head Gardener';
  if (score <= 420) return 'Night Botanist';
  if (score <= 720) return 'Conservatory Keeper';
  return 'Dawn Wanderer';
}

function fmt(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

function escape() {
  state.escaped = true;
  stopTimer();
  const svg = $('sceneSvg');
  svg.classList.add('escaped', 'dawn');
  audio.dawn();
  objective();
  $('endingStats').innerHTML =
    `<div class="stat"><b>${fmt(state.seconds)}</b><span>Escape time</span></div>` +
    `<div class="stat"><b>${state.hints}</b><span>Hints used</span></div>` +
    `<div class="stat"><b>${rating()}</b><span>Rating</span></div>`;
  const show = () => {
    $('endingOverlay').hidden = false;
    document.body.classList.add('escaped-open');
    $('againBtn').focus();
  };
  if (document.body.classList.contains('shot-mode')) show();
  else setTimeout(show, 1250);
}

const HOTSPOTS = {
  fountain: tryFountain,
  chart: tryChart,
  telescope: tryTelescope,
  pots: tryPots,
  cabinet: tryCabinet,
  orrery: tryOrrery,
  keypad: tryKeypad,
  deadbolt: tryDeadbolt,
  door: tryDoor,
};
const TOOLTIPS = {
  fountain: 'Fountain', chart: 'Star chart', telescope: 'Brass telescope',
  pots: 'Labelled flower pots', cabinet: 'Seed cabinet', orrery: 'Brass orrery',
  keypad: 'Gate keypad', deadbolt: 'Deadbolt', door: 'Garden gate',
};

sceneEl.addEventListener('click', (e) => {
  const g = e.target.closest('[data-hotspot]');
  if (g && state.started && !state.escaped) HOTSPOTS[g.dataset.hotspot]?.();
});
sceneEl.addEventListener('keydown', (e) => {
  const g = e.target.closest?.('[data-hotspot]');
  if (g && (e.key === 'Enter' || e.key === ' ') && state.started && !state.escaped) {
    e.preventDefault();
    HOTSPOTS[g.dataset.hotspot]?.();
  }
});
sceneEl.addEventListener('mousemove', (e) => {
  const g = e.target.closest('[data-hotspot]');
  const tip = $('tooltip');
  if (g && state.started && !state.escaped) {
    tip.textContent = TOOLTIPS[g.dataset.hotspot] || '';
    const stage = $('stage').getBoundingClientRect();
    tip.style.left = `${e.clientX - stage.left}px`;
    tip.style.top = `${e.clientY - stage.top}px`;
    tip.classList.add('show');
  } else tip.classList.remove('show');
});
sceneEl.addEventListener('mouseleave', () => $('tooltip').classList.remove('show'));

/* parallax: depth layers drift a few px against the mouse */
$('stage').addEventListener('mousemove', (e) => {
  if (document.body.classList.contains('shot-mode')) return;
  const r = $('stage').getBoundingClientRect();
  const mx = (e.clientX - r.left) / r.width - 0.5;
  const my = (e.clientY - r.top) / r.height - 0.5;
  document.querySelectorAll('#sceneSvg .layer').forEach((layer) => {
    const d = Number(layer.dataset.depth || 0);
    layer.style.transform = `translate(${(-mx * d * 1.15).toFixed(1)}px, ${(-my * d * 0.7).toFixed(1)}px)`;
  });
});

/* ---------------- keypad modal ---------------- */

let keypadEntry = '';
function renderKeypad() {
  [...$('keypadDisplay').children].forEach((s, i) => { s.textContent = keypadEntry[i] || ''; });
}
function openKeypad() {
  keypadEntry = '';
  renderKeypad();
  $('keypadModal').hidden = false;
  audio.click();
}
function closeModals() {
  $('keypadModal').hidden = true;
  $('safeModal').hidden = true;
}
function keypadPress(key) {
  if (key === 'clear') keypadEntry = '';
  else if (key === 'back') keypadEntry = keypadEntry.slice(0, -1);
  else if (keypadEntry.length < 4) keypadEntry += key;
  audio.beep(keypadEntry.length);
  renderKeypad();
  if (keypadEntry.length === 4) setTimeout(checkKeypad, 180);
}
function checkKeypad() {
  if (keypadEntry === KEYPAD_CODE) {
    state.keypadOpen = true;
    audio.unlock();
    closeModals();
    refreshLocks();
    examine('Gate keypad', '<b>5 · 2 · 8 · 3.</b> The lamp turns green and something deep in the gate lets go. The stars keep good records.');
  } else {
    audio.buzz();
    const modal = document.querySelector('.keypad-modal');
    modal.classList.remove('shake');
    void modal.offsetWidth;
    modal.classList.add('shake');
    keypadEntry = '';
    setTimeout(renderKeypad, 320);
  }
}
{
  const grid = $('keypadGrid');
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back']) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = k === 'clear' ? 'Clear' : k === 'back' ? '⌫' : k;
    if (k === 'clear' || k === 'back') b.className = 'wide-label';
    b.setAttribute('aria-label', k === 'back' ? 'Delete digit' : k === 'clear' ? 'Clear code' : `Digit ${k}`);
    b.addEventListener('click', () => keypadPress(k));
    grid.appendChild(b);
  }
}

/* ---------------- seed cabinet dial modal ---------------- */

let dialValue = 0;
let dialEntry = [];
function drawDial() {
  const cx = 130, cy = 130;
  let ticks = '';
  for (let i = 0; i < 10; i++) {
    const a = ((i - dialValue) / 10) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * 88, y = cy + Math.sin(a) * 88;
    const active = i === dialValue;
    ticks += `<text x="${x.toFixed(1)}" y="${(y + 8).toFixed(1)}" text-anchor="middle" font-family="Georgia,serif" font-size="${active ? 27 : 21}" font-weight="${active ? 'bold' : 'normal'}" fill="${active ? '#ffd97a' : '#cdb98a'}">${i}</text>`;
    const a2 = a + Math.PI / 10;
    ticks += `<line x1="${(cx + Math.cos(a2) * 104).toFixed(1)}" y1="${(cy + Math.sin(a2) * 104).toFixed(1)}" x2="${(cx + Math.cos(a2) * 112).toFixed(1)}" y2="${(cy + Math.sin(a2) * 112).toFixed(1)}" stroke="rgba(232,200,122,.5)" stroke-width="2.4"/>`;
  }
  $('dialSvg').innerHTML =
    `<circle cx="${cx}" cy="${cy}" r="122" fill="#0a241b" stroke="#c9a24d" stroke-width="3.4"/>` +
    `<circle cx="${cx}" cy="${cy}" r="112" fill="none" stroke="rgba(232,200,122,.35)" stroke-width="1.6"/>` +
    ticks +
    `<path d="M${cx} 2 l11 18 h-22 Z" fill="#ffd97a"/>`;
  $('dialValue').textContent = dialValue;
}
function renderDialSlots(cls = '') {
  [...$('safeSlots').children].forEach((s, i) => {
    s.textContent = dialEntry[i] ?? '–';
    s.className = cls;
  });
}
function openSafe() {
  dialValue = 0;
  dialEntry = [];
  drawDial();
  renderDialSlots();
  $('safeModal').hidden = false;
  audio.click();
}
function turnDial(delta) {
  dialValue = (dialValue + delta + 10) % 10;
  audio.click();
  drawDial();
}
function setDialNumber() {
  if (dialEntry.length >= 3) return;
  dialEntry.push(dialValue);
  audio.beep(dialEntry.length + 2);
  renderDialSlots();
  if (dialEntry.length === 3) setTimeout(checkDial, 220);
}
function checkDial() {
  if (dialEntry.every((n, i) => n === DIAL_CODE[i])) {
    state.cabinetOpen = true;
    renderDialSlots('good');
    audio.unlock();
    setTimeout(() => {
      closeModals();
      refreshLocks();
      give('key');
      give('crank');
      examine('Seed cabinet', '<b>4 · 7 · 2.</b> The deep drawer swings open: a <b>brass key</b> and a <b>crank handle</b>, nested in straw like eggs. The gardener planned for locked-in guests.');
    }, 520);
  } else {
    audio.buzz();
    renderDialSlots('bad');
    const modal = document.querySelector('.safe-modal');
    modal.classList.remove('shake');
    void modal.offsetWidth;
    modal.classList.add('shake');
    dialEntry = [];
    setTimeout(() => renderDialSlots(), 650);
  }
}
$('dialLeft').addEventListener('click', () => turnDial(-1));
$('dialRight').addEventListener('click', () => turnDial(1));
$('dialSet').addEventListener('click', setDialNumber);
$('dialClear').addEventListener('click', () => { dialEntry = []; renderDialSlots(); audio.click(); });
{
  let dragging = false, lastAngle = 0;
  const angleOf = (e) => {
    const r = $('dialSvg').getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  };
  $('dialSvg').addEventListener('pointerdown', (e) => {
    dragging = true; lastAngle = angleOf(e);
    $('dialSvg').setPointerCapture(e.pointerId);
  });
  $('dialSvg').addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const a = angleOf(e);
    let diff = a - lastAngle;
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    if (Math.abs(diff) > Math.PI / 10) {
      turnDial(diff > 0 ? 1 : -1);
      lastAngle = a;
    }
  });
  $('dialSvg').addEventListener('pointerup', () => { dragging = false; });
}
document.querySelectorAll('[data-close]').forEach((b) =>
  b.addEventListener('click', () => { closeModals(); audio.click(); }));
document.querySelectorAll('.modal-backdrop').forEach((m) =>
  m.addEventListener('click', (e) => { if (e.target === m) closeModals(); }));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModals(); return; }
  if (!$('keypadModal').hidden) {
    if (/^[0-9]$/.test(e.key)) keypadPress(e.key);
    else if (e.key === 'Backspace') keypadPress('back');
  } else if (!$('safeModal').hidden) {
    if (e.key === 'ArrowLeft') turnDial(-1);
    else if (e.key === 'ArrowRight') turnDial(1);
    else if (e.key === 'Enter') setDialNumber();
  }
});

/* ---------------- hints, timer, chrome ---------------- */

function hint() {
  if (!state.started || state.escaped) return;
  state.hints++;
  audio.leaf();
  let text;
  if (!has('lens')) text = 'Something glints in the <b>fountain</b>, among the lily pads. Start there.';
  else if (!state.keypadOpen) text = 'The <b>star chart</b> names four constellations in order. Fit the lens to the <b>telescope</b> and count each one\'s bright stars — that is the keypad code.';
  else if (!state.cabinetOpen) text = 'Read the <b>bloom labels</b> on the three pots, left to right. Their numbers turn the <b>seed cabinet</b> dial.';
  else if (!state.boltOpen) text = 'The crank from the cabinet fits the <b>orrery</b>. Wind it and the irrigation pipes will draw the bolt.';
  else if (!state.deadOpen) text = 'The <b>brass key</b> from the cabinet opens the <b>deadbolt</b> on the gate.';
  else text = 'Every lock is open. <b>Push the gate</b> and walk into the dawn.';
  examine('A hint, whispered by the leaves', text);
}
$('hintBtn').addEventListener('click', hint);

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    state.seconds++;
    $('timer').textContent = fmt(state.seconds);
  }, 1000);
}
function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

$('soundBtn').addEventListener('click', () => {
  const on = audio.setEnabled(!audio.enabled);
  $('soundBtn').textContent = on ? 'Sound on' : 'Sound off';
  $('soundBtn').setAttribute('aria-pressed', String(on));
  if (on) audio.click();
});

function reset(toTitle = false) {
  state = freshState();
  sceneEl.innerHTML = buildScene();
  closeModals();
  $('endingOverlay').hidden = true;
  document.body.classList.remove('escaped-open');
  document.body.classList.toggle('title-open', toTitle);
  $('timer').textContent = '00:00';
  renderInventory();
  refreshLocks();
  examine('The glasshouse', 'Rain ticks on the dome. Somewhere among the leaves, three locks are waiting to be understood.');
  if (!toTitle) {
    state.started = true;
    objective();
    startTimer();
  } else stopTimer();
}
$('resetBtn').addEventListener('click', () => { audio.click(); reset(false); });
$('againBtn').addEventListener('click', () => { audio.click(); reset(false); });
$('beginBtn').addEventListener('click', () => {
  audio.click();
  document.body.classList.remove('title-open');
  state.started = true;
  objective();
  startTimer();
  examine('Locked in', 'The gate clicks shut. Fireflies drift between the ferns, the fountain mutters, and the brass orrery stands stalled. <b>Click the room</b> — everything you need is in plain sight.');
});

/* ---------------- screenshot presets (?shot=...) ----------------
   Preset state only, so screenshots are real renders of this code. */
function applyShot(name) {
  document.body.classList.add('shot-mode');
  if (name === 'cover') return;
  document.body.classList.remove('title-open');
  state.started = true;
  state.seconds = 187;
  $('timer').textContent = fmt(state.seconds);
  if (name === 'keypad') {
    state.inventory = ['lens', 'note'];
    state.sawChart = true;
    renderInventory();
    refreshLocks();
    examine('Through the telescope', 'Four watchers sharpen overhead: <b>Lyra</b> burns with <b>5</b> bright stars, <b>Cygnus</b> with <b>2</b>, <b>Aquila</b> with <b>8</b>, <b>Pegasus</b> with <b>3</b>. The gate keypad is listening.');
    openKeypad();
    keypadEntry = '52';
    renderKeypad();
  } else if (name === 'safe') {
    state.inventory = ['lens', 'note'];
    state.keypadOpen = true;
    state.sawChart = true;
    state.sawPots = true;
    renderInventory();
    refreshLocks();
    examine('Bloom labels', 'Three pots in a row, each labelled in a careful hand: <b>Moonflower 4 · Jasmine 7 · Orchid 2</b>. The numbers match the blooms.');
    openSafe();
    dialValue = 4;
    dialEntry = [4];
    drawDial();
    renderDialSlots();
  } else if (name === 'escaped') {
    state.inventory = ['lens', 'note', 'key', 'crank'];
    state.keypadOpen = state.boltOpen = state.deadOpen = true;
    state.cabinetOpen = state.wound = true;
    state.seconds = 372;
    $('timer').textContent = fmt(state.seconds);
    renderInventory();
    refreshLocks();
    escape();
  }
}

/* ---------------- boot ---------------- */
sceneEl.innerHTML = buildScene();
renderInventory();
refreshLocks();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
