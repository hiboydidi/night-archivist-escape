// Synthesized sound only — no audio files. Rain on glass (filtered noise),
// fountain trickle, wooden clicks, keypad beeps, a wrong-code buzz, brass
// clunks, the orrery winding up, water rushing through the irrigation
// pipes and a dawn chime, all from oscillators and one noise buffer.

export class ConservatoryAudio {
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
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }

  setEnabled(on) {
    this.enabled = on;
    if (on && this.ensure()) this.startRain();
    if (!on) this.stopRain();
    return this.enabled;
  }

  noiseBuffer() {
    if (this._noise) return this._noise;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.2;
    }
    this._noise = buf;
    return buf;
  }

  startRain() {
    if (this.rainGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer();
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2400;
    filter.Q.value = 0.45;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;
    this.rainGain.gain.linearRampToValueAtTime(0.075, this.ctx.currentTime + 1.6);
    src.connect(filter).connect(this.rainGain).connect(this.master);
    src.start();
    this.rainSrc = src;
  }

  stopRain() {
    if (!this.rainGain) return;
    const g = this.rainGain, src = this.rainSrc;
    g.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.4);
    setTimeout(() => { try { src.stop(); } catch { /* already stopped */ } }, 500);
    this.rainGain = null;
    this.rainSrc = null;
  }

  tone(freq, dur = 0.14, type = 'sine', vol = 0.16, when = 0, slideTo = null) {
    if (!this.enabled || !this.ensure()) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(1150, 0.05, 'triangle', 0.07); }
  leaf() { this.tone(520, 0.09, 'sine', 0.05, 0, 380); }
  beep(n = 0) { this.tone(880 + n * 90, 0.1, 'sine', 0.12); }
  buzz() { this.tone(148, 0.32, 'square', 0.07); this.tone(156, 0.32, 'square', 0.05, 0.02); }
  clunk() {
    this.tone(96, 0.24, 'sine', 0.3, 0, 52);
    this.tone(420, 0.07, 'triangle', 0.08, 0.01);
  }
  unlock() {
    this.clunk();
    this.tone(1318, 0.22, 'sine', 0.11, 0.1);
    this.tone(1760, 0.3, 'sine', 0.09, 0.2);
  }
  pickup() {
    this.tone(784, 0.12, 'triangle', 0.1);
    this.tone(1175, 0.18, 'triangle', 0.09, 0.08);
  }
  splash() {
    if (!this.enabled || !this.ensure()) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2600, this.ctx.currentTime + 0.5);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.16, this.ctx.currentTime + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.1);
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    src.stop(this.ctx.currentTime + 1.2);
  }
  windUp() {
    for (let i = 0; i < 9; i++) {
      this.tone(300 + i * 85, 0.09, 'triangle', 0.07, i * 0.11);
      this.tone(1900, 0.03, 'square', 0.025, i * 0.11);
    }
    this.splash();
  }
  dawn() {
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      this.tone(f, 0.55, 'sine', 0.1, i * 0.16));
  }
}
