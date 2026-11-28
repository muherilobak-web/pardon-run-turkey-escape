// Synthesized sound for Pardon Run: every effect is built from oscillators
// and filtered noise in the browser, so the game ships no audio files.

export function makeSoundBank() {
  let context = null;
  let master = null;
  let muted = false;

  function ensureContext() {
    if (context) return true;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = 0.35;
    master.connect(context.destination);
    return true;
  }

  function unlock() {
    if (ensureContext() && context.state === 'suspended') context.resume();
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ensureContext() || muted) return;
    const now = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(dur, vol, cutoff) {
    if (!ensureContext() || muted) return;
    const now = context.currentTime;
    const len = Math.max(1, Math.floor(context.sampleRate * dur));
    const buffer = context.createBuffer(1, len, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = context.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(now);
  }

  return {
    unlock,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    step() {
      noiseBurst(0.06, 0.12, 500);
    },
    gobble() {
      if (!ensureContext() || muted) return;
      const notes = [520, 430, 620, 380, 560];
      notes.forEach((freq, i) => {
        setTimeout(() => tone(freq, 0.09, 'square', 0.16, freq * 0.7), i * 70);
      });
    },
    alert() {
      tone(880, 0.12, 'square', 0.2);
      setTimeout(() => tone(1170, 0.18, 'square', 0.2), 120);
    },
    pickup() {
      tone(660, 0.08, 'sine', 0.22);
      setTimeout(() => tone(990, 0.14, 'sine', 0.22), 80);
    },
    hurt() {
      tone(220, 0.25, 'sawtooth', 0.25, 90);
      noiseBurst(0.2, 0.2, 900);
    },
    jump() {
      tone(300, 0.14, 'sine', 0.14, 620);
    },
    ovenHiss() {
      noiseBurst(0.5, 0.22, 2400);
    },
    nearMiss() {
      tone(520, 0.1, 'triangle', 0.2);
      setTimeout(() => tone(780, 0.12, 'triangle', 0.2), 90);
      setTimeout(() => tone(1040, 0.16, 'triangle', 0.2), 180);
    },
    fanfare() {
      if (!ensureContext() || muted) return;
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach((freq, i) => {
        setTimeout(() => tone(freq, 0.22, 'triangle', 0.22), i * 130);
      });
    },
    thud() {
      tone(120, 0.16, 'sine', 0.3, 55);
    },
  };
}
