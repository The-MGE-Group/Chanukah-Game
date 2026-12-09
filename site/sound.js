/* Procedural sound: every effect is synthesized with Web Audio, no files. */
const Snd = (() => {
  let ctx = null, master = null, noise = null, on = true, sc = null;
  try { on = localStorage.getItem("unsealed.snd") !== "0"; } catch (e) {}
  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? 1 : 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp); comp.connect(ctx.destination);
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    noise = b;
  }
  ["pointerdown", "touchstart", "keydown"].forEach(ev => document.addEventListener(ev, init, { capture: true, passive: true }));
  const ok = () => ctx && on && ctx.state === "running";
  function burst(dur, type, freq, q, vol, when = 0, freqEnd) {
    if (!ok()) return;
    const t = ctx.currentTime + when, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.01, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
  }
  function tone(freq, dur, vol, type = "sine", when = 0, freqEnd) {
    if (!ok()) return;
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  return {
    init,
    get on() { return on; },
    toggle() {
      on = !on;
      try { localStorage.setItem("unsealed.snd", on ? "1" : "0"); } catch (e) {}
      if (master) master.gain.value = on ? 1 : 0;
      if (on) { init(); setTimeout(() => tone(2200, 0.03, 0.05, "triangle"), 40); }
      return on;
    },
    scratchStart() {
      if (!ok() || sc) return;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; s.loop = true;
      f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = 0.9;
      h.type = "highpass"; h.frequency.value = 900; g.gain.value = 0;
      s.connect(f); f.connect(h); h.connect(g); g.connect(master); s.start();
      sc = { s, f, g };
    },
    scratchMove(d) {
      if (!sc) return;
      const t = ctx.currentTime, v = Math.min(0.5, d * 0.02);
      sc.g.gain.cancelScheduledValues(t);
      sc.g.gain.setTargetAtTime(v, t, 0.015);
      sc.g.gain.setTargetAtTime(0, t + 0.06, 0.04);
      sc.f.frequency.setTargetAtTime(Math.min(5200, 1800 + d * 90), t, 0.03);
      if (Math.random() < Math.min(0.6, d * 0.03)) burst(0.012, "highpass", 4500 + Math.random() * 3000, 0.7, 0.12);
    },
    scratchEnd() {
      if (!sc) return;
      const { s, g } = sc; sc = null;
      g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); s.stop(ctx.currentTime + 0.2);
    },
    rip(d) {
      const n = Math.min(4, 1 + Math.floor(d / 8));
      for (let i = 0; i < n; i++) burst(0.02 + Math.random() * 0.05, "bandpass", 900 + Math.random() * 3200, 0.8, Math.min(0.55, 0.15 + d * 0.02), i * 0.012);
    },
    ripFinal() {
      burst(0.32, "bandpass", 2600, 0.6, 0.6, 0, 700);
      burst(0.12, "highpass", 3500, 0.5, 0.3, 0.04);
      for (let i = 0; i < 6; i++) burst(0.015, "highpass", 5000, 1, 0.2, 0.05 + i * 0.03);
    },
    peel(d) {
      const n = Math.min(5, Math.ceil(d / 5));
      for (let i = 0; i < n; i++) burst(0.004 + Math.random() * 0.008, "highpass", 2500 + Math.random() * 5000, 0.8, 0.22, Math.random() * 0.03);
      if (Math.random() < 0.3) burst(0.05, "lowpass", 500, 1.2, 0.15);
    },
    peelOff() { burst(0.22, "highpass", 1800, 0.6, 0.35, 0, 6000); burst(0.08, "lowpass", 300, 1, 0.3); },
    chime() {
      [[1318.5, 0], [1975.5, 0.07], [2637, 0.14]].forEach(([f, w]) => { tone(f, 1.4, 0.09, "sine", w); tone(f * 1.003, 1.2, 0.04, "triangle", w); });
      burst(0.6, "highpass", 7000, 0.5, 0.04, 0.05);
    },
    stamp() { tone(150, 0.28, 0.7, "sine", 0, 42); burst(0.06, "lowpass", 900, 0.8, 0.45); burst(0.03, "bandpass", 2000, 1, 0.2, 0.01); },
    tap() { tone(2200, 0.025, 0.04, "triangle"); },
    note(i) { const f = [523.3, 659.3, 784, 1046.5][i % 4]; tone(f, 0.35, 0.12, "triangle"); tone(f * 2, 0.2, 0.03, "sine"); },
    tick(hi) { tone(hi ? 1800 : 1200, 0.03, 0.08, "square"); },
    boom() { tone(90, 0.9, 0.9, "sine", 0, 30); burst(0.9, "lowpass", 1400, 0.6, 0.9, 0, 120); burst(0.25, "bandpass", 2500, 0.7, 0.4); },
    pour() { burst(0.18, "bandpass", 700 + Math.random() * 500, 1.5, 0.08); },
    pop() { tone(900, 0.06, 0.12, "sine", 0, 1600); },
    whoosh() { burst(0.35, "bandpass", 300, 0.7, 0.18, 0, 2200); },
    win() { [[784, 0], [988, 0.09], [1175, 0.18], [1568, 0.3]].forEach(([f, w]) => tone(f, 0.5, 0.11, "triangle", w)); burst(0.5, "highpass", 6500, 0.5, 0.05, 0.3); },
    buzz() { tone(220, 0.22, 0.22, "sawtooth", 0, 160); tone(165, 0.35, 0.22, "sawtooth", 0.2, 110); },
    alarm() { [0, 0.18, 0.36].forEach(w => tone(1760, 0.25, 0.12, "sine", w)); }
  };
})();

/* Haptics: vibrate on Android; on iOS 18+ Safari, toggling a native switch gives a tick. */
const hap = (kind) => {
  try {
    if (navigator.vibrate) { navigator.vibrate(kind === "heavy" ? [18, 40, 24] : kind === "tick" ? 6 : 14); return; }
    const lab = document.getElementById("haptl");
    if (lab) { lab.click(); if (kind === "heavy") setTimeout(() => lab.click(), 90); }
  } catch (e) {}
};
