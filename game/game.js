// The Night Archivist — game logic.
// Puzzle chain, all clues hidden in plain sight in the one room:
//   papers (note + letter opener) -> stuck drawer (rota note)
//   brass-banded books 2-7-4-1 -> door keypad (lock 1)
//   watering chart Mon3 Wed1 Fri4 -> safe dial -> brass key + fuse
//   fuse -> fuse box -> electric bolt (lock 2)
//   brass key -> deadbolt (lock 3) -> open the door before dawn.

import { buildScene } from './scene.js';
import { ArchiveAudio } from './audio.js';

const KEYPAD_CODE = '2741';
const SAFE_CODE = [3, 1, 4];

const ITEMS = {
  opener: {
    name: 'Letter opener',
    blurb: 'A brass letter opener, pleasingly heavy. Thin enough to coax a stuck drawer.',
    icon: '<svg viewBox="0 0 48 48"><path d="M8 40 L36 12 L42 8 L40 16 L16 42 Q8 46 8 40Z" fill="#e8c87a"/><circle cx="13" cy="37" r="4" fill="#8a6a34"/></svg>',
  },
  key: {
    name: 'Brass key',
    blurb: 'A heavy brass key, teeth like a tiny skyline. It belongs to the deadbolt.',
    icon: '<svg viewBox="0 0 48 48"><circle cx="16" cy="16" r="9" fill="none" stroke="#e8c87a" stroke-width="5"/><path d="M22 22 L40 40 M33 33 L40 33 M37 37 L43 37" stroke="#e8c87a" stroke-width="5" stroke-linecap="round"/></svg>',
  },
  fuse: {
    name: 'Glass fuse',
    blurb: 'A glass fuse, filament intact. The fuse box by the door is missing exactly this.',
    icon: '<svg viewBox="0 0 48 48"><rect x="17" y="8" width="14" height="32" rx="5" fill="#cfe8e2"/><rect x="17" y="8" width="14" height="8" fill="#9a742f"/><rect x="17" y="32" width="14" height="8" fill="#9a742f"/><path d="M24 16 L24 32" stroke="#ff9a5c" stroke-width="3"/></svg>',
  },
  note: {
    name: "Archivist's note",
    blurb: '“Brass-banded volumes, left to right, keep the keypad’s counsel. The safe keeps the watering rota — Monday, Wednesday, Friday. Mind the cat.”',
    icon: '<svg viewBox="0 0 48 48"><rect x="12" y="7" width="24" height="34" rx="3" fill="#f1e4c4"/><path d="M17 16 H31 M17 22 H31 M17 28 H26" stroke="#8a7a5c" stroke-width="2.6" stroke-linecap="round"/></svg>',
  },
};

const freshState = () => ({
  started: false, escaped: false,
  readPapers: false, drawerOpen: false, sawBooks: false, sawChart: false,
  keypadOpen: false, boltOpen: false, deadOpen: false, safeOpen: false,
  inventory: [], hintsUsed: 0, hintStep: 0, catPets: 0,
  startAt: null, elapsed: 0,
});

let state = freshState();
const audio = new ArchiveAudio();
const $ = (id) => document.getElementById(id);
const sceneEl = $('scene');
sceneEl.innerHTML = buildScene();

/* ---------------- examine panel & objective ---------------- */
let typeTimer = null;
function examine(title, html) {
  $('examineTitle').textContent = title;
  const panel = $('examine');
  panel.classList.remove('flash');
  void panel.offsetWidth;
  panel.classList.add('flash');
  const el = $('examineText');
  clearInterval(typeTimer);
  const plain = html.replace(/<[^>]+>/g, '');
  if (plain.length < 30 || document.body.classList.contains('shot-mode')) {
    el.innerHTML = html;
    return;
  }
  let i = 0;
  el.textContent = '';
  typeTimer = setInterval(() => {
    i += 3;
    if (i >= plain.length) { clearInterval(typeTimer); el.innerHTML = html; }
    else el.textContent = plain.slice(0, i);
  }, 12);
}

function objective() {
  const el = $('objective');
  if (state.escaped) el.textContent = 'Dawn. You are out.';
  else if (state.keypadOpen && state.boltOpen && state.deadOpen) el.textContent = 'All three locks are open. Push the door.';
  else if (state.safeOpen && !state.boltOpen && !state.deadOpen) el.textContent = 'A brass key and a fuse. The fuse box and the deadbolt are waiting.';
  else if (state.keypadOpen) el.textContent = 'Keypad open. Two locks to go — the safe holds what you need.';
  else if (state.readPapers) el.textContent = 'Three locks: keypad, electric bolt, deadbolt. Follow the note.';
  else el.textContent = 'Locked in. Start with the archivist’s desk.';
}

function refreshLocks() {
  $('lockKeypad').classList.toggle('open', state.keypadOpen);
  $('lockBolt').classList.toggle('open', state.boltOpen);
  $('lockDead').classList.toggle('open', state.deadOpen);
  const paint = (id, open) => {
    const el = document.getElementById(id);
    if (el) el.setAttribute('fill', open ? '#5ce88a' : '#ff7a5c');
  };
  paint('keypadLight', state.keypadOpen);
  paint('boltLight', state.boltOpen);
  paint('deadLight', state.deadOpen);
  const bar = document.getElementById('boltBar');
  if (bar) bar.classList.toggle('retracted', state.boltOpen);
  objective();
}

/* ---------------- inventory ---------------- */
function renderInventory(popId = null) {
  const slots = $('invSlots');
  slots.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const id = state.inventory[i];
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'inv-slot' + (id ? ' filled' : '') + (id && id === popId ? ' pop' : '');
    if (id) {
      slot.innerHTML = `${ITEMS[id].icon}<span class="inv-name">${ITEMS[id].name}</span>`;
      slot.setAttribute('aria-label', `Inspect ${ITEMS[id].name}`);
      slot.addEventListener('click', () => useItem(id));
    } else {
      slot.innerHTML = '<span class="inv-name">empty</span>';
      slot.disabled = true;
      slot.setAttribute('aria-hidden', 'true');
      slot.tabIndex = -1;
    }
    slots.appendChild(slot);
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
function take(id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  renderInventory();
}

function useItem(id) {
  audio.click();
  if (id === 'key' && !state.deadOpen) return tryDeadbolt();
  if (id === 'fuse' && !state.boltOpen) return tryFuseBox();
  if (id === 'opener' && !state.drawerOpen) return tryDrawer();
  examine(ITEMS[id].name, ITEMS[id].blurb);
}

/* ---------------- puzzle actions ---------------- */
function tryDrawer() {
  if (state.drawerOpen) {
    examine('Desk drawer', 'Open. Inside: the archivist’s note, a spare ribbon, and crumbs of something the cat denies eating.');
    return;
  }
  if (!has('opener')) {
    audio.clunk();
    examine('Desk drawer', 'Stuck fast — swollen wood, or spite. Something <span class="clue">thin and brass</span> might coax it. Check the desk top.');
    return;
  }
  state.drawerOpen = true;
  const front = document.getElementById('drawerFront');
  if (front) { front.style.transition = 'transform .7s ease'; front.style.transform = 'translateY(16px)'; }
  audio.clunk();
  give('note');
  examine('Desk drawer', 'The opener slides in, the drawer sighs open. A note inside: <span class="clue">“The safe keeps the watering rota — Monday, Wednesday, Friday.”</span> Taken.');
  objective();
}

function tryDeadbolt() {
  if (state.deadOpen) return examine('Deadbolt', 'The deadbolt is open. The brass key did its one job beautifully.');
  if (!has('key')) {
    audio.clunk();
    return examine('Deadbolt', 'A heavy deadbolt. It wants its <span class="clue">brass key</span> — the sort of thing an archivist locks in a safe.');
  }
  state.deadOpen = true;
  audio.unlock();
  refreshLocks();
  examine('Deadbolt', 'The brass key turns with a deep, satisfied <em>thunk</em>. <span class="clue">Deadbolt open.</span>');
  maybeEscapeHint();
}

function tryFuseBox() {
  if (state.boltOpen) return examine('Fuse box', 'The new fuse hums happily. The electric bolt has released the door.');
  if (!has('fuse')) {
    audio.buzz();
    return examine('Fuse box', 'One slot is empty and the little lamp burns red. No fuse, no power, no bolt release. Archivists keep spares <span class="clue">somewhere secure</span>.');
  }
  state.boltOpen = true;
  const fuseEl = document.getElementById('fuseInserted');
  if (fuseEl) fuseEl.setAttribute('opacity', '1');
  take('fuse');
  audio.unlock();
  refreshLocks();
  examine('Fuse box', 'The fuse seats with a click. Somewhere in the door, the electric bolt slides back. <span class="clue">Bolt open.</span>');
  maybeEscapeHint();
}

function maybeEscapeHint() {
  if (state.keypadOpen && state.boltOpen && state.deadOpen) {
    examine('The door', 'Keypad, bolt, deadbolt — all open. <span class="clue">Push the door</span> and meet the dawn.');
  }
}

function tryDoor() {
  if (state.escaped) return;
  const remaining = [];
  if (!state.keypadOpen) remaining.push('the keypad');
  if (!state.boltOpen) remaining.push('the electric bolt');
  if (!state.deadOpen) remaining.push('the deadbolt');
  if (remaining.length) {
    audio.clunk();
    examine('The archive door', `Solid oak, three locks. Still holding: <span class="clue">${remaining.join(', ')}</span>. Click the keypad beside the door, the fuse box above it — and find that brass key.`);
    return;
  }
  escape();
}

function escape() {
  state.escaped = true;
  state.elapsed = state.startAt ? Math.floor((Date.now() - state.startAt) / 1000) : state.elapsed;
  document.body.classList.add('escaped');
  audio.dawn();
  refreshLocks();
  examine('Dawn', 'The door swings wide and the archive exhales. You are out.');
  const mins = String(Math.floor(state.elapsed / 60)).padStart(2, '0');
  const secs = String(state.elapsed % 60).padStart(2, '0');
  const rating = state.hintsUsed === 0 ? 'Archivist' : state.hintsUsed <= 2 ? 'Night Owl' : 'Cat’s Apprentice';
  $('endingStats').innerHTML = `
    <div class="stat-box"><b>${mins}:${secs}</b><span>Escape time</span></div>
    <div class="stat-box"><b>${state.hintsUsed}</b><span>Hints used</span></div>
    <div class="stat-box"><b>${rating}</b><span>Rating</span></div>`;
  setTimeout(() => { $('endingOverlay').hidden = false; $('againBtn').focus(); }, 1500);
}

const HOTSPOTS = {
  window: () => examine('Arched window', 'Rain, moonlight, and a drop that would ruin your whole evening. The latch is painted shut — the door is the way out.'),
  plant: () => {
    state.sawChart = true;
    audio.paper();
    examine('Plant & watering chart', 'A thriving fern and a careful chart: <span class="clue">Monday 3 cups · Wednesday 1 · Friday 4</span> — “no more.” Someone waters by numbers. Perhaps they lock by numbers too.');
  },
  bookshelf: () => {
    state.sawBooks = true;
    audio.paper();
    examine('Bookshelf', 'Four volumes wear <span class="clue">brass bands</span>, and their spines are numbered, left to right: <span class="clue">2 … 7 … 4 … 1</span>. Hidden in plain sight, as archivists like it.');
  },
  papers: () => {
    if (!state.readPapers) {
      state.readPapers = true;
      const opener = document.getElementById('openerOnDesk');
      if (opener) opener.setAttribute('opacity', '0');
      give('opener');
      examine('Papers on the desk', 'A note in a tidy hand: <span class="clue">“Brass-banded volumes, left to right, keep the keypad’s counsel.”</span> Beneath it, a brass letter opener. Taken.');
      objective();
    } else {
      examine('Papers on the desk', 'Catalogue cards, a cold cup of tea, and the note about brass-banded volumes. The archivist was tidy, and fond of riddles.');
    }
  },
  drawer: tryDrawer,
  lamp: () => examine('Brass lamp', 'Warm, green-shaded, and flickering just enough to make the shadows feel supervised. It is doing its best.'),
  clock: () => examine('Wall clock', 'The hands stopped at <span class="clue">11:47</span>, though the second hand still twitches with optimism. Thirteen minutes to midnight, forever.'),
  safe: () => {
    if (state.safeOpen) examine('The safe', 'Open and empty now, smelling faintly of cedar and secrets.');
    else openSafe();
  },
  cat: () => {
    state.catPets++;
    audio.purr();
    const lines = [
      'You stroke the cat. It purrs in its sleep and contributes nothing else. A professional.',
      'The cat rolls over, exposing a belly that is absolutely a trap.',
      'One eye opens. It judges your lock-picking, then closes again.',
    ];
    examine('The archivist’s cat', lines[Math.min(state.catPets - 1, lines.length - 1)]);
  },
  fusebox: tryFuseBox,
  keypad: () => {
    if (state.keypadOpen) examine('Door keypad', 'Green light. The keypad lock is open — the books were right.');
    else openKeypad();
  },
  door: tryDoor,
};

const TOOLTIPS = {
  window: 'Arched window', plant: 'Plant & watering chart', bookshelf: 'Bookshelf',
  papers: 'Papers on the desk', drawer: 'Desk drawer', lamp: 'Brass lamp',
  clock: 'Stopped clock', safe: 'Archive safe', cat: 'Sleeping cat',
  fusebox: 'Fuse box', keypad: 'Door keypad', door: 'Archive door',
};

sceneEl.addEventListener('click', (e) => {
  const g = e.target.closest('[data-hotspot]');
  if (!g || !state.started || state.escaped) return;
  audio.click();
  HOTSPOTS[g.dataset.hotspot]?.();
});
sceneEl.addEventListener('keydown', (e) => {
  const g = e.target.closest?.('[data-hotspot]');
  if (g && (e.key === 'Enter' || e.key === ' ') && state.started) {
    e.preventDefault();
    HOTSPOTS[g.dataset.hotspot]?.();
  }
});
const tooltip = $('tooltip');
sceneEl.addEventListener('mousemove', (e) => {
  const g = e.target.closest('[data-hotspot]');
  if (g && state.started && !state.escaped) {
    tooltip.textContent = TOOLTIPS[g.dataset.hotspot] || '';
    tooltip.style.left = `${e.clientX}px`;
    tooltip.style.top = `${e.clientY}px`;
    tooltip.classList.add('show');
  } else tooltip.classList.remove('show');
});
sceneEl.addEventListener('mouseleave', () => tooltip.classList.remove('show'));

/* ---------------- keypad modal ---------------- */
let keypadEntry = '';
function renderKeypad() {
  const spans = $('keypadDisplay').children;
  [...spans].forEach((s, i) => {
    s.textContent = keypadEntry[i] || '';
    s.classList.toggle('filled', Boolean(keypadEntry[i]));
  });
}
function openKeypad() {
  keypadEntry = '';
  $('keypadDisplay').className = '';
  renderKeypad();
  $('keypadModal').hidden = false;
}
function closeModals() {
  $('keypadModal').hidden = true;
  $('safeModal').hidden = true;
}
function keypadPress(key) {
  if (key === 'C') { keypadEntry = ''; audio.click(); }
  else if (key === '⌫') { keypadEntry = keypadEntry.slice(0, -1); audio.click(); }
  else if (/^\d$/.test(key) && keypadEntry.length < 4) {
    keypadEntry += key;
    audio.keyBeep(Number(key));
  } else return;
  renderKeypad();
  if (keypadEntry.length === 4) setTimeout(checkKeypad, 220);
}
function checkKeypad() {
  const display = $('keypadDisplay');
  if (keypadEntry === KEYPAD_CODE) {
    display.className = 'ok';
    state.keypadOpen = true;
    audio.unlock();
    refreshLocks();
    setTimeout(() => {
      closeModals();
      examine('Door keypad', 'Four brass-banded books, four digits — <span class="clue">2-7-4-1</span>. The keypad sighs green. <span class="clue">Lock one open.</span>');
      maybeEscapeHint();
    }, 650);
  } else {
    display.className = 'error';
    audio.buzz();
    const modal = document.querySelector('.keypad-modal');
    modal.classList.remove('shake');
    void modal.offsetWidth;
    modal.classList.add('shake');
    setTimeout(() => { keypadEntry = ''; display.className = ''; renderKeypad(); }, 700);
  }
}
{
  const grid = $('keypadGrid');
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].forEach((k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'keypad-key' + (/\d/.test(k) ? '' : ' util');
    b.textContent = k === 'C' ? 'Clear' : k;
    b.setAttribute('aria-label', k === '⌫' ? 'Delete digit' : `Key ${k}`);
    b.addEventListener('click', () => keypadPress(k));
    grid.appendChild(b);
  });
}

/* ---------------- safe dial modal ---------------- */
let dialValue = 0;
let safeEntry = [];
function drawDial() {
  const ticks = Array.from({ length: 10 }, (_, i) => {
    const a = (i * 36 - 90) * Math.PI / 180;
    const x = 130 + Math.cos(a) * 99, y = 130 + Math.sin(a) * 99;
    const active = i === dialValue;
    return `<text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" text-anchor="middle"
      font-family="Georgia,serif" font-size="${active ? 26 : 19}" font-weight="${active ? 'bold' : 'normal'}"
      fill="${active ? '#ffd97a' : '#9fb8b2'}">${i}</text>`;
  }).join('');
  const angle = dialValue * 36;
  $('dialSvg').innerHTML = `
    <circle cx="130" cy="130" r="124" fill="#18262e" stroke="#546b75" stroke-width="3"/>
    <circle cx="130" cy="130" r="88" fill="#22333c" stroke="rgba(232,200,122,.35)" stroke-width="2"/>
    <g transform="rotate(${-angle} 130 130)">${ticks}</g>
    <g transform="rotate(${angle} 130 130)">
      <circle cx="130" cy="130" r="46" fill="#2b404b" stroke="#c9a254" stroke-width="3"/>
      ${[0, 90, 180, 270].map((a) => {
        const r = a * Math.PI / 180;
        return `<circle cx="${(130 + Math.sin(r) * 32).toFixed(1)}" cy="${(130 - Math.cos(r) * 32).toFixed(1)}" r="6" fill="#101d24"/>`;
      }).join('')}
    </g>
    <path d="M130 0 L140 15 L120 15Z" fill="#ffd97a"/>`;
  $('dialValue').textContent = dialValue;
}
function renderSafeSlots(cls = '') {
  const wrap = $('safeSlots');
  wrap.className = cls;
  [...wrap.children].forEach((s, i) => { s.textContent = safeEntry[i] ?? '–'; });
}
function openSafe() {
  dialValue = 0;
  safeEntry = [];
  drawDial();
  renderSafeSlots();
  $('safeModal').hidden = false;
}
function turnDial(delta) {
  dialValue = (dialValue + delta + 10) % 10;
  audio.dialTick();
  drawDial();
}
function setDialNumber() {
  if (safeEntry.length >= 3) return;
  safeEntry.push(dialValue);
  audio.keyBeep(dialValue);
  renderSafeSlots();
  if (safeEntry.length === 3) setTimeout(checkSafe, 260);
}
function checkSafe() {
  if (safeEntry.join(',') === SAFE_CODE.join(',')) {
    renderSafeSlots('ok');
    state.safeOpen = true;
    audio.unlock();
    const door = document.getElementById('safeDoor');
    const contents = document.getElementById('safeContents');
    if (contents) contents.setAttribute('opacity', '1');
    if (door) { door.style.transition = 'transform .9s ease, opacity .9s ease'; door.style.transform = 'translateX(-86px)'; door.style.opacity = '0.25'; }
    setTimeout(() => {
      closeModals();
      give('key');
      give('fuse');
      examine('The safe', 'Monday, Wednesday, Friday — <span class="clue">3-1-4</span>. Inside: a <span class="clue">brass key</span> and a <span class="clue">glass fuse</span>. Both taken.');
      objective();
    }, 750);
  } else {
    renderSafeSlots('error');
    audio.buzz();
    const modal = document.querySelector('.safe-modal');
    modal.classList.remove('shake');
    void modal.offsetWidth;
    modal.classList.add('shake');
    setTimeout(() => { safeEntry = []; renderSafeSlots(); }, 750);
  }
}
$('dialLeft').addEventListener('click', () => turnDial(-1));
$('dialRight').addEventListener('click', () => turnDial(1));
$('dialSet').addEventListener('click', setDialNumber);
$('dialClear').addEventListener('click', () => { safeEntry = []; renderSafeSlots(); audio.click(); });
{
  let dragging = false, lastAngle = 0, accumulated = 0;
  const angleOf = (e) => {
    const r = $('dialSvg').getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  };
  $('dialSvg').addEventListener('pointerdown', (e) => {
    dragging = true; lastAngle = angleOf(e); accumulated = 0;
    $('dialSvg').setPointerCapture(e.pointerId);
  });
  $('dialSvg').addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const a = angleOf(e);
    let d = a - lastAngle;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    lastAngle = a;
    accumulated += d;
    const step = Math.PI / 5;
    while (accumulated > step) { turnDial(1); accumulated -= step; }
    while (accumulated < -step) { turnDial(-1); accumulated += step; }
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
    if (/^\d$/.test(e.key)) keypadPress(e.key);
    else if (e.key === 'Backspace') keypadPress('⌫');
  } else if (!$('safeModal').hidden) {
    if (e.key === 'ArrowLeft') turnDial(-1);
    else if (e.key === 'ArrowRight') turnDial(1);
    else if (e.key === 'Enter') setDialNumber();
    else if (/^\d$/.test(e.key)) { dialValue = Number(e.key); drawDial(); }
  }
});

/* ---------------- hints ---------------- */
function hint() {
  if (!state.started || state.escaped) return;
  state.hintsUsed++;
  const stage = !state.readPapers ? 0
    : !state.keypadOpen ? 1
    : !state.safeOpen ? 2
    : (!state.boltOpen || !state.deadOpen) ? 3 : 4;
  const hints = [
    ['Start at the desk. The papers — and whatever lies beneath them — are the archivist’s way of saying hello.',
     'Take the letter opener from the desk. Stuck drawers respect thin brass.'],
    ['The note mentions brass-banded volumes. Look at the bookshelf and read their spines left to right.',
     'The brass-banded books read 2, 7, 4, 1. That is the keypad code, in that order.'],
    ['The safe keeps the watering rota. The plant by the window wears the chart.',
     'Monday 3, Wednesday 1, Friday 4 — turn the safe dial to 3, then 1, then 4, pressing Set each time.'],
    ['The safe gave you two things. One belongs in the fuse box above the keypad; one belongs in the deadbolt.',
     'Click the fuse box to fit the fuse, then click the brass key in your satchel (or the door) for the deadbolt.'],
    ['All three locks are open. The door itself is the last step.',
     'Click the door. Dawn is not going to wait.'],
  ];
  const list = hints[stage];
  const text = list[Math.min(state.hintStep, list.length - 1)];
  state.hintStep = Math.min(state.hintStep + 1, list.length - 1);
  audio.paper();
  examine('A whisper from the shelves', text);
}
$('hintBtn').addEventListener('click', hint);

/* ---------------- chrome: timer, sound, reset, begin ---------------- */
setInterval(() => {
  if (state.started && !state.escaped && state.startAt) {
    state.elapsed = Math.floor((Date.now() - state.startAt) / 1000);
  }
  const m = String(Math.floor(state.elapsed / 60)).padStart(2, '0');
  const s = String(state.elapsed % 60).padStart(2, '0');
  $('timer').textContent = `${m}:${s}`;
}, 500);

$('soundBtn').addEventListener('click', () => {
  const on = audio.toggle();
  $('soundBtn').textContent = on ? 'Sound on' : 'Sound off';
  $('soundBtn').setAttribute('aria-pressed', String(on));
  if (on) audio.click();
});

function reset(toTitle = false) {
  state = freshState();
  document.body.classList.remove('escaped');
  $('endingOverlay').hidden = true;
  closeModals();
  sceneEl.innerHTML = buildScene();
  renderInventory();
  refreshLocks();
  $('timer').textContent = '00:00';
  if (toTitle) {
    document.body.classList.add('title-open');
    $('titleOverlay').style.display = '';
  } else {
    document.body.classList.remove('title-open');
    state.started = true;
    state.startAt = Date.now();
    examine('The archive', 'Midnight again. Rain on the window, three locks on the door, and a desk that knows things.');
    objective();
  }
}
$('resetBtn').addEventListener('click', () => { audio.click(); reset(false); });
$('againBtn').addEventListener('click', () => { audio.click(); reset(false); });

$('beginBtn').addEventListener('click', () => {
  document.body.classList.remove('title-open');
  $('titleOverlay').style.display = 'none';
  state.started = true;
  state.startAt = Date.now();
  audio.click();
  examine('Locked in', 'The door clicks shut behind you. Keypad, electric bolt, deadbolt. Start with the <span class="clue">papers on the desk</span> — archivists always leave notes.');
  objective();
});

/* ---------------- screenshot presets (?shot=...) ----------------
   Preset state only, so screenshots are real renders of this code. */
function applyShot(name) {
  document.body.classList.add('shot-mode');
  if (name === 'cover') return; // title over the room, as first seen
  document.body.classList.remove('title-open');
  $('titleOverlay').style.display = 'none';
  state.started = true;
  state.startAt = Date.now() - 184000;
  state.elapsed = 184;
  $('timer').textContent = '03:04';
  if (name === 'keypad') {
    state.readPapers = true;
    state.drawerOpen = true;
    state.inventory = ['opener', 'note'];
    const opener = document.getElementById('openerOnDesk');
    if (opener) opener.setAttribute('opacity', '0');
    renderInventory();
    objective();
    examine('Bookshelf', 'Four volumes wear <span class="clue">brass bands</span>, numbered left to right: <span class="clue">2 … 7 … 4 … 1</span>.');
    openKeypad();
    keypadEntry = '27';
    renderKeypad();
  } else if (name === 'safe') {
    state.readPapers = true;
    state.keypadOpen = true;
    state.inventory = ['opener', 'note'];
    renderInventory();
    refreshLocks();
    examine('Plant & watering chart', 'Monday <span class="clue">3</span> cups · Wednesday <span class="clue">1</span> · Friday <span class="clue">4</span>. The safe keeps the rota.');
    openSafe();
    dialValue = 3;
    safeEntry = [3];
    drawDial();
    renderSafeSlots();
  } else if (name === 'escaped') {
    state.readPapers = true;
    state.keypadOpen = state.boltOpen = state.deadOpen = state.safeOpen = true;
    state.inventory = ['opener', 'note', 'key'];
    state.elapsed = 372;
    $('timer').textContent = '06:12';
    renderInventory();
    refreshLocks();
    const fuseEl = document.getElementById('fuseInserted');
    if (fuseEl) fuseEl.setAttribute('opacity', '1');
    document.body.classList.add('escaped');
    state.escaped = true;
    $('endingStats').innerHTML = `
      <div class="stat-box"><b>06:12</b><span>Escape time</span></div>
      <div class="stat-box"><b>0</b><span>Hints used</span></div>
      <div class="stat-box"><b>Archivist</b><span>Rating</span></div>`;
    $('endingOverlay').hidden = false;
    examine('Dawn', 'The door swings wide and the archive exhales. You are out.');
    objective();
  }
}

renderInventory();
refreshLocks();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
