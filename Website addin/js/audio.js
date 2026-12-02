/**
 * Retro 8-bit Web Audio synthesizer (tanpa file audio eksternal).
 * Semua efek suara ringan, lembut, dan bisa dimatikan lewat tombol HUD.
 */
window.PixelAudio = (function () {
  let ctx = null;
  let enabled = true;
  let lastStepAt = 0;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "square", volume = 0.05, delay = 0, slideTo = null) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled() {
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) this.click();
      return enabled;
    },
    click() {
      tone(520, 0.06, "square", 0.045, 0, 740);
    },
    step() {
      const now = performance.now();
      if (now - lastStepAt < 230) return;
      lastStepAt = now;
      const f = 140 + Math.random() * 35;
      tone(f, 0.045, "triangle", 0.03, 0, f * 0.7);
    },
    blip(pitchOffset = 0) {
      tone(440 + pitchOffset * 35 + Math.random() * 40, 0.04, "square", 0.028);
    },
    openDialog() {
      tone(392, 0.07, "square", 0.045, 0);
      tone(523.25, 0.09, "square", 0.045, 0.06);
    },
    closeDialog() {
      tone(440, 0.06, "square", 0.035, 0);
      tone(330, 0.08, "square", 0.035, 0.05);
    },
    emote() {
      tone(587.33, 0.07, "triangle", 0.055, 0, 880);
      tone(880, 0.09, "triangle", 0.045, 0.06, 1046.5);
    },
    petChime() {
      tone(659.25, 0.06, "triangle", 0.055, 0, 783.99);
      tone(987.77, 0.09, "triangle", 0.05, 0.065, 1174.66);
    },
    discover() {
      tone(523.25, 0.09, "square", 0.045, 0);
      tone(659.25, 0.09, "square", 0.045, 0.08);
      tone(783.99, 0.14, "square", 0.05, 0.16);
    },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        tone(n, i === 3 ? 0.28 : 0.1, "square", 0.05, i * 0.09);
      });
    }
  };
})();
