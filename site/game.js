/* Unsealed Duels: play a split-screen mini game, the winner tears open a prize pack. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];
let seal = null;

const KEY = "unsealed.v3";
let S = { names: ["", ""], played: [], match: null, total: [0, 0], gifts: {} };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.names)) S = Object.assign(S, s); } catch (e) {}
if (/[?&]resetgifts\b/.test(location.search)) { S.gifts = {}; history.replaceState(null, "", location.pathname); }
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
  r.textContent = live ? `Continue round ${m.n + 1}` : "";
  $("#start").textContent = live ? "New game" : "Start";
  $("#start").classList.toggle("pri", !live);
  $("#tag").textContent = live ? "Game in progress" : "Two players, one phone. Win the round, open the prize.";
  $("#tag").classList.toggle("live", live);
  [$("#s1"), $("#s2")].forEach((el, q) => { el.textContent = live ? m.wins[q] : ""; el.classList.toggle("lead", live && m.wins[q] > m.wins[1 - q]); });
  document.querySelector(".versus").classList.toggle("live", live);
  const rs = $("#reset"); rs.hidden = !(live || S.total[0] || S.total[1]); rs.classList.remove("arm");
  show("home");
}
$("#n1").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("#n2").focus(); } });
$("#n2").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); ($("#resume").hidden ? $("#start") : $("#resume")).click(); } });
$("#resume").addEventListener("click", () => {
  Object.assign(DU, S.match); DU.last = -1; if (!DU.gt) DU.gt = rollGifts(); DU.n = DU.wins[0] + DU.wins[1]; Snd.tap(); next();
});
$("#start").addEventListener("click", () => {
  const a = $("#n1").value.trim(), b = $("#n2").value.trim();
  if (!a) return $("#n1").focus(); if (!b) return $("#n2").focus();
  if (a !== S.names[0] || b !== S.names[1]) { S.total = [0, 0]; S.gifts = {}; }
  S.names = [a, b]; save(); Snd.tap(); start();
});
$("#home").addEventListener("click", home);
/* reset: tap once to arm, again to wipe the current game, its prizes and the all-time score. Gifts are kept. */
$("#reset").addEventListener("click", () => {
  const b = $("#reset");
  if (!b.classList.contains("arm")) {
    b.classList.add("arm"); Snd.tap();
    clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove("arm"), 3000);
    return;
  }
  clearTimeout(b._t);
  S.match = null; S.total = [0, 0]; save();
  Object.assign(DU, { n: 0, wins: [0, 0], prizes: [], last: -1 });
  Snd.whoosh(); hap("heavy"); home();
});
$("#e-home").addEventListener("click", home);

/* ---------- duels ---------- */
const DU = { n: 0, wins: [0, 0], prizes: [], g: null, last: -1, gt: {}, hist: [], hi: 0 };
/* each gift gets its own random landing round, rolled fresh every match */
const rollGifts = () => Object.fromEntries((window.GIFTS || []).map(g => [g.id, g.from + Math.floor(Math.random() * (g.to - g.from + 1))]));
function start() { DU.n = 0; DU.wins = [0, 0]; DU.prizes = []; DU.last = -1; DU.gt = rollGifts(); next(); }
/* the match survives reloads and app switches */
function keep() { S.match = { n: DU.n, wins: DU.wins.slice(), prizes: DU.prizes.slice(), gt: DU.gt }; save(); }
function scoreboard() {
  const w = DU.wins, p = DU.last, lead = w[0] === w[1] ? -1 : (w[0] > w[1] ? 0 : 1);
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
  $("#d-n").textContent = `Round ${DU.n}`;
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

/* ---------- prize ---------- */
function won(p) {
  DU.wins[p]++; DU.last = p; S.total[p]++;
  const gift = (window.GIFTS || []).find(g => g.for === p && !S.gifts[g.id] && DU.n >= (DU.gt[g.id] || g.from));
  if (gift) return giftPrize(p, gift);
  const prize = Math.random() < 0.2 ? rnd(PRIZES.filter(x => x.r)) : rnd(PRIZES.filter(x => !x.r));
  DU.prizes.push({ p, t: prize.t }); keep();
  show("prize");
  $("#p-name").textContent = `${name(p)} wins`;
  $("#p-hint").textContent = "Tear it open";
  $("#p-acts").innerHTML = `<button id="p-open">Open</button>`;
  $("#p-open").onclick = () => seal && seal.open();
  const slot = $("#p-slot"); slot.className = "slot"; slot.dataset.open = "";
  slot.innerHTML = card(prize.r ? "k-wild" : "k-prize", prize.r ? "Rare prize" : "Prize", `<div><div class="h">${esc(prize.t)}</div></div>`, `<span>For ${esc(name(p))}</span><span>From ${esc(name(1 - p))}</span>`);
  const cover = rnd(["pack", "scratch", "scratch", "peel", "peel"]);
  const finish = () => {
    if (prize.r) Snd.win();
    $("#p-hint").textContent = "";
    $("#p-acts").innerHTML = `<button class="pri full big" id="p-next">Next round</button><button class="full" id="p-end">Done</button>`;
    $("#p-next").onclick = () => { Snd.tap(); next(); };
    $("#p-end").onclick = end;
  };
  const inside = { pack: "1 prize inside", scratch: "1 scratch card inside", peel: "1 sticker card inside" }[cover];
  /* scratch or sticker cards ride inside the pack already covered */
  let inner = null;
  if (cover !== "pack") inner = Seals[cover](slot.querySelector(".card"), prize.r ? "Rare" : "Prize", () => { slot.dataset.open = "1"; setTimeout(finish, 300); });
  seal = Seals.sleeve(slot, "Prize", () => {
    if (!inner) return setTimeout(finish, 300);
    seal = inner; slot.dataset.open = "";
    $("#p-hint").textContent = "";
    $("#p-acts").innerHTML = `<button id="p-open">${cover === "scratch" ? "Scratch" : "Peel"}</button>`;
    $("#p-open").onclick = () => seal && seal.open();
  }, { pack: true, top: esc(name(p)), bottom: prize.r ? "Something rare inside" : inside });
}

/* ---------- special gifts ---------- */
const menorah = cls => {
  let c = "";
  for (let i = 0; i < 9; i++) {
    const x = 8 + i * 13, mid = i === 4, top = mid ? 12 : 22;
    c += `<rect x="${x - 2.6}" y="${top}" width="5.2" height="${mid ? 32 : 22}" rx="1.4" class="cd"/>`
      + `<path class="fl" style="animation-delay:${(i * 0.17).toFixed(2)}s" d="M${x} ${top - 11}c3.2 3.6 3.6 6.4 0 9c-3.6-2.6-3.2-5.4 0-9z"/>`;
  }
  return `<svg class="${cls}" viewBox="0 0 120 78" aria-hidden="true">${c}<path class="br" d="M6 44h108M60 44v26M46 72h28" fill="none" stroke-width="4" stroke-linecap="round"/></svg>`;
};
const fill = (t, p) => esc(t || "").replace(/\{from\}/g, esc(name(1 - p))).replace(/\{to\}/g, esc(name(p)));

/* the mug, drawn to match the real one: off-white body in two soft bulges over a straight base,
   thick green lid with the sip slider, chunky green loop handle, and the wordmark wrapping round
   the cylinder so only the front letters face you. Seen slightly from above, lit from the top left. */
const tumbler = () => {
  const cx = 86, k = 0.13, R = 71;
  const f = n => n.toFixed(1);
  const X = r => f(cx + r), XL = r => f(cx - r);
  const body = `M${X(70)} 52Q${X(78)} 70 ${X(68)} 89Q${X(80)} 108 ${X(68.5)} 128Q${X(72)} 133 ${X(71)} 142L${X(71)} 212Q${X(71)} 222 ${X(63)} 222`
    + `A63 ${f(63 * k)} 0 0 1 ${XL(63)} 222Q${XL(71)} 222 ${XL(71)} 212L${XL(71)} 142Q${XL(72)} 133 ${XL(68.5)} 128Q${XL(80)} 108 ${XL(68)} 89Q${XL(78)} 70 ${XL(70)} 52`
    + `A70 ${f(70 * k)} 0 0 1 ${X(70)} 52Z`;
  /* a band of the body between two rings (front arcs), for the light on each bulge */
  const band = (ya, ra, yb, rb, id) => `<path fill="url(#${id})" d="M${XL(95)} ${ya}L${XL(ra)} ${ya}A${ra} ${f(ra * k)} 0 0 0 ${X(ra)} ${ya}L${X(95)} ${ya}L${X(95)} ${yb}L${X(rb)} ${yb}A${rb} ${f(rb * k)} 0 0 1 ${XL(rb)} ${yb}L${XL(95)} ${yb}Z"/>`;
  const ring = (y, r) => `<path d="M${XL(r)} ${y}A${r} ${f(r * k)} 0 0 0 ${X(r)} ${y}" fill="none" stroke="rgba(60,72,66,.38)" stroke-width="3" filter="url(#stn-soft)"/>`
    + `<path d="M${XL(r)} ${y + 3}A${r} ${f(r * k)} 0 0 0 ${X(r)} ${y + 3}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6" filter="url(#stn-soft)"/>`;
  /* the wordmark on the cylinder: each letter placed by its angle, squeezed by cos, riding the ellipse */
  let word = "";
  [..."STARBUCKS"].forEach((ch, i) => {
    const t = (-54 + (i - 5) * 33) * Math.PI / 180;
    if (Math.abs(t) > 1.45) return;
    const x = cx + R * Math.sin(t), y = 203 - k * R * (1 - Math.cos(t)), rot = -Math.atan(k * Math.tan(t)) * 180 / Math.PI;
    word += `<text transform="translate(${f(x)} ${f(y)}) skewY(${f(rot)}) scale(${Math.cos(t).toFixed(3)} 1)" text-anchor="middle">${ch}</text>`;
  });
  /* the lid: a soft cushion, its sides rounding in at the top and at the bottom */
  const lid = `M${XL(73)} 16Q${XL(79)} 17 ${XL(79)} 26V42Q${XL(79)} 50 ${XL(73)} 51A73 ${f(73 * k)} 0 0 0 ${X(73)} 51Q${X(79)} 50 ${X(79)} 42V26Q${X(79)} 17 ${X(73)} 16Z`;
  return `<svg class="stn-cup" viewBox="0 0 228 240" aria-hidden="true">
  <defs>
    <linearGradient id="stn-cyl" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".08" stop-color="#000" stop-opacity=".09"/><stop offset=".2" stop-color="#000" stop-opacity=".02"/><stop offset=".36" stop-color="#fff" stop-opacity=".2"/><stop offset=".52" stop-color="#fff" stop-opacity=".08"/><stop offset=".7" stop-color="#000" stop-opacity=".01"/><stop offset=".88" stop-color="#000" stop-opacity=".09"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
    <linearGradient id="stn-g" x1="0" x2="1"><stop offset="0" stop-color="#1c4530"/><stop offset=".3" stop-color="#3d8459"/><stop offset=".55" stop-color="#2f6c49"/><stop offset="1" stop-color="#173a28"/></linearGradient>
    <linearGradient id="stn-lv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <linearGradient id="stn-b1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".18" stop-color="#fff" stop-opacity=".1"/><stop offset=".42" stop-color="#fff" stop-opacity=".3"/><stop offset=".8" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
    <linearGradient id="stn-b2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".4" stop-color="#fff" stop-opacity=".28"/><stop offset=".8" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
    <linearGradient id="stn-b3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".12" stop-color="#fff" stop-opacity=".08"/><stop offset=".85" stop-color="#000" stop-opacity=".03"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <filter id="stn-soft" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="1"/></filter>
    <clipPath id="stn-body"><path d="${body}"/></clipPath>
  </defs>
  <g fill="none" stroke-linecap="round">
    <path d="M${X(62)} 50H${X(102)}Q${X(126)} 50 ${X(126)} 74V112Q${X(126)} 138 ${X(100)} 138H${X(62)}" stroke="#2a6343" stroke-width="16"/>
    <path d="M${X(64)} 53H${X(102)}Q${X(123)} 53 ${X(123)} 74V112Q${X(123)} 135 ${X(100)} 135H${X(64)}" stroke="#14321f" stroke-opacity=".45" stroke-width="6" transform="translate(2 4)"/>
    <path d="M${X(64)} 47H${X(101)}Q${X(122)} 47 ${X(122)} 70" stroke="#6fb08a" stroke-opacity=".55" stroke-width="3.5"/>
  </g>
  <path d="${body}" fill="#eeeee8"/>
  <g clip-path="url(#stn-body)">
    ${band(48, 70, 89, 68, "stn-b1")}${band(89, 68, 128, 68.5, "stn-b2")}${band(128, 68.5, 228, 63, "stn-b3")}
    ${ring(89, 68)}${ring(128, 68.5)}
    <g fill="#2e6847" font-family="'Avenir Next','Avenir','Futura','Montserrat','Helvetica Neue',Arial,sans-serif" font-weight="800" font-size="56">${word}</g>
    <rect x="0" y="40" width="228" height="200" fill="url(#stn-cyl)" transform="translate(${cx - 74} 0) scale(${148 / 228} 1)"/>
  </g>
  <path d="${lid}" fill="url(#stn-g)"/>
  <path d="${lid}" fill="url(#stn-lv)"/>
  <ellipse cx="${cx}" cy="16" rx="73" ry="9.5" fill="#3a7b55"/>
  <ellipse cx="${cx}" cy="16.8" rx="68" ry="7.8" fill="#336f4c"/>
  <path d="M${XL(74)} 17A74 10 0 0 0 ${X(74)} 17" fill="none" stroke="#86c4a0" stroke-opacity=".45" stroke-width="2" filter="url(#stn-soft)"/>
  <ellipse cx="${cx + 4}" cy="12.5" rx="20" ry="4.2" fill="#24543a"/>
  <rect x="${cx - 8}" y="8" width="26" height="7" rx="3.5" fill="#f3f3ee"/>
  <rect x="${cx - 8}" y="12" width="26" height="3" rx="1.5" fill="#000" fill-opacity=".1"/>
</svg>`;
};

function giftCard(g, p) {
  const foot = `<span>For ${esc(name(p))}</span><span>From ${esc(name(1 - p))}</span>`;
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
  if (g.kind === "stanley") {
    const cup = g.img
      ? `<img class="stn-photo" src="${esc(g.img)}" alt="Starbucks Stanley">`
      : tumbler();
    return `<article class="card k-sbux k-stanley">
      <div class="sbx-head"><img class="stn-wmk" src="starbucks-logo.png" alt=""><span class="sbx-wm"><img class="stn-logo" src="starbucks-logo.png" alt="">Starbucks</span><div class="h">${fill(g.t, p)}</div>${g.s ? `<p class="s">${fill(g.s, p)}</p>` : ""}</div>
      <div class="stn-stage"><span class="stn-glow"></span>${cup}<span class="stn-shadow"></span></div>
      <div class="f">${foot}</div>
    </article>`;
  }
  return `<article class="card k-hanukkah"><div class="t"><span>Happy Hanukkah</span></div>
      <div>${menorah("menorah")}<div class="h">${fill(g.t, p)}</div><p class="s">${fill(g.s, p)}</p></div>
      <div class="f">${foot}</div></article>`;
}

function giftPrize(p, g) {
  const sb = g.kind === "starbucks", st = g.kind === "stanley";
  S.gifts[g.id] = 1;
  DU.prizes.push({ p, t: fill(g.list || g.t, p).replace(/&amp;/g, "&").replace(/&#39;/g, "'") }); keep();
  show("prize");
  $("#p-name").textContent = `${name(p)} wins`;
  $("#p-hint").textContent = sb || st ? "Tear it open" : "This one is special";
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
    $("#p-hint").textContent = sb ? "Enjoy" : st ? "Cheers" : "Happy Hanukkah";
    $("#p-acts").innerHTML = `<button class="pri full big" id="p-next">Next round</button><button class="full" id="p-end">Done</button>`;
    $("#p-next").onclick = () => { Snd.tap(); next(); };
    $("#p-end").onclick = end;
  };
  const step = (verb, hint, s) => {
    seal = s; slot.dataset.open = "";
    $("#p-hint").textContent = hint;
    $("#p-acts").innerHTML = `<button id="p-open">${verb}</button>`;
    $("#p-open").onclick = () => seal && seal.open();
  };
  /* starbucks: peel the sticker, then scratch the balance. hanukkah: peel "Wait for it". */
  let scratch = null;
  const peeled = sb
    ? () => setTimeout(() => { slot.querySelector(".sbx-val .foil").style.pointerEvents = ""; step("Scratch", "Scratch the balance", scratch); }, 350)
    : () => setTimeout(done, 300);
  const peel = Seals.peel(card, sb || st ? "Something good" : "Happy Hanukkah", peeled,
    sb || st ? { cls: "sb-seal" } : { cls: "hk-seal", art: `<span class="hk-art">${menorah("mini")}</span>`, big: "Wait<br>for it…" });
  if (sb) {
    scratch = Seals.scratch(card.querySelector(".sbx-val"), "Scratch to reveal", () => setTimeout(done, 300));
    slot.querySelector(".sbx-val .foil").style.pointerEvents = "none";
  }
  seal = Seals.sleeve(slot, sb ? "Prize" : st ? "Starbucks" : "Hanukkah", () => step("Peel", "Peel it back", peel),
    sb ? { pack: true, top: esc(name(p)), bottom: "Something special inside" }
    : st ? { pack: true, cls: "pk-stanley", emb: `<img class="emb-sb" src="starbucks-logo.png" alt="">`, top: esc(name(p)), bottom: "Something to sip on" }
       : { pack: true, cls: "pk-hanukkah", emb: menorah("emb-m"), top: esc(name(p)), bottom: "Your Hanukkah gift" });
}

/* ---------- end ---------- */
function end() {
  show("end"); Snd.win();
  const sc = DU.wins;
  $("#e-title").textContent = sc[0] === sc[1] ? "Tie." : `${name(sc[0] > sc[1] ? 0 : 1)} wins the night.`;
  S.match = null; save();
  $("#e-all").textContent = `All time: ${name(0)} ${S.total[0]} · ${name(1)} ${S.total[1]}`;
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
