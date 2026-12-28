// Интервальная тренировка: работа / отдых под музыку, отсчёт 3-2-1 перед каждой сменой.
// Вся тренировка собирается в одну дорожку (WAV) и играет через обычный <audio>,
// чтобы пики не плыли и звук шёл при выключенном экране.
"use strict";

const TYPE = document.body.dataset.type;
const PRESETS = {
  warmup:   { name: "Warm-up",      work: 60,  rest: 20, total: 8 },
  jumps:    { name: "Power",        work: 30,  rest: 30, total: 15 },
  speed:    { name: "Speed & Reaction", work: 10, rest: 50, total: 15 },
  bag:      { name: "Endurance",    work: 40,  rest: 20, total: 20 },
  animal:   { name: "Coordination / Balance", work: 45,  rest: 15, total: 20 },
  strength: { name: "Strength",     work: 40,  rest: 120, total: 30 },
  stretch:  { name: "Stretching",   work: 45,  rest: 15, total: 20 },
};
const SR = 22050;          // частота дорожки: моно 22 кГц хватает для музыки в наушниках
const LEAD = 6;            // секунд до первого раунда (спокойная музыка + отсчёт)
const FADE = 0.25;         // плавность на стыках, с
const MUSIC_UNDER_BEEP = 0.45;
const MUSIC_CACHE = "wt-music-v3";

const $ = (id) => document.getElementById(id), L = window.L || ((s, v) => s);
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

let lib = null;
let session = null;   // текущий прогон для отметки: {id, d}
let settings = Object.assign({}, PRESETS[TYPE], store.get("wt_" + TYPE, {}));
// Работа делится на части (оператор 05.12.2026): parts — длины частей в секундах, Work = их сумма.
if (!Array.isArray(settings.parts) || !settings.parts.length) settings.parts = [settings.work];
// Открыт из программы (program.js): ?w=работа&r=отдых&t=минуты&n=что делать — числа пункта программы.
const Q = new URLSearchParams(location.search);
if (Q.has("w")) {
  const w = Number(Q.get("w")), r = Number(Q.get("r")), t = Number(Q.get("t"));
  if (w >= 5 && w <= 600) settings.parts = [w];
  if (r >= 5 && r <= 600) settings.rest = r;
  if (t >= 1 && t <= 60) settings.total = t;
}
if (Q.get("n")) {
  const p = document.createElement("p"); p.className = "pnote big-note"; p.textContent = Q.get("n");
  $("title").after(p);
  const b = document.querySelector("a.back"); b.href = "program.html"; b.textContent = L("← my program");
  // Период (неделя цикла) — над описанием пункта, чтобы перед стартом было видно (оператор 28.12.2026).
  const per = Q.get("p") && window.PROG.active() ? window.PROG.periodText(window.PROG.noon(new Date())) : "";
  if (per) { const q = document.createElement("p"); q.className = "pnote period"; q.textContent = per; $("title").after(q); }
}
const MAX_PARTS = 6;
let schedule = [];         // [{kind:'lead'|'work'|'rest', t0, t1, round}]
let audioUrl = null;
// «Поверх своей музыки» (20.12.2026): дорожка без музыки, только сигналы; звук страницы помечается
// как ambient (Safari 16.4+), чтобы не останавливать YouTube Music и другие плееры.
let over = store.get("wt_over", false);
// Голос (20.12.2026): «приготовиться» перед работой, «старт» / «стоп» на сменах, «финиш» после последней работы.
let voice = store.get("wt_voice", true);
const voiceClips = {};
async function loadVoice() {
  const lang = document.documentElement.lang === "ru" ? "ru" : "en";
  if (!voiceClips[lang]) {
    const v = {};
    for (const k of ["prepare", "start", "stop", "finish"]) v[k] = await decode({ file: "voice/" + lang + "/" + k + ".wav" });
    voiceClips[lang] = v;
  }
  return voiceClips[lang];
}
function mixClip(pcm, at, clip) {
  const i0 = Math.max(0, Math.round(at * SR));
  for (let i = 0; i < clip.length && i0 + i < pcm.length; i++) {
    const v = pcm[i0 + i] / 32767 * MUSIC_UNDER_BEEP + 0.9 * clip[i];
    pcm[i0 + i] = Math.max(-1, Math.min(1, v)) * 32767;
  }
}

// ---------- настройки ----------
function fmt(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return m + ":" + String(s).padStart(2, "0");
}
function renderSettings() {
  settings.work = settings.parts.reduce((a, b) => a + b, 0);
  const many = settings.parts.length > 1;
  $("work").textContent = fmt(settings.work);
  document.querySelectorAll('[data-step="work"]').forEach((b) => { b.disabled = many; });
  $("nparts").textContent = settings.parts.length;
  $("parts").innerHTML = many ? settings.parts.map((v, i) =>
    `<div class="row part"><span class="lbl">${L("Part {n}", { n: i + 1 })}</span><button data-part="${i}" data-dir="-1">−</button>` +
    `<span class="val">${fmt(v)}</span><button data-part="${i}" data-dir="1">+</button></div>`).join("") : "";
  $("rest").textContent = fmt(settings.rest);
  $("total").textContent = L("{n} min", { n: settings.total });
  $("rounds").textContent = window.PROG.setsText(settings.work, settings.rest, settings.total);
  store.set("wt_" + TYPE, { work: settings.work, rest: settings.rest, total: settings.total, parts: settings.parts });
}
function step(key, dir) {
  if (key === "total") {
    settings.total = Math.min(60, Math.max(1, settings.total + dir));
  } else if (key === "parts") {
    const p = settings.parts;
    if (dir > 0 && p.length < MAX_PARTS) p.push(p[p.length - 1]);   // новая часть — как последняя
    if (dir < 0 && p.length > 1) p.pop();
  } else if (key === "work") {
    if (settings.parts.length > 1) return;                       // при частях Work = сумма
    const v = settings.parts[0];
    const st = v < 60 || (v === 60 && dir < 0) ? 5 : 15;
    settings.parts[0] = Math.min(600, Math.max(5, v + dir * st));
  } else {
    const v = settings[key];
    const st = v < 60 || (v === 60 && dir < 0) ? 5 : 15;
    settings[key] = Math.min(600, Math.max(5, v + dir * st));
  }
  invalidate();
  renderSettings();
}
document.querySelectorAll("[data-step]").forEach((b) => {
  b.addEventListener("click", () => step(b.dataset.step, Number(b.dataset.dir)));
});
// Длина части: до 10 с — по 1 с, до минуты — по 5 с, дальше по 15 с; от 1 с до 10 мин.
function stepPart(i, dir) {
  const v = settings.parts[i];
  const st = v < 10 || (v === 10 && dir < 0) ? 1 : v < 60 || (v === 60 && dir < 0) ? 5 : 15;
  settings.parts[i] = Math.min(600, Math.max(1, v + dir * st));
  invalidate();
  renderSettings();
}
$("parts").addEventListener("click", (e) => {
  const b = e.target.closest("[data-part]");
  if (b) stepPart(Number(b.dataset.part), Number(b.dataset.dir));
});

// ---------- расписание ----------
// Отрезки работа / отдых — PROG.slots (program.js), там же счёт подходов для программы (28.12.2026).
function buildSchedule() {
  const s = [{ kind: "lead", t0: 0, t1: LEAD, round: 0 }];
  let round = 0;
  for (const z of window.PROG.slots(settings.work, settings.rest, settings.total)) {
    const t0 = LEAD + z.t0, t1 = LEAD + z.t1;
    if (z.kind === "rest") { s.push({ kind: "rest", t0, t1, round }); continue; }
    round++;
    const cuts = [];
    let c = t0;
    for (const p of settings.parts.slice(0, -1)) { c += p; if (c < t1 - 0.5) cuts.push(c); }
    s.push({ kind: "work", t0, t1, round, cuts, nparts: settings.parts.length });
  }
  return s;
}

// ---------- звук ----------
let decodeCtx = null;
function getDecodeCtx() {
  if (!decodeCtx) {
    const C = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    decodeCtx = new C(1, SR, SR);
  }
  return decodeCtx;
}
async function decode(item) {
  let buf;
  if (item.blob) buf = await item.blob.arrayBuffer();
  else {
    const r = await fetch(item.file);
    if (!r.ok) throw new Error("missing file " + item.file);
    buf = await r.arrayBuffer();
  }
  const ab = await new Promise((ok, bad) => getDecodeCtx().decodeAudioData(buf, ok, bad));
  return ab.getChannelData(0);
}
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Плейлист: треки по кругу в случайном порядке, позиция сохраняется между раундами.
function playlist(files) {
  return { order: shuffle(files), idx: 0, pos: 0, data: null };
}
async function take(pl, n) {
  const out = new Float32Array(n);
  let k = 0;
  while (k < n) {
    if (!pl.data) pl.data = await decode(pl.order[pl.idx % pl.order.length]);
    const left = pl.data.length - pl.pos;
    const m = Math.min(left, n - k);
    out.set(pl.data.subarray(pl.pos, pl.pos + m), k);
    k += m; pl.pos += m;
    if (pl.pos >= pl.data.length) {          // трек кончился — следующий
      pl.idx++; pl.pos = 0; pl.data = null;
      if (pl.idx % pl.order.length === 0) pl.order = shuffle(pl.order);
    }
  }
  return out;
}
function tone(out, at, dur, freq, amp) {
  const i0 = Math.round(at * SR), n = Math.round(dur * SR), att = Math.round(0.01 * SR);
  for (let i = 0; i < n && i0 + i < out.length; i++) {
    if (i0 + i < 0) continue;
    const env = Math.min(1, i / att, (n - i) / att);
    out[i0 + i] += amp * env * Math.sin(2 * Math.PI * freq * i / SR);
  }
}
// Смена части внутри работы: короткий двойной щелчок, не похожий на пики 3-2-1.
function click(out, at) {
  duck(out, at - 0.03, 0.25);
  tone(out, at, 0.04, 2600, 0.7);
  tone(out, at + 0.09, 0.04, 2600, 0.7);
}
function duck(out, at, dur) {
  const i0 = Math.max(0, Math.round(at * SR)), i1 = Math.min(out.length, Math.round((at + dur) * SR));
  for (let i = i0; i < i1; i++) out[i] *= MUSIC_UNDER_BEEP;
}

async function render(progress) {
  schedule = buildSchedule();
  const total = schedule[schedule.length - 1].t1;
  const n = Math.round(total * SR);
  const pcm = new Int16Array(n);
  const work = playlist(my.work.length ? my.work : lib[TYPE]), rest = playlist(my.rest.length ? my.rest : lib.relax);
  const fadeN = Math.round(FADE * SR);
  const changes = [];                          // моменты смен и что начинается
  let lastWork = -1;                           // после последней работы при голосе отсчёт не нужен: уже прозвучал «финиш»
  schedule.forEach((s, i) => { if (s.kind === "work") lastWork = i; });
  for (const seg of schedule) {
    const i0 = Math.round(seg.t0 * SR), i1 = Math.round(seg.t1 * SR);
    const chunk = over ? new Float32Array(i1 - i0) : await take(seg.kind === "work" ? work : rest, i1 - i0);
    const len = chunk.length;
    for (let i = 0; i < Math.min(fadeN, len); i++) { chunk[i] *= i / fadeN; chunk[len - 1 - i] *= i / fadeN; }
    const segStart = seg.t0;
    // отсчёт перед концом сегмента: 3-2-1, затем длинный сигнал на смене
    const lastCut = seg.cuts && seg.cuts.length ? seg.cuts[seg.cuts.length - 1] - segStart : 0;
    for (const b of (voice && schedule.indexOf(seg) > lastWork) ? [] : [3, 2, 1]) {
      const at = seg.t1 - b - segStart;
      if (at > 0.2 && at > lastCut + 0.3) { duck(chunk, at - 0.05, 0.3); tone(chunk, at, 0.15, 1000, 0.55); }
    }
    for (const c of seg.cuts || []) click(chunk, c - segStart);
    for (let i = 0; i < len; i++) {
      const v = Math.max(-1, Math.min(1, chunk[i]));
      pcm[i0 + i] = v * 32767;
    }
    if (seg.kind !== "lead") changes.push(seg);
    progress(seg.t1 / total);
    await new Promise((r) => setTimeout(r, 0));
  }
  // длинный сигнал в начале каждого сегмента (работа — выше, отдых — ниже) и в конце
  const sig = new Float32Array(Math.round(0.6 * SR));
  if (voice) {
    // голос вместо длинных сигналов; отсчёт 3-2-1 остаётся
    const v = await loadVoice(), works = changes.filter((s) => s.kind === "work"), last = works[works.length - 1];
    for (const s of works) {
      const prev = schedule[schedule.indexOf(s) - 1];
      const at = s.t0 - 3 - v.prepare.length / SR - 0.3;
      if (prev && at >= prev.t0 + 0.8) mixClip(pcm, at, v.prepare);
      mixClip(pcm, s.t0, v.start);
      const end = s === last ? v.finish : v.stop;
      mixClip(pcm, Math.min(s.t1, total - end.length / SR - 0.02), end);
    }
  } else {
    for (const seg of changes) addSignal(pcm, seg.t0, seg.kind === "work" ? 1500 : 700, sig.length);
    addSignal(pcm, total - 0.7, 700, sig.length);
  }
  return wav(pcm);
}
function addSignal(pcm, at, freq, n) {
  const i0 = Math.round(at * SR), att = Math.round(0.01 * SR);
  for (let i = 0; i < n && i0 + i < pcm.length; i++) {
    const env = Math.min(1, i / att, (n - i) / att);
    const v = pcm[i0 + i] / 32767 * MUSIC_UNDER_BEEP + 0.6 * env * Math.sin(2 * Math.PI * freq * i / SR);
    pcm[i0 + i] = Math.max(-1, Math.min(1, v)) * 32767;
  }
}
function wav(pcm) {
  const h = new DataView(new ArrayBuffer(44));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) h.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVE"); w(12, "fmt ");
  h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, SR, true); h.setUint32(28, SR * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true);
  w(36, "data"); h.setUint32(40, pcm.length * 2, true);
  return new Blob([h, pcm], { type: "audio/wav" });
}

// ---------- воспроизведение ----------
const player = $("player");
function invalidate() {
  if (audioUrl) { URL.revokeObjectURL(audioUrl); audioUrl = null; }
  player.removeAttribute("src");
  session = null;
  $("save").hidden = true;
  $("start").textContent = L("Start");
  $("phase").textContent = "";
  $("clock").textContent = "";
  document.body.className = "";
}
async function start() {
  if (audioUrl) { player.paused ? player.play() : player.pause(); return; }
  const btn = $("start");
  btn.disabled = true;
  try {
    const blob = await render((p) => { btn.textContent = L("Preparing… {p}%", { p: Math.round(p * 100) }); });
    audioUrl = URL.createObjectURL(blob);
    player.src = audioUrl;
    const a = $("save");
    a.href = audioUrl;
    a.download = `${PRESETS[TYPE].name} ${fmt(settings.work)}-${fmt(settings.rest)} ${settings.total}min.wav`.replace(/:/g, ".");
    a.hidden = false;
    if ("audioSession" in navigator) { try { navigator.audioSession.type = over ? "ambient" : "playback"; } catch (e) {} }
    if (!over && "mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${PRESETS[TYPE].name}: ${fmt(settings.work)} / ${fmt(settings.rest)}`,
        artist: `${settings.total} min`,
      });
    }
    await player.play();
  } catch (e) {
    if (e.name === "AbortError" && audioUrl) return;   // «Пауза» нажата раньше, чем звук успел пойти
    $("phase").textContent = L("Error: {e}", { e: e.message });
    invalidate();
  } finally {
    btn.disabled = false;
  }
}
$("start").addEventListener("click", start);
$("over").checked = over;
$("voice").checked = voice;
$("voice").addEventListener("change", (e) => { voice = e.target.checked; store.set("wt_voice", voice); invalidate(); });
$("over").addEventListener("change", (e) => { over = e.target.checked; store.set("wt_over", over); invalidate(); });
// Отметка тренировки для главной (home.js читает тот же ключ wt_log): одна запись на прогон, минуты по факту.
function today() {
  const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function logSession(final) {
  if (!session) return;
  const m = final ? settings.total : Math.floor(Math.max(0, player.currentTime - LEAD) / 60);
  if (!final && m < 1) return;
  try {
    const log = JSON.parse(localStorage.getItem("wt_log") || "[]");
    const i = log.findIndex((x) => x.id === session.id), e = { d: session.d, t: TYPE, m, id: session.id };
    if (Q.get("p")) e.p = Q.get("p");   // пункт программы (program.js) — для отметки ✓ / ✗ по пунктам
    if (i >= 0) log[i] = e; else log.push(e);
    localStorage.setItem("wt_log", JSON.stringify(log));
  } catch (e) {}
}
player.addEventListener("play", () => {
  $("start").textContent = L("Pause");
  if (!session || player.currentTime < 1) session = { id: Date.now(), d: today() };
});
player.addEventListener("pause", () => { if (audioUrl && !player.ended) { $("start").textContent = L("Resume"); logSession(false); } });
player.addEventListener("ended", () => {
  logSession(true);
  $("phase").textContent = L("Done! Marked for today ✓"); $("start").textContent = L("Again");
});
document.addEventListener("visibilitychange", () => { if (document.hidden && !player.ended) logSession(false); });
window.addEventListener("pagehide", () => { if (!player.ended) logSession(false); });

function tick() {
  if (audioUrl && schedule.length) {
    const t = player.currentTime;
    const seg = schedule.find((s) => t < s.t1) || schedule[schedule.length - 1];
    const label = L({ lead: "Get ready", work: "WORK", rest: "Rest" }[seg.kind]);
    let partEnd = seg.t1, part = "";
    if (seg.kind === "work" && seg.nparts > 1) {
      const k = seg.cuts.findIndex((c) => t < c);
      partEnd = k < 0 ? seg.t1 : seg.cuts[k];
      part = { k: (k < 0 ? seg.cuts.length : k) + 1, n: seg.nparts };
    }
    const lp = part ? L("{a} · part {k}/{n}", { a: label, k: part.k, n: part.n }) : label;
    $("phase").textContent = seg.round ? L("{a} · round {r}", { a: lp, r: seg.round }) : label;
    $("clock").textContent = fmt(partEnd - t);
    document.body.className = player.ended ? "" : seg.kind;
    $("left").textContent = L("left {t}", { t: fmt(schedule[schedule.length - 1].t1 - t) });
  }
  requestAnimationFrame(tick);
}

// ---------- офлайн ----------
async function cacheAll() {
  const b = $("offline");
  const files = [...lib[TYPE], ...lib.relax].map((x) => x.file);
  b.disabled = true;
  let done = 0;
  try {
    const c = await caches.open(MUSIC_CACHE);
    for (const f of files) {
      if (!(await c.match(f))) await c.add(f);
      b.textContent = L("Saving music… {a}/{b}", { a: ++done, b: files.length });
    }
    b.textContent = L("Music saved — works offline ✓");
  } catch (e) {
    b.textContent = L("Could not save — internet needed");
    b.disabled = false;
  }
}
async function checkOffline() {
  try {
    const c = await caches.open(MUSIC_CACHE);
    const files = [...lib[TYPE], ...lib.relax].map((x) => x.file);
    let have = 0;
    for (const f of files) if (await c.match(f)) have++;
    if (have === files.length) { $("offline").textContent = L("Music saved — works offline ✓"); $("offline").disabled = true; }
  } catch (e) {}
}
$("offline").addEventListener("click", cacheAll);

// ---------- мои треки: хранятся только в телефоне (IndexedDB), в интернет не уходят ----------
const my = { work: [], rest: [] };
function idb() {
  return new Promise((ok, bad) => {
    const r = indexedDB.open("wt-my", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("tracks", { keyPath: "id", autoIncrement: true });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => bad(r.error);
  });
}
async function loadMy() {
  my.work = []; my.rest = [];
  try {
    const db = await idb();
    const all = await new Promise((ok, bad) => {
      const q = db.transaction("tracks").objectStore("tracks").getAll();
      q.onsuccess = () => ok(q.result); q.onerror = () => bad(q.error);
    });
    for (const t of all) if (t.type === TYPE) my[t.role].push(t);
  } catch (e) {}
  for (const role of ["work", "rest"]) {
    const n = my[role].length;
    $("my" + role + "n").textContent = n ? L("my tracks: {n}", { n }) : L("built-in music");
    $("clr" + role).hidden = !n;
  }
}
async function addMy(role, files) {
  try {
    const db = await idb();
    await new Promise((ok, bad) => {
      const tx = db.transaction("tracks", "readwrite");
      for (const f of files) tx.objectStore("tracks").add({ type: TYPE, role, name: f.name, blob: f });
      tx.oncomplete = ok; tx.onerror = () => bad(tx.error);
    });
  } catch (e) { alert(L("Could not save tracks: {e}", { e: e.message })); }
  invalidate(); loadMy();
}
async function clearMy(role) {
  if (!confirm(L("Remove my tracks and use built-in music?"))) return;
  try {
    const db = await idb();
    await new Promise((ok, bad) => {
      const tx = db.transaction("tracks", "readwrite");
      for (const t of my[role]) tx.objectStore("tracks").delete(t.id);
      tx.oncomplete = ok; tx.onerror = () => bad(tx.error);
    });
  } catch (e) {}
  invalidate(); loadMy();
}
for (const role of ["work", "rest"]) {
  $("my" + role).addEventListener("change", (e) => { if (e.target.files.length) addMy(role, [...e.target.files]); e.target.value = ""; });
  $("clr" + role).addEventListener("click", () => clearMy(role));
}

(async function init() {
  document.title = L(PRESETS[TYPE].name);
  $("title").textContent = L(PRESETS[TYPE].name);
  renderSettings();
  if ("serviceWorker" in navigator) { try { await navigator.serviceWorker.register("sw.js"); } catch (e) {} }
  lib = await (await fetch("music/library.json")).json();
  checkOffline();
  loadMy();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  requestAnimationFrame(tick);
})();
