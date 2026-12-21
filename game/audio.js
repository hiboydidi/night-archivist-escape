// Synthesized sound only — no audio files. Soft rain (filtered noise),
// wooden clicks, a keypad beep, a wrong-code buzz, lock clunks, a cat purr
// and a dawn chime, all from oscillators and one noise buffer.

export class ArchiveAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.rainNodes = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.ctx.resume();
      this.startRain();
    } else {
      this.stopRain();
    }
    return this.enabled;
  }

  tone(freq, dur = 0.15, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  click() { this.tone(740, 0.06, 'triangle', 0.07); }
  paper() { this.tone(320, 0.12, 'triangle', 0.05, 0, 210); }
  keyBeep(n = 5) { this.tone(620 + n * 46, 0.11, 'sine', 0.1); }
  dialTick() { this.tone(1180, 0.035, 'square', 0.028); }
  buzz() {
    this.tone(138, 0.34, 'sawtooth', 0.09);
    this.tone(146, 0.34, 'sawtooth', 0.07);
  }
  clunk() {
    this.tone(96, 0.22, 'sine', 0.24, 0, 52);
    this.tone(420, 0.07, 'triangle', 0.09, 0.02);
  }
  unlock() {
    this.clunk();
    [660, 880, 1320].forEach((f, i) => this.tone(f, 0.32, 'sine', 0.1, 0.09 + i * 0.11));
  }
  pickup() {
    this.tone(880, 0.14, 'triangle', 0.1);
    this.tone(1174, 0.22, 'triangle', 0.09, 0.08);
  }
  purr() {
    if (!this.enabled || !this.ctx) return;
    for (let i = 0; i < 9; i++) this.tone(58, 0.13, 'sine', 0.16, i * 0.16, 50);
  }
  dawn() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      this.tone(f, 0.9, 'sine', 0.11, i * 0.17));
    this.tone(262, 1.6, 'triangle', 0.08, 0.1);
  }

  startRain() {
    if (!this.ctx || this.rainNodes) return;
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.035 * white) / 1.035;
      data[i] = last * 3.2;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 820;
    const amp = this.ctx.createGain();
    amp.gain.value = 0.055;
    src.connect(filter).connect(amp).connect(this.ctx.destination);
    src.start();
    this.rainNodes = { src, amp };
  }

  stopRain() {
    if (!this.rainNodes) return;
    try { this.rainNodes.src.stop(); } catch { /* already stopped */ }
    this.rainNodes = null;
  }
}
