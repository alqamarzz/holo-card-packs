// Synthesized Web Audio sound effects — zero external audio files needed.
// Sound is OFF by default and controlled strictly by user toggle.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      this.ensureContext();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playClick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playHoverCard() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.05);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playTear(duration = 2.2) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Crisp crinkly foil rip noise with subtle bursts matching slow tear
      const t = i / bufferSize;
      const flutter = 0.58 + 0.42 * Math.sin(t * 145) * Math.cos(t * 43);
      data[i] = (Math.random() * 2 - 1) * flutter;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(2000, now);
    bandpass.frequency.exponentialRampToValueAtTime(5200, now + duration);
    bandpass.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.08);
    gain.gain.setValueAtTime(0.1, now + duration * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);

    // Rising rainbow shimmer chord underneath the tear
    const freqs = [392, 523.25, 659.25, 783.99];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.85, now + idx * (duration * 0.14));
      osc.frequency.exponentialRampToValueAtTime(f * 1.15, now + duration);
      g.gain.setValueAtTime(0.001, now + idx * (duration * 0.14));
      g.gain.linearRampToValueAtTime(0.03, now + idx * (duration * 0.14) + 0.22);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.18);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * (duration * 0.14));
      osc.stop(now + duration + 0.22);
    });
  }

  public playBurst() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Soft punchy pop
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.22);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);

    // Sparkle confetti chime arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const o = ctx.createOscillator();
      const gn = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, t);
      gn.gain.setValueAtTime(0.001, t);
      gn.gain.linearRampToValueAtTime(0.06, t + 0.015);
      gn.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      o.connect(gn);
      gn.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.45);
    });
  }

  public playCardReveal(index: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 1046.5];
    const f = scale[index % scale.length];
    const o = ctx.createOscillator();
    const gn = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, now);
    o.frequency.exponentialRampToValueAtTime(f * 1.02, now + 0.16);
    gn.gain.setValueAtTime(0.001, now);
    gn.gain.linearRampToValueAtTime(0.05, now + 0.015);
    gn.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    o.connect(gn);
    gn.connect(ctx.destination);
    o.start(now);
    o.stop(now + 0.3);
  }
}

export const soundEngine = new SoundEngine();
