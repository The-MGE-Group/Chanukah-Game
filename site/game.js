/* Unsealed Duels: sets of best of three split-screen mini games. Whoever takes the set opens their next gift. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];
let seal = null;

const KEY = "unsealed.v3";
let S = { names: ["", ""], played: [], match: null, total: [0, 0], gifts: {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.names)) S = Object.assign(S, s); } catch (e) {}
if (/[?&]resetgifts\b/.test(location.search)) { S.gifts = {}; history.replaceState(null, "", location.pathname); }
/* a fresh start for everyone: bump RESET to bring every gift back, zero the score and drop any game in progress */
const RESET = 2;
if (S.reset !== RESET) { Object.assign(S, { reset: RESET, gifts: {}, total: [0, 0], match: null }); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const name = p => S.names[p];

function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === "s-" + id));
  document.body.dataset.screen = id;
}
const card = (cls, top, body, foot = "") => `<article class="card ${cls}"><div class="t"><span>${top}</span></div>${body}<div class="f">${foot}</div></article>`;

/* ---------- home ---------- */
function home() {
  $("#n1").value = S.names[0]; $("#n2").value = S.names[1];
  const m = S.match, r = $("#resume"), live = !!(m && m.n > 0);
  r.hidden = !live;
  r.textContent = live ? `Continue set ${m.sn || 1}` : "";
  $("#start").textContent = live ? "New game" : "Start";
  $("#start").classList.toggle("pri", !live);
  $("#tag").textContent = live ? "Game in progress" : "Two players, one phone. Best of three, win the set, open a gift.";
  $("#tag").classList.toggle("live", live);
  [$("#s1"), $("#s2")].forEach((el, q) => { el.textContent = live ? m.wins[q] : ""; el.classList.toggle("lead", live && m.wins[q] > m.wins[1 - q]); });
  document.querySelector(".versus").classList.toggle("live", live);
  const rs = $("#reset"); rs.hidden = !(live || S.total[0] || S.total[1] || Object.keys(S.gifts).length); rs.classList.remove("arm");
  show("home");
}
$("#n1").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("#n2").focus(); } });
$("#n2").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); ($("#resume").hidden ? $("#start") : $("#resume")).click(); } });
$("#resume").addEventListener("click", () => {
  Object.assign(DU, { sn: 1, sw: [0, 0] }, S.match); DU.last = -1; DU.n = Math.max(0, DU.n - 1); Snd.tap(); next();
});
$("#start").addEventListener("click", () => {
  const a = $("#n1").value.trim(), b = $("#n2").value.trim();
  if (!a) return $("#n1").focus(); if (!b) return $("#n2").focus();
  if (a !== S.names[0] || b !== S.names[1]) { S.total = [0, 0]; S.gifts = {}; }
  S.names = [a, b]; save(); Snd.tap(); start();
});
$("#home").addEventListener("click", home);
/* reset: tap once to arm, again to start over completely: the game in progress, the all-time score and every gift come back. Names stay. */
$("#reset").addEventListener("click", () => {
  const b = $("#reset");
  if (!b.classList.contains("arm")) {
    b.classList.add("arm"); Snd.tap();
    clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("arm"), 3000);
    return;
  }
  clearTimeout(b._t);
  S.match = null; S.total = [0, 0]; S.gifts = {}; save();
  Object.assign(DU, { n: 0, sn: 1, sw: [0, 0], wins: [0, 0], prizes: [], last: -1 });
  Snd.whoosh(); hap("heavy"); home();
});
$("#e-home").addEventListener("click", home);

/* ---------- duels ---------- */
/* n: games played, sn: set number, sw: games won in this set, wins: sets won */
const DU = { n: 0, sn: 1, sw: [0, 0], wins: [0, 0], prizes: [], g: null, last: -1, hist: [], hi: 0 };
function start() { Object.assign(DU, { n: 0, sn: 1, sw: [0, 0], wins: [0, 0], prizes: [], last: -1 }); next(); }
/* the match survives reloads and app switches */
function keep() { S.match = { n: DU.n, sn: DU.sn, sw: DU.sw.slice(), wins: DU.wins.slice(), prizes: DU.prizes.slice() }; save(); }
/* the chips show games won in the current set (first to 2) */
function scoreboard() {
  const w = DU.sw, p = DU.last, lead = w[0] === w[1] ? -1 : (w[0] > w[1] ? 0 : 1);
  const chip = q => {
    const roll = q === p ? `<span class="roll"><b>${w[q] - 1}</b><b>${w[q]}</b></span>` : `<span class="roll"><b>${w[q]}</b></span>`;
    return `<span class="chip c${q}${q === lead && q !== p ? " lead" : ""}"><i></i><span class="nm">${esc(name(q))}</span><span class="num">${roll}</span><span class="plus">+1</span></span>`;
  };
  const el = $("#d-score"); el.innerHTML = chip(0) + chip(1);
  if (p < 0) return;
  DU.last = -1;
  const c = el.querySelector(".c" + p);
  setTimeout(() => {
    c.classList.add("bump"); if (p === lead) c.classList.add("lead");
    Snd.stamp(); hap("tick");
  }, 450);
}
function draw() {
  let fresh = Games.LIST.filter(g => !S.played.includes(g.k));
  if (!fresh.length) { S.played = []; fresh = Games.LIST.filter(g => g.k !== (DU.g && DU.g.k)); }
  const g = rnd(fresh); S.played.push(g.k); save(); return g;
}
function next() {
  DU.n++; DU.hist = [draw()]; DU.hi = 0;
  show("duel");
  $("#d-n").textContent = `Set ${DU.sn} · Game ${DU.sw[0] + DU.sw[1] + 1}`;
  scoreboard(); keep();
  const slot = $("#d-slot"); slot.className = "slot"; slot.dataset.open = "1";
  gameCard();
  slot.querySelector(".card").classList.add("pop");
}
/* the duel card: swipe left for another game, right to go back. Skipping doesn't use up the round. */
function gameCard(from = 0) {
  const g = DU.g = DU.hist[DU.hi], slot = $("#d-slot");
  slot.innerHTML = card(`k-duel app fx-${g.fx}" style="--c0:${g.c[0]};--c1:${g.c[1]}`, "", `<div><div class="h">${esc(g.t)}</div><p class="s">${esc(g.d)}</p></div>`,
    `<span class="sw-l${DU.hi ? "" : " off"}">‹ Back</span><span class="sw-r">Skip ›</span>`);
  const c = slot.querySelector(".card");
  if (from) { c.style.transition = "none"; c.style.transform = `translateX(${from * 110}%) rotate(${from * 8}deg)`; c.style.opacity = "0"; void c.offsetWidth; c.style.transition = ""; c.style.transform = ""; c.style.opacity = ""; }
}
function flip(dir) {
  /* dir 1 = next game, -1 = previous */
  if (dir < 0 && DU.hi === 0) return false;
  if (dir > 0) { if (DU.hi === DU.hist.length - 1) DU.hist.push(draw()); DU.hi++; } else DU.hi--;
  Snd.whoosh(); hap("tick");
  gameCard(dir);
  return true;
}
{
  const slot = $("#d-slot"); let sx = null, sy = 0, dx = 0, id = null;
  const cardEl = () => slot.querySelector(".card");
  slot.addEventListener("pointerdown", e => { if (sx !== null) return; sx = e.clientX; sy = e.clientY; dx = 0; id = e.pointerId; try { slot.setPointerCapture(id); } catch (x) {} const c = cardEl(); if (c) c.style.transition = "none"; });
  slot.addEventListener("pointermove", e => {
    if (e.pointerId !== id || sx === null) return;
    dx = e.clientX - sx; const c = cardEl(); if (!c) return;
    const resist = dx > 0 && DU.hi === 0 ? 0.25 : 1;
    c.style.transform = `translateX(${dx * resist}px) rotate(${dx * resist / 22}deg)`;
  });
  const up = e => {
    if (e.pointerId !== id || sx === null) return;
    sx = null; id = null; const c = cardEl(); if (!c) return;
    c.style.transition = "";
    const w = slot.offsetWidth;
    if (Math.abs(dx) > w * 0.22 && (dx < 0 || DU.hi > 0)) {
      const dir = dx < 0 ? 1 : -1;
      c.style.transition = "transform .22s ease-in, opacity .22s ease-in";
      c.style.transform = `translateX(${-dir * 130}%) rotate(${-dir * 14}deg)`; c.style.opacity = "0";
      setTimeout(() => flip(dir), 200);
    } else c.style.transform = "";
  };
  slot.addEventListener("pointerup", up); slot.addEventListener("pointercancel", up);
  document.addEventListener("keydown", e => { if (document.body.dataset.screen !== "duel") return; if (e.key === "ArrowLeft") flip(-1); if (e.key === "ArrowRight") flip(1); });
}
$("#d-play").addEventListener("click", () => { Snd.tap(); arena(DU.g.k, won); });
$("#d-end").addEventListener("click", end);

/* ---------- arena effects ---------- */
function confetti(h) {
  const box = document.createElement("div"); box.className = "confetti";
  const cols = ["#fff", "#ffd23f", "#7cf0c5", "#ff9ad5", "#9ec5ff"];
  for (let i = 0; i < 46; i++) {
    const b = document.createElement("i"), a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 190;
    b.style.background = cols[i % cols.length];
    b.style.setProperty("--x", Math.cos(a) * v + "px"); b.style.setProperty("--y", Math.sin(a) * v - 60 + "px");
    b.style.setProperty("--r", (Math.random() * 720 - 360) + "deg"); b.style.animationDelay = Math.random() * 80 + "ms";
    box.appendChild(b);
  }
  h.appendChild(box); setTimeout(() => box.remove(), 1700);
}
[$("#ar0"), $("#ar1")].forEach((h, p) => {
  const cd = document.createElement("div"); cd.className = "cdn"; cd.setAttribute("aria-hidden", "true"); h.appendChild(cd);
  h.addEventListener("pointerdown", e => {
    const r = h.getBoundingClientRect(); let x = e.clientX - r.left, y = e.clientY - r.top;
    if (p === 1) { x = r.width - x; y = r.height - y; }
    const d = document.createElement("span"); d.className = "rip"; d.style.left = x + "px"; d.style.top = y + "px";
    d.addEventListener("animationend", () => d.remove()); h.appendChild(d);
  }, true);
});

/* ---------- arena engine ---------- */
function arena(kind, done) {
  show("arena");
  const A = $("#s-arena"), H = [$("#ar0"), $("#ar1")], cv = $("#ar-cv");
  const th = Games.LIST.find(g => g.k === kind);
  A.className = "screen on arena fx-" + th.fx;
  A.style.setProperty("--c0", th.c[0]); A.style.setProperty("--c1", th.c[1]);
  H.forEach((h, p) => {
    h.className = "half h" + p; h.style.flexBasis = ""; h.style.backgroundImage = ""; h.onpointerdown = h.onpointerup = h.onpointercancel = null;
    h.querySelectorAll(".confetti,.rip").forEach(x => x.remove());
    h.querySelector(".an").textContent = name(p); h.querySelector(".as").textContent = ""; h.querySelector(".pz").innerHTML = ""; h.querySelector(".pz").className = "pz";
  });
  cv.hidden = true;
  let live = true; const timers = [], ends = [];
  const c = {
    A, H,
    alive: () => live,
    zone: p => H[p].querySelector(".pz"),
    say: (p, t) => { const el = H[p].querySelector(".as"); if (el.textContent === t) return; el.textContent = t; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); },
    big: t => H.forEach(h => { const el = h.querySelector(".cdn"); el.textContent = t; el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); }),
    both: t => { c.say(0, t); c.say(1, t); },
    after: (ms, fn) => { timers.push(setTimeout(() => { if (live) fn(); }, ms)); },
    onEnd: fn => ends.push(fn),
    canvas: () => { cv.hidden = false; return cv; },
    tapHalf: fn => H.forEach((h, p) => { h.onpointerdown = e => { if (e.target.closest("button")) return; e.preventDefault(); if (live) fn(p); }; }),
    press: (el, fn) => el.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (live) fn(); }),
    countdown: then => {
      let n = 3; c.big(String(n)); c.both(""); Snd.tap();
      const step = () => { n--; if (n > 0) { c.big(String(n)); Snd.tap(); c.after(650, step); } else { c.big("Go"); Snd.chime(); then(); } };
      c.after(650, step);
    },
    win: (w, msg) => {
      if (!live) return; live = false;
      timers.forEach(clearTimeout); ends.forEach(f => f());
      A.classList.remove("wait", "go");
      H.forEach(h => { h.onpointerdown = h.onpointerup = h.onpointercancel = null; });
      confetti(H[w]);
      c.say(w, msg || "You win"); c.say(1 - w, "");
      H[w].classList.add("win"); H[1 - w].classList.add("lose");
      Snd.win(); hap("heavy");
      setTimeout(() => { cv.hidden = true; done(w); }, 1600);
    }
  };
  /* X: tap once to arm, again to leave. No point is given and the round can be replayed. */
  const x = $("#ar-x"); x.classList.remove("arm"); clearTimeout(x._t);
  x.onclick = () => {
    if (!live) return;
    if (!x.classList.contains("arm")) { x.classList.add("arm"); Snd.tap(); x._t = setTimeout(() => x.classList.remove("arm"), 2500); return; }
    live = false; clearTimeout(x._t); x.classList.remove("arm");
    timers.forEach(clearTimeout); ends.forEach(f => f());
    H.forEach(h => { h.onpointerdown = h.onpointerup = h.onpointercancel = null; });
    cv.hidden = true; Snd.whoosh(); show("duel");
  };
  Games.run[kind](c);
}

/* ---------- sets ---------- */
/* a game win counts toward the set; two wins take it (so 2-0 skips the third game) and open the winner's next gift */
function won(p) {
  DU.sw[p]++; DU.last = p;
  if (DU.sw[p] < 2) { keep(); return next(); }
  DU.wins[p]++; S.total[p]++; DU.sn++; DU.sw = [0, 0]; DU.last = -1;
  /* a gift with "for" belongs to that player only; the rest go to whoever wins the set.
     If all that's left is the other player's Hanukkah gift, it opens for them now: every set ends in a gift. */
  const left = (window.GIFTS || []).filter(g => !S.gifts[g.id]);
  const mine = left.find(g => g.for == null || g.for === p);
  if (mine) return giftPrize(p, mine);
  if (left.length) return giftPrize(left[0].for, left[0]);
  setWon(p);
}
const setActs = () => {
  $("#p-acts").innerHTML = `<button class="pri full big" id="p-next">Keep playing</button><button class="full" id="p-end">Done</button>`;
  $("#p-next").onclick = () => { Snd.tap(); next(); };
  $("#p-end").onclick = end;
};
/* the winner has opened every gift already: just the set score */
function setWon(p) {
  keep(); show("prize"); Snd.win(); hap("heavy");
  const slot = $("#p-slot"); slot.className = "slot"; slot.dataset.open = "1";
  slot.innerHTML = `<div class="setwon"><b>${esc(name(p))}</b><span>wins this one</span></div>`;
  $("#p-hint").textContent = "Every gift is open";
  setActs();
}

/* ---------- special gifts ---------- */
/* a nine-branch menorah: nested curved arms, the shamash raised in the middle, every candle lit */
const menorah = cls => {
  let arms = "", cups = "", lit = "";
  for (let k = 1; k <= 4; k++) {
    const d = k * 12.5, lo = (40 + d * .8).toFixed(1);
    arms += `M${60 - d} 40C${60 - d} ${lo} ${60 + d} ${lo} ${60 + d} 40`;
  }
  for (let i = 0; i < 9; i++) {
    const x = 10 + i * 12.5, mid = i === 4, cup = mid ? 28 : 38, top = cup - (mid ? 14 : 12);
    cups += `<rect class="bs" x="${x - 4}" y="${cup}" width="8" height="4" rx="1.6"/>`;
    lit += `<circle class="gl" cx="${x}" cy="${top - 5}" r="9"/>`
      + `<rect class="cd" x="${x - 2.2}" y="${top}" width="4.4" height="${cup - top}" rx="1"/>`
      + `<path class="fl" style="animation-delay:${(i * .17).toFixed(2)}s" d="M${x} ${top - 11}c3.2 3.6 3.6 6.4 0 9c-3.6-2.6-3.2-5.4 0-9z"/>`;
  }
  return `<svg class="${cls}" viewBox="0 0 120 86" aria-hidden="true"><path class="br" d="${arms}M60 30V78" fill="none" stroke-width="3" stroke-linecap="round"/>`
    + `<path class="bs" d="M47 84Q47 77 60 77Q73 77 73 84Z"/>${cups}${lit}</svg>`;
};
const fill = (t, p) => esc(t || "").replace(/\{from\}/g, esc(name(1 - p))).replace(/\{to\}/g, esc(name(p)));

function giftCard(g, p) {
  const foot = g.for == null ? `<span>Won by ${esc(name(p))}</span>` : `<span>For ${esc(name(p))}</span><span>From ${esc(name(1 - p))}</span>`;
  if (g.kind === "starbucks") {
    const face = g.img
      ? `<div class="sbx-card photo" style="background-image:url('${esc(g.img)}')"></div>`
      : `<div class="sbx-card"><img class="sbx-emb" src="starbucks-logo.png" alt="Starbucks"><span class="sbx-cn">Starbucks Card</span></div>`;
    return `<article class="card k-sbux">
      <div class="sbx-head"><span class="sbx-wm">Starbucks</span><div class="h">${fill(g.t, p)}</div>${g.s ? `<p class="s">${fill(g.s, p)}</p>` : ""}</div>
      ${face}
      <div class="sbx-val"><span class="amt">$${esc(Number(g.amount).toFixed(2))}</span><span class="lbl">Card balance</span></div>
      <div class="f">${foot}</div>
    </article>`;
  }
  if (g.kind === "item") {
    const it = ITEMS[g.art];
    const art = g.img ? `<img class="it-photo" src="${esc(g.img)}" alt="">` : it.art();
    return `<article class="card k-item ${it.cls}">
      <div class="it-head"><span class="it-wmk" aria-hidden="true">${it.wm}</span>${it.mark ? `<span class="it-brand is-mark">${it.mark}</span>` : `<span class="it-brand"><span class="it-logo">${it.logo}</span>${esc(it.brand)}</span>`}<div class="h">${fill(g.t, p)}</div></div>
      <div class="it-stage">${art}</div>
      <div class="f">${foot}</div>
    </article>`;
  }
  return `<article class="card k-hanukkah"><span class="hk-sky" aria-hidden="true"></span>
      <span class="hk-eye">Happy Hanukkah</span>
      ${menorah("menorah")}
      <div class="hk-msg"><div class="h">${fill(g.t, p)}</div>${g.s ? `<p class="s">${fill(g.s, p)}</p>` : ""}</div>
    </article>`;
}

/* pack first, then the gift's own seal: open "peel" (a sticker) or "scratch" (foil).
   Starbucks always ends on scratching its balance; with open "scratch" it skips the sticker. */
function giftPrize(p, g) {
  const sb = g.kind === "starbucks", it = g.kind === "item" ? ITEMS[g.art] : null, scr = g.open === "scratch";
  S.gifts[g.id] = 1;
  DU.prizes.push({ p, t: fill(g.list || g.t, p).replace(/&amp;/g, "&").replace(/&#39;/g, "'") }); keep();
  const last = (window.GIFTS || []).every(x => S.gifts[x.id]);
  show("prize");
  $("#p-hint").textContent = "Tear it open";
  $("#p-acts").innerHTML = `<button id="p-open">Open</button>`;
  $("#p-open").onclick = () => seal && seal.open();
  const slot = $("#p-slot"); slot.className = "slot"; slot.dataset.open = "";
  slot.innerHTML = giftCard(g, p);
  const card = slot.querySelector(".card");
  const done = () => {
    slot.dataset.open = "1"; card.classList.add("shown");
    Snd.win(); hap("heavy");
    const box = document.createElement("div"); box.className = "slot-conf"; slot.appendChild(box); confetti(box);
    setTimeout(() => box.remove(), 1800);
    $("#p-hint").textContent = sb ? "Enjoy" : it ? it.done : "Chag sameach";
    if (last) {
      $("#p-acts").innerHTML = `<button class="pri full big" id="p-fin">Finish</button>`;
      $("#p-fin").onclick = () => { Snd.tap(); fin(); };
    } else setActs();
  };
  const step = (verb, hint, s) => {
    seal = s; slot.dataset.open = "";
    $("#p-hint").textContent = hint;
    $("#p-acts").innerHTML = `<button id="p-open">${verb}</button>`;
    $("#p-open").onclick = () => seal && seal.open();
  };
  /* a foil stays untouchable until its turn */
  const wake = (el, verb, hint, s) => () => { el.querySelector(".foil").style.pointerEvents = ""; step(verb, hint, s); };
  const sleep = el => { el.querySelector(".foil").style.pointerEvents = "none"; };
  let balance = null, next;
  if (sb) {
    const val = card.querySelector(".sbx-val");
    balance = wake(val, "Scratch", "Scratch the balance", Seals.scratch(val, "Scratch to reveal", () => setTimeout(done, 300)));
    sleep(val);
  }
  if (scr && sb) next = balance;
  else if (scr) {
    next = wake(card, "Scratch", "Scratch it off", Seals.scratch(card, "Scratch me.", () => setTimeout(done, 300), { sub: "" }));
    sleep(card);
  } else {
    const peel = Seals.peel(card, sb || it ? "Something good" : "", () => setTimeout(sb ? balance : done, sb ? 350 : 300),
      sb ? { cls: "sb-seal" } : it ? { cls: "it-seal " + it.cls } : { cls: "hk-seal", art: `<span class="hk-art">${menorah("mini")}</span>`, big: "Wait for it…" });
    next = () => step("Peel", "Peel it back", peel);
  }
  seal = Seals.sleeve(slot, sb ? "Prize" : it ? it.pack : "Hanukkah", next,
    sb ? { pack: true, top: esc(name(p)), bottom: "Something special inside" }
    : it ? { pack: true, cls: "pk-item " + it.cls, emb: `<i class="it-emb">${ITEMS.gem}</i>`, top: esc(name(p)), bottom: it.bottom }
       : { pack: true, cls: "pk-hanukkah", emb: menorah("emb-m"), top: esc(name(p)), bottom: `from ${esc(name(1 - p))}` });
}

/* ---------- finale: every gift is open ---------- */
function fin() {
  S.match = null; save();
  show("fin"); Snd.win(); hap("heavy");
  $("#f-m").innerHTML = menorah("menorah");
  $("#f-names").textContent = `${name(0)} & ${name(1)}`;
  const box = $("#f-conf");
  [0, 700, 1500, 2600].forEach(ms => setTimeout(() => { if (document.body.dataset.screen === "fin") confetti(box); }, ms));
}
$("#f-done").addEventListener("click", () => { Snd.tap(); home(); });

/* ---------- end ---------- */
function end() {
  show("end"); Snd.win();
  const sc = DU.wins;
  $("#e-title").textContent = sc[0] === sc[1] ? "Tie." : `${name(sc[0] > sc[1] ? 0 : 1)} wins the night.`;
  S.match = null; save();
  $("#e-all").textContent = `All time sets: ${name(0)} ${S.total[0]} · ${name(1)} ${S.total[1]}`;
  $("#e-board").innerHTML = [0, 1].map(p => `<div class="pl-card c${p}"><span class="nm">${esc(name(p))}</span><span class="sc">${sc[p]}</span></div>`).join("");
  $("#e-list").innerHTML = DU.prizes.map(x => `<li class="miss"><span class="qq">${esc(name(x.p))}</span><span class="aa">${esc(x.t)}</span></li>`).join("");
}
$("#e-again").addEventListener("click", () => { Snd.tap(); start(); });

/* ---------- sound ---------- */
const SND_ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const SND_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6m0-6-5 6"/></svg>';
const sndUI = () => { $("#sndBtn").innerHTML = Snd.on ? SND_ON : SND_OFF; $("#sndBtn").setAttribute("aria-label", Snd.on ? "Sound on" : "Sound off"); };
$("#sndBtn").addEventListener("click", () => { Snd.toggle(); sndUI(); });

Seals.tilt($("#p-slot"));
sndUI(); home();
}
