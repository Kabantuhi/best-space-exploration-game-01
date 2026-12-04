// Synthesised sound, no audio files: a scan ping, a discovery chime, a hit
// thud and a win arpeggio, all from one WebAudio context made on the first
// user gesture. Everything is guarded: with no audio (headless, muted, or
// denied) every call is a silent no-op and the game plays on.
export function createAudio() {
  let context = null;
  let muted = false;
  let master = null;

  function ensure() {
    if (context !== null) return context;
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (Ctor === undefined) return null;
      context = new Ctor();
      master = context.createGain();
      master.gain.value = 0.16;
      master.connect(context.destination);
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, at, dur, type, vol) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ctx.currentTime + at);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(ctx.currentTime + at);
      osc.stop(ctx.currentTime + at + dur + 0.05);
    } catch {
      // Sound is garnish: never let it break the game.
    }
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    scan() {
      tone(880, 0, 0.35, 'sine', 0.5);
      tone(1320, 0.08, 0.3, 'sine', 0.3);
    },
    discover() {
      tone(523, 0, 0.18, 'triangle', 0.5);
      tone(659, 0.09, 0.18, 'triangle', 0.5);
      tone(784, 0.18, 0.3, 'triangle', 0.5);
    },
    hit() {
      tone(110, 0, 0.25, 'sawtooth', 0.6);
      tone(70, 0.05, 0.3, 'square', 0.4);
    },
    fuel() {
      tone(392, 0, 0.15, 'sine', 0.4);
      tone(523, 0.1, 0.2, 'sine', 0.4);
    },
    win() {
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.12, 0.35, 'triangle', 0.5));
    },
    lose() {
      tone(330, 0, 0.4, 'sawtooth', 0.4);
      tone(220, 0.25, 0.6, 'sawtooth', 0.4);
    },
  };
}
