// Страница программы: день цикла, утро и вечер, тип нагрузки у каждого пункта, кнопки Start / Done.
"use strict";
const P = window.PROG, $ = (id) => document.getElementById(id);
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DEFAULT_START = "2026-12-20";
let shift = 0;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const log = () => P.ls.get("wt_log", []);

function item(x, left, isToday) {
  const ty = P.TYPES[x.ty];
  let done = false;
  if (isToday) { const j = left.indexOf(x.k); if (j >= 0) { left.splice(j, 1); done = true; } }
  const h = P.href(x);
  let ex = "";
  if (x.ex) {
    ex = '<ul class="exl">' + x.ex.map((id) => {
      const w = P.weightFor(id, x.pct), e = P.EX[id];
      const kg = w ? w.join(" / ") + " kg" : (x.pct.length > 1 ? "set the technical max" : "");
      return `<li>${esc(e.n)} <small>(${esc(e.eq)})</small>${kg ? ` — <b>${kg}</b>` : ""}</li>`;
    }).join("") + "</ul>";
  }
  const btn = h ? `<a class="pbtn" href="${h}">${done ? "✓ Again" : "Start"}</a>`
                : `<button class="pbtn" data-k="${x.k}" data-m="${x.min}">${done ? "✓ Done" : "Done"}</button>`;
  return `<div class="pitem${done ? " done" : ""}">
    <div class="phead"><button class="ptype" style="background:${ty.c}" data-ty="${x.ty}">${ty.n}</button>
      <b>${esc(x.title)}</b><span class="pmin">${x.min} min</span></div>
    ${x.tm ? `<div class="ptm">work ${x.tm[0]} s · rest ${x.tm[1]} s</div>` : ""}
    <div class="pnote">${esc(x.note)}</div>${ex}
    <div class="ptyd" hidden>${esc(ty.d)}</div>${btn}</div>`;
}

function render() {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + shift);
  const isToday = shift === 0, st = P.state(d);
  $("dname").textContent = DAYS[d.getDay()] + " " + d.getDate() + "." + String(d.getMonth() + 1).padStart(2, "0") + (isToday ? " · today" : "");
  $("start").value = (P.ls.get("wt_prog", null) || {}).start || DEFAULT_START;
  if (!P.active()) {
    $("setup").innerHTML = `<div class="tday"><p>A 5-week cycle starting on Sunday ${DEFAULT_START.split("-").reverse().join(".")}:
      Marathon → Strength → Speed → Back-off → Light, then again. Built up over three cycles.</p>
      <button class="big" id="go">Start the program</button></div>`;
    $("go").addEventListener("click", () => { P.ls.set("wt_prog", { start: $("start").value || DEFAULT_START, hold: 0 }); render(); });
    $("wkinfo").innerHTML = ""; $("plan").innerHTML = ""; return;
  }
  $("setup").innerHTML = "";
  if (!st || st.before) {
    $("wkinfo").innerHTML = `<p class="note">The program starts on ${esc(st ? st.start : "")}.</p>`; $("plan").innerHTML = ""; return;
  }
  const W = P.WEEKS[st.week - 1];
  $("wkinfo").innerHTML = `<div class="tday"><b>Cycle ${st.cycle} · week ${st.week} of 5: ${W.n}</b>
    <p class="note">${esc(W.d)}</p><p class="note">${esc(P.STAGES[st.stage])}${st.hold ? ` (repeated ${st.hold}×)` : ""}</p></div>`;
  const p = P.day(d.getDay(), st.week, st.stage);
  const left = log().filter((x) => x.d === P.ymd(d)).map((x) => x.t);
  const part = (name, xs) => xs.length ? `<h2>${name}</h2>` + xs.map((x) => item(x, left, isToday)).join("") : "";
  $("plan").innerHTML = part("Morning", p.m) + (part("Evening", p.e) || "<h2>Evening</h2><p class=\"note\">Free.</p>");
}

$("plan").addEventListener("click", (e) => {
  const t = e.target.closest(".ptype");
  if (t) { const d = t.closest(".pitem").querySelector(".ptyd"); d.hidden = !d.hidden; return; }
  const b = e.target.closest("button.pbtn");
  if (b && shift === 0) {
    const ans = prompt("Minutes:", b.dataset.m);
    if (ans === null) return;
    const m = parseInt(ans, 10), l = log();
    l.push({ d: P.ymd(new Date()), t: b.dataset.k, m: Number.isFinite(m) && m > 0 ? Math.min(m, 600) : 0, id: Date.now() });
    P.ls.set("wt_log", l); render();
  }
});
$("prev").addEventListener("click", () => { shift--; render(); });
$("next").addEventListener("click", () => { shift++; render(); });
$("save").addEventListener("click", () => {
  const v = $("start").value; if (!v) return;
  if (new Date(v + "T12:00").getDay() !== 0 && !confirm("This date is not a Sunday. Save anyway?")) return;
  const cur = P.ls.get("wt_prog", {}) || {}; cur.start = v; cur.hold = cur.hold || 0; P.ls.set("wt_prog", cur); render();
});
$("hold").addEventListener("click", () => {
  const cur = P.ls.get("wt_prog", null); if (!cur) return;
  if (!confirm("Stay on the current stage for one more 5-week cycle?")) return;
  cur.hold = (cur.hold || 0) + 1; P.ls.set("wt_prog", cur); render();
});
$("unhold").addEventListener("click", () => {
  const cur = P.ls.get("wt_prog", null); if (!cur || !cur.hold) return;
  cur.hold--; P.ls.set("wt_prog", cur); render();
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
