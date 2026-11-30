/**
 * Sal-unitech - Cosmic Web Audio Synthesizer
 * Procedural ambient space drone, harmonic pad chord progression, and hover chimes
 */

class CosmicAudioEngine {
  constructor() {
    this.isPlaying = false;
    this.ctx = null;
    this.masterGain = null;
    this.droneGain = null;
    this.oscillators = [];
    this.filter = null;
    this.lfo = null;
    this.lfoGain = null;
    this.analyser = null;
    this.animFrame = null;
    this.onVisualizerTick = null;
  }

  initContext() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();

    // Master volume
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);

    // Audio analyser for real-time visualizer
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  toggle() {
    this.initContext();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.play();
      return true;
    }
  }

  play() {
    if (this.isPlaying) return;
    this.initContext();

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.35, now + 2.0);

    // Filter for deep space warm resonance
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(320, now);
    this.filter.Q.setValueAtTime(3.5, now);
    this.filter.connect(this.masterGain);

    // Sub-bass drone & ethereal harmonic chords (F# minor space chord: F#1, C#2, A2, E3, G#3)
    const frequencies = [46.25, 69.30, 110.00, 164.81, 207.65];

    this.oscillators = frequencies.map((freq, i) => {
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();

      // Alternating sine and gentle triangle waves for organic warmth
      osc.type = i === 0 ? 'sine' : (i % 2 === 0 ? 'triangle' : 'sine');
      osc.frequency.setValueAtTime(freq, now);

      // Slight detune for celestial shimmer
      osc.detune.setValueAtTime((Math.random() - 0.5) * 8, now);

      const gainVal = i === 0 ? 0.35 : 0.12 / (i * 0.7 + 1);
      oscGain.gain.setValueAtTime(gainVal, now);

      osc.connect(oscGain);
      oscGain.connect(this.filter);
      osc.start(now);
      return { osc, gain: oscGain };
    });

    // LFO for filter breath/pulse
    this.lfo = this.ctx.createOscillator();
    this.lfoGain = this.ctx.createGain();
    this.lfo.frequency.setValueAtTime(0.12, now); // Slow 8.3-second breathing cycle
    this.lfoGain.gain.setValueAtTime(140, now);

    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.filter.frequency);
    this.lfo.start(now);

    this.isPlaying = true;
    this.startVisualizer();
  }

  stop() {
    if (!this.isPlaying) return;
    const now = this.ctx.currentTime;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);

    setTimeout(() => {
      this.oscillators.forEach(({ osc }) => {
        try { osc.stop(); osc.disconnect(); } catch (e) {}
      });
      if (this.lfo) {
        try { this.lfo.stop(); this.lfo.disconnect(); } catch (e) {}
      }
      this.oscillators = [];
      this.isPlaying = false;
      this.stopVisualizer();
    }, 1300);
  }

  // Interactive micro-sound: Crystalline hover chime
  playHoverChime(pitchMultiplier = 1.0) {
    if (!this.isPlaying || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      // Harmonic high chime
      const baseFreq = 880 * pitchMultiplier;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.15);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {}
  }

  // Shape Morphing Sound Effect: Frequency sweep
  playMorphSweep() {
    if (!this.isPlaying || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.4);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.9);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 1.05);
    } catch (e) {}
  }

  startVisualizer() {
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    const loop = () => {
      if (!this.isPlaying) return;
      this.analyser.getByteFrequencyData(dataArray);

      // Average levels for 4 equalizer bars
      const bar1 = dataArray[1] / 255;
      const bar2 = dataArray[4] / 255;
      const bar3 = dataArray[8] / 255;
      const bar4 = dataArray[12] / 255;

      if (this.onVisualizerTick) {
        this.onVisualizerTick([bar1, bar2, bar3, bar4]);
      }
      this.animFrame = requestAnimationFrame(loop);
    };
    loop();
  }

  stopVisualizer() {
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    if (this.onVisualizerTick) {
      this.onVisualizerTick([0.15, 0.15, 0.15, 0.15]);
    }
  }
}

window.CosmicAudioEngine = CosmicAudioEngine;
