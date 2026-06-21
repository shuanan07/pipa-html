let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    // Standard and vendor-prefixed AudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Synthesizes a beautiful traditional Pipa string pluck.
 * Incorporates:
 * 1. Warm base string vibration (triangle oscillator)
 * 2. Metallic, wooden harmonics (sawtooth oscillator with highpas filter)
 * 3. Fingertip pluck transient (short bandpassed noise burst)
 * 4. Micro pitch-bend to simulate string tension twang on attack
 */
export function playPipaString(frequency: number, intensity: number = 1) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // String master volume node
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    // Scale gain based on stroke intensity
    const volume = Math.min(1.2, Math.max(0.2, intensity)) * 0.45;
    masterGain.gain.linearRampToValueAtTime(volume, now + 0.005);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    // Filter - lowpass to damp higher frequencies over time (simulate natural friction)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4500, now);
    filter.frequency.exponentialRampToValueAtTime(300, now + 1.8);
    filter.Q.setValueAtTime(1.5, now);

    // --- 1. Base string oscillator (Triangle) ---
    const oscBase = ctx.createOscillator();
    oscBase.type = 'triangle';
    // Pitch envelope: micro-downward bend on attack
    oscBase.frequency.setValueAtTime(frequency * 1.015, now);
    oscBase.frequency.exponentialRampToValueAtTime(frequency, now + 0.06);

    const oscBaseGain = ctx.createGain();
    oscBaseGain.gain.setValueAtTime(0.7, now);
    oscBaseGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

    // --- 2. Harmonic string oscillator (Sawtooth for sharp Chinese silk-string texture) ---
    const oscHarmonic = ctx.createOscillator();
    oscHarmonic.type = 'sawtooth';
    // Micro-pitch envelope
    oscHarmonic.frequency.setValueAtTime(frequency * 2 * 1.012, now); // Double frequency octave
    oscHarmonic.frequency.exponentialRampToValueAtTime(frequency * 2, now + 0.07);

    // Highpass to isolate upper silk string string-buzz harmonics
    const hpFilter = ctx.createBiquadFilter();
    hpFilter.type = 'highpass';
    hpFilter.frequency.setValueAtTime(800, now);

    const oscHarmonicGain = ctx.createGain();
    oscHarmonicGain.gain.setValueAtTime(0.25, now);
    oscHarmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6); // decays faster than base

    // --- 3. Nail pluck attack noise transient ---
    // Generate a quick buffer of noise to replicate the tactile click of fake nail picks
    const noiseLength = ctx.sampleRate * 0.02; // 20ms burst
    const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseLength; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(1500, now);
    noiseFilter.Q.setValueAtTime(3.0, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4 * volume, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.015);

    // Connection chains
    oscBase.connect(oscBaseGain);
    oscBaseGain.connect(filter);

    oscHarmonic.connect(hpFilter);
    hpFilter.connect(oscHarmonicGain);
    oscHarmonicGain.connect(filter);

    noiseNode.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Start nodes
    oscBase.start(now);
    oscHarmonic.start(now);
    noiseNode.start(now);

    // Stop nodes
    oscBase.stop(now + 2.5);
    oscHarmonic.stop(now + 2.5);
    noiseNode.stop(now + 0.03);
  } catch (err) {
    console.warn('AudioContext error or not supported:', err);
  }
}

/**
 * Synthesizes a beautiful wind "swoosh" sound for page turning.
 */
export function playWindSwoosh() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const duration = 0.6; // 600ms

    const noiseLength = ctx.sampleRate * duration;
    const noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    
    // Fill with pink-ish brown noise for a warmer rustle
    let b0, b1, b2, b3, b4, b5, b6;
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
    for (let i = 0; i < noiseLength; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      data[i] *= 0.11; // normalise
      b6 = white * 0.115926;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    // Sweep lowpass cutoff to simulate paper motion through air
    filter.frequency.setValueAtTime(250, now);
    filter.frequency.exponentialRampToValueAtTime(1100, now + duration * 0.3);
    filter.frequency.exponentialRampToValueAtTime(150, now + duration);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.25, now + duration * 0.12);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noiseSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    noiseSource.start(now);
    noiseSource.stop(now + duration);
  } catch (err) {
    console.warn('AudioContext error playWindSwoosh:', err);
  }
}
