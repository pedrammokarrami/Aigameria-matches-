/**
 * Zero-dependency Web Audio API PlayStation-style (PS5 / PS4) System Menu Sound Synthesizer.
 * Unlocks automatically on first user gesture.
 */

let audioCtx: AudioContext | null = null;
let unlocked = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function initPsAudioUnlock(): () => void {
  if (typeof window === 'undefined' || unlocked) return () => {};
  const unlock = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    unlocked = true;
  };
  const events: Array<keyof WindowEventMap> = ['pointerdown', 'touchstart', 'keydown'];
  events.forEach((ev) => window.addEventListener(ev, unlock, { passive: true, once: true }));
  return () => {
    events.forEach((ev) => window.removeEventListener(ev, unlock));
  };
}

/**
 * Crisp, warm crystalline dual-harmonic chime (PS5 confirm / select).
 */
export function playPsSelect(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.16, now + 0.012);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    masterGain.connect(ctx.destination);

    // Primary harmonic: E5 (659.25 Hz)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now);
    osc1.frequency.exponentialRampToValueAtTime(664, now + 0.06);

    // Secondary crystalline harmonic: B5 (987.77 Hz)
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.35, now);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
    osc2.frequency.setValueAtTime(987.77, now);
    osc2.frequency.exponentialRampToValueAtTime(1318.5, now + 0.08);

    osc1.connect(masterGain);
    osc2.connect(gain2);
    gain2.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.25);
    osc2.stop(now + 0.25);
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

/**
 * Soft, airy sub-bass tick + glassy shimmer (typing, genre switching, mode toggle).
 */
export function playPsNavigate(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    // Soft sub-bass tick
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, now);
    subOsc.frequency.exponentialRampToValueAtTime(68, now + 0.055);
    subGain.gain.setValueAtTime(0.11, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);

    // High glassy shimmer
    const shimmerOsc = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.setValueAtTime(1480, now);
    shimmerOsc.frequency.exponentialRampToValueAtTime(1760, now + 0.045);
    shimmerGain.gain.setValueAtTime(0.045, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(ctx.destination);

    subOsc.start(now);
    shimmerOsc.start(now);
    subOsc.stop(now + 0.07);
    shimmerOsc.stop(now + 0.08);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Gentle descending warm tone (closing modal, returning from module, exiting portal).
 */
export function playPsBack(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.13, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    gain.connect(ctx.destination);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(493.88, now); // B4
    osc.frequency.exponentialRampToValueAtTime(329.63, now + 0.16); // E4

    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(246.94, now);
    sub.frequency.exponentialRampToValueAtTime(164.81, now + 0.16);
    subGain.gain.setValueAtTime(0.28, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    sub.connect(subGain);
    subGain.connect(gain);

    osc.start(now);
    sub.start(now);
    osc.stop(now + 0.23);
    sub.stop(now + 0.23);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Deep cinematic spatial chord + filtered sweep (Social World Portal, Competitions Arena, Live Voice Hologram).
 */
export function playPsPortalWhoosh(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.18, now + 0.12);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.82);
    master.connect(ctx.destination);

    // Spatial chord: C4 + G4 + D5
    const freqs = [261.63, 392.0, 587.33];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.5 : 0.22, now);
      osc.frequency.setValueAtTime(f * 0.96, now);
      osc.frequency.exponentialRampToValueAtTime(f, now + 0.25);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.85);
    });

    // Filtered noise sweep
    const bufferSize = Math.floor(ctx.sampleRate * 0.65);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 0.36);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.65);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.24, now + 0.18);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(master);

    noise.start(now);
    noise.stop(now + 0.66);
  } catch {
    // Ignore audio errors
  }
}
