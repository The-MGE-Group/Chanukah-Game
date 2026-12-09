/* Split-screen mini games for two on one phone. Player 0 holds the bottom, player 1 the top (rotated). */
const Games = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* c: bottom/top half colours, fx: animated background pattern */
  const LIST = [
    { k: "react", t: "Reaction", d: "Tap when it turns green. Too soon and you lose.", c: ["#2a2930", "#2a2930"], fx: "glow" },
    { k: "race", t: "Tap race", d: "First to 40 taps.", c: ["#ff5a1f", "#7b3fe4"], fx: "stripes" },
    { k: "tug", t: "Tug of war", d: "Tap to push the line into their half.", c: ["#0f9e76", "#ef8200"], fx: "chev" },
    { k: "snap", t: "Snap", d: "Tap when your shape shows up. First to 3.", c: ["#f0306f", "#1592f0"], fx: "dots" },
    { k: "stop", t: "Stopwatch", d: "Stop the clock at 5.00. It vanishes halfway.", c: ["#15151d", "#15151d"], fx: "glow" },
    { k: "math", t: "Math race", d: "First to 5 right answers.", c: ["#3b5bff", "#ff6a3d"], fx: "grid" },
    { k: "odd", t: "Odd one out", d: "Find the different square. First to 3.", c: ["#1d1d23", "#1d1d23"], fx: "dots" },
    { k: "whack", t: "Whack", d: "Hit the lights. Most in 15 seconds.", c: ["#0e3a2c", "#3a0e2c"], fx: "dots" },
    { k: "pong", t: "Paddle", d: "Slide your paddle. Don't let it past. First to 3.", c: ["#0d1b4a", "#4a0d2a"], fx: "grid" },
    { k: "count", t: "Quick count", d: "Count the dots before they vanish. First to 3.", c: ["#5b2cff", "#e52c84"], fx: "waves" },
    { k: "colors", t: "Colors", d: "Tap the colour of the ink, not the word. First to 5.", c: ["#18181d", "#18181d"], fx: "dots" },
    { k: "memory", t: "Memory", d: "Watch the pattern, then repeat it. First to 3.", c: ["#26204f", "#4f2036"], fx: "glow" },
    { k: "bomb", t: "Hot potato", d: "Tap the bomb 6 times to throw it over. Don't hold it when it blows.", c: ["#ff4d2e", "#e09a00"], fx: "stripes" },
    { k: "swipe", t: "Swipe", d: "Swipe the way the arrow points. Red means the other way. First to 5.", c: ["#00a598", "#ef4f82"], fx: "chev" },
    { k: "pour", t: "Pour", d: "Hold to pour. Let go at the line. Spill and you lose.", c: ["#0e6fd8", "#c9420b"], fx: "waves" },
    { k: "catch", t: "Catch", d: "Tap the stars. Skip the bombs. Most in 15 seconds.", c: ["#0b1030", "#2c0f30"], fx: "stars" },
    { k: "dreidel", t: "Dreidel", d: "Spin it. Gimel +3, Hey +2, Nun nothing, Shin -1. First to 6.", c: ["#13245c", "#13245c"], fx: "stars" },
    { k: "menorah", t: "Light the menorah", d: "Light the candles 1 to 8, in order. First to 2 menorahs.", c: ["#1b2a6b", "#3a1f5c"], fx: "glow" },
    { k: "latke", t: "Latke flip", d: "Tap when the marker hits the gold. First to 4 flips.", c: ["#8a4b12", "#6b2f12"], fx: "dots" },
    { k: "steady", t: "Steady hand", d: "Hold the circle and follow it. Slip off and you lose.", c: ["#0f3d3a", "#3d0f2e"], fx: "glow" },
    { k: "circle", t: "Perfect circle", d: "Draw one circle. The roundest wins.", c: ["#1c3d5a", "#5a1c3d"], fx: "grid" },
    { k: "balloon", t: "Balloon", d: "Pump it up, then stop. Biggest balloon wins. Pop and you lose.", c: ["#00a3c4", "#ff7a59"], fx: "waves" },
    { k: "dodge", t: "Dodge", d: "Slide to dodge the blocks. Last one standing wins.", c: ["#17171d", "#17171d"], fx: "grid" },
    { k: "tiles", t: "Tiles", d: "Tap the dark tile in the bottom row. First to 25.", c: ["#2b2b33", "#2b2b33"], fx: "dots" },
    { k: "scramble", t: "Scramble", d: "Unscramble the word. First to 3.", c: ["#6c2bd9", "#d92b6c"], fx: "chev" },
    { k: "hilo", t: "Higher or lower", d: "Call the next card. First to 5 right.", c: ["#0d5c3f", "#5c0d1f"], fx: "dots" }
  ];
  /* finger position inside an element, in that player's own upright frame */
  const loc = (p, e, el) => { const r = el.getBoundingClientRect(); let x = e.clientX - r.left, y = e.clientY - r.top; if (p === 1) { x = r.width - x; y = r.height - y; } return { x, y, w: r.width, h: r.height }; };
  const BOMB = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M40 17c4-7 11-8 14-3" stroke="#e8c48a" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="33" y="14" width="11" height="10" rx="2" transform="rotate(35 38 19)" fill="#3a3a3f"/><circle cx="28" cy="38" r="20" fill="#121214"/><circle cx="20" cy="30" r="6" fill="#fff" opacity=".22"/><circle class="spark" cx="55" cy="12" r="4.5" fill="#ffd23f"/></svg>';
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>';

  const SHAPES = {
    star: '<path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z"/>',
    circle: '<circle cx="12" cy="12" r="9"/>',
    tri: '<path d="M12 3l10 18H2z"/>',
    square: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/>',
    diamond: '<path d="M12 2l10 10-10 10L2 12z"/>',
    heart: '<path d="M12 21s-9-5.6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.4-9 12-9 12z"/>'
  };
  const shape = (k, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SHAPES[k]}</svg>`;

  /* first-to-N scoring helper */
  function points(c, n) {
    const s = [0, 0];
    const show = () => [0, 1].forEach(p => c.say(p, `${s[p]} / ${n}`));
    show();
    return { s, add(p) { s[p]++; show(); Snd.tap(); hap(); if (s[p] >= n) { c.win(p); return true; } return false; } };
  }

  const run = {
    react(c) {
      c.A.classList.add("wait"); c.both("Wait for green");
      let go = false;
      c.after(1600 + Math.random() * 2800, () => { go = true; c.A.classList.remove("wait"); c.A.classList.add("go"); c.both("Tap!"); Snd.chime(); });
      c.tapHalf(p => { if (go) c.win(p); else { Snd.buzz(); c.win(1 - p, "They tapped too soon"); } });
    },
    race(c) {
      const n = [0, 0];
      c.countdown(() => c.tapHalf(p => {
        n[p]++; c.say(p, `${n[p]} / 40`); Snd.tap(); hap("tick");
        c.H[p].style.backgroundImage = `linear-gradient(to top, rgba(255,255,255,.24) ${n[p] * 2.5}%, transparent ${n[p] * 2.5}%)`;
        if (n[p] >= 40) c.win(p);
      }));
    },
    tug(c) {
      let pos = 0; c.A.classList.add("tug");
      c.countdown(() => c.tapHalf(p => {
        pos += p === 0 ? 1 : -1; Snd.tap(); hap("tick");
        const pct = 50 + pos * (44 / 18);
        c.H[0].style.flexBasis = pct + "%"; c.H[1].style.flexBasis = (100 - pct) + "%";
        if (pos >= 18) c.win(0); if (pos <= -18) c.win(1);
      }));
    },
    snap(c) {
      const sc = points(c, 3), keys = Object.keys(SHAPES);
      let target, cur, since = 0, live = false, speed = 720;
      const draw = () => [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="tgt">Tap on ${shape(target, "mini")}</div><div class="bigshape">${cur ? shape(cur) : ""}</div>`; });
      function round() {
        target = keys[R(0, keys.length - 1)]; cur = null; since = 0; live = true; draw();
        c.after(700, tick);
      }
      function tick() {
        if (!live) return;
        since++;
        cur = since >= 3 && Math.random() < 0.3 ? target : keys.filter(k => k !== target)[R(0, keys.length - 2)];
        draw(); c.after(Math.max(420, speed -= 15), tick);
      }
      c.tapHalf(p => {
        if (!live || !cur) return;
        live = false;
        if (cur === target) { if (!sc.add(p)) c.after(900, round); }
        else { Snd.buzz(); if (!sc.add(1 - p)) c.after(900, round); }
      });
      round();
    },
    stop(c) {
      const t = [null, null]; let t0 = 0, hidden = false, raf = 0;
      [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="clock">0.00</div>`; c.say(p, "Stop at 5.00"); });
      c.countdown(() => {
        t0 = performance.now();
        const loop = () => {
          if (!c.alive()) return;
          const e = (performance.now() - t0) / 1000;
          if (e > 1.8) hidden = true;
          [0, 1].forEach(p => { if (t[p] === null) c.zone(p).firstChild.textContent = hidden ? "?.??" : e.toFixed(2); });
          if (e > 12) finish(); else raf = requestAnimationFrame(loop);
        };
        loop();
        c.tapHalf(p => {
          if (t[p] !== null) return;
          t[p] = (performance.now() - t0) / 1000; Snd.tap(); hap();
          c.zone(p).firstChild.textContent = "Stopped"; c.say(p, "Waiting");
          if (t[0] !== null && t[1] !== null) finish();
        });
      });
      function finish() {
        cancelAnimationFrame(raf);
        const d = t.map(x => x === null ? 99 : Math.abs(x - 5));
        [0, 1].forEach(p => { c.zone(p).firstChild.textContent = t[p] === null ? "--" : t[p].toFixed(2); c.say(p, ""); });
        const w = d[0] === d[1] ? R(0, 1) : d[0] < d[1] ? 0 : 1;
        c.after(1300, () => c.win(w, `${t[w].toFixed(2)}. You win`));
      }
    },
    math(c) {
      const sc = points(c, 5); let ans, locked = [false, false], done = false;
      function q() {
        const k = R(0, 2); let a, b, txt;
        if (k === 0) { a = R(4, 29); b = R(3, 19); ans = a + b; txt = `${a} + ${b}`; }
        else if (k === 1) { a = R(3, 9); b = R(3, 9); ans = a * b; txt = `${a} × ${b}`; }
        else { a = R(15, 40); b = R(3, 14); ans = a - b; txt = `${a} − ${b}`; }
        const opts = new Set([ans]); while (opts.size < 3) opts.add(ans + [-10, -2, -1, 1, 2, 10][R(0, 5)]);
        locked = [false, false]; done = false;
        [0, 1].forEach(p => {
          c.zone(p).classList.remove("locked");
          c.zone(p).innerHTML = `<div class="bigtxt">${txt}</div><div class="ops">${shuffle([...opts]).map(o => `<button data-v="${o}">${o}</button>`).join("")}</div>`;
          c.zone(p).querySelectorAll("button").forEach(b => c.press(b, () => {
            if (locked[p]) return;
            if (+b.dataset.v === ans) { locked = [true, true]; done = true; b.classList.add("ok"); if (!sc.add(p)) c.after(600, q); }
            else { locked[p] = true; b.classList.add("bad"); Snd.buzz(); c.zone(p).classList.add("locked"); c.after(1200, () => { if (done) return; locked[p] = false; c.zone(p).classList.remove("locked"); b.classList.remove("bad"); }); }
          }));
        });
      }
      q();
    },
    odd(c) {
      const sc = points(c, 3); let delta = 16, live = false, lock = [false, false];
      function round() {
        const h = R(0, 359), odd = [R(0, 15), R(0, 15)]; live = true; lock = [false, false];
        [0, 1].forEach(p => {
          c.zone(p).innerHTML = `<div class="grid4">${Array.from({ length: 16 }, (_, i) => `<button style="background:hsl(${h} 70% ${i === odd[p] ? 52 + delta : 52}%)" data-i="${i}" aria-label="square"></button>`).join("")}</div>`;
          c.zone(p).querySelectorAll("button").forEach(b => c.press(b, () => {
            if (!live || lock[p]) return;
            if (+b.dataset.i === odd[p]) { live = false; delta = Math.max(5, delta - 4); b.classList.add("ok"); if (!sc.add(p)) c.after(700, round); }
            else { lock[p] = true; Snd.buzz(); c.zone(p).classList.add("locked"); c.after(900, () => { lock[p] = false; c.zone(p).classList.remove("locked"); }); }
          }));
        });
      }
      round();
    },
    whack(c) {
      const s = [0, 0]; let left = 15;
      [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="grid3">${Array.from({ length: 9 }, (_, i) => `<button data-i="${i}" aria-label="light"></button>`).join("")}</div>`; });
      const show = () => [0, 1].forEach(p => c.say(p, `${s[p]} · ${left}s`));
      c.countdown(() => {
        show();
        [0, 1].forEach(p => {
          const cells = [...c.zone(p).querySelectorAll("button")];
          cells.forEach(b => c.press(b, () => { if (b.classList.contains("lit")) { b.classList.remove("lit"); s[p]++; Snd.tap(); hap("tick"); show(); } }));
          const pop = () => {
            const off = cells.filter(b => !b.classList.contains("lit")); if (!off.length) return;
            const b = off[R(0, off.length - 1)]; b.classList.add("lit");
            c.after(850, () => b.classList.remove("lit"));
            c.after(R(380, 620), pop);
          };
          pop();
        });
        const sec = () => { left--; show(); if (left <= 0) { if (s[0] !== s[1]) c.win(s[0] > s[1] ? 0 : 1, `${Math.max(...s)}. You win`); else { left = 3; c.after(1000, sec); } } else c.after(1000, sec); };
        c.after(1000, sec);
      });
    },
    count(c) {
      const sc = points(c, 3); let ans, lock = [false, false], rid = 0;
      function round() {
        ans = R(6, 14); lock = [false, true]; lock = [true, true]; rid++;
        [0, 1].forEach(p => c.zone(p).classList.remove("locked"));
        const dots = Array.from({ length: ans }, () => [R(8, 88), R(10, 85)]);
        [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="dots">${dots.map(([x, y]) => `<i style="left:${x}%;top:${y}%"></i>`).join("")}</div>`; });
        c.after(1400, () => {
          const opts = shuffle([ans, ans - 1, ans + 1, ans + 2]); lock = [false, false];
          [0, 1].forEach(p => {
            c.zone(p).innerHTML = `<div class="bigtxt">How many?</div><div class="ops four">${opts.map(o => `<button data-v="${o}">${o}</button>`).join("")}</div>`;
            c.zone(p).querySelectorAll("button").forEach(b => c.press(b, () => {
              if (lock[p]) return;
              if (+b.dataset.v === ans) { lock = [true, true]; b.classList.add("ok"); if (!sc.add(p)) c.after(700, round); }
              else { lock[p] = true; b.classList.add("bad"); Snd.buzz(); c.zone(p).classList.add("locked"); const r = rid; c.after(1200, () => { if (r !== rid) return; lock[p] = false; c.zone(p).classList.remove("locked"); b.classList.remove("bad"); }); }
            }));
          });
        });
      }
      round();
    },
    colors(c) {
      const COL = [["Red", "#ff4d4d"], ["Blue", "#4d8bff"], ["Green", "#2fd07a"], ["Yellow", "#ffd23f"]];
      const sc = points(c, 5); let rid = 0, lock = [false, false];
      function q() {
        rid++; const r = rid, w = R(0, 3); let k = R(0, 3); while (k === w) k = R(0, 3);
        lock = [false, false];
        [0, 1].forEach(p => {
          const z = c.zone(p); z.classList.remove("locked");
          z.innerHTML = `<div class="word" style="color:${COL[k][1]}">${COL[w][0]}</div><div class="tgt">Tap the ink colour</div><div class="ops four sw">${shuffle([0, 1, 2, 3]).map(i => `<button data-i="${i}" style="background:${COL[i][1]}" aria-label="${COL[i][0]}"></button>`).join("")}</div>`;
          z.querySelectorAll("button").forEach(b => c.press(b, () => {
            if (lock[p] || r !== rid) return;
            if (+b.dataset.i === k) { lock = [true, true]; b.classList.add("ok"); if (!sc.add(p)) c.after(600, q); }
            else { lock[p] = true; b.classList.add("bad"); Snd.buzz(); z.classList.add("locked"); c.after(1100, () => { if (r !== rid) return; lock[p] = false; z.classList.remove("locked"); b.classList.remove("bad"); }); }
          }));
        });
      }
      q();
    },
    memory(c) {
      const sc = points(c, 3); let L = 3, seq = [], phase = "", prog = [0, 0], out = [false, false];
      const flash = (p, i, ms) => { const b = c.zone(p).querySelectorAll(".pad")[i]; if (!b) return; b.classList.add("lit"); setTimeout(() => b.classList.remove("lit"), ms); };
      function round() {
        seq = Array.from({ length: L }, () => R(0, 3)); phase = "show"; prog = [0, 0]; out = [false, false];
        [0, 1].forEach(p => {
          const z = c.zone(p); z.classList.remove("locked");
          z.innerHTML = `<div class="pads">${[0, 1, 2, 3].map(i => `<button class="pad q${i}" data-i="${i}" aria-label="pad"></button>`).join("")}</div>`;
          z.querySelectorAll(".pad").forEach(b => c.press(b, () => {
            if (phase !== "play" || out[p]) return;
            const i = +b.dataset.i; flash(p, i, 200); Snd.note(i);
            if (i === seq[prog[p]]) {
              prog[p]++; c.say(p, `${prog[p]} / ${L}`);
              if (prog[p] === L) { phase = "done"; L++; if (!sc.add(p)) c.after(1000, round); }
            } else {
              out[p] = true; Snd.buzz(); z.classList.add("locked"); c.say(p, "Missed");
              if (out[0] && out[1]) { phase = "done"; c.after(1000, round); }
            }
          }));
        });
        c.both("Watch");
        let k = 0;
        const step = () => {
          if (k >= seq.length) { phase = "play"; c.both("Your turn"); return; }
          const i = seq[k++]; [0, 1].forEach(p => flash(p, i, 380)); Snd.note(i); c.after(560, step);
        };
        c.after(800, step);
      }
      round();
    },
    bomb(c) {
      const need = 6, fuse = R(7000, 13000); let holder = R(0, 1), taps = 0, t0 = 0;
      function render(thrown) {
        [0, 1].forEach(p => {
          const z = c.zone(p);
          if (p !== holder) { z.innerHTML = `<div class="safe">Safe. For now.</div>`; return; }
          z.innerHTML = `<button class="bomb${thrown ? " in" : ""}">${BOMB}</button><div class="tgt">Tap ${need} times</div>`;
          const b = z.querySelector(".bomb");
          c.press(b, () => {
            if (p !== holder) return;
            taps++; Snd.tap(); hap("tick");
            b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit");
            z.querySelector(".tgt").textContent = `Tap ${need - taps} more`;
            if (taps >= need) { taps = 0; holder = 1 - holder; Snd.whoosh(); render(true); }
          });
        });
      }
      function tick() {
        const e = performance.now() - t0;
        if (e >= fuse) {
          const lost = holder; Snd.boom(); hap("heavy");
          c.H[lost].classList.add("boom");
          c.win(1 - lost, "Safe. You win"); c.say(lost, "Boom");
          return;
        }
        Snd.tick(e > fuse * 0.7);
        c.after(Math.max(110, 620 - (e / fuse) * 520), tick);
      }
      c.countdown(() => { render(true); t0 = performance.now(); tick(); });
    },
    swipe(c) {
      const sc = points(c, 5), ROT = { up: 0, right: 90, down: 180, left: 270 }, OPP = { up: "down", down: "up", left: "right", right: "left" };
      let want = "", live = false, lock = [false, false], rid = 0; const st = [null, null];
      function round() {
        rid++; const r = rid; live = false; lock = [false, false];
        [0, 1].forEach(p => { c.zone(p).classList.remove("locked"); c.zone(p).innerHTML = `<div class="arrow wait"></div><div class="tgt">Get ready</div>`; });
        c.after(R(500, 1300), () => {
          if (r !== rid) return;
          const dir = ["up", "down", "left", "right"][R(0, 3)], opp = Math.random() < 0.3;
          want = opp ? OPP[dir] : dir; live = true;
          [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="arrow${opp ? " opp" : ""}" style="--r:${ROT[dir]}deg">${ARROW}</div><div class="tgt">${opp ? "Other way" : "Swipe"}</div>`; });
          Snd.tap();
        });
      }
      function judge(p, d) {
        if (!live || lock[p]) return;
        const r = rid;
        if (d === want) { live = false; const a = c.zone(p).querySelector(".arrow"); if (a) a.classList.add("go"); if (!sc.add(p)) c.after(700, round); }
        else { lock[p] = true; Snd.buzz(); c.zone(p).classList.add("locked"); c.after(1000, () => { if (r !== rid) return; lock[p] = false; c.zone(p).classList.remove("locked"); }); }
      }
      c.H.forEach((h, p) => {
        h.onpointerdown = e => { e.preventDefault(); st[p] = { x: e.clientX, y: e.clientY }; };
        h.onpointerup = e => {
          if (!st[p] || !c.alive()) return;
          let dx = e.clientX - st[p].x, dy = e.clientY - st[p].y; st[p] = null;
          if (Math.hypot(dx, dy) < 28) return;
          if (p === 1) { dx = -dx; dy = -dy; }
          judge(p, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
        };
      });
      round();
    },
    pour(c) {
      const line = R(55, 82), speed = 34 + R(0, 10); const lv = [0, 0], st = ["wait", "wait"]; let go = 0, last = 0;
      [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="glass"><i class="mark" style="bottom:${line}%"></i><div class="liq"><b></b></div></div>`; c.say(p, "Hold to pour"); });
      const liq = [0, 1].map(p => c.zone(p).querySelector(".liq"));
      c.H.forEach((h, p) => {
        h.onpointerdown = e => { e.preventDefault(); if (st[p] !== "idle") return; try { h.setPointerCapture(e.pointerId); } catch (x) {} st[p] = "pour"; c.say(p, "Pouring"); };
        h.onpointerup = h.onpointercancel = () => { if (st[p] === "pour") { st[p] = "done"; c.say(p, "Waiting"); Snd.tap(); } };
      });
      function frame(t) {
        if (!c.alive()) return;
        const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
        [0, 1].forEach(p => {
          if (st[p] === "pour") { lv[p] += speed * dt; if (Math.random() < 0.3) Snd.pour(); if (lv[p] >= 100) { lv[p] = 100; st[p] = "done"; c.say(p, "Spilled"); Snd.buzz(); } }
          if (st[p] === "idle" && t - go > 9000) { st[p] = "done"; c.say(p, "Too slow"); }
          liq[p].style.height = lv[p] + "%";
        });
        if (st[0] === "done" && st[1] === "done") return finish();
        requestAnimationFrame(frame);
      }
      function finish() {
        const d = lv.map(v => v >= 100 || v === 0 ? 999 : Math.abs(v - line));
        const w = d[0] === d[1] ? R(0, 1) : d[0] < d[1] ? 0 : 1;
        [0, 1].forEach(p => { if (lv[p] >= 100) c.zone(p).querySelector(".glass").classList.add("spill"); });
        c.after(1200, () => c.win(w, d[w] === 999 ? "You win" : `${Math.round(d[w])}% off. You win`));
      }
      c.countdown(() => { st[0] = st[1] = "idle"; c.both("Hold to pour"); go = performance.now(); requestAnimationFrame(frame); });
    },
    catch(c) {
      const s = [0, 0]; let left = 15;
      const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + SHAPES.star + "</svg>";
      [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="field"></div>`; });
      const show = () => [0, 1].forEach(p => c.say(p, `${s[p]} · ${left}s`));
      function spawn() {
        const x = R(10, 90), bad = Math.random() < 0.24, dur = R(1500, 2300);
        [0, 1].forEach(p => {
          const el = document.createElement("button");
          el.className = "drop " + (bad ? "bad" : "star"); el.innerHTML = bad ? BOMB : STAR;
          el.style.left = x + "%"; el.style.animationDuration = dur + "ms";
          el.addEventListener("animationend", e => { if (e.animationName === "fall") el.remove(); });
          c.press(el, () => {
            if (el.dataset.hit) return; el.dataset.hit = "1";
            if (bad) { s[p] = Math.max(0, s[p] - 2); Snd.buzz(); hap(); } else { s[p]++; Snd.pop(); hap("tick"); }
            el.classList.add("hit"); setTimeout(() => el.remove(), 260); show();
          });
          c.zone(p).querySelector(".field").appendChild(el);
        });
        c.after(R(330, 620), spawn);
      }
      c.countdown(() => {
        show(); spawn();
        const sec = () => { left--; show(); if (left <= 0) { if (s[0] !== s[1]) c.win(s[0] > s[1] ? 0 : 1, `${Math.max(...s)}. You win`); else { left = 3; c.after(1000, sec); } } else c.after(1000, sec); };
        c.after(1000, sec);
      });
    },
    dreidel(c) {
      const F = [["נ", 0, "Nun"], ["ג", 3, "Gimel"], ["ה", 2, "Hey"], ["ש", -1, "Shin"]], N = 6, s = [0, 0], spin = [false, false];
      const show = () => [0, 1].forEach(p => c.say(p, `${s[p]} / ${N}`));
      [0, 1].forEach(p => { c.zone(p).innerHTML = `<button class="dreidel" aria-label="Spin"><span class="dl">ג</span></button><div class="tgt">Tap to spin</div>`; });
      show();
      c.countdown(() => [0, 1].forEach(p => {
        const z = c.zone(p), b = z.querySelector(".dreidel"), l = b.querySelector(".dl"), t = z.querySelector(".tgt");
        c.press(b, () => {
          if (spin[p]) return; spin[p] = true; b.classList.add("spin"); Snd.whoosh(); hap("tick"); t.textContent = "Spinning";
          let k = R(0, 3), d = 45;
          const roll = () => {
            l.textContent = F[k++ % 4][0]; d *= 1.2;
            if (d < 280) { Snd.tick(false); c.after(d, roll); return; }
            const f = F[R(0, 3)]; l.textContent = f[0]; b.classList.remove("spin"); spin[p] = false;
            s[p] = Math.max(0, s[p] + f[1]); show();
            t.textContent = f[1] > 0 ? `${f[2]}  +${f[1]}` : f[1] < 0 ? `${f[2]}  -1` : `${f[2]}  nothing`;
            if (f[1] > 0) { Snd.chime(); hap(); } else Snd.buzz();
            if (s[p] >= N) c.win(p, `${f[2]}. You win`);
          };
          roll();
        });
      }));
    },
    menorah(c) {
      const sc = points(c, 2); let rid = 0;
      function round() {
        rid++; const r = rid, order = shuffle([1, 2, 3, 4, 5, 6, 7, 8]), nxt = [1, 1], lock = [false, false];
        [0, 1].forEach(p => {
          const z = c.zone(p); z.classList.remove("locked");
          z.innerHTML = `<div class="tgt">Light 1 to 8</div><div class="candles">${order.map(n => `<button class="cdl" data-n="${n}" aria-label="Candle ${n}"><i class="flame"></i><b></b><span>${n}</span></button>`).join("")}</div>`;
          z.querySelectorAll(".cdl").forEach(b => c.press(b, () => {
            if (r !== rid || lock[p] || b.classList.contains("lit")) return;
            if (+b.dataset.n === nxt[p]) {
              b.classList.add("lit"); Snd.note(nxt[p] % 4); hap("tick"); nxt[p]++;
              if (nxt[p] > 8) { rid++; if (!sc.add(p)) c.after(1000, round); }
            } else { lock[p] = true; Snd.buzz(); z.classList.add("locked"); c.after(800, () => { if (r !== rid) return; lock[p] = false; z.classList.remove("locked"); }); }
          }));
        });
      }
      round();
    },
    latke(c) {
      const sc = points(c, 4), st = [0, 1].map(() => ({ x: R(0, 100), v: 1, z: 0, w: 24, lock: false })); let last = 0;
      [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="pan"><i class="latke"></i></div><div class="meter"><i class="gold"></i><b class="mk"></b></div><div class="tgt">Tap on the gold</div>`; });
      const el = [0, 1].map(p => ({ g: c.zone(p).querySelector(".gold"), m: c.zone(p).querySelector(".mk"), l: c.zone(p).querySelector(".latke") }));
      const place = p => { const s = st[p]; s.z = R(4, 96 - s.w); el[p].g.style.left = s.z + "%"; el[p].g.style.width = s.w + "%"; };
      [0, 1].forEach(place);
      function frame(t) {
        if (!c.alive()) return;
        const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
        st.forEach((s, p) => {
          s.x += s.v * dt * (85 + sc.s[p] * 22);
          if (s.x > 100) { s.x = 100; s.v = -1; } if (s.x < 0) { s.x = 0; s.v = 1; }
          el[p].m.style.left = s.x + "%";
        });
        requestAnimationFrame(frame);
      }
      c.countdown(() => {
        requestAnimationFrame(frame);
        c.tapHalf(p => {
          const s = st[p]; if (s.lock) return;
          if (s.x >= s.z - 1 && s.x <= s.z + s.w + 1) {
            const l = el[p].l; l.classList.remove("flip"); void l.offsetWidth; l.classList.add("flip");
            s.w = Math.max(9, s.w - 4); place(p); sc.add(p);
          } else {
            s.lock = true; Snd.buzz(); c.zone(p).classList.add("locked");
            c.after(650, () => { s.lock = false; c.zone(p).classList.remove("locked"); });
          }
        });
      });
    },
    steady(c) {
      const st = [0, 1].map(() => ({ hold: false, out: false, id: null, f: null }));
      let phase = "ready", ph = 0, t0 = 0, last = 0, rad = 46;
      const pos = { x: 0.5, y: 0.5 };
      [0, 1].forEach(p => { c.zone(p).innerHTML = `<div class="track"><i class="dot"></i></div>`; c.say(p, "Put a finger on the circle"); });
      const tr = [0, 1].map(p => c.zone(p).querySelector(".track")), dot = tr.map(t => t.querySelector(".dot"));
      const place = () => dot.forEach(d => { d.style.left = pos.x * 100 + "%"; d.style.top = pos.y * 100 + "%"; d.style.width = d.style.height = rad * 2 + "px"; });
      const near = (p, q) => Math.hypot(q.x - pos.x * q.w, q.y - pos.y * q.h) <= rad * 1.4;
      place();
      const out = p => {
        if (st[p].out || !c.alive()) return; st[p].out = true; st[p].hold = false;
        Snd.buzz(); hap("heavy"); c.say(p, "Slipped"); dot[p].classList.add("off");
        c.win(1 - p, "Steady. You win");
      };
      function arm() {
        if (phase !== "ready" || !st[0].hold || !st[1].hold) return;
        phase = "arm"; c.both("Hold on"); Snd.tap();
        c.after(900, () => { phase = "move"; c.both("Follow it"); Snd.chime(); [0, 1].forEach(p => { if (!st[p].hold) out(p); }); t0 = performance.now(); requestAnimationFrame(frame); });
      }
      c.H.forEach((h, p) => {
        h.onpointerdown = e => {
          e.preventDefault(); if (st[p].out || st[p].hold || phase === "move") return;
          const q = loc(p, e, tr[p]); if (!near(p, q)) return;
          try { h.setPointerCapture(e.pointerId); } catch (x) {}
          st[p].hold = true; st[p].id = e.pointerId; st[p].f = q; dot[p].classList.add("on"); c.say(p, "Hold"); hap("tick"); arm();
        };
        h.onpointermove = e => { if (st[p].hold && e.pointerId === st[p].id) st[p].f = loc(p, e, tr[p]); };
        h.onpointerup = h.onpointercancel = e => {
          if (!st[p].hold || e.pointerId !== st[p].id) return;
          st[p].hold = false; dot[p].classList.remove("on");
          if (phase === "move" || phase === "arm") out(p); else c.say(p, "Put a finger on the circle");
        };
      });
      c.onEnd(() => c.H.forEach(h => { h.onpointermove = null; }));
      function frame(t) {
        if (!c.alive()) return;
        const dt = Math.min(0.05, (t - (last || t)) / 1000), el = (t - t0) / 1000; last = t;
        ph += dt * (0.55 + el * 0.07);
        pos.x = 0.5 + 0.34 * Math.sin(ph * 1.7) * Math.cos(ph * 0.45);
        pos.y = 0.5 + 0.3 * Math.sin(ph * 1.13 + 1);
        rad = Math.max(24, 46 - el * 1.1); place();
        for (const p of [0, 1]) if (st[p].hold && st[p].f && !near(p, st[p].f)) return out(p);
        requestAnimationFrame(frame);
      }
      /* nobody holding after 8 seconds: whoever is holding wins, else keep waiting */
      const wait = () => { if (phase !== "ready") return; if (st[0].hold !== st[1].hold) return out(st[0].hold ? 1 : 0); c.after(8000, wait); };
      c.after(8000, wait);
    },
    circle(c) {
      const pts = [[], []], done = [false, false], sc = [0, 0], id = [null, null]; let fin = false;
      [0, 1].forEach(p => { c.zone(p).innerHTML = `<svg class="draw"><circle class="fit" r="0"/><path/></svg>`; c.say(p, "Draw one circle"); });
      const svg = [0, 1].map(p => c.zone(p).querySelector("svg")), path = svg.map(s => s.querySelector("path"));
      const d = a => "M" + a.map(q => q.x.toFixed(1) + " " + q.y.toFixed(1)).join("L");
      c.H.forEach((h, p) => {
        h.onpointerdown = e => { e.preventDefault(); if (done[p] || id[p] !== null) return; try { h.setPointerCapture(e.pointerId); } catch (x) {} id[p] = e.pointerId; pts[p] = [loc(p, e, svg[p])]; };
        h.onpointermove = e => { if (id[p] !== e.pointerId) return; pts[p].push(loc(p, e, svg[p])); path[p].setAttribute("d", d(pts[p])); };
        h.onpointerup = h.onpointercancel = e => {
          if (id[p] !== e.pointerId) return; id[p] = null;
          if (pts[p].length < 15) { pts[p] = []; path[p].setAttribute("d", ""); c.say(p, "Bigger. Try again"); return; }
          done[p] = true; sc[p] = score(p); c.say(p, "Done"); Snd.tap(); hap();
          if (done[0] && done[1]) finish();
        };
      });
      c.onEnd(() => c.H.forEach(h => { h.onpointermove = null; }));
      function score(p) {
        const a = pts[p], n = a.length, cx = a.reduce((s, q) => s + q.x, 0) / n, cy = a.reduce((s, q) => s + q.y, 0) / n;
        const rs = a.map(q => Math.hypot(q.x - cx, q.y - cy)), r = rs.reduce((s, v) => s + v, 0) / n;
        const sd = Math.sqrt(rs.reduce((s, v) => s + (v - r) * (v - r), 0) / n);
        let turn = 0;
        for (let i = 1; i < n; i++) { let da = Math.atan2(a[i].y - cy, a[i].x - cx) - Math.atan2(a[i - 1].y - cy, a[i - 1].x - cx); if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; turn += da; }
        const cover = Math.abs(turn) / (2 * Math.PI), gap = Math.hypot(a[0].x - a[n - 1].x, a[0].y - a[n - 1].y) / r;
        let v = 100 * (1 - 2.2 * sd / r);
        if (cover < 0.92) v *= Math.max(0, cover / 0.92) ** 2;
        if (gap > 0.5) v -= (gap - 0.5) * 30;
        if (r < 35) v *= r / 35;
        const fit = svg[p].querySelector(".fit"); fit.setAttribute("cx", cx); fit.setAttribute("cy", cy); fit.setAttribute("r", r);
        return Math.max(0, Math.min(99, Math.round(v)));
      }
      function finish() {
        if (fin) return; fin = true;
        [0, 1].forEach(p => { svg[p].classList.add("show"); c.say(p, `${sc[p]}% round`); });
        const w = sc[0] === sc[1] ? R(0, 1) : sc[0] > sc[1] ? 0 : 1;
        c.after(1500, () => c.win(w, `${sc[w]}% round. You win`));
      }
      c.after(20000, () => { [0, 1].forEach(p => { if (!done[p]) { done[p] = true; sc[p] = 0; } }); finish(); });
    },
    balloon(c) {
      let rid = 0;
      function round() {
        rid++; const r = rid, limit = R(10, 28), n = [0, 0], st = ["go", "go"];
        [0, 1].forEach(p => {
          const z = c.zone(p); z.classList.remove("locked");
          z.innerHTML = `<div class="balw"><i class="bal" style="--s:.35"></i></div><div class="ops two"><button class="pump">Pump</button><button class="stopb">Stop</button></div>`;
          c.say(p, "0");
          const bal = z.querySelector(".bal");
          c.press(z.querySelector(".pump"), () => {
            if (r !== rid || st[p] !== "go") return;
            n[p]++; bal.style.setProperty("--s", (0.35 + n[p] * 0.042).toFixed(3)); Snd.pop(); hap("tick"); c.say(p, String(n[p]));
            if (n[p] >= limit) { st[p] = "pop"; bal.classList.add("popped"); Snd.boom(); hap("heavy"); c.say(p, "Popped"); z.classList.add("locked"); check(); }
          });
          c.press(z.querySelector(".stopb"), () => {
            if (r !== rid || st[p] !== "go" || !n[p]) return;
            st[p] = "stop"; Snd.tap(); c.say(p, `Stopped at ${n[p]}`); z.classList.add("locked"); check();
          });
        });
        c.after(25000, () => { if (r !== rid) return; [0, 1].forEach(p => { if (st[p] === "go") st[p] = n[p] ? "stop" : "pop"; }); check(); });
        function check() {
          if (r !== rid || st.includes("go")) return;
          const v = n.map((x, p) => st[p] === "pop" ? 0 : x);
          if (!v[0] && !v[1]) { c.both("Both popped. Again"); rid++; c.after(1400, round); return; }
          const w = v[0] === v[1] ? R(0, 1) : v[0] > v[1] ? 0 : 1;
          c.after(900, () => c.win(w, `${v[w]} pumps. You win`));
        }
      }
      c.countdown(round);
    },
    dodge(c) {
      const cv = c.canvas(), x = cv.getContext("2d");
      const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr);
      const pr = 13, bh = 20, px = [W / 2, W / 2], py = [H - 70, 70];
      let blocks = [], last = 0, t0 = 0, next = 0, over = false;
      function mv(e) { const r = cv.getBoundingClientRect(), p = e.clientY - r.top > H / 2 ? 0 : 1; px[p] = Math.max(pr, Math.min(W - pr, e.clientX - r.left)); }
      c.A.addEventListener("pointermove", mv); c.A.addEventListener("pointerdown", mv);
      c.onEnd(() => { c.A.removeEventListener("pointermove", mv); c.A.removeEventListener("pointerdown", mv); });
      const hit = (cx, cy, bx, by, bw) => { const nx = Math.max(bx, Math.min(cx, bx + bw)), ny = Math.max(by, Math.min(cy, by + bh)); return Math.hypot(cx - nx, cy - ny) < pr; };
      function frame(t) {
        if (!c.alive() || over) return;
        const dt = Math.min(0.03, (t - (last || t)) / 1000), el = (t - t0) / 1000; last = t;
        const sp = 150 + el * 16;
        if (el >= next) {
          next = el + Math.max(0.28, 0.8 - el * 0.025);
          const w = R(Math.round(W * 0.16), Math.round(W * (0.3 + Math.min(0.2, el * 0.01))));
          blocks.push({ x: R(0, W - w), w, d: -bh });
        }
        blocks.forEach(b => { b.d += sp * dt; }); blocks = blocks.filter(b => b.d < H / 2 + bh);
        const dead = [0, 1].map(p => blocks.some(b => hit(px[p], py[p], b.x, p === 0 ? H / 2 + b.d : H / 2 - b.d - bh, b.w)));
        x.clearRect(0, 0, W, H);
        x.strokeStyle = "rgba(255,255,255,.25)"; x.setLineDash([8, 10]); x.lineWidth = 2;
        x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); x.setLineDash([]);
        blocks.forEach(b => {
          x.fillStyle = "#ff5a5f"; x.beginPath(); x.roundRect(b.x, H / 2 + b.d, b.w, bh, 6); x.fill();
          x.fillStyle = "#4dabff"; x.beginPath(); x.roundRect(b.x, H / 2 - b.d - bh, b.w, bh, 6); x.fill();
        });
        [0, 1].forEach(p => { x.fillStyle = dead[p] ? "#ffd23f" : "#fff"; x.beginPath(); x.arc(px[p], py[p], pr, 0, Math.PI * 2); x.fill(); });
        if (dead[0] || dead[1]) {
          over = true; Snd.boom(); hap("heavy");
          const w = dead[0] && dead[1] ? R(0, 1) : dead[0] ? 1 : 0;
          c.say(1 - w, "Hit"); c.after(700, () => c.win(w, `${el.toFixed(1)}s. You win`));
          return;
        }
        requestAnimationFrame(frame);
      }
      c.both("Slide to dodge");
      c.countdown(() => { t0 = performance.now(); requestAnimationFrame(frame); });
    },
    tiles(c) {
      const N = 25, rows = [0, 1].map(() => Array.from({ length: 4 }, () => R(0, 3))), n = [0, 0], lock = [false, false];
      const show = p => c.say(p, `${n[p]} / ${N}`);
      function render(p) {
        const z = c.zone(p);
        z.innerHTML = `<div class="tiles">${rows[p].map((col, i) => [0, 1, 2, 3].map(j => `<button class="${j === col ? "blk" : ""}${i === 3 ? " act" : ""}" data-j="${j}" aria-label="tile"></button>`).join("")).join("")}</div>`;
        z.querySelectorAll(".act").forEach(b => c.press(b, () => {
          if (lock[p]) return;
          if (b.classList.contains("blk")) {
            n[p]++; Snd.note(n[p] % 4); hap("tick"); rows[p].pop(); rows[p].unshift(R(0, 3)); render(p); show(p);
            if (n[p] >= N) c.win(p);
          } else {
            lock[p] = true; b.classList.add("bad"); Snd.buzz(); z.classList.add("locked");
            c.after(700, () => { lock[p] = false; z.classList.remove("locked"); b.classList.remove("bad"); });
          }
        }));
      }
      [0, 1].forEach(p => { render(p); show(p); lock[p] = true; });
      c.countdown(() => { lock[0] = lock[1] = false; });
    },
    scramble(c) {
      const WORDS = ["LATKE", "DREIDEL", "CANDLE", "MENORAH", "DONUT", "GIFT", "MIRACLE", "COFFEE", "COCOA", "WINTER", "SWEATER", "SNOWMAN", "BLANKET", "COOKIE", "SPARKLE", "HOLIDAY", "PRESENT", "PILLOW", "WAFFLE", "PANCAKE", "GARDEN", "PUZZLE", "CAMERA", "GUITAR", "DINNER", "SUNSET", "PICNIC", "MOVIE", "DANCE", "HONEY", "CHEESE", "BAGEL", "GOLDEN", "SILVER", "FAMILY", "SECRET", "TICKET", "TRAVEL", "JACKET", "MITTEN"];
      const sc = points(c, 3), used = new Set(); let rid = 0, lock = [false, false];
      function q() {
        rid++; const r = rid; let w;
        do w = WORDS[R(0, WORDS.length - 1)]; while (used.has(w)); used.add(w);
        let mix; do mix = shuffle(w.split("")).join(""); while (mix === w);
        const same = shuffle(WORDS.filter(o => o !== w && o.length === w.length)), other = shuffle(WORDS.filter(o => o !== w && o.length !== w.length));
        const opts = shuffle([w, ...same.concat(other).slice(0, 2)]);
        lock = [false, false];
        [0, 1].forEach(p => {
          const z = c.zone(p); z.classList.remove("locked");
          z.innerHTML = `<div class="mix">${mix.split("").map(ch => `<i>${ch}</i>`).join("")}</div><div class="ops stack">${opts.map(o => `<button data-w="${o}">${o}</button>`).join("")}</div>`;
          z.querySelectorAll("button").forEach(b => c.press(b, () => {
            if (lock[p] || r !== rid) return;
            if (b.dataset.w === w) { lock = [true, true]; b.classList.add("ok"); if (!sc.add(p)) c.after(700, q); }
            else { lock[p] = true; b.classList.add("bad"); Snd.buzz(); z.classList.add("locked"); c.after(1100, () => { if (r !== rid) return; lock[p] = false; z.classList.remove("locked"); b.classList.remove("bad"); }); }
          }));
        });
      }
      q();
    },
    hilo(c) {
      const N = 5, s = [0, 0], FACE = { 11: "J", 12: "Q", 13: "K", 14: "A" }, SUIT = ["♠", "♥", "♦", "♣"];
      const face = v => FACE[v] || String(v);
      let cur = R(4, 12), suit = R(0, 3), rid = 0;
      const card = (v, su, cls = "") => `<div class="pcard ${cls}${su === 1 || su === 2 ? " red" : ""}"><b>${face(v)}</b><i>${SUIT[su]}</i></div>`;
      const show = () => [0, 1].forEach(p => c.say(p, `${s[p]} / ${N}`));
      function round() {
        rid++; const r = rid, pick = [null, null]; let shown = false;
        [0, 1].forEach(p => {
          const z = c.zone(p);
          z.innerHTML = `${card(cur, suit)}<div class="tgt">Next card is</div><div class="ops two"><button data-h="1">Higher</button><button data-h="0">Lower</button></div>`;
          z.querySelectorAll("button").forEach(b => c.press(b, () => {
            if (r !== rid || shown || pick[p] !== null) return;
            pick[p] = b.dataset.h === "1"; b.classList.add("ok"); Snd.tap(); hap("tick");
            if (pick[0] !== null && pick[1] !== null) reveal();
          }));
        });
        c.after(5000, () => { if (r === rid) reveal(); });
        function reveal() {
          if (shown) return; shown = true;
          let nx; do nx = R(2, 14); while (nx === cur);
          const up = nx > cur, ns = R(0, 3);
          [0, 1].forEach(p => {
            const right = pick[p] !== null && pick[p] === up; if (right) s[p]++;
            const z = c.zone(p);
            z.innerHTML = `${card(nx, ns, "flip")}<div class="tgt">${pick[p] === null ? "Too slow" : right ? "Right" : "Wrong"}</div>`;
          });
          show(); Snd.chime();
          cur = nx; suit = ns;
          if (Math.max(...s) >= N && s[0] !== s[1]) return c.after(1100, () => c.win(s[0] > s[1] ? 0 : 1));
          c.after(1500, round);
        }
      }
      show(); c.countdown(round);
    },
    pong(c) {
      const sc = points(c, 3), cv = c.canvas(), x = cv.getContext("2d");
      const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; x.scale(dpr, dpr);
      const pw = W * 0.3, ph = 12, gap = 46, br = 9;
      const px = [W / 2, W / 2], py = [H - gap, gap];
      let b = null, sp = 330, last = 0, paused = true;
      function serve(to) { paused = true; b = { x: W / 2, y: H / 2, vx: 0, vy: 0 }; c.after(800, () => { const a = (Math.random() - 0.5) * 0.9; b.vx = Math.sin(a) * sp; b.vy = (to === 0 ? 1 : -1) * Math.cos(a) * sp; paused = false; }); }
      c.A.addEventListener("pointermove", mv); c.A.addEventListener("pointerdown", mv);
      function mv(e) { const r = cv.getBoundingClientRect(), p = e.clientY - r.top > H / 2 ? 0 : 1; px[p] = Math.max(pw / 2, Math.min(W - pw / 2, e.clientX - r.left)); }
      c.onEnd(() => { c.A.removeEventListener("pointermove", mv); c.A.removeEventListener("pointerdown", mv); });
      function frame(t) {
        if (!c.alive()) return;
        const dt = Math.min(0.03, (t - (last || t)) / 1000); last = t;
        if (!paused) {
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < br || b.x > W - br) { b.vx *= -1; b.x = Math.max(br, Math.min(W - br, b.x)); }
          for (const p of [0, 1]) {
            const yEdge = p === 0 ? py[0] - ph / 2 - br : py[1] + ph / 2 + br;
            const coming = p === 0 ? b.vy > 0 && b.y >= yEdge && b.y < yEdge + 20 : b.vy < 0 && b.y <= yEdge && b.y > yEdge - 20;
            if (coming && Math.abs(b.x - px[p]) < pw / 2 + br) {
              const off = (b.x - px[p]) / (pw / 2); sp *= 1.07;
              b.vx = off * sp * 0.75; b.vy = (p === 0 ? -1 : 1) * Math.sqrt(Math.max(sp * sp - b.vx * b.vx, sp * sp * 0.3));
              Snd.tap(); hap("tick");
            }
          }
          if (b.y > H + br) { sp = 330; if (!sc.add(1)) serve(0); else return; }
          else if (b.y < -br) { sp = 330; if (!sc.add(0)) serve(1); else return; }
        }
        x.clearRect(0, 0, W, H);
        x.strokeStyle = "rgba(255,255,255,.35)"; x.setLineDash([8, 10]); x.lineWidth = 2;
        x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W, H / 2); x.stroke(); x.setLineDash([]);
        x.fillStyle = "#fff";
        [0, 1].forEach(p => { x.beginPath(); x.roundRect(px[p] - pw / 2, py[p] - ph / 2, pw, ph, 6); x.fill(); });
        x.beginPath(); x.arc(b.x, b.y, br, 0, Math.PI * 2); x.fill();
        requestAnimationFrame(frame);
      }
      c.countdown(() => { serve(R(0, 1)); requestAnimationFrame(frame); });
    }
  };

  return { LIST, run };
})();
