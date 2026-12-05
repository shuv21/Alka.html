/**
 * Soft romantic Web Audio API celebration soundscape.
 * Synthesizes a warm celesta/harp ascending arpeggio, velvety harmonic pad,
 * and delicate shimmer chimes with zero external audio dependencies.
 */

class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore autoplay restrictions if not triggered by user gesture
      });
    }

    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, now, 0.05);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playHarpNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    volume: number
  ) {
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, startTime);
    harmonicGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.55);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 4.5, 4200), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 650), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.028);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc.connect(filter);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    harmonic.start(startTime);
    osc.stop(startTime + duration + 0.05);
    harmonic.stop(startTime + duration + 0.05);
  }

  private playWarmPadChord(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    startTime: number,
    duration: number,
    volume: number
  ) {
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Slight romantic detune for warm chorus richness
      osc.frequency.setValueAtTime(freq * (idx % 2 === 0 ? 1.0012 : 0.9988), startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.75);
      gain.gain.setValueAtTime(volume * 0.88, startTime + duration - 1.4);
      gain.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.1);
    });
  }

  /**
   * Plays a lush ~6.5s soft romantic celebration soundscape:
   * gentle heart-bloom swell + ascending harp/celesta melody + sparkling bell finale.
   */
  public playCelebrationSound() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + 0.02;
    const dest = this.masterGain;

    // 1. Warm velvety romantic pad chords: Fmaj9 -> Cmaj9
    this.playWarmPadChord(ctx, dest, [174.61, 220.0, 261.63, 329.63, 392.0], now, 3.6, 0.052);
    this.playWarmPadChord(ctx, dest, [196.0, 246.94, 293.66, 392.0, 523.25], now + 2.5, 4.2, 0.048);

    // 2. Immediate radiant harp glissando blooming right on YES click
    const bloomArpeggio = [
      { freq: 261.63, t: 0.0, dur: 1.9, vol: 0.14 }, // C4
      { freq: 329.63, t: 0.09, dur: 1.9, vol: 0.14 }, // E4
      { freq: 392.0, t: 0.18, dur: 2.0, vol: 0.15 }, // G4
      { freq: 440.0, t: 0.27, dur: 2.1, vol: 0.15 }, // A4
      { freq: 523.25, t: 0.37, dur: 2.4, vol: 0.17 }, // C5
      { freq: 659.25, t: 0.49, dur: 2.6, vol: 0.16 }, // E5
      { freq: 783.99, t: 0.62, dur: 2.8, vol: 0.15 }, // G5
      { freq: 1046.5, t: 0.78, dur: 3.1, vol: 0.13 }, // C6
    ];

    bloomArpeggio.forEach((n) => {
      this.playHarpNote(ctx, dest, n.freq, now + n.t, n.dur, n.vol);
    });

    // 3. Tender romantic melody phrase (seconds 1.4 - 5.4)
    const melody = [
      { freq: 659.25, t: 1.45, dur: 1.8, vol: 0.12 }, // E5
      { freq: 587.33, t: 1.85, dur: 1.6, vol: 0.11 }, // D5
      { freq: 523.25, t: 2.25, dur: 2.1, vol: 0.13 }, // C5
      { freq: 659.25, t: 2.75, dur: 2.0, vol: 0.13 }, // E5
      { freq: 783.99, t: 3.18, dur: 2.3, vol: 0.14 }, // G5
      { freq: 880.0, t: 3.65, dur: 2.4, vol: 0.13 }, // A5
      { freq: 1046.5, t: 4.18, dur: 3.0, vol: 0.14 }, // C6
      { freq: 1318.5, t: 4.75, dur: 3.2, vol: 0.09 }, // E6 shimmer
    ];

    melody.forEach((n) => {
      this.playHarpNote(ctx, dest, n.freq, now + n.t, n.dur, n.vol);
    });

    // 4. Delicate sparkle chimes floating softly in the upper register
    const sparkles = [1567.98, 1760.0, 2093.0, 1975.53, 2093.0];
    sparkles.forEach((freq, i) => {
      this.playHarpNote(ctx, dest, freq, now + 1.1 + i * 0.78, 1.4, 0.036);
    });
  }

  /**
   * Soft sparkling chime when tapping to release extra hearts.
   */
  public playTapSparkle() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + 0.01;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const startIdx = Math.floor(Math.random() * 2);
    notes.slice(startIdx, startIdx + 3).forEach((freq, i) => {
      this.playHarpNote(ctx, this.masterGain!, freq, now + i * 0.07, 1.15, 0.07);
    });
  }
}

export const romanticAudio = new RomanticAudioEngine();
