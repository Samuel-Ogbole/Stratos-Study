/**
 * Zero-dependency Web Audio API procedural soundscape generator:
 * - Warm jet cabin hum (filtered pink/brown noise + subtle turbine fundamental)
 * - Rain on fuselage glass (bandpass noise + gentle droplet shimmer)
 * - Classic aviation cabin seatbelt / boarding chime & touchdown chord
 */
class CabinSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.humNode = null;
    this.humGain = null;
    this.rainNode = null;
    this.rainGain = null;
    this.volume = 0.45;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  createNoiseBuffer(seconds = 3, brown = true) {
    const ctx = this.ctx;
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
        data[i] *= 2.8;
      } else {
        data[i] = white * 0.45;
      }
    }
    return buffer;
  }

  syncAudio({ cabinHum, rain, volume }) {
    this.volume = typeof volume === 'number' ? volume : this.volume;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.12);
    }

    if (cabinHum) {
      this.startCabinHum();
    } else {
      this.stopCabinHum();
    }

    if (rain) {
      this.startRain();
    } else {
      this.stopRain();
    }
  }

  startCabinHum() {
    if (this.humNode) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(4, true);
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 210;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.45, ctx.currentTime + 0.8);

    src.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.humNode = src;
    this.humGain = gain;
  }

  stopCabinHum() {
    if (!this.humNode || !this.ctx) return;
    const node = this.humNode;
    const gain = this.humGain;
    this.humNode = null;
    this.humGain = null;
    try {
      gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
      setTimeout(() => {
        try { node.stop(); } catch {}
      }, 450);
    } catch {}
  }

  startRain() {
    if (this.rainNode) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const src = ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(3, false);
    src.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1150;
    bp.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.7);

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.rainNode = src;
    this.rainGain = gain;
  }

  stopRain() {
    if (!this.rainNode || !this.ctx) return;
    const node = this.rainNode;
    const gain = this.rainGain;
    this.rainNode = null;
    this.rainGain = null;
    try {
      gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
      setTimeout(() => {
        try { node.stop(); } catch {}
      }, 450);
    } catch {}
  }

  /**
   * Iconic two-tone private jet cabin "bing-bong" boarding chime.
   */
  playBoardingChime(enabled = true) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this._tone(659.25, now, 0.45, 0.22); // E5
    this._tone(523.25, now + 0.34, 0.75, 0.24); // C5
  }

  /**
   * Warm major-9th arrival touchdown chime.
   */
  playLandingChime(enabled = true) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this._tone(freq, now + idx * 0.12, 1.0, 0.18);
    });
  }

  playPurchaseChime(enabled = true) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this._tone(587.33, now, 0.25, 0.18);
    this._tone(880, now + 0.12, 0.45, 0.2);
  }

  _tone(freq, startTime, duration, peak) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }
}

export const soundEngine = new CabinSoundEngine();
