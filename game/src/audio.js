// Sprout Hollow — tiny WebAudio synth: every sound is a few oscillators
// and a burst of filtered noise, no audio files, nothing over the network.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ac.currentTime + (when || 0));
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + (when || 0) + dur);
      gain.gain.setValueAtTime(0.0001, ac.currentTime + (when || 0));
      gain.gain.exponentialRampToValueAtTime(vol || 0.12, ac.currentTime + (when || 0) + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (when || 0) + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ac.currentTime + (when || 0));
      osc.stop(ac.currentTime + (when || 0) + dur + 0.05);
    } catch {
      // Headless or locked audio: stay silent, never break the game.
    }
  }

  function noise(dur, vol, freq) {
    const ac = ensure();
    if (!ac || muted) return;
    try {
      const len = Math.floor(ac.sampleRate * dur);
      const buffer = ac.createBuffer(1, len, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = freq || 1200;
      const gain = ac.createGain();
      gain.gain.value = vol || 0.1;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start();
    } catch {
      // Silent is fine.
    }
  }

  return {
    unlock() {
      const ac = ensure();
      if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    plant() {
      tone(420, 0.12, 'sine', 0.12, 0, 640);
      tone(640, 0.1, 'sine', 0.08, 0.07);
    },
    water() {
      noise(0.35, 0.09, 2400);
      tone(300, 0.2, 'sine', 0.04, 0, 180);
    },
    harvest() {
      tone(520, 0.09, 'triangle', 0.12);
      tone(780, 0.12, 'triangle', 0.12, 0.08);
    },
    coin() {
      tone(880, 0.1, 'sine', 0.1);
      tone(1318, 0.18, 'sine', 0.1, 0.09);
    },
    weed() {
      noise(0.18, 0.1, 900);
      tone(220, 0.14, 'sawtooth', 0.05, 0, 140);
    },
    bell() {
      tone(660, 0.5, 'sine', 0.1);
      tone(990, 0.6, 'sine', 0.07, 0.12);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.13));
    },
    lose() {
      [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, i * 0.18));
    },
  };
}
