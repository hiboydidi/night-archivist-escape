// The Paper Moon Teahouse — game logic.
// Puzzle chain, all clues painted in plain sight in the one room:
//   tea tray (bamboo whisk + ceremony note) -> scroll numerals 7-3-9-2
//     -> door keypad (lock 1)
//   painted bowls carry 5, 2 and 6 petals -> tea cabinet dial 5-2-6
//     -> brass key + fuse
//   fuse -> fuse box -> electric bolt (lock 2)
//   brass key -> deadbolt (lock 3) -> sliding door -> dawn garden.
import { buildScene, initSceneFx } from './scene.js';
import { TeahouseAudio } from './audio.js';

const KEYPAD_CODE = '7392';
const DIAL_CODE = [5, 2, 6];

const ITEMS = {
  whisk: { icon: '筅', name: 'Bamboo whisk', text: 'A chasen whisk, still damp. Someone was mid-ceremony when the door clicked shut.' },
  note: { icon: '札', name: 'Ceremony note', text: '“Count what the bowls are wearing, left to right. The cabinet keeps the rest.”' },
  key: { icon: '🗝', name: 'Brass key', text: 'Heavy, warm from the cabinet, cut with a wave pattern. It wants a deadbolt.' },
  fuse: { icon: '⚡', name: 'Ceramic fuse', text: 'A fat ceramic fuse, unblown. The empty fuse box by the door is exactly its shape.' },
};

const HOTSPOTS = [
  { id: 'moon', label: 'Paper moon window', x: 6, y: 6, w: 34, h: 64 },
  { id: 'scroll', label: 'Hanging scroll', x: 47.5, y: 16, w: 12.5, h: 46 },
  { id: 'noren', label: 'Crane banner', x: 92, y: 12, w: 8, h: 52 },
  { id: 'lantern', label: 'Paper lantern', x: 60.5, y: 12, w: 8, h: 22 },
  { id: 'bonsai', label: 'Bonsai pine', x: 1.5, y: 43, w: 15.5, h: 45 },
  { id: 'table', label: 'Tea table', x: 26, y: 68, w: 40, h: 24 },
  { id: 'cabinet', label: 'Tea cabinet', x: 63.5, y: 41, w: 15.5, h: 38 },
  { id: 'fusebox', label: 'Fuse box', x: 76.9, y: 32, w: 5, h: 11 },
  { id: 'keypad', label: 'Door keypad', x: 76.9, y: 44.5, w: 5, h: 12 },
  { id: 'door', label: 'Shoji sliding door', x: 80.5, y: 14, w: 10.5, h: 68 },
  { id: 'deadbolt', label: 'Deadbolt', x: 77.3, y: 63, w: 4.4, h: 10 },
];

const state = {
  started: false,
  escaped: false,
  items: [],
  trayTaken: false,
  cabinetOpen: false,
  locks: { keypad: false, bolt: false, dead: false },
  hintsUsed: 0,
  hintStage: 0,
  startTime: null,
  elapsedBefore: 0,
  timerId: null,
  keypadEntry: '',
  dialValue: 0,
  dialEntry: [],
};

const audio = new TeahouseAudio();
const $ = (sel) => document.querySelector(sel);
const stage = $('#stage');

$('#scene').innerHTML = buildScene();
initSceneFx({
  reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  shotMode: new URLSearchParams(location.search).has('shot'),
});

function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
function elapsed() {
  return state.elapsedBefore + (state.startTime ? Date.now() - state.startTime : 0);
}
function tickTimer() { $('#timer').textContent = fmtTime(elapsed()); }

function say(title, html) {
  $('#examineTitle').textContent = title;
  $('#examineText').innerHTML = html;
}
function objective(text) { $('#objective').textContent = text; }

function renderInventory() {
  const wrap = $('#invSlots');
  wrap.innerHTML = '';
  for (let i = 0; i < 4; i++) {
    const id = state.items[i];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inv-slot' + (id ? ' filled' : '');
    if (id) {
      btn.innerHTML = `<span class="inv-icon">${ITEMS[id].icon}</span><span>${ITEMS[id].name}</span>`;
      btn.setAttribute('aria-label', `Inspect ${ITEMS[id].name}`);
      btn.addEventListener('click', () => {
        audio.pluck(i + 1);
        say(ITEMS[id].name, ITEMS[id].text);
      });
    } else {
      btn.innerHTML = '<span class="inv-icon">·</span><span>empty</span>';
      btn.setAttribute('aria-label', 'Empty tray slot');
    }
    wrap.appendChild(btn);
  }
}
function give(id) {
  if (!state.items.includes(id)) state.items.push(id);
  renderInventory();
}
function has(id) { return state.items.includes(id); }

function renderLocks() {
  const map = { keypad: '#lockKeypad', bolt: '#lockBolt', dead: '#lockDead' };
  for (const [k, sel] of Object.entries(map)) $(sel).classList.toggle('open', state.locks[k]);
  document.body.classList.toggle('keypad-open', state.locks.keypad);
  document.body.classList.toggle('bolt-open', state.locks.bolt);
  document.body.classList.toggle('dead-open', state.locks.dead);
  const left = Object.values(state.locks).filter(v => !v).length;
  if (state.escaped) objective('Dawn. You are out.');
  else if (left === 0) objective('All three locks are open. Slide the door.');
  else if (left === 1) objective('One lock to go. The moon is setting.');
  else if (left === 2) objective('One lock open. Two to go — the cabinet holds what you need.');
}

function openModal(id) {
  $(id).hidden = false;
  const focusable = $(id).querySelector('#dial, #keypadGrid button, button');
  if (focusable) focusable.focus();
}
function closeModals() {
  $('#keypadModal').hidden = true;
  $('#dialModal').hidden = true;
}
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { audio.click(); closeModals(); }));
document.querySelectorAll('.modal-backdrop').forEach(bd => bd.addEventListener('click', (e) => { if (e.target === bd) closeModals(); }));

/* keypad */
const keypadGrid = $('#keypadGrid');
for (const key of ['1','2','3','4','5','6','7','8','9','Clear','0','⌫']) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = key;
  btn.dataset.key = key;
  if (key.length > 1) btn.className = 'wide';
  btn.setAttribute('aria-label', key === '⌫' ? 'Delete digit' : `Key ${key}`);
  btn.addEventListener('click', () => pressKey(key));
  keypadGrid.appendChild(btn);
}
function renderKeypad() {
  [...$('#keypadDisplay').children].forEach((el, i) => { el.textContent = state.keypadEntry[i] || ''; });
}
function pressKey(key) {
  if (key === 'Clear') state.keypadEntry = '';
  else if (key === '⌫') state.keypadEntry = state.keypadEntry.slice(0, -1);
  else if (state.keypadEntry.length < 4) state.keypadEntry += key;
  audio.beep(state.keypadEntry.length);
  renderKeypad();
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.locks.keypad = true;
      audio.clunk(); audio.pluck(4);
      closeModals();
      say('Door keypad', 'Seven, three, nine, two. Somewhere inside the door, a small <strong>click</strong>. Lock one is open.');
      renderLocks();
    } else {
      audio.buzz();
      const modal = $('#keypadModal .modal');
      modal.classList.remove('shake'); void modal.offsetWidth; modal.classList.add('shake');
      state.keypadEntry = '';
      setTimeout(renderKeypad, 380);
    }
  }
}

/* dial */
const dialEl = $('#dial');
for (let i = 0; i < 10; i++) {
  const span = document.createElement('span');
  span.className = 'dial-num';
  span.textContent = i;
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
  span.style.transform = `translate(${Math.cos(a) * 82 - 6}px, ${Math.sin(a) * 82 - 11}px)`;
  dialEl.appendChild(span);
}
function renderDial() {
  dialEl.style.transform = `rotate(${-state.dialValue * 36}deg)`;
  $('#dialCenter').textContent = state.dialValue;
  dialEl.setAttribute('aria-valuenow', state.dialValue);
  [...$('#dialSlots').children].forEach((el, i) => { el.textContent = state.dialEntry[i] ?? '–'; });
}
function turnDial(delta) {
  state.dialValue = (state.dialValue + delta + 10) % 10;
  audio.click();
  renderDial();
}
$('#dialLeft').addEventListener('click', () => turnDial(-1));
$('#dialRight').addEventListener('click', () => turnDial(1));
$('#dialClear').addEventListener('click', () => { state.dialEntry = []; audio.click(); renderDial(); });
$('#dialSet').addEventListener('click', setDialNumber);
function setDialNumber() {
  if (state.dialEntry.length >= 3) return;
  state.dialEntry.push(state.dialValue);
  audio.beep(state.dialEntry.length + 2);
  renderDial();
  if (state.dialEntry.length === 3) {
    if (state.dialEntry.every((v, i) => v === DIAL_CODE[i])) {
      state.cabinetOpen = true;
      give('key'); give('fuse');
      audio.clunk(); audio.pluck(5);
      closeModals();
      say('The tea cabinet', 'Five, two, six — the bowls were wearing the combination all along. Inside: a <strong>brass key</strong> and a <strong>ceramic fuse</strong>, nested in silk.');
      objective('Key and fuse in hand. The fuse box and deadbolt are waiting.');
    } else {
      audio.buzz();
      const modal = $('#dialModal .modal');
      modal.classList.remove('shake'); void modal.offsetWidth; modal.classList.add('shake');
      state.dialEntry = [];
      setTimeout(renderDial, 380);
    }
  }
}
let dialDrag = null;
dialEl.addEventListener('pointerdown', (e) => { dialDrag = { x: e.clientX, value: state.dialValue }; dialEl.setPointerCapture(e.pointerId); });
dialEl.addEventListener('pointermove', (e) => {
  if (!dialDrag) return;
  const steps = Math.round((e.clientX - dialDrag.x) / 26);
  const next = ((dialDrag.value + steps) % 10 + 10) % 10;
  if (next !== state.dialValue) { state.dialValue = next; audio.click(); renderDial(); }
});
dialEl.addEventListener('pointerup', () => { dialDrag = null; });

/* hotspots */
const tooltip = $('#tooltip');
const hotWrap = $('#hotspots');
for (const h of HOTSPOTS) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hotspot';
  btn.dataset.id = h.id;
  btn.setAttribute('aria-label', h.label);
  btn.style.left = h.x + '%'; btn.style.top = h.y + '%';
  btn.style.width = h.w + '%'; btn.style.height = h.h + '%';
  btn.addEventListener('click', () => examine(h.id));
  btn.addEventListener('mouseenter', () => {
    tooltip.textContent = h.label;
    tooltip.style.left = (h.x + h.w / 2) + '%';
    tooltip.style.top = h.y + '%';
    tooltip.classList.add('show');
  });
  btn.addEventListener('mouseleave', () => tooltip.classList.remove('show'));
  btn.addEventListener('focus', () => {
    tooltip.textContent = h.label;
    tooltip.style.left = (h.x + h.w / 2) + '%';
    tooltip.style.top = h.y + '%';
    tooltip.classList.add('show');
  });
  btn.addEventListener('blur', () => tooltip.classList.remove('show'));
  hotWrap.appendChild(btn);
}

function examine(id) {
  if (!state.started || state.escaped) return;
  audio.pluck(id.length);
  switch (id) {
    case 'moon':
      say('Paper moon window', 'A moon the size of a doorway, painted on paper and lit from behind. Pine branches, three cranes, a pagoda on the far shore. It does not open; it <em>glows</em>.');
      break;
    case 'scroll':
      say('Hanging scroll', 'Four numerals in a tea master’s hand, top to bottom: <strong>七 · 三 · 九 · 二</strong> — seven, three, nine, two. House numbers, perhaps. Or a keypad code.');
      break;
    case 'noren':
      say('Crane banner', 'Indigo cloth, one white crane mid-flight. Behind it: the garden, and a door that is not yours to use. The teahouse keeps its secrets in plainer places.');
      break;
    case 'lantern':
      say('Paper lantern', 'Warm paper, cherry blossom painted down one side. It sways almost imperceptibly, like it is listening.');
      break;
    case 'bonsai':
      say('Bonsai pine', 'Eighty years old and entirely unbothered by your predicament. Fallen petals have settled in its branches, pointing — rudely — at the scroll.');
      break;
    case 'table':
      if (!state.trayTaken) {
        state.trayTaken = true;
        give('whisk'); give('note');
        say('Tea table', 'On the tray: a <strong>bamboo whisk</strong> and a <strong>ceremony note</strong>. The kettle is still steaming. Three painted bowls sit in a row, wearing their petals.');
        objective('Read the note. Count what the bowls are wearing.');
      } else {
        say('Painted bowls', 'Three bowls in a row, left to right: the first wears <strong>5</strong> pink petals, the second <strong>2</strong> white ones, the third <strong>6</strong> vermilion. The note said the cabinet keeps the rest.');
      }
      break;
    case 'cabinet':
      if (state.cabinetOpen) say('The tea cabinet', 'Open and empty but for silk. It smells of cedar and old matcha.');
      else { state.dialEntry = []; renderDial(); openModal('#dialModal'); }
      break;
    case 'keypad':
      if (state.locks.keypad) say('Door keypad', 'Its little lamp burns pine-green. Lock one is open; the scroll can rest.');
      else { state.keypadEntry = ''; renderKeypad(); openModal('#keypadModal'); }
      break;
    case 'fusebox':
      if (state.locks.bolt) say('Fuse box', 'The fuse sits snug and humming. The electric bolt has retracted into the door frame.');
      else if (has('fuse')) {
        state.locks.bolt = true;
        audio.clunk(); audio.pluck(3);
        say('Fuse box', 'The ceramic fuse clicks home. A hum, a shudder — the <strong>electric bolt</strong> slides back into the frame. Lock two is open.');
        renderLocks();
      } else say('Fuse box', 'An empty socket, exactly fuse-shaped, and a red lamp that has seen things. Something ceramic belongs here.');
      break;
    case 'deadbolt':
      if (state.locks.dead) say('Deadbolt', 'Turned and open. The brass key did its one job beautifully.');
      else if (has('key')) {
        state.locks.dead = true;
        audio.clunk(); audio.pluck(2);
        say('Deadbolt', 'The brass key turns like it was cut yesterday. <strong>Lock three is open.</strong>');
        renderLocks();
      } else say('Deadbolt', 'A serious lock in a paper house. It wants a brass key, and it is not negotiating.');
      break;
    case 'door': {
      const left = [];
      if (!state.locks.keypad) left.push('the keypad');
      if (!state.locks.bolt) left.push('the electric bolt');
      if (!state.locks.dead) left.push('the deadbolt');
      if (left.length) {
        audio.buzz();
        say('Sliding door', `It rattles in its track and stays. Still holding: <strong>${left.join(', ')}</strong>.`);
      } else escape();
      break;
    }
  }
}

function escape() {
  state.escaped = true;
  state.elapsedBefore = elapsed();
  state.startTime = null;
  clearInterval(state.timerId);
  document.body.classList.add('escaped');
  audio.slide();
  setTimeout(() => audio.chime(), 650);
  renderLocks();
  const mins = state.elapsedBefore / 60000;
  $('#statTime').textContent = fmtTime(state.elapsedBefore);
  $('#statHints').textContent = state.hintsUsed;
  $('#statRating').textContent = state.hintsUsed === 0 && mins < 7 ? 'Tea master'
    : state.hintsUsed <= 2 ? 'Tea apprentice' : 'Honoured guest';
  setTimeout(() => { $('#endingCard').hidden = false; $('#againBtn').focus(); }, 1500);
}

/* hints: progressive, keyed to the furthest unsolved step */
const HINTS = [
  'Start with the tea table. Tea masters leave useful things on trays.',
  'The hanging scroll is four numerals in a column. Kanji count too.',
  'Seven, three, nine, two — try them on the door keypad.',
  'The ceremony note: count what the bowls are wearing, left to right.',
  'Five petals, two petals, six petals. The tea cabinet dial wants 5-2-6.',
  'The fuse belongs in the fuse box beside the door. The key belongs in the deadbolt.',
  'All three locks open? Click the sliding door itself.',
];
$('#hintBtn').addEventListener('click', () => {
  if (!state.started || state.escaped) return;
  let stageIdx;
  if (!state.trayTaken) stageIdx = 0;
  else if (!state.locks.keypad) stageIdx = Math.min(1 + state.hintStage, 2);
  else if (!state.cabinetOpen) stageIdx = Math.min(3 + state.hintStage, 4);
  else if (!state.locks.bolt || !state.locks.dead) stageIdx = 5;
  else stageIdx = 6;
  state.hintStage++;
  state.hintsUsed++;
  audio.pluck(1);
  say('A whisper from the room', HINTS[stageIdx]);
});

$('#soundBtn').addEventListener('click', () => {
  const on = !audio.enabled;
  audio.setEnabled(on);
  $('#soundBtn').textContent = on ? 'Sound on' : 'Sound off';
  $('#soundBtn').setAttribute('aria-pressed', String(on));
  if (on) audio.pluck(0);
});
$('#resetBtn').addEventListener('click', () => location.reload());
$('#againBtn').addEventListener('click', () => location.reload());

function begin() {
  if (state.started) return;
  state.started = true;
  document.body.classList.remove('title-open');
  $('#titleCard').style.display = 'none';
  state.startTime = Date.now();
  state.timerId = setInterval(tickTimer, 500);
  tickTimer();
  audio.pluck(0);
}
$('#beginBtn').addEventListener('click', begin);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModals(); return; }
  if (!$('#keypadModal').hidden) {
    if (/^[0-9]$/.test(e.key)) pressKey(e.key);
    else if (e.key === 'Backspace') pressKey('⌫');
    return;
  }
  if (!$('#dialModal').hidden) {
    if (e.key === 'ArrowLeft') { turnDial(-1); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { turnDial(1); e.preventDefault(); }
    else if (e.key === 'Enter') { setDialNumber(); e.preventDefault(); }
  }
});

/* screenshot presets: real renders of the game's own state */
const shot = new URLSearchParams(location.search).get('shot');
renderInventory();
renderLocks();
renderKeypad();
renderDial();
if (shot === 'keypad' || shot === 'safe' || shot === 'escaped') {
  begin();
  state.elapsedBefore = 187000;
  state.startTime = Date.now();
  tickTimer();
  state.trayTaken = true;
  give('whisk'); give('note');
  if (shot === 'keypad') {
    say('Hanging scroll', 'Four numerals in a tea master’s hand, top to bottom: <strong>七 · 三 · 九 · 二</strong> — seven, three, nine, two. House numbers, perhaps. Or a keypad code.');
    state.keypadEntry = '73';
    renderKeypad();
    openModal('#keypadModal');
  } else if (shot === 'safe') {
    state.locks.keypad = true;
    renderLocks();
    say('Painted bowls', 'Three bowls in a row, left to right: the first wears <strong>5</strong> pink petals, the second <strong>2</strong> white ones, the third <strong>6</strong> vermilion. The note said the cabinet keeps the rest.');
    state.dialValue = 5;
    state.dialEntry = [5];
    renderDial();
    openModal('#dialModal');
  } else if (shot === 'escaped') {
    give('key'); give('fuse');
    state.cabinetOpen = true;
    state.locks = { keypad: true, bolt: true, dead: true };
    state.elapsedBefore = 372000;
    state.startTime = Date.now();
    tickTimer();
    renderLocks();
    escape();
  }
}
window.__teahouse = { state, examine, pressKey, turnDial, setDialNumber, begin };
