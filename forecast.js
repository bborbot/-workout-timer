// Прогноз веса и фигуры (26.12.2026): коридор на 6/12/24 мес. по режиму, офлайн.
// Расход: Миффлин–Сан Жеор × 1,2 + тренировки программы по типу и минутам (MET). Разница «еда − расход» каждый день
// делится между жиром и мышцами по Форбсу; силовые вдвое берегут мышцы при похудении.
// Коридор: нижний край — 60 % сжигания тренировок; верхний — 40 % и +300 ккал к еде.
// Замедление обмена при похудении: −20 ккал в день на каждый сброшенный кг (адаптивный термогенез).
// Подстройка: ≥ 6 взвешиваний за ≥ 21 день (последние 35 дней) — вся программа поправляется по своему тренду.
// Хранится в телефоне: wt_fc = анкета и режим, wt_body = [{d, kg}] утренние взвешивания.
"use strict";
const P = window.PROG, $ = (id) => document.getElementById(id), L = window.L;
const RU = window.LANG === "ru";
const f = (x, d) => { const s = Number(x).toFixed(d || 0); return RU ? s.replace(".", ",") : s; };
const num = (v) => { const x = parseFloat(String(v).replace(",", ".")); return Number.isFinite(x) && x > 0 && x < 1000 ? x : null; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const DAY = 86400000;

const DEF = { sex: "m", age: 57, h: 188, waist: 125, kcal: 2350, goal: 100, mode: "full" };
const prof = () => Object.assign({}, DEF, P.ls.get("wt_fc", {}));
const body = () => P.ls.get("wt_body", []).slice().sort((a, b) => (a.d < b.d ? -1 : 1));

// MET (ккал на кг в час) с отдыхом внутри тренировки; в расчёт идёт сверх покоя: MET − 1.
const MET_TYPE = { warmup: 3.5, endurance: 5, strength: 4.5, power: 6, speed: 5, coord: 4, technique: 3.5, mobility: 2.5, recovery: 3 };
const MET_KIND = { walk: 3.5, pool: 5.5 };
const metOf = (x) => (x.kind === "pool" && x.ty === "recovery" ? 4.5 : MET_KIND[x.kind] || MET_TYPE[x.ty] || 3.5);

// Силовые: зал и круговые с весами при любом типе недели (в «Марафон» зал записан как выносливость) + тип сила/взрыв.
const isStr = (x) => x.kind === "strength" || x.kind === "circuit" || x.ty === "strength" || x.ty === "power";
const MODES = [
  { id: "walk", n: "Walking only", pick: (x) => x.kind === "walk", def: [{ met: 3.5, min: 300 }] },
  { id: "strength", n: "Strength only", pick: (x) => isStr(x), def: [{ met: 4.5, min: 120 }], hold: true },
  { id: "stretch", n: "Stretching only", pick: (x) => x.ty === "mobility", def: [{ met: 2.5, min: 60 }] },
  { id: "full", n: "Full program", pick: () => true, def: [{ met: 4.5, min: 300 }] },
];

// Минуты в неделю по режиму — по выполненному (оператор 26.12.2026): отметки ✓ программы и записи «+» без программы
// за последние 4 недели (не раньше начала программы). Меньше 7 дней отметок — по плану программы (средняя по неделям цикла).
const KEYTY = { warmup: "warmup", bag: "endurance", strength: "strength", jumps: "power", speed: "speed", animal: "coord", stretch: "mobility" };
function weekly() {
  const out = {};
  for (const m of MODES) out[m.id] = { ex: [], min: 0, hold: !!m.hold };
  const add = (x, min, k) => { for (const m of MODES) if (m.pick(x) && min > 0) {
    out[m.id].ex.push({ met: metOf(x), min: min / k }); out[m.id].min += min / k;
    if (m.id === "full" && isStr(x)) out.full.hold = true;
  } };
  const today = P.noon(new Date()), st = P.ls.get("wt_prog", null);
  let from = new Date(today.getTime() - 27 * DAY);
  if (st && st.start && P.parse(st.start) > from) from = P.parse(st.start);
  const n = Math.round((today - from) / DAY) + 1;
  if (n >= 7) {
    const dates = []; for (let i = 0; i < n; i++) dates.push(new Date(from.getTime() + i * DAY));
    const log = P.ls.get("wt_log", []), k0 = P.ymd(from), k1 = P.ymd(today), got = {};
    for (const l of log) if (l.p && l.m > 0) got[l.d + "|" + l.p] = (got[l.d + "|" + l.p] || 0) + l.m;
    for (const row of P.summary(dates).days) for (const part of ["m", "e"]) for (const { x, stt } of row[part])
      if (stt === "done") add(x, got[row.key + "|" + x.slot] || x.min, n / 7);
    for (const l of log) if (!l.p && l.m > 0 && l.d >= k0 && l.d <= k1) add({ ty: KEYTY[l.t] || "endurance", kind: "" }, l.m, n / 7);
    for (const m of MODES) Object.assign(out[m.id], { src: "done", days: n });
    return out;
  }
  const weeks = P.weeksOf(st);
  for (const W of weeks) for (let dow = 0; dow < 7; dow++) {
    const d = P.day(dow, W);
    for (const x of [...d.m, ...d.e]) add(x, x.min, weeks.length);
  }
  for (const m of MODES) {
    out[m.id].src = "plan";
    if (!out[m.id].min) { out[m.id].ex = m.def; out[m.id].min = m.def.reduce((s, e) => s + e.min, 0); out[m.id].dflt = true; }
  }
  return out;
}

// Доля жира: по талии (RFM) или по индексу массы тела (Дуренберг), если талии нет.
function fatNow(p, w) {
  if (p.waist) return Math.min(60, Math.max(5, (p.sex === "f" ? 76 : 64) - 20 * p.h / p.waist)) / 100;
  const bmi = w / (p.h / 100) ** 2;
  return Math.min(60, Math.max(5, 1.2 * bmi + 0.23 * p.age - 10.8 * (p.sex === "f" ? 0 : 1) - 5.4)) / 100;
}
const waistOf = (p, fat) => 20 * p.h / ((p.sex === "f" ? 76 : 64) - fat * 100);

// Счёт по дням: возвращает вес и жир по неделям (и последний день).
function sim(p, w0, ex, o) {
  let fm = w0 * fatNow(p, w0), ffm = w0 - fm;
  const perKg = ex.ex.reduce((s, e) => s + (e.met - 1) * e.min / 60, 0) / 7, out = [];
  for (let d = 0; d <= o.days; d++) {
    const w = fm + ffm;
    if (d % 7 === 0 || d === o.days) out.push({ d, w, fat: fm / w });
    const bmr = 10 * w + 6.25 * p.h - 5 * (p.age + d / 365) + (p.sex === "f" ? -161 : 5);
    const tee = bmr * 1.2 + o.comp * perKg * w - (o.extra || 0) - 20 * Math.max(0, w0 - w);
    const dE = o.kcal - tee;
    let q = 10.4 / (10.4 + fm);                  // доля мышц и воды в изменении веса (Форбс)
    if (dE < 0 && ex.hold) q *= 0.5;             // силовые берегут мышцы
    const dw = dE / (q * 1800 + (1 - q) * 9400); // ккал на кг: мышцы ~1800, жир ~9400
    ffm += q * dw; fm = Math.max(0.03 * w, fm + (1 - q) * dw);
  }
  return out;
}

// Подстройка по своему весу: тренд за последние 35 дней против счёта по формулам.
function calibration(p, ex) {
  const since = P.ymd(new Date(Date.now() - 35 * DAY)), pts = body().filter((x) => x.d >= since);
  const t = (s) => P.parse(s).getTime() / DAY;
  if (pts.length < 6) return { need: 6 - pts.length, pts };
  const x0 = t(pts[0].d), span = t(pts[pts.length - 1].d) - x0;
  if (span < 21) return { need: 0, days: Math.ceil(21 - span), pts };
  const xs = pts.map((x) => t(x.d) - x0), ys = pts.map((x) => x.kg), n = xs.length;
  const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
  const slope = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const start = my - slope * mx, real = slope * span;
  const pr = sim(p, start, ex, { days: Math.round(span), comp: 0.5, kcal: p.kcal });
  const model = pr[pr.length - 1].w - start;
  return { ok: true, extra: (real - model) * 7700 / span, real, model, span: Math.round(span), pts, slope };
}

function forecast(p, w0, ex, cal) {
  const days = 730;
  if (cal && cal.ok) return {
    lo: sim(p, w0, ex, { days, comp: 0.5, kcal: p.kcal - 200, extra: cal.extra }),
    hi: sim(p, w0, ex, { days, comp: 0.5, kcal: p.kcal + 200, extra: cal.extra }), cal: true };
  return { lo: sim(p, w0, ex, { days, comp: 0.6, kcal: p.kcal }), hi: sim(p, w0, ex, { days, comp: 0.4, kcal: p.kcal + 300 }) };
}
const at = (s, d) => s.find((x) => x.d >= d) || s[s.length - 1];
const range = (a, b, d, u) => { const x = Math.min(a, b), y = Math.max(a, b); return Math.abs(y - x) < 0.5 * 10 ** -d ? f(x, d) + u : f(x, d) + "–" + f(y, d) + u; };

// ---------- картинки ----------
function chart(fc, p, w0) {
  const W = 340, H = 220, padL = 8, padR = 40, padT = 10, padB = 24;
  const pts = body().filter((x) => x.d >= P.ymd(new Date(Date.now() - 60 * DAY)));
  const today = P.parse(P.ymd(new Date())).getTime() / DAY;
  const past = pts.map((x) => ({ d: P.parse(x.d).getTime() / DAY - today, w: x.kg }));
  const d0 = past.length ? Math.min(-14, past[0].d) : 0, d1 = 730;
  const all = [...fc.lo.map((x) => x.w), ...fc.hi.map((x) => x.w), ...past.map((x) => x.w), w0];
  if (p.goal) all.push(p.goal);
  let y0 = Math.floor(Math.min(...all) / 5) * 5, y1 = Math.ceil(Math.max(...all) / 5) * 5;
  if (y1 - y0 < 10) y1 = y0 + 10;
  const X = (d) => padL + (d - d0) / (d1 - d0) * (W - padL - padR), Y = (w) => padT + (y1 - w) / (y1 - y0) * (H - padT - padB);
  let g = "";
  const step = y1 - y0 > 40 ? 10 : 5;
  for (let v = y0; v <= y1; v += step) g += `<line x1="${padL}" x2="${W - padR}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${W - padR + 4}" y="${Y(v) + 4}" class="ax">${v}</text>`;
  for (const [m, lab] of [[0, L("now")], [6, "6"], [12, "12"], [18, "18"], [24, "24"]]) {
    const x = X(m * 30.44);
    g += `<line x1="${x}" x2="${x}" y1="${padT}" y2="${H - padB}" class="gl"/><text x="${x}" y="${H - 6}" class="ax" text-anchor="${m ? "middle" : "start"}">${lab}</text>`;
  }
  const band = fc.lo.map((x) => `${X(x.d)},${Y(x.w)}`).join(" ") + " " + fc.hi.slice().reverse().map((x) => `${X(x.d)},${Y(x.w)}`).join(" ");
  g += `<polygon points="${band}" class="band"/>`;
  g += `<polyline points="${fc.lo.map((x) => `${X(x.d)},${Y(x.w)}`).join(" ")}" class="edge"/><polyline points="${fc.hi.map((x) => `${X(x.d)},${Y(x.w)}`).join(" ")}" class="edge"/>`;
  if (p.goal) g += `<line x1="${padL}" x2="${W - padR}" y1="${Y(p.goal)}" y2="${Y(p.goal)}" class="goal"/><text x="${padL + 2}" y="${Y(p.goal) - 4}" class="gt">${L("goal")} ${f(p.goal, 0)}</text>`;
  for (const x of past) g += `<circle cx="${X(x.d)}" cy="${Y(x.w)}" r="3" class="dot"/>`;
  return `<svg class="fchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L("Weight forecast"))}">${g}</svg>
    <p class="note">${L("kg · months from today · the band is the corridor · dots are your weighings")}</p>`;
}

// Схема фигуры спереди: плечи от роста, талия (живот) из доли жира, бёдра и ноги следом; руки — снаружи, чтобы талию было видно.
function figure(p, fat, label, sub) {
  const s = 180 / p.h, cx = 50, waist = waistOf(p, fat), F = Math.max(0, fat * 100 - 12);
  const sh = (p.h * (p.sex === "f" ? 0.2 : 0.22) / 2) * s + F * 0.05;          // полуширина плеч
  const wa = Math.min(waist / 2.7 / 2 * s, 30);                                 // полуширина живота
  const ch = Math.max(sh * 0.82, wa * 0.9);                                     // грудь под плечами
  const hip = Math.max(p.sex === "f" ? wa * 1.15 : wa * 0.86, (p.sex === "f" ? 18 : 15) * s);
  const yS = 34, yC = 52, yW = 78, yH = 102, yK = 148, yF = 192;
  const leg = Math.max(6, hip * 0.5 - 1), knee = leg * 0.72, gap = 1.5;
  const L1 = (k) => `${cx + k * sh},${yS} Q${cx + k * (sh + 1)},${yS + 8} ${cx + k * ch},${yC}
    C${cx + k * (wa + 2)},${yC + 12} ${cx + k * (wa + 3)},${yW + 6} ${cx + k * hip},${yH}
    L${cx + k * (hip - 1)},${yH + 10} L${cx + k * (gap + knee * 1.9)},${yK} L${cx + k * (gap + knee * 1.5)},${yF}
    L${cx + k * gap},${yF} L${cx + k * gap},${yH + 14}`;
  const path = `M${cx - 6},26 L${L1(-1)} L${cx},${yH + 12} L${cx + gap},${yH + 14} ` +
    `L${cx + gap},${yF} L${cx + gap + knee * 1.5},${yF} L${cx + gap + knee * 1.9},${yK} L${cx + hip - 1},${yH + 10} L${cx + hip},${yH}
    C${cx + wa + 3},${yW + 6} ${cx + wa + 2},${yC + 12} ${cx + ch},${yC} Q${cx + sh + 1},${yS + 8} ${cx + sh},${yS} L${cx + 6},26 Z`;
  const aw = 3 + F * 0.12, out = Math.max(sh, wa + 3, hip) + aw + 2;
  const arms = [-1, 1].map((k) => `<path d="M${cx + k * (sh - 1)},${yS + 3} Q${cx + k * (out + 1)},${yC} ${cx + k * out},${yH + 8}" stroke-width="${aw * 2}" class="arm"/>`).join("");
  return `<div class="fig"><svg viewBox="-6 0 112 200" aria-hidden="true">${arms}<path d="${path}" class="torso"/><circle cx="${cx}" cy="14" r="11" class="torso"/></svg>
    <b>${label}</b><small>${sub}</small></div>`;
}

// ---------- страница ----------
function fillForm() {
  const p = prof();
  for (const k of ["age", "h", "waist", "kcal", "goal"]) $(k).value = p[k] || "";
  $("sex").value = p.sex;
}
function saveForm() {
  const p = prof();
  p.sex = $("sex").value === "f" ? "f" : "m";
  for (const k of ["age", "h", "waist", "kcal", "goal"]) p[k] = num($(k).value);
  P.ls.set("wt_fc", p); render();
}
function render() {
  const p = prof(), b = body(), w0 = b.length ? b[b.length - 1].kg : null;
  $("wlist").textContent = b.length ? b.slice(-5).reverse().map((x) => `${x.d.slice(8)}.${x.d.slice(5, 7)}: ${f(x.kg, 1)}`).join(" · ") + " " + L("kg") : L("No weighings yet: enter today’s weight to start.");
  const wk = weekly();
  $("modes").innerHTML = MODES.map((m) => `<button class="chip toggle${p.mode === m.id ? " on" : ""}" data-m="${m.id}"${p.mode === m.id ? ' style="background:var(--accent)"' : ""}>${esc(L(m.n))}</button>`).join("");
  const cur = wk[p.mode] || wk.full;
  $("modenote").textContent = L("{h} h a week", { h: f(cur.min / 60, 1) }) + " · " + (cur.src === "done" ? L("done in the last {n} days (marks ✓ and +)", { n: cur.days })
    : cur.dflt ? L("not in your program: a typical amount") : L("by the plan of your program: less than a week of marks"));
  const out = ["calib", "chart", "figs", "table", "goalline", "compare"];
  if (!w0 || !p.h || !p.age || !p.kcal) { for (const id of out) $(id).innerHTML = ""; $("chart").innerHTML = `<p class="note">${L("Fill in age, height, food per day and today’s weight.")}</p>`; return; }

  const cal = calibration(p, wk.full), useCal = p.mode === "full" && cal.ok;
  $("calib").innerHTML = cal.ok
    ? `<p class="note">${L(p.mode === "full" ? "Corrected by your weighings: {n} days, trend {t} kg a week." : "Your weighings correct only the full program: {n} days, trend {t} kg a week.", { n: cal.span, t: (cal.slope > 0 ? "+" : cal.slope < 0 ? "−" : "") + f(Math.abs(cal.slope * 7), 2) })}</p>`
    : `<p class="note"><b>${L("Estimate by formulas.")}</b> ${cal.need ? L("To correct it by your weight: {n} more morning weighings.", { n: cal.need }) : L("To correct it by your weight: {n} more days of weighings.", { n: cal.days })}</p>`;

  const fc = forecast(p, w0, cur, useCal ? cal : null);
  $("chart").innerHTML = chart(fc, p, w0);
  const mid = (d) => (at(fc.lo, d).fat + at(fc.hi, d).fat) / 2, midW = (d) => (at(fc.lo, d).w + at(fc.hi, d).w) / 2;
  const fat0 = fatNow(p, w0);
  $("figs").innerHTML = `<div class="figs">${figure(p, fat0, L("now"), f(w0, 0) + " " + L("kg"))}${[6, 12, 24].map((m) =>
    figure(p, mid(m * 30.44), L("{m} mo", { m }), f(midW(m * 30.44), 0) + " " + L("kg"))).join("")}</div>
    <p class="note">${L("A scheme, not a photo: middle of the corridor, food {k} kcal a day.", { k: f(p.kcal, 0) })}</p>`;

  const rows = [[0, L("now")], [6, L("{m} mo", { m: 6 })], [12, L("{m} mo", { m: 12 })], [24, L("{m} mo", { m: 24 })]].map(([m, lab]) => {
    const d = m * 30.44, a = at(fc.lo, d), c = at(fc.hi, d);
    return `<tr><td>${lab}</td><td>${range(a.w, c.w, 0, "")}</td><td>${range(a.fat * 100, c.fat * 100, 0, "%")}</td><td>${range(waistOf(p, a.fat), waistOf(p, c.fat), 0, "")}</td></tr>`;
  }).join("");
  $("table").innerHTML = `<table class="ftab"><tr><th></th><th>${L("kg")}</th><th>${L("fat")}</th><th>${L("waist, cm")}</th></tr>${rows}</table>`;

  if (p.goal) {
    const when = (s) => { const x = s.find((y) => (p.goal < w0 ? y.w <= p.goal : y.w >= p.goal)); return x ? x.d / 30.44 : null; };
    const a = when(fc.lo), c = when(fc.hi);
    $("goalline").innerHTML = `<p class="sum">${a === null && c === null ? L("Goal {g} kg: not within 2 years at this food.", { g: f(p.goal, 0) })
      : c === null ? L("Goal {g} kg: from {a} months, or later than 2 years.", { g: f(p.goal, 0), a: f(a, 0) })
      : L("Goal {g} kg: in {a}–{c} months.", { g: f(p.goal, 0), a: f(Math.min(a, c), 0), c: f(Math.max(a, c), 0) })}</p>`;
  } else $("goalline").innerHTML = "";

  const cmp = MODES.map((m) => {
    const fx = forecast(p, w0, wk[m.id], m.id === "full" && cal.ok ? cal : null);
    return `<tr${m.id === p.mode ? ' class="on"' : ""}><td>${esc(L(m.n))}</td>${[6, 12, 24].map((mm) => `<td>${range(at(fx.lo, mm * 30.44).w, at(fx.hi, mm * 30.44).w, 0, "")}</td>`).join("")}</tr>`;
  }).join("");
  $("compare").innerHTML = `<h2>${L("All modes, kg")}</h2><table class="ftab"><tr><th></th><th>${L("{m} mo", { m: 6 })}</th><th>${L("{m} mo", { m: 12 })}</th><th>${L("{m} mo", { m: 24 })}</th></tr>${cmp}</table>
    <p class="note">${L("At the same food: {k} kcal a day.", { k: f(p.kcal, 0) })}</p>`;
}

fillForm();
for (const k of ["sex", "age", "h", "waist", "kcal", "goal"]) $(k).addEventListener("change", saveForm);
$("modes").addEventListener("click", (e) => {
  const m = e.target.closest("[data-m]"); if (!m) return;
  const p = prof(); p.mode = m.dataset.m; P.ls.set("wt_fc", p); render();
});
$("wsave").addEventListener("click", () => {
  const v = num($("wtoday").value); if (v === null) return;
  const key = P.ymd(new Date()), b = body().filter((x) => x.d !== key);
  b.push({ d: key, kg: v }); P.ls.set("wt_body", b); $("wtoday").value = ""; render();
});
render();
