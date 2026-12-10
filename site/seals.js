/* The three seals: scratch foil, peel sticker, tear sleeve. Each mounts over a .card already in the slot. */
const Seals = (() => {
  const ARROW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5"/></svg>';
  const tween = (ms, step, done) => {
    const t0 = performance.now();
    const f = now => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); step(e); if (k < 1) requestAnimationFrame(f); else if (done) done(); };
    requestAnimationFrame(f);
  };

  /* crinkled foil light follows the finger, drifts when idle */
  const light = document.querySelector("#crinkle fePointLight");
  let lastPtr = 0, lastDrift = 0;
  const setLight = (x, y) => { if (light) { light.setAttribute("x", x.toFixed(0)); light.setAttribute("y", y.toFixed(0)); } };
  document.addEventListener("pointermove", e => {
    const el = document.querySelector(".screen.on .crinkle"); if (!el) return;
    lastPtr = performance.now(); const r = el.getBoundingClientRect();
    setLight(e.clientX - r.left, e.clientY - r.top - 60);
  }, { passive: true });
  (function drift(t) {
    if (t - lastPtr > 1500 && t - lastDrift > 33) {
      const el = document.querySelector(".screen.on .crinkle");
      if (el) { lastDrift = t; const w = el.offsetWidth || 300; setLight(w / 2 + Math.sin(t / 1600) * w * 0.7, -40 + Math.cos(t / 2300) * 60); }
    }
    requestAnimationFrame(drift);
  })(0);

  function opened(slot, cb) {
    slot.dataset.open = "1";
    const c = slot.querySelector(".card");
    if (c) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }
    if (!slot.dataset.silent) Snd.chime();
    hap("heavy");
    if (cb) cb();
  }

  function tilt(slot) {
    const reset = () => { slot.style.setProperty("--rx", "0deg"); slot.style.setProperty("--ry", "0deg"); };
    slot.addEventListener("pointermove", e => {
      if (slot.dataset.drag || (slot.dataset.open !== "1" && !slot.classList.contains("sleeved"))) return;
      const r = slot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      slot.style.setProperty("--rx", ((0.5 - y) * 14).toFixed(2) + "deg");
      slot.style.setProperty("--ry", ((x - 0.5) * 16).toFixed(2) + "deg");
      slot.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      slot.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });
    slot.addEventListener("pointerleave", reset);
    slot.addEventListener("pointerup", e => { if (e.pointerType === "touch") reset(); });
  }

  /* ---------- scratch ---------- */
  function scratch(slot, label, onOpen, opt = {}) {
    const cv = document.createElement("canvas");
    cv.className = "foil seal"; cv.setAttribute("aria-label", "Foil. Scratch it off.");
    slot.appendChild(cv);
    const w = slot.clientWidth, h = slot.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const x = cv.getContext("2d", { willReadFrequently: true }); x.scale(dpr, dpr);
    const g = x.createLinearGradient(0, 0, w, h);
    [[0, "#c9ccd1"], [0.25, "#f3f4f6"], [0.5, "#aab0b7"], [0.75, "#e8e9ec"], [1, "#bfc3c9"]].forEach(([o, c]) => g.addColorStop(o, c));
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { x.fillStyle = Math.random() < 0.5 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.5)"; x.fillRect(Math.random() * w, Math.random() * h, 1, 1); }
    x.strokeStyle = "rgba(0,0,0,.045)"; x.lineWidth = 1;
    for (let k = -h; k < w; k += 7) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + h, h); x.stroke(); }
    const m = h < 140 ? 7 : 14;
    x.strokeStyle = "rgba(0,0,0,.12)"; x.setLineDash([3, 4]); x.strokeRect(m, m, w - 2 * m, h - 2 * m); x.setLineDash([]);
    x.fillStyle = "rgba(30,32,36,.55)"; x.textAlign = "center";
    if (h < 140) {
      /* small panel, like the value strip on a gift card: one line */
      const fs = Math.round(Math.min(w * 0.09, h * 0.3));
      x.font = `600 ${fs}px "Inter Tight", system-ui, sans-serif`; x.fillText(label, w / 2, h / 2 + fs * 0.36);
    } else {
      x.font = `600 ${Math.round(w * 0.13)}px "Inter Tight", system-ui, sans-serif`; x.fillText(label, w / 2, h / 2 + (opt.sub === "" ? w * 0.045 : -4));
      if (opt.sub !== "") { x.font = '500 13px "Inter Tight", sans-serif'; x.fillText(opt.sub || "Scratch to reveal", w / 2, h / 2 + 24); }
    }
    let last = null, moves = 0, done = false;
    const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height }; };
    function scrape(a, b) {
      x.globalCompositeOperation = "destination-out"; x.strokeStyle = "#000"; x.lineCap = "round"; x.lineJoin = "round"; x.lineWidth = Math.max(34, w * 0.13);
      x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x + 0.01, b.y); x.stroke(); x.globalCompositeOperation = "source-over";
      if (Math.random() < 0.4) {
        const d = document.createElement("span"); d.className = "dust";
        d.style.left = b.x + "px"; d.style.top = b.y + "px";
        d.style.setProperty("--dx", (Math.random() * 40 - 20) + "px"); d.style.setProperty("--dy", (20 + Math.random() * 40) + "px");
        d.addEventListener("animationend", () => d.remove()); slot.appendChild(d);
      }
    }
    function check() {
      if (done) return;
      const a = x.getImageData(0, 0, cv.width, cv.height).data; let clear = 0, n = 0;
      for (let k = 3; k < a.length; k += 4 * 23) { n++; if (a[k] < 40) clear++; }
      if (clear / n > 0.5) open();
    }
    cv.addEventListener("pointerdown", e => { if (done) return; cv.setPointerCapture(e.pointerId); last = pt(e); Snd.scratchStart(); scrape(last, last); });
    cv.addEventListener("pointermove", e => {
      if (!last || done) return;
      const p = pt(e), d = Math.hypot(p.x - last.x, p.y - last.y);
      scrape(last, p); Snd.scratchMove(d); last = p;
      if (++moves % 8 === 0) check();
      if (moves % 14 === 0) hap("tick");
    });
    const end = () => { last = null; Snd.scratchEnd(); check(); };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
    function open() {
      if (done) return; done = true; Snd.scratchEnd();
      cv.classList.add("gone"); setTimeout(() => cv.remove(), 650);
      opened(slot, onOpen);
    }
    return { open };
  }

  /* ---------- peel ---------- */
  function peel(slot, label, onOpen, opt = {}) {
    const ov = document.createElement("div");
    ov.className = "seal peel" + (opt.cls ? " " + opt.cls : "");
    ov.innerHTML = `<div class="pw cover"><div class="sticker"><span class="sl">${label}</span>${opt.art || ""}<b>${opt.big || "Peel<br>me."}</b><span class="pe">From the corner<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 7l10 10m0-8v8H9"/></svg></span></div></div><div class="pf"><div class="pw flap"><div class="back"></div></div></div>`;
    slot.appendChild(ov);
    const cover = ov.querySelector(".cover"), pf = ov.querySelector(".pf"), flap = ov.querySelector(".flap"), back = ov.querySelector(".back");
    const w = slot.clientWidth, h = slot.clientHeight, diag = Math.hypot(w, h);
    let drag = false, done = false, off = null, P = hint(0), lastP = null;
    function hint(t) { const r = 30 + 6 * Math.sin(t / 420); return { x: w - r, y: h - r * 1.1 }; }
    const clip = (poly, f) => {
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const A = poly[i], B = poly[(i + 1) % poly.length], sa = f(A), sb = f(B);
        if (sa >= 0) out.push(A);
        if ((sa >= 0) !== (sb >= 0)) { const k = sa / (sa - sb); out.push({ x: A.x + (B.x - A.x) * k, y: A.y + (B.y - A.y) * k }); }
      }
      return out;
    };
    const poly = pts => pts.length < 3 ? "polygon(0 0,0 0,0 0)" : `polygon(${pts.map(p => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(",")})`;
    function render() {
      const dx = P.x - w, dy = P.y - h, len = Math.hypot(dx, dy) || 1, nx = dx / len, ny = dy / len, M = { x: (w + P.x) / 2, y: (h + P.y) / 2 };
      const s = p => (p.x - M.x) * nx + (p.y - M.y) * ny, rect = [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];
      cover.style.clipPath = poly(clip(rect, s)); flap.style.clipPath = poly(clip(rect, p => -s(p)));
      const k = 2 * (M.x * nx + M.y * ny);
      pf.style.transform = `matrix(${1 - 2 * nx * nx},${-2 * nx * ny},${-2 * nx * ny},${1 - 2 * ny * ny},${k * nx},${k * ny})`;
      back.style.background = `linear-gradient(${(Math.atan2(-nx, ny) * 180 / Math.PI).toFixed(1)}deg,#d9d7d2,#fbfaf7 35%,#ecebe7 80%,#dcdad5)`;
    }
    const local = e => { const r = slot.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    ov.addEventListener("pointerdown", e => { if (done) return; ov.setPointerCapture(e.pointerId); drag = true; const q = local(e); off = { x: P.x - q.x, y: P.y - q.y }; lastP = q; });
    ov.addEventListener("pointermove", e => {
      if (!drag) return; const q = local(e);
      P = { x: Math.min(w - 6, q.x + off.x), y: Math.min(h - 6, q.y + off.y) }; render();
      Snd.peel(Math.hypot(q.x - lastP.x, q.y - lastP.y)); lastP = q;
    });
    const end = () => {
      if (!drag) return; drag = false;
      if (Math.hypot(w - P.x, h - P.y) > diag * 0.6) return open();
      const a = P, b = hint(performance.now());
      tween(380, e => { if (drag || done) return; P = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }; render(); });
    };
    ov.addEventListener("pointerup", end); ov.addEventListener("pointercancel", end);
    (function idle(t) { if (!ov.isConnected || done) return; if (!drag) { P = hint(t); render(); } requestAnimationFrame(idle); })(0);
    function open() {
      if (done) return; done = true; drag = false; Snd.peelOff(); hap();
      const a = P, dx = a.x - w, dy = a.y - h, len = Math.hypot(dx, dy) || 1, b = { x: w + dx / len * diag * 2.3, y: h + dy / len * diag * 2.3 };
      tween(520, e => { P = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }; render(); }, () => {
        pf.style.opacity = 0; ov.style.pointerEvents = "none"; setTimeout(() => ov.remove(), 400); opened(slot, onOpen);
      });
    }
    render();
    return { open };
  }

  /* ---------- tear sleeve (also the pack) ---------- */
  function sleeve(slot, label, onOpen, opt = {}) {
    const C = '<div class="crinkle" aria-hidden="true"></div><div class="gloss" aria-hidden="true"></div>';
    const w = slot.clientWidth, h = slot.clientHeight, B = Math.round(h * 0.15), pad = 5, ph = h - B + pad;
    /* one random tear line shared by strip and pouch, plus crimped zigzag ends */
    const n = Math.max(8, Math.round(w / 9)), jag = [];
    for (let i = 0; i <= n; i++) jag.push([w * i / n, (Math.random() * 2 - 1) * 3.2]);
    const teeth = (y0, dir) => { const pts = []; for (let x = 0, k = 0; x <= w + 0.1; x += 4, k++) pts.push([x, y0 + (k % 2 ? 0 : 4 * dir)]); return pts; };
    const P = pts => `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`;
    const stripPoly = P([...teeth(0, 1), ...jag.slice().reverse().map(([x, j]) => [x, B + j])]);
    const pouchPoly = P([...jag.map(([x, j]) => [x, pad + j]), ...teeth(ph, -1).reverse()]);
    const art = opt.pack
      ? `${opt.deco || ""}<div class="art"><span class="pl">${opt.top || ""}</span><span class="emb" aria-hidden="true"><span>${opt.emb || "U"}</span></span><b>${label}</b><span class="pl">${opt.bottom || ""}</span></div><div class="band" aria-hidden="true"></div>`
      : `<div class="art"><span class="pl">${opt.top || "Sealed"}</span><b>${label}</b><span class="pl">${opt.bottom || "Tear across the top"}</span></div>`;
    const ov = document.createElement("div");
    ov.className = "seal sleeve" + (opt.pack ? " is-pack" : "") + (opt.cls ? " " + opt.cls : "");
    ov.innerHTML = `<div class="pouch" style="top:${B - pad}px"><div class="sh foilbg" style="clip-path:${pouchPoly}">${C}${art}</div></div>`
      + `<div class="strip rest" style="height:${B + pad}px"><div class="sh foilbg" style="clip-path:${stripPoly}">${C}<span class="hint">Swipe to tear${ARROW}</span></div></div>`
      + `<div class="strip torn" style="height:${B + pad}px" aria-hidden="true"><div class="sh foilbg" style="clip-path:${stripPoly}">${C}</div></div>`;
    slot.classList.add("sleeved"); slot.appendChild(ov);
    const rest = ov.querySelector(".rest"), torn = ov.querySelector(".torn"), hintEl = ov.querySelector(".hint");
    let p = 0, sx = null, base = 0, done = false, lastTick = 0;
    function setP(v) {
      p = v;
      rest.style.clipPath = `inset(-10px -10px -10px ${p * 100}%)`;
      torn.style.clipPath = `inset(-40px ${(1 - p) * 100}% -10px -40px)`;
      torn.style.transformOrigin = `${p * 100}% 100%`;
      torn.style.transform = `rotate(${-p * 12}deg) translateY(${-p * 7}px)`;
      hintEl.style.opacity = p > 0.05 ? 0 : 0.85;
    }
    ov.addEventListener("pointerdown", e => {
      if (done) return; ov.setPointerCapture(e.pointerId); sx = e.clientX; base = p;
      slot.dataset.touched = "1"; slot.dataset.drag = "1"; Snd.peel(12);
    });
    ov.addEventListener("pointermove", e => {
      if (sx === null || done) return;
      const v = Math.max(p, Math.min(1, base + (e.clientX - sx) / (w * 0.9)));
      if (v > p) { Snd.rip((v - p) * w); if (v - lastTick > 0.08) { hap("tick"); lastTick = v; } }
      setP(v); if (v >= 0.94) open();
    });
    const end = () => { sx = null; delete slot.dataset.drag; };
    ov.addEventListener("pointerup", end); ov.addEventListener("pointercancel", end);
    function fall() {
      /* the torn strip drops with gravity and spin */
      const m = /rotate\((-?[\d.]+)deg\)/.exec(torn.style.transform);
      let x = 0, y = -p * 7, r = m ? +m[1] : -12, vx = 2.2 + Math.random() * 1.6, vy = -7 - Math.random() * 2, vr = -3 - Math.random() * 3, o = 1;
      torn.style.zIndex = 9;
      (function step() {
        vy += 0.55; x += vx; y += vy; r += vr; vr *= 0.985;
        if (y > h * 0.35) o = Math.max(0, o - 0.06);
        torn.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`;
        torn.style.opacity = o;
        if (o > 0 && torn.isConnected) requestAnimationFrame(step);
      })();
    }
    function finish() {
      fall(); rest.style.visibility = "hidden"; Snd.ripFinal(); hap();
      ov.classList.add("puff");
      setTimeout(() => { slot.classList.add("rise"); Snd.whoosh(); }, 260);
      setTimeout(() => {
        slot.classList.remove("sleeved", "rise"); slot.classList.add("settle"); ov.classList.add("out");
        setTimeout(() => { ov.remove(); slot.classList.remove("settle"); delete slot.dataset.touched; }, 800);
        opened(slot, onOpen);
      }, 1100);
    }
    function open() {
      if (done) return; done = true; delete slot.dataset.drag; slot.dataset.touched = "1";
      if (p < 0.94) { const from = p; tween(450, e => { setP(from + (1 - from) * e); if (Math.random() < 0.5) Snd.rip(6); }, finish); } else finish();
    }
    setP(0);
    return { open };
  }

  return { scratch, peel, sleeve, tilt };
})();
