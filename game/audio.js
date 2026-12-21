// Synthesized sound only — no audio files. Koto-like plucks (pentatonic),
// soft rain, wooden clicks, a keypad beep, a wrong-code buzz, lock clunks
// and a dawn chime, all from oscillators and one noise buffer.

export class TeahouseAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.rainGain = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  setEnabled(on) {
    this.enabled = on;
    if (on && this.ensure()) this.startRain();
    if (!on) this.stopRain();
  }

  tone(freq, { type = 'sine', dur = 0.25, gain = 0.16, slide = null, delay = 0 } = {}) {
    if (!this.enabled || !this.ensure()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  pluck(step = 0) {
    // Miyako-bushi-ish pentatonic pluck.
    const scale = [293.66, 311.13, 392.0, 440.0, 466.16, 587.33];
    const f = scale[Math.abs(step) % scale.length];
    this.tone(f, { type: 'triangle', dur: 0.9, gain: 0.14 });
    this.tone(f * 2, { type: 'sine', dur: 0.35, gain: 0.04 });
  }

  click() { this.tone(740, { type: 'square', dur: 0.05, gain: 0.05 }); }
  beep(n = 0) { this.tone(620 + n * 45, { type: 'sine', dur: 0.12, gain: 0.1 }); }
  buzz() { this.tone(140, { type: 'sawtooth', dur: 0.32, gain: 0.1, slide: 110 }); }
  clunk() {
    this.tone(96, { type: 'sine', dur: 0.3, gain: 0.28, slide: 58 });
    this.tone(320, { type: 'square', dur: 0.06, gain: 0.05 });
  }
  slide() {
    if (!this.enabled || !this.ensure()) return;
    const t = this.ctx.currentTime;
    const src = this.noiseSource();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(500, t);
    filter.frequency.linearRampToValueAtTime(1100, t + 0.7);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.15);
    g.gain.linearRampToValueAtTime(0, t + 0.85);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + 0.9);
  }
  chime() {
    [587.33, 739.99, 880, 1174.66].forEach((f, i) =>
      this.tone(f, { type: 'sine', dur: 1.1, gain: 0.12, delay: i * 0.16 }));
  }

  noiseSource() {
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    return src;
  }

  startRain() {
    if (this.rainGain || !this.ctx) return;
    const src = this.noiseSource();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.028;
    src.connect(filter).connect(this.rainGain).connect(this.master);
    src.start();
    this.rainSrc = src;
  }

  stopRain() {
    if (this.rainSrc) { try { this.rainSrc.stop(); } catch { /* already stopped */ } }
    this.rainSrc = null;
    this.rainGain = null;
  }
}
