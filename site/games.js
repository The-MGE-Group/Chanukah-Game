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
    { k: "catch", t: "Catch", d: "Tap the stars. Skip the bombs. Most in 15 seconds.", c: ["#0b1030", "#2c0f30"], fx: "stars" }
  ];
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
