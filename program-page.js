// Страница программы: день цикла (утро и вечер), отметка каждого пункта ✓ / ✗, итог недели и цикла.
"use strict";
const P = window.PROG, $ = (id) => document.getElementById(id), L = window.L;
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DEFAULT_START = "2026-12-20";
let shift = 0;            // день относительно сегодня
let wshift = null;        // неделя итога относительно текущей; null — по умолчанию
let edit = false, editing = null;   // режим «изменить этот день» и пункт, открытый для правки
let chk = null;                     // ответы утренней проверки до «Сохранить»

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
      const w = P.weightFor(id, x.pct), e = P.allEx()[id];
      if (!e) return "";
      let top = "";
      if (x.pct.length > 1 && (stt !== "ahead" || isToday)) {   // неделя «Максимальная сила»: подход на тех. максимум чисто?
        const t = (P.topsOf()[id] || []).find((z) => z.d === key), ok = t ? t.ok : null;
        top = `<div class="toprow">${L("Technical max clean?")}
          <button class="tb${ok === true ? " on ok" : ""}" data-top="${id}" data-v="1" data-d="${key}">✓ ${L("clean")}</button>
          <button class="tb${ok === false ? " on no" : ""}" data-top="${id}" data-v="0" data-d="${key}">✗ ${L("not")}</button></div>`;
      }
      return `<li>${esc(L(e.n))} <small>(${esc(L(e.eq))})</small>${w ? ` — <b>${w.map(num).join(" / ")} ${L("kg")}</b>` : ""}${top}</li>`;
    }).join("") + "</ul>";
  }
  const warn = x.warn ? `<div class="pwarn">⚠ ${L("Something hurts: skip or replace this today.")}</div>` : "";
  const mark = stt === "done" ? `<span class="pst ok">${L("✓ done")}</span>` : stt === "missed" ? `<span class="pst no">${L("✗ missed")}</span>` : "";
  let btn = "";
  if (stt === "done") btn = `<button class="pbtn ghost" data-undo="${x.slot}" data-d="${key}">${L("Remove the mark")}</button>`;
  else if (isToday && h) btn = `<a class="pbtn" href="${h}">${L("Start")}</a><button class="pbtn ghost" data-mark="${x.slot}" data-d="${key}" data-k="${x.k}" data-m="${x.min}">${L("Done without the timer")}</button>`;
  else if (stt !== "ahead" || isToday) btn = `<button class="pbtn${stt === "missed" ? " ghost" : ""}" data-mark="${x.slot}" data-d="${key}" data-k="${x.k}" data-m="${x.min}">${L(isToday ? "Mark done" : "Mark as done")}</button>`;
  return `<div class="pitem ${stt}">
    <div class="phead"><button class="ptype" style="background:${ty.c}" data-ty="${x.ty}">${L(ty.n)}</button>
      <b>${esc(L(x.title))}</b><span class="pmin">${L("{n} min", { n: x.min })}</span></div>${mark}
    ${x.tm ? `<div class="ptm">${L("work {w} s · rest {r} s", { w: x.tm[0], r: x.tm[1] })} · <b>${P.setsText(x.tm[0], x.tm[1], x.tm[2])}</b> · ${L("timer {t} min", { t: x.tm[2] })}</div>` : ""}
    <div class="pnote">${esc(L(x.note))}</div>${warn}${ex}
    <div class="ptyd" hidden>${esc(L(ty.d))}</div>${btn}</div>`;
}

// ---------- свой день: правка пунктов (19.12.2026) ----------
function form(x, y) {
  const o = x.o || {}, v = (a) => (a === undefined || a === null ? "" : a);
  const tys = Object.entries(P.TYPES).map(([k, t]) => `<option value="${k}"${k === y.ty ? " selected" : ""}>${esc(L(t.n))}</option>`).join("");
  let f = `<div class="eform" data-id="${x.id}" data-ty0="${y.ty}"${y.tm ? ` data-w="${y.tm[0]}" data-r="${y.tm[1]}" data-t="${y.tm[2]}"` : ""}>
    <label>${L("Name")}<input id="f_title" value="${esc(v(o.title))}" placeholder="${esc(L(y.title))}"></label>
    <label>${L("Type of load")}<select id="f_ty">${tys}</select></label>
    <label>${L("What to do")}<textarea id="f_note" rows="3" placeholder="${esc(L(y.note))}">${esc(v(o.note))}</textarea></label>`;
  if (y.tm) {
    const tm = o.tm || [];
    f += `<div class="erow3"><label>${L("Work, s")}<input id="f_w" type="number" inputmode="numeric" value="${v(tm[0])}" placeholder="${y.tm[0]}"></label>
      <label>${L("Rest, s")}<input id="f_r" type="number" inputmode="numeric" value="${v(tm[1])}" placeholder="${y.tm[1]}"></label>
      <label>${L("Total, min")}<input id="f_t" type="number" inputmode="numeric" value="${v(tm[2])}" placeholder="${y.tm[2]}"></label></div>`;
  } else {
    f += `<label>${L("Minutes")}<input id="f_min" type="number" inputmode="numeric" value="${v(o.min)}" placeholder="${y.min}"></label>`;
  }
  if (x.kind === "strength") {
    const ex = (x.p && x.p.ex) || [];
    f += `<p><b>${L("Exercises")}</b></p>` + Object.entries(P.allEx()).map(([id, e]) =>
      `<label class="echk"><input type="checkbox" data-ex="${id}"${ex.includes(id) ? " checked" : ""}> ${esc(L(e.n))}</label>`).join("") +
      `<label>${L("New exercise")}<input id="f_exn" placeholder="${esc(L("name"))}"></label>
       <label>${L("Equipment")}<input id="f_exq" placeholder="${esc(L("barbell, machine, dumbbells…"))}"></label>`;
  }
  return f + `<button class="pbtn" data-e="save">${L("Save")}</button>
    <button class="pbtn ghost" data-e="clear">${L("Back to the program’s text and numbers")}</button>
    <button class="pbtn ghost" data-e="cancel">${L("Cancel")}</button></div>`;
}
function editView(d, W) {
  const dow = d.getDay(), t = P.template(dow), shown = P.day(dow, W), byId = {};
  for (const pk of ["m", "e"]) for (const y of shown[pk]) byId[y.id] = y;
  const kinds = Object.entries(P.KINDS).map(([k, v]) => `<option value="${k}">${esc(L(v.n))}</option>`).join("");
  const part = (pk, name) => `<h2>${L(name)}</h2>` + t[pk].map((x, i) => {
    const y = byId[x.id], ty = y ? P.TYPES[y.ty] : null;
    const head = y
      ? `<div class="phead"><span class="ptype" style="background:${ty.c}">${L(ty.n)}</span><b>${esc(L(y.title))}</b><span class="pmin">${L("{n} min", { n: y.min })}</span></div>`
      : `<div class="phead"><b>${esc(L(P.KINDS[x.kind] ? P.KINDS[x.kind].n : x.kind))}</b><span class="pmin">${L("not in this week")}</span></div>`;
    const ctl = `<div class="erow"><button data-e="up" data-p="${pk}" data-i="${i}"${i ? "" : " disabled"} aria-label="up">↑</button>
      <button data-e="down" data-p="${pk}" data-i="${i}"${i < t[pk].length - 1 ? "" : " disabled"} aria-label="down">↓</button>
      <button data-e="del" data-p="${pk}" data-i="${i}" aria-label="remove">✕</button>
      ${y ? `<button data-e="open" data-p="${pk}" data-i="${i}">✏️ ${L("Change")}</button>` : ""}</div>`;
    return `<div class="pitem">${head}${ctl}${editing === x.id && y ? form(x, y) : ""}</div>`;
  }).join("") + `<div class="row"><select id="add_${pk}">${kinds}</select><button class="eadd" data-e="add" data-p="${pk}">${L("+ Add")}</button></div>`;
  return `<div class="tday"><b>${L("Changing: {d} (every week)", { d: L(DAYS[dow]) })}</b>
    <p class="note">${L("Changes apply to this weekday in every week. The week of the cycle still sets how hard each item is. Empty fields keep the program’s text and numbers.")}</p></div>`
    + part("m", "Morning") + part("e", "Evening")
    + `<button class="sub" data-e="resetday">${L("Return this day to the default")}</button><button class="big" data-e="close">${L("Finish changing")}</button>`;
}
function editAct(b) {
  const d = at(shift), dow = d.getDay(), t = P.template(dow), pk = b.dataset.p, i = Number(b.dataset.i), a = b.dataset.e;
  if (a === "edit") { edit = true; editing = null; renderDay(); return; }
  if (a === "close") { edit = false; editing = null; render(); return; }
  if (a === "cancel") { editing = null; renderDay(); return; }
  if (a === "open") { editing = t[pk][i].id; renderDay(); return; }
  if (a === "resetday") {
    if (confirm(L("Return this day to the default program?"))) { P.saveTemplate(dow, null); editing = null; renderDay(); }
    return;
  }
  if (a === "up" && i > 0) [t[pk][i - 1], t[pk][i]] = [t[pk][i], t[pk][i - 1]];
  else if (a === "down" && i < t[pk].length - 1) [t[pk][i + 1], t[pk][i]] = [t[pk][i], t[pk][i + 1]];
  else if (a === "del") { if (!confirm(L("Remove this item from every {d}?", { d: L(DAYS[dow]) }))) return; t[pk].splice(i, 1); }
  else if (a === "add") {
    const kind = $("add_" + pk).value, id = "x" + Date.now().toString(36);
    t[pk].push({ id, kind, p: kind === "strength" ? { ex: [] } : {} }); editing = id;
  } else if (a === "save" || a === "clear") {
    const fm = b.closest(".eform"), x = t.m.concat(t.e).find((z) => z.id === fm.dataset.id);
    if (!x) return;
    if (a === "clear") delete x.o;
    else {
      const val = (id) => { const el = fm.querySelector("#" + id); return el ? el.value.trim() : ""; };
      const n = (id) => { const q = parseInt(val(id), 10); return Number.isFinite(q) && q > 0 ? q : null; };
      const o = {};
      if (val("f_title")) o.title = val("f_title");
      if (val("f_note")) o.note = val("f_note");
      if (val("f_ty") && val("f_ty") !== fm.dataset.ty0) o.ty = val("f_ty"); else if (x.o && x.o.ty) o.ty = x.o.ty;
      if (fm.querySelector("#f_w")) {
        const w = n("f_w"), r = n("f_r"), tt = n("f_t");
        if (w || r || tt) o.tm = [Math.min(600, Math.max(5, w || +fm.dataset.w)), Math.min(600, Math.max(5, r || +fm.dataset.r)), Math.min(60, tt || +fm.dataset.t)];
      } else if (n("f_min")) o.min = Math.min(600, n("f_min"));
      if (Object.keys(o).length) x.o = o; else delete x.o;
      if (x.kind === "strength") {
        const ex = [...fm.querySelectorAll("[data-ex]")].filter((c) => c.checked).map((c) => c.dataset.ex);
        if (val("f_exn")) {
          const id = "u" + Date.now().toString(36), all = P.ls.get("wt_ex", {});
          all[id] = { n: val("f_exn"), eq: val("f_exq") || "—" }; P.ls.set("wt_ex", all); ex.push(id);
        }
        x.p = Object.assign({}, x.p, { ex });
      }
    }
    editing = null;
  }
  P.saveTemplate(dow, t); renderDay();
}

function renderDay() {
  const d = at(shift), key = P.ymd(d), isToday = shift === 0, p = P.plan(d);
  const dn = L(DAYS[d.getDay()]) + " " + dm(d);
  $("dname").textContent = isToday ? L("{a} · today", { a: dn }) : dn;
  const editBtn = `<button class="sub" data-e="edit">✏️ ${L(P.isCustom(d.getDay()) ? "Change this day (already changed)" : "Change this day")}</button>`;
  if (edit) { $("plan").innerHTML = editView(d, p ? p.st.week : 1); if (!p) $("wkinfo").innerHTML = ""; else renderWkinfo(p); return; }
  if (!p) {
    const st = P.state(d);
    $("wkinfo").innerHTML = `<p class="note">${esc(L("The program starts on {d}.", { d: st ? st.start.split("-").reverse().join(".") : "" }))}</p>`; $("plan").innerHTML = editBtn; return;
  }
  renderWkinfo(p);
  const done = P.doneSet(), past = key < P.ymd(new Date());
  const stt = (x) => done.has(key + "|" + x.slot) ? "done" : past ? "missed" : "ahead";
  const part = (name, xs) => `<h2>${L(name)}</h2>` + xs.map((x) => item(x, key, stt(x), isToday)).join("");
  $("plan").innerHTML = part("Morning", p.m) + (p.e.length ? part("Evening", p.e) : "") + editBtn;
}
const QS = [["sleep", "Slept badly?"], ["pulse", "Morning pulse above your usual?"], ["pain", "Something pulls or hurts (joint, tendon)?"]];
const WHY = { sleep: "slept badly", pulse: "pulse above usual", pain: "something hurts", week: "two lightened days in a row this week" };
function checkBox(key) {
  const c = P.checkOf(key);
  if (c && !chk) {
    const yes = QS.filter(([k]) => c[k]).map(([k]) => L(WHY[k]));
    return `<div class="chk done"><b>☀ ${L("Morning check")}:</b> ${yes.length ? esc(yes.join(", ")) : L("all fine")}
      <button class="tb" data-chk="edit">${L("Change")}</button></div>`;
  }
  const a = chk || (c ? Object.assign({}, c) : { sleep: false, pulse: false, pain: false }); chk = a;
  return `<div class="chk"><b>☀ ${L("Morning check")}</b><p class="note">${L("Answer before the first workout. Any “yes” makes the day light.")}</p>` +
    QS.map(([k, q]) => `<div class="qrow"><span>${L(q)}</span><button class="tb${a[k] ? "" : " on ok"}" data-chk="${k}" data-v="0">${L("No")}</button><button class="tb${a[k] ? " on no" : ""}" data-chk="${k}" data-v="1">${L("Yes")}</button></div>`).join("") +
    `<button class="pbtn" data-chk="save">${L("Save")}</button></div>`;
}
function renderWkinfo(p) {
  const W = P.WEEKS[p.st.week - 1], key = P.ymd(at(shift));
  let h = `<div class="tday"><b>${L("Cycle {c} · week {w} of {t}: {n}", { c: p.st.cycle, w: p.st.pos, t: p.st.len, n: L(W.n) })}</b><p class="note">${esc(L(W.d))}</p></div>`;
  if (shift === 0) h += checkBox(key);
  if (p.light) h += `<div class="lightday">🌿 <b>${L("Light day")}</b> — ${esc(p.light.why.map((k) => L(WHY[k])).join(", "))}. ${L("Everything as in the Light week.")}</div>`;
  $("wkinfo").innerHTML = h;
}
$("wkinfo").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-chk]"); if (!b) return;
  const k = b.dataset.chk, key = P.ymd(at(shift));
  if (k === "edit") { chk = Object.assign({}, P.checkOf(key)); }
  else if (k === "save") { P.setCheck(key, chk); chk = null; }
  else chk[k] = b.dataset.v === "1";
  renderDay(); renderSummary();
});

// Таблица недели: по дням утро и вечер, у каждого пункта ✓ / ✗ / ·; итог недели и цикла.
function renderSummary() {
  const st0 = P.state(at(0));
  if (!st0) { $("summary").innerHTML = ""; return; }
  if (wshift === null) wshift = new Date().getDay() === 0 ? -1 : 0;   // в воскресенье сначала итог прошлой недели
  const sun = sunday(at(7 * wshift)), dates = span(sun, 7), s = P.summary(dates);
  const icon = { done: "✓", missed: "✗", ahead: "·" };
  const rows = s.days.map((r) => {
    const cell = (xs) => xs.map((c) => `<span class="sc ${c.stt}">${icon[c.stt]} ${esc(L(c.x.title))}</span>`).join("");
    return `<div class="srow"><b>${L(SD[r.d.getDay()])} ${dm(r.d)}${r.light ? " 🌿" : ""}</b><div><small>${L("Morning")}</small>${cell(r.m)}</div>${r.e.length ? `<div><small>${L("Evening")}</small>${cell(r.e)}</div>` : ""}</div>`;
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
    const lightC = weeks.reduce((a, w) => a + w.light, 0);
    if (lightC) cyc += `<p class="note">🌿 ${L("Light days in the cycle: {n}", { n: lightC })}</p>`;
    const end = new Date(c0); end.setDate(c0.getDate() + 7 * stW.len - 1);
    const pf = new Date(c0); pf.setDate(c0.getDate() - 7 * stW.len);
    const adv = P.cycleAdvice(P.ymd(c0), P.ymd(end), P.ymd(pf)), EXS = P.allEx();
    if (adv.length) cyc += `<h3>${L("Weights for the next cycle")}</h3>` + adv.map((a) => {
      const n = esc(L((EXS[a.ex] || { n: a.ex }).n));
      if (a.kind === "add") return `<p>${n}: ${L("technical max was clean — +2.5 kg next cycle.")} ${a.done ? `<b>✓ ${L("added")}</b>` : `<button class="tb" data-addex="${a.ex}" data-d="${a.d}">+${num(2.5)} ${L("kg")}</button>`}</p>`;
      if (a.kind === "stuck") return `<p>${n}: ${L("two cycles without a clean technical max — the weight stays; look at what gets in the way (sleep, technique, other load).")}</p>`;
      return `<p>${n}: ${L("technical max was not clean — the weight stays.")}</p>`;
    }).join("");
  }
  // Пропущено две недели подряд: тот же день недели и тот же пункт.
  const s0 = P.summary(span(new Date(sun.getTime() - 7 * P.DAY), 7)), was = new Set();
  for (const r of s0.days) for (const c of [...r.m, ...r.e]) if (c.stt === "missed") was.add(r.d.getDay() + "|" + c.x.id);
  const twice = [];
  for (const r of s.days) for (const c of [...r.m, ...r.e]) if (c.stt === "missed" && was.has(r.d.getDay() + "|" + c.x.id)) twice.push(L(SD[r.d.getDay()]) + " · " + L(c.x.title));
  const twiceH = twice.length ? `<div class="lightday">${L("Missed two weeks in a row — change, remove or keep?")}<br>${esc(twice.join("; "))}</div>` : "";
  const lightH = s.light ? `<p class="note">🌿 ${L("Light days: {n}", { n: s.light })}</p>` : "";
  $("summary").innerHTML = `<div class="wkbar"><button id="wprev" aria-label="previous week">‹</button><h2>${label}</h2><button id="wnext" aria-label="next week">›</button></div>
    <p class="sum">${L("{d} done · {m} missed", { d: s.done, m: s.missed })}${s.ahead ? L(" · {a} ahead", { a: s.ahead }) : ""}${tot ? L(" · {p} % of the past days", { p: pct }) : ""}${L(" · {h} h", { h: Math.round(s.min / 60 * 10) / 10 })}</p>
    <div class="chips">${types}</div>${lightH}${twiceH}${rows}${cyc}`;
  $("summary").querySelectorAll("button[data-addex]").forEach((b) => b.addEventListener("click", () => {
    P.applyAdd(b.dataset.addex, b.dataset.d); render();
  }));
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
  const eb = e.target.closest("button[data-e]");
  if (eb) { editAct(eb); return; }
  const tb = e.target.closest("button[data-top]");
  if (tb) {
    const cur = (P.topsOf()[tb.dataset.top] || []).find((z) => z.d === tb.dataset.d), v = tb.dataset.v === "1";
    P.setTop(tb.dataset.top, tb.dataset.d, cur && cur.ok === v ? null : v); render(); return;
  }
  const t = e.target.closest("button.ptype");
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
$("prev").addEventListener("click", () => { shift--; editing = null; renderDay(); });
$("next").addEventListener("click", () => { shift++; editing = null; renderDay(); });
$("resetall").addEventListener("click", () => {
  if (confirm(L("Return the whole week to the default program? Your own exercises and weights stay."))) { localStorage.removeItem("wt_tpl"); render(); }
});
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
