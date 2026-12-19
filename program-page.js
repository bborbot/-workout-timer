// Страница программы: день цикла (утро и вечер), отметка каждого пункта ✓ / ✗, итог недели и цикла.
"use strict";
const P = window.PROG, $ = (id) => document.getElementById(id), L = window.L;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DEFAULT_START = "2026-12-20";
let shift = 0;            // день относительно сегодня
let wshift = null;        // неделя итога относительно текущей; null — по умолчанию

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (x) => (window.LANG === "ru" ? String(x).replace(".", ",") : String(x));
const dm = (d) => d.getDate() + "." + String(d.getMonth() + 1).padStart(2, "0");
const at = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const sunday = (d) => { const x = new Date(d); x.setDate(x.getDate() - x.getDay()); return x; };
const span = (from, n) => [...Array(n)].map((_, i) => { const d = new Date(from); d.setDate(from.getDate() + i); return d; });

function item(x, key, stt, isToday) {
  const ty = P.TYPES[x.ty], h = P.href(x);
  let ex = "";
  if (x.ex) {
    ex = '<ul class="exl">' + x.ex.map((id) => {
      const w = P.weightFor(id, x.pct), e = P.EX[id];
      return `<li>${esc(L(e.n))} <small>(${esc(L(e.eq))})</small>${w ? ` — <b>${w.map(num).join(" / ")} ${L("kg")}</b>` : ""}</li>`;
    }).join("") + "</ul>";
  }
  const mark = stt === "done" ? `<span class="pst ok">${L("✓ done")}</span>` : stt === "missed" ? `<span class="pst no">${L("✗ missed")}</span>` : "";
  let btn = "";
  if (stt === "done") btn = `<button class="pbtn ghost" data-undo="${x.slot}" data-d="${key}">${L("Remove the mark")}</button>`;
  else if (isToday && h) btn = `<a class="pbtn" href="${h}">${L("Start")}</a><button class="pbtn ghost" data-mark="${x.slot}" data-d="${key}" data-k="${x.k}" data-m="${x.min}">${L("Done without the timer")}</button>`;
  else if (stt !== "ahead" || isToday) btn = `<button class="pbtn${stt === "missed" ? " ghost" : ""}" data-mark="${x.slot}" data-d="${key}" data-k="${x.k}" data-m="${x.min}">${L(isToday ? "Mark done" : "Mark as done")}</button>`;
  return `<div class="pitem ${stt}">
    <div class="phead"><button class="ptype" style="background:${ty.c}" data-ty="${x.ty}">${L(ty.n)}</button>
      <b>${esc(L(x.title))}</b><span class="pmin">${L("{n} min", { n: x.min })}</span></div>${mark}
    ${x.tm ? `<div class="ptm">${L("work {w} s · rest {r} s", { w: x.tm[0], r: x.tm[1] })}</div>` : ""}
    <div class="pnote">${esc(L(x.note))}</div>${ex}
    <div class="ptyd" hidden>${esc(L(ty.d))}</div>${btn}</div>`;
}

function renderDay() {
  const d = at(shift), key = P.ymd(d), isToday = shift === 0, p = P.plan(d);
  const dn = L(DAYS[d.getDay()]) + " " + dm(d);
  $("dname").textContent = isToday ? L("{a} · today", { a: dn }) : dn;
  if (!p) {
    const st = P.state(d);
    $("wkinfo").innerHTML = `<p class="note">${esc(L("The program starts on {d}.", { d: st ? st.start.split("-").reverse().join(".") : "" }))}</p>`; $("plan").innerHTML = ""; return;
  }
  const W = P.WEEKS[p.st.week - 1];
  $("wkinfo").innerHTML = `<div class="tday"><b>${L("Cycle {c} · week {w} of {t}: {n}", { c: p.st.cycle, w: p.st.pos, t: p.st.len, n: L(W.n) })}</b><p class="note">${esc(L(W.d))}</p></div>`;
  const done = P.doneSet(), past = key < P.ymd(new Date());
  const stt = (x) => done.has(key + "|" + x.slot) ? "done" : past ? "missed" : "ahead";
  const part = (name, xs) => `<h2>${L(name)}</h2>` + xs.map((x) => item(x, key, stt(x), isToday)).join("");
  $("plan").innerHTML = part("Morning", p.m) + (p.e.length ? part("Evening", p.e) : "");
}

// Таблица недели: по дням утро и вечер, у каждого пункта ✓ / ✗ / ·; итог недели и цикла.
function renderSummary() {
  const st0 = P.state(at(0));
  if (!st0) { $("summary").innerHTML = ""; return; }
  if (wshift === null) wshift = new Date().getDay() === 0 ? -1 : 0;   // в воскресенье сначала итог прошлой недели
  const sun = sunday(at(7 * wshift)), dates = span(sun, 7), s = P.summary(dates);
  const icon = { done: "✓", missed: "✗", ahead: "·" };
  const rows = s.days.map((r) => {
    const cell = (xs) => xs.map((c) => `<span class="sc ${c.stt}">${icon[c.stt]} ${esc(L(c.x.title))}</span>`).join("");
    return `<div class="srow"><b>${L(SD[r.d.getDay()])} ${dm(r.d)}</b><div><small>${L("Morning")}</small>${cell(r.m)}</div>${r.e.length ? `<div><small>${L("Evening")}</small>${cell(r.e)}</div>` : ""}</div>`;
  }).join("") || `<p class="note">${L("Before the start of the program.")}</p>`;
  const tot = s.done + s.missed, pct = tot ? Math.round(100 * s.done / tot) : 0;
  const types = Object.entries(s.byType).map(([k, v]) =>
    `<span class="sc" style="border-color:${P.TYPES[k].c}">${L("{a}: {d} of {n}", { a: L(P.TYPES[k].n), d: v.done, n: v.done + v.missed + v.ahead })}</span>`).join("");
  const label = wshift === 0 ? L("This week") : wshift === -1 ? L("Last week") : L("Week {a} – {b}", { a: dm(dates[0]), b: dm(dates[6]) });
  // Цикл недели, на которую смотрим.
  const stW = P.state(dates[6]);
  let cyc = "";
  if (stW && !stW.before) {
    const c0 = P.parse(stW.start); c0.setDate(c0.getDate() + (stW.cycle - 1) * 7 * stW.len);
    const weeks = stW.weeks.map((_, i) => { const ws = new Date(c0); ws.setDate(c0.getDate() + 7 * i); return P.summary(span(ws, 7)); });
    const all = weeks.reduce((a, w) => ({ done: a.done + w.done, missed: a.missed + w.missed, ahead: a.ahead + w.ahead, min: a.min + w.min }), { done: 0, missed: 0, ahead: 0, min: 0 });
    const ct = {};
    for (const w of weeks) for (const [k, v] of Object.entries(w.byType)) { const t = ct[k] = ct[k] || { done: 0, all: 0 }; t.done += v.done; t.all += v.done + v.missed + v.ahead; }
    cyc = `<h3>${L("Cycle {c}", { c: stW.cycle })}</h3><table class="ctab">` + weeks.map((w, i) =>
      `<tr><td>${i + 1}. ${L(P.WEEKS[stW.weeks[i] - 1].n)}</td><td>${w.done} ✓</td><td>${w.missed} ✗</td><td>${w.ahead ? L("{n} ahead", { n: w.ahead }) : ""}</td></tr>`).join("") +
      `</table><p class="sum">${L("Cycle: {d} done · {m} missed", { d: all.done, m: all.missed })}${all.ahead ? L(" · {a} ahead", { a: all.ahead }) : ""}${L(" · {h} h", { h: Math.round(all.min / 60) })}</p>
      <div class="chips">${Object.entries(ct).map(([k, v]) => `<span class="sc" style="border-color:${P.TYPES[k].c}">${L("{a}: {d} of {n}", { a: L(P.TYPES[k].n), d: v.done, n: v.all })}</span>`).join("")}</div>`;
  }
  $("summary").innerHTML = `<div class="wkbar"><button id="wprev" aria-label="previous week">‹</button><h2>${label}</h2><button id="wnext" aria-label="next week">›</button></div>
    <p class="sum">${L("{d} done · {m} missed", { d: s.done, m: s.missed })}${s.ahead ? L(" · {a} ahead", { a: s.ahead }) : ""}${tot ? L(" · {p} % of the past days", { p: pct }) : ""}${L(" · {h} h", { h: Math.round(s.min / 60 * 10) / 10 })}</p>
    <div class="chips">${types}</div>${rows}${cyc}`;
  $("wprev").addEventListener("click", () => { wshift--; renderSummary(); });
  $("wnext").addEventListener("click", () => { wshift++; renderSummary(); });
}

// Недели цикла: список с ↑ ↓ ✕, добавить вид недели, вернуть 5 недель по умолчанию.
function renderWeeks() {
  const cur = P.ls.get("wt_prog", null) || {}, ws = P.weeksOf(cur);
  $("weeks").innerHTML = ws.map((t, i) => `<div class="wrow"><span>${i + 1}. <b>${L(P.WEEKS[t - 1].n)}</b></span>
    <button data-w="up" data-i="${i}" ${i ? "" : "disabled"} aria-label="up">↑</button><button data-w="down" data-i="${i}" ${i < ws.length - 1 ? "" : "disabled"} aria-label="down">↓</button>
    <button data-w="del" data-i="${i}" ${ws.length > 1 ? "" : "disabled"} aria-label="remove">✕</button></div>`).join("");
  $("addw").innerHTML = P.WEEKS.map((w, i) => `<option value="${i + 1}">${L(w.n)}</option>`).join("");
}
function saveWeeks(ws) {
  const cur = P.ls.get("wt_prog", null) || {};
  cur.weeks = ws; P.ls.set("wt_prog", cur); render();
}
$("weeks").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-w]"); if (!b) return;
  const ws = P.weeksOf(P.ls.get("wt_prog", null)), i = Number(b.dataset.i);
  if (b.dataset.w === "up" && i > 0) [ws[i - 1], ws[i]] = [ws[i], ws[i - 1]];
  if (b.dataset.w === "down" && i < ws.length - 1) [ws[i + 1], ws[i]] = [ws[i], ws[i + 1]];
  if (b.dataset.w === "del" && ws.length > 1) ws.splice(i, 1);
  saveWeeks(ws);
});
$("addbtn").addEventListener("click", () => { const ws = P.weeksOf(P.ls.get("wt_prog", null)); ws.push(Number($("addw").value)); saveWeeks(ws); });
$("wdefault").addEventListener("click", () => {
  if (confirm(L("Return the default cycle of 5 weeks?"))) saveWeeks(P.DEFAULT_WEEKS.slice());
});

function render() {
  renderWeeks();
  $("start").value = (P.ls.get("wt_prog", null) || {}).start || DEFAULT_START;
  if (!P.active()) {
    $("setup").innerHTML = `<div class="tday"><p>${L("A cycle of weeks starting on Sunday {d}. By default 5 weeks: Marathon → Strength base → Speed → Max strength → Light, then again; you can change the weeks in the program settings. Mornings and evenings from the first day; every item is marked ✓ done or ✗ missed.", { d: DEFAULT_START.split("-").reverse().join(".") })}</p><button class="big" id="go">${L("Start the program")}</button></div>`;
    $("go").addEventListener("click", () => { P.ls.set("wt_prog", Object.assign(P.ls.get("wt_prog", null) || {}, { start: $("start").value || DEFAULT_START })); render(); });
    $("wkinfo").innerHTML = ""; $("plan").innerHTML = ""; $("summary").innerHTML = ""; return;
  }
  $("setup").innerHTML = "";
  renderDay(); renderSummary();
}

$("plan").addEventListener("click", (e) => {
  const t = e.target.closest(".ptype");
  if (t) { const d = t.closest(".pitem").querySelector(".ptyd"); d.hidden = !d.hidden; return; }
  const b = e.target.closest("button[data-mark]");
  if (b) {
    const ans = prompt(L("Minutes:"), b.dataset.m);
    if (ans === null) return;
    const m = parseInt(ans, 10), l = P.ls.get("wt_log", []);
    l.push({ d: b.dataset.d, t: b.dataset.k, m: Number.isFinite(m) && m > 0 ? Math.min(m, 600) : 0, id: Date.now(), p: b.dataset.mark });
    P.ls.set("wt_log", l); render(); return;
  }
  const u = e.target.closest("button[data-undo]");
  if (u && confirm(L("Remove the mark of this item?"))) {
    P.ls.set("wt_log", P.ls.get("wt_log", []).filter((x) => !(x.d === u.dataset.d && x.p === u.dataset.undo))); render();
  }
});
$("prev").addEventListener("click", () => { shift--; renderDay(); });
$("next").addEventListener("click", () => { shift++; renderDay(); });
$("save").addEventListener("click", () => {
  const v = $("start").value; if (!v) return;
  if (new Date(v + "T12:00").getDay() !== 0 && !confirm(L("This date is not a Sunday. Save anyway?"))) return;
  const cur = P.ls.get("wt_prog", {}) || {}; cur.start = v; P.ls.set("wt_prog", cur); render();
});
$("reset").addEventListener("click", () => {
  if (!confirm(L("Reset work / rest / total of every timer to the default numbers? Your marks and weights stay."))) return;
  for (const k of ["warmup", "jumps", "speed", "bag", "animal", "strength", "stretch"]) localStorage.removeItem("wt_" + k);
  alert(L("Done"));
});
$("stop").addEventListener("click", () => {
  if (confirm(L("Stop the program? Marks and weights stay."))) { localStorage.removeItem("wt_prog"); render(); }
});
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
