// Страница программы: день цикла (утро и вечер), отметка каждого пункта ✓ / ✗, итог недели и цикла.
"use strict";
const P = window.PROG, $ = (id) => document.getElementById(id);
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DEFAULT_START = "2026-12-20";
let shift = 0;            // день относительно сегодня
let wshift = null;        // неделя итога относительно текущей; null — по умолчанию

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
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
      return `<li>${esc(e.n)} <small>(${esc(e.eq)})</small>${w ? ` — <b>${w.join(" / ")} kg</b>` : ""}</li>`;
    }).join("") + "</ul>";
  }
  const mark = stt === "done" ? '<span class="pst ok">✓ done</span>' : stt === "missed" ? '<span class="pst no">✗ missed</span>' : "";
  let btn = "";
  if (stt === "done") btn = `<button class="pbtn ghost" data-undo="${x.slot}" data-d="${key}">Remove the mark</button>`;
  else if (isToday && h) btn = `<a class="pbtn" href="${h}">Start</a><button class="pbtn ghost" data-mark="${x.slot}" data-d="${key}" data-k="${x.k}" data-m="${x.min}">Done without the timer</button>`;
  else if (stt !== "ahead" || isToday) btn = `<button class="pbtn${stt === "missed" ? " ghost" : ""}" data-mark="${x.slot}" data-d="${key}" data-k="${x.k}" data-m="${x.min}">${isToday ? "Done" : "Mark as done"}</button>`;
  return `<div class="pitem ${stt}">
    <div class="phead"><button class="ptype" style="background:${ty.c}" data-ty="${x.ty}">${ty.n}</button>
      <b>${esc(x.title)}</b><span class="pmin">${x.min} min</span></div>${mark}
    ${x.tm ? `<div class="ptm">work ${x.tm[0]} s · rest ${x.tm[1]} s</div>` : ""}
    <div class="pnote">${esc(x.note)}</div>${ex}
    <div class="ptyd" hidden>${esc(ty.d)}</div>${btn}</div>`;
}

function renderDay() {
  const d = at(shift), key = P.ymd(d), isToday = shift === 0, p = P.plan(d);
  $("dname").textContent = DAYS[d.getDay()] + " " + dm(d) + (isToday ? " · today" : "");
  if (!p) {
    const st = P.state(d);
    $("wkinfo").innerHTML = `<p class="note">The program starts on ${esc(st ? st.start.split("-").reverse().join(".") : "")}.</p>`; $("plan").innerHTML = ""; return;
  }
  const W = P.WEEKS[p.st.week - 1];
  $("wkinfo").innerHTML = `<div class="tday"><b>Cycle ${p.st.cycle} · week ${p.st.week} of 5: ${W.n}</b><p class="note">${esc(W.d)}</p></div>`;
  const done = P.doneSet(), past = key < P.ymd(new Date());
  const stt = (x) => done.has(key + "|" + x.slot) ? "done" : past ? "missed" : "ahead";
  const part = (name, xs) => `<h2>${name}</h2>` + xs.map((x) => item(x, key, stt(x), isToday)).join("");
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
    const cell = (xs) => xs.map((c) => `<span class="sc ${c.stt}" title="${esc(c.x.title)}">${icon[c.stt]} ${esc(c.x.title)}</span>`).join("");
    return `<div class="srow"><b>${SD[r.d.getDay()]} ${dm(r.d)}</b><div><small>Morning</small>${cell(r.m)}</div>${r.e.length ? `<div><small>Evening</small>${cell(r.e)}</div>` : ""}</div>`;
  }).join("") || '<p class="note">Before the start of the program.</p>';
  const tot = s.done + s.missed, pct = tot ? Math.round(100 * s.done / tot) : 0;
  const types = Object.entries(s.byType).map(([k, v]) =>
    `<span class="sc" style="border-color:${P.TYPES[k].c}">${P.TYPES[k].n}: ${v.done} of ${v.done + v.missed + v.ahead}</span>`).join("");
  const label = wshift === 0 ? "This week" : wshift === -1 ? "Last week" : `Week ${dm(dates[0])} – ${dm(dates[6])}`;
  // Цикл недели, на которую смотрим.
  const stW = P.state(dates[6]);
  let cyc = "";
  if (stW && !stW.before) {
    const c0 = P.parse(stW.start); c0.setDate(c0.getDate() + (stW.cycle - 1) * 35);
    const weeks = [0, 1, 2, 3, 4].map((i) => { const ws = new Date(c0); ws.setDate(c0.getDate() + 7 * i); return P.summary(span(ws, 7)); });
    const all = weeks.reduce((a, w) => ({ done: a.done + w.done, missed: a.missed + w.missed, ahead: a.ahead + w.ahead, min: a.min + w.min }), { done: 0, missed: 0, ahead: 0, min: 0 });
    const ct = {};
    for (const w of weeks) for (const [k, v] of Object.entries(w.byType)) { const t = ct[k] = ct[k] || { done: 0, all: 0 }; t.done += v.done; t.all += v.done + v.missed + v.ahead; }
    cyc = `<h3>Cycle ${stW.cycle}</h3><table class="ctab">` + weeks.map((w, i) =>
      `<tr><td>${i + 1}. ${P.WEEKS[i].n}</td><td>${w.done} ✓</td><td>${w.missed} ✗</td><td>${w.ahead ? w.ahead + " ahead" : ""}</td></tr>`).join("") +
      `</table><p class="sum">Cycle: ${all.done} done · ${all.missed} missed${all.ahead ? ` · ${all.ahead} ahead` : ""} · ${Math.round(all.min / 60)} h</p>
      <div class="chips">${Object.entries(ct).map(([k, v]) => `<span class="sc" style="border-color:${P.TYPES[k].c}">${P.TYPES[k].n}: ${v.done} of ${v.all}</span>`).join("")}</div>`;
  }
  $("summary").innerHTML = `<div class="wkbar"><button id="wprev" aria-label="previous week">‹</button><h2>${label}</h2><button id="wnext" aria-label="next week">›</button></div>
    <p class="sum">${s.done} done · ${s.missed} missed${s.ahead ? ` · ${s.ahead} ahead` : ""}${tot ? ` · ${pct} % of the past days` : ""} · ${Math.round(s.min / 60 * 10) / 10} h</p>
    <div class="chips">${types}</div>${rows}${cyc}`;
  $("wprev").addEventListener("click", () => { wshift--; renderSummary(); });
  $("wnext").addEventListener("click", () => { wshift++; renderSummary(); });
}

function render() {
  $("start").value = (P.ls.get("wt_prog", null) || {}).start || DEFAULT_START;
  if (!P.active()) {
    $("setup").innerHTML = `<div class="tday"><p>A 5-week cycle starting on Sunday ${DEFAULT_START.split("-").reverse().join(".")}:
      Marathon → Strength → Speed → Back-off → Light, then again. Mornings and evenings from the first day;
      every item is marked ✓ done or ✗ missed.</p><button class="big" id="go">Start the program</button></div>`;
    $("go").addEventListener("click", () => { P.ls.set("wt_prog", { start: $("start").value || DEFAULT_START }); render(); });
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
    const ans = prompt("Minutes:", b.dataset.m);
    if (ans === null) return;
    const m = parseInt(ans, 10), l = P.ls.get("wt_log", []);
    l.push({ d: b.dataset.d, t: b.dataset.k, m: Number.isFinite(m) && m > 0 ? Math.min(m, 600) : 0, id: Date.now(), p: b.dataset.mark });
    P.ls.set("wt_log", l); render(); return;
  }
  const u = e.target.closest("button[data-undo]");
  if (u && confirm("Remove the mark of this item?")) {
    P.ls.set("wt_log", P.ls.get("wt_log", []).filter((x) => !(x.d === u.dataset.d && x.p === u.dataset.undo))); render();
  }
});
$("prev").addEventListener("click", () => { shift--; renderDay(); });
$("next").addEventListener("click", () => { shift++; renderDay(); });
$("save").addEventListener("click", () => {
  const v = $("start").value; if (!v) return;
  if (new Date(v + "T12:00").getDay() !== 0 && !confirm("This date is not a Sunday. Save anyway?")) return;
  const cur = P.ls.get("wt_prog", {}) || {}; cur.start = v; P.ls.set("wt_prog", cur); render();
});
$("reset").addEventListener("click", () => {
  if (!confirm("Reset work / rest / total of every timer to the default numbers? Your marks and weights stay.")) return;
  for (const k of ["warmup", "jumps", "speed", "bag", "animal", "strength", "stretch"]) localStorage.removeItem("wt_" + k);
  alert("Done.");
});
$("stop").addEventListener("click", () => {
  if (confirm("Stop the program? Marks and weights stay.")) { localStorage.removeItem("wt_prog"); render(); }
});
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
