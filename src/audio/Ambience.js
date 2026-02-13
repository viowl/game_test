export class Ambience {
  constructor() {
    this.started = false;
    this.ctx = null;
    this.master = null;
    this.droneGain = null;
    this.droneOsc = null;
    this.noiseGain = null;
    this.noiseFilter = null;
    this.heartbeatGain = null;
    this.heartbeatOsc = null;
  }

  start() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    this.ctx = new AudioContextClass();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.15;
    this.master.connect(this.ctx.destination);

    this.createDrone();
    this.createNoiseBed();

    this.started = true;
  }

  createDrone() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 46;

    gain.gain.value = 0.06;

    lfo.type = 'sine';
    lfo.frequency.value = 0.16;
    lfoGain.gain.value = 5;

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.connect(gain);
    gain.connect(this.master);

    this.droneOsc = osc;
    this.droneGain = gain;

    osc.start();
    lfo.start();
  }

  createNoiseBed() {
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const channel = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      channel[i] = (Math.random() * 2 - 1) * 0.22;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.4;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.045;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);

    this.noiseGain = gain;
    this.noiseFilter = filter;

    src.start();
  }

  updateThreat(threat, elapsed) {
    if (!this.started || !this.ctx) {
      return;
    }

    const now = this.ctx.currentTime;
    const t = Math.max(0, Math.min(1, threat));

    if (this.droneGain) {
      this.droneGain.gain.setTargetAtTime(0.055 + t * 0.08, now, 0.08);
    }

    if (this.noiseGain) {
      this.noiseGain.gain.setTargetAtTime(0.04 + t * 0.12, now, 0.07);
    }

    if (this.noiseFilter) {
      this.noiseFilter.frequency.setTargetAtTime(420 + t * 520, now, 0.08);
      this.noiseFilter.Q.setTargetAtTime(0.4 + t * 1.8, now, 0.08);
    }

    if (this.droneOsc) {
      this.droneOsc.frequency.setTargetAtTime(46 + t * 9, now, 0.09);
    }

    if (!this.heartbeatOsc && t > 0.25) {
      this.heartbeatOsc = this.ctx.createOscillator();
      this.heartbeatOsc.type = 'sine';
      this.heartbeatOsc.frequency.value = 48;

      this.heartbeatGain = this.ctx.createGain();
      this.heartbeatGain.gain.value = 0;

      this.heartbeatOsc.connect(this.heartbeatGain);
      this.heartbeatGain.connect(this.master);
      this.heartbeatOsc.start();
    }

    if (this.heartbeatOsc && this.heartbeatGain) {
      const pulse = Math.max(0, Math.sin(elapsed * (5.6 + t * 2.3))) ** 2;
      const pulseGain = pulse * t * 0.12;
      this.heartbeatGain.gain.setTargetAtTime(pulseGain, now, 0.03);
    }
  }

  playZombieMoan(intensity = 0.5, pan = 0, variant = 'normal') {
    if (!this.started || !this.ctx || !this.master) {
      return;
    }

    const now = this.ctx.currentTime;
    const t = Math.max(0, Math.min(1, intensity));
    const isElite = variant === 'elite';
    const moanLength = (isElite ? 1.0 : 0.7) + Math.random() * (isElite ? 1.1 : 0.9);
    const startFreq = (isElite ? 78 : 120) + Math.random() * (isElite ? 34 : 55);
    const endFreq = (isElite ? 54 : 82) + Math.random() * (isElite ? 18 : 24);

    const carrier = this.ctx.createOscillator();
    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(startFreq, now);
    carrier.frequency.exponentialRampToValueAtTime(endFreq, now + moanLength);

    const undertone = this.ctx.createOscillator();
    undertone.type = 'sawtooth';
    undertone.frequency.setValueAtTime(startFreq * 0.5, now);
    undertone.frequency.exponentialRampToValueAtTime(endFreq * 0.5, now + moanLength);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime((isElite ? 260 : 420) + t * (isElite ? 190 : 280), now);
    filter.Q.value = isElite ? 1.5 : 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime((isElite ? 0.05 : 0.035) + t * (isElite ? 0.08 : 0.06), now + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + moanLength);

    const panner = typeof this.ctx.createStereoPanner === 'function' ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = Math.max(-1, Math.min(1, pan));
    }

    carrier.connect(filter);
    undertone.connect(filter);
    filter.connect(gain);

    if (panner) {
      gain.connect(panner);
      panner.connect(this.master);
    } else {
      gain.connect(this.master);
    }

    carrier.start(now);
    undertone.start(now);
    carrier.stop(now + moanLength + 0.02);
    undertone.stop(now + moanLength + 0.02);
  }
}
