// Программа (19.12.2026): цикл недель с воскресенья; неделя Бориса — образец, каждый день можно собрать свой.
// Хранится в телефоне: wt_prog = {start, weeks}, wt_tpl — свои дни, wt_ex — свои упражнения, веса — wt_weights.
// Каждый пункт: k — ключ таймера и отметки, ty — тип нагрузки (силовая, выносливость…), tm — [работа с, отдых с, всего мин].
"use strict";
(function () {
  const DAY = 86400000;
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
  const noon = (d) => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };

  const WEEKS = [
    { n: "Marathon", d: "Volume. Strength days: 5 sets at 50 %. Saturday: long day, 5 exercises × 5 sets at 70 %." },
    { n: "Strength base", d: "3 sets of 8–10 reps at 70 % of your technical max: muscle and strength endurance, the base for heavy weights." },
    { n: "Speed", d: "Speed endurance: 30–40 % of the technical max, every set as fast as you can." },
    { n: "Max strength", d: "Back-off sets: warm-up sets → technical max × 1 → −10 % × 2 → −10 % × 3. The hardest week." },
    { n: "Light", d: "Recovery: 30–40 %, calm pace; everything about a third shorter, no outdoor legs." },
  ];

  // Тип нагрузки: что значит и в каком темпе (оператор 19.12: «чтобы я понимал, что я делаю»).
  const TYPES = {
    warmup:    { n: "Warm-up",     c: "#c2410c", d: "Raise the pulse, loosen the joints. Easy to moderate tempo, almost no rest — only to switch moves." },
    endurance: { n: "Endurance",   c: "#1f5fd6", d: "Keep working a long time without stopping. Steady tempo: you could still say a short phrase. Short, incomplete rest." },
    strength:  { n: "Strength",    c: "#7a3dc9", d: "Heavy load, few reps, clean technique. Controlled tempo, long full rest between sets." },
    power:     { n: "Power",       c: "#d93636", d: "Explosive: every rep as fast and strong as you can. Full rest; stop the set when the speed drops." },
    speed:     { n: "Speed",       c: "#a16207", d: "Speed and reaction: fast with a light load or none. Short bursts at top speed, then rest." },
    coord:     { n: "Coordination", c: "#1d8a4e", d: "Control of the body in unusual moves and balance. Slow and controlled first, faster only when clean." },
    technique: { n: "Technique",   c: "#57534e", d: "Learning the skill. Calm tempo, quality over speed; stop before you get sloppy." },
    mobility:  { n: "Mobility",    c: "#0b7285", d: "Range of motion: dynamic stretching. Slow, breathe, never into pain." },
    recovery:  { n: "Recovery",    c: "#15803d", d: "Easy work to recover. You should finish fresher than you started." },
  };

  // Упражнения с весом: id → название, снаряд. Технический максимум и веса — на странице Weights.
  const EX = {
    deadlift: { n: "Deadlift", eq: "barbell" }, ohp: { n: "Overhead press", eq: "barbell" }, pullup: { n: "Pull-up", eq: "body + weight" },
    legpress: { n: "Leg press", eq: "machine" }, hipthrust: { n: "Hip thrust", eq: "machine" }, legcurl: { n: "Leg curl", eq: "machine" },
    calf: { n: "Calf raise on a step", eq: "body / dumbbell" }, forearm: { n: "Forearms & fingers", eq: "dumbbells" },
    bench: { n: "Bench press", eq: "barbell" }, row: { n: "Row to the waist", eq: "barbell / machine" }, hack: { n: "Hack squat", eq: "machine" },
    kettlebell: { n: "Kettlebell (circuits)", eq: "kettlebell" }, dumbbell: { n: "Dumbbells (circuits)", eq: "dumbbells" },
    band: { n: "Band (circuits)", eq: "band: no number, by thickness" },
  };
  // Технический максимум по умолчанию (оператор 19.12.2026), пока не введён свой. Шаг веса 2,5 кг.
  const DEFAULT_TM = { bench: 90, row: 90, deadlift: 100, ohp: 50, hack: 100, dumbbell: 8, kettlebell: 16,
                       legpress: 200, hipthrust: 200, legcurl: 50, calf: 20, forearm: 6 };
  const tmOf = (id) => { const w = ls.get("wt_weights", {})[id]; return w && w.tm ? w.tm : DEFAULT_TM[id] || null; };
  const DAYEX = { 2: ["deadlift", "ohp", "pullup"], 4: ["legpress", "hipthrust", "legcurl", "calf", "forearm"], 6: ["bench", "row", "hack"] };
  const PCT = [null, [0.5], [0.7], [0.35], [1, 0.9, 0.8], [0.35]];   // по неделям; суббота марафонской — 70 %

  const DEFAULT_WEEKS = [1, 2, 3, 4, 5];
  function weeksOf(st) {
    const w = st && Array.isArray(st.weeks) ? st.weeks.filter((x) => Number.isInteger(x) && x >= 1 && x <= 5) : [];
    return w.length ? w : DEFAULT_WEEKS.slice();
  }
  function state(date) {
    const st = ls.get("wt_prog", null);
    if (!st || !st.start) return null;
    const days = Math.round((noon(date) - parse(st.start)) / DAY);
    if (days < 0) return { before: true, start: st.start, days };
    // Недели цикла настраиваются (оператор 19.12.2026): wt_prog.weeks — виды недель по порядку (1–5, повторы можно).
    const weeks = weeksOf(st), len = weeks.length;
    const wi = Math.floor(days / 7), cycle = Math.floor(wi / len) + 1, pos = wi % len + 1, week = weeks[pos - 1];
    // Оператор 19.12.2026: с первого дня полная программа (утро и вечер), этапов нет — что не сделано, видно по отметкам.
    return { start: st.start, wi, cycle, week, pos, len, weeks, dow: date.getDay() };
  }

  const it = (k, ty, title, tm, note, extra) => Object.assign({ k, ty, title, tm, min: tm ? tm[2] : 0, note: note || "" }, extra || {});
  const shorter = (x, week) => (week === 5 ? Math.max(5, Math.round(x * 2 / 3)) : x);
  // Тип нагрузки → таймер, в котором пункт играется и отмечается (для своих пунктов).
  const TKEY = { warmup: "warmup", endurance: "bag", strength: "strength", power: "jumps", speed: "speed",
                 coord: "animal", technique: "animal", mobility: "stretch", recovery: "stretch" };

  // Виды пунктов (19.12.2026, чтобы каждый мог собрать свой день): вид знает, как он меняется по неделям цикла.
  // make(W — вид недели 1–5, T — числа таймера с укорочением в лёгкую неделю, dow, p — параметры пункта).
  const KINDS = {
    warmup: { n: "Warm-up", make: () => it("warmup", "warmup", "Warm-up", [60, 20, 8], "3–4 moves: joint circles, rope flow, stick or nothing, squats, dynamic stretch.") },
    dribbling: { n: "Basketball dribbling", make: (W, T, dow) => {
      const react = W === 3 && (dow === 1 || dow === 5) ? " Part of it: reaction drills with the ball (react to a signal, change hands)." : "";
      return [null,
        it("animal", "endurance", "Basketball dribbling", T(180, 30, 20), "Non-stop, medium pace, 3-minute stretches."),
        it("animal", "strength", "Basketball dribbling", T(60, 30, 20), "1.5 kg ball: low and slow, max 5 min in a row; then the normal ball."),
        it("animal", "speed", "Basketball dribbling", T(30, 30, 20), "Normal ball: 30 s as fast as you can / 30 s easy." + react),
        it("animal", "technique", "Basketball dribbling", T(120, 30, 20), "Technique, calm: hitting the ball cleanly."),
        it("animal", "recovery", "Basketball dribbling", T(120, 20, 20), "Calm, for pleasure."),
      ][W]; } },
    walk: { n: "Long walk", make: () => it("bag", "endurance", "Long walk", null, "4–5 hours, steady pace.", { min: 270, manual: true }) },
    pool: { n: "Pool", make: (W, T, dow, p) => it("bag", W === 5 ? "recovery" : "endurance", "Pool", null, "Swim at an easy steady pace.", { min: p.min || 30, manual: true }) },
    circuit: { n: "Weights circuit (Power in the speed week)", make: (W, T) => [null,
      it("bag", "endurance", "Weights circuit", T(90, 60, 13), "5 rounds: 4–5 moves × 4 reps each, then rest. Light dumbbells 3–5 kg or band."),
      it("strength", "strength", "Weights circuit", T(90, 90, 12), "4 rounds × 4 reps of 4–5 moves. Kettlebell 16–20 kg."),
      it("jumps", "power", "Power: jumps & throws", T(20, 40, 15), "Jumps with the band, kettlebell swings or snatches, 1.5 kg ball throws. Every rep as fast as you can."),
      it("strength", "strength", "Weights circuit", T(60, 120, 9), "2–3 rounds × 2–3 reps, heavy kettlebell."),
      it("bag", "recovery", "Weights circuit", T(90, 90, 9), "2 rounds, light."),
    ][W] },
    animal: { n: "Animal moves", make: (W, T) => [null,
      it("animal", "endurance", "Animal moves", T(60, 15, 15), "Slow, long flows."),
      it("animal", "strength", "Animal moves", T(30, 30, 15), "Holds: bear, crab, ape — hold the position."),
      it("animal", "speed", "Animal moves", T(20, 40, 15), "Fast. At least half on the legs: deer, horse, frog jumps."),
      it("animal", "mobility", "Animal moves", T(45, 15, 15), "Mobility only, no effort."),
      it("animal", "recovery", "Animal moves", T(45, 15, 10), "Easy flows."),
    ][W] },
    strength: { n: "Strength (gym)", make: (W, T, dow, p) => {
      const longDay = !!p.long && W === 1;
      const s = [null,
        longDay ? it("strength", "strength", "Strength: long day", [40, 120, 60], "5 sets × 5 exercises at 70 %: the three below + 2 of your choice.")
                : it("strength", "endurance", "Strength", T(40, 75, 30), "5 sets at 50 %."),
        it("strength", "strength", "Strength", T(40, 120, 30), "3 sets at 70 %."),
        it("strength", "speed", "Strength", T(30, 60, 25), "3 sets at 30–40 %, each set as fast as you can."),
        it("strength", "strength", "Strength: back-off", T(30, 180, 40), "Warm-up sets (rest ~1 min) → technical max × 1 (rest 3–4 min) → −10 % × 2 → −10 % × 3 (rest ~2 min)."),
        it("strength", "recovery", "Strength", T(40, 90, 30), "2–3 sets at 30–40 %, calm."),
      ][W];
      s.ex = (p.ex || []).slice(); s.pct = longDay ? [0.7] : PCT[W];
      return s; } },
    bag: { n: "Heavy bag", make: (W, T) => [null,
      it("bag", "endurance", "Heavy bag", T(180, 60, 10), "3-minute rounds, medium pace."),
      it("jumps", "power", "Heavy bag", T(20, 40, 10), "About 10 punches per round, each at full power."),
      it("speed", "speed", "Heavy bag", T(20, 40, 10), "As many fast, light punches as you can. Or shadow boxing with the band."),
      it("bag", "technique", "Heavy bag", T(120, 60, 10), "Technique only."),
      it("bag", "recovery", "Heavy bag", T(120, 60, 10), "Easy."),
    ][W] },
    lightbag: { n: "Light boxing", make: (W, T, dow, p) => it("bag", "recovery", "Light boxing", T(120, 60, p.min || 10), p.note || "Light, relaxed.") },
    steps: { n: "Boxing footwork", make: (W, T, dow) => W === 3 && dow === 1
      ? it("speed", "speed", "Reaction", T(10, 50, 10), "Instead of the footwork: tennis ball, slips, reaction to a signal.")
      : it("speed", "technique", "Boxing footwork", T(60, 30, 10), "Boxing steps, calm: step-drag (forward, back, sideways), L-step, pivot, switch step, cross step.") },
    reaction: { n: "Speed & reaction", make: (W, T) => it("speed", "speed", "Speed & reaction", W === 3 ? T(10, 50, 20) : T(20, 40, 20),
      "No gym tonight: agility ladder, tennis ball, shadow boxing with the band.") },
    legs: { n: "Legs outside", make: (W, T) => W === 5 ? null
      : it("jumps", "power", "Legs outside", T(40, 20, 20), "Leg swings, lunges, jumps onto the kerb, step-ups. Your choice how hard.") },
    stretch: { n: "Dynamic stretching", make: (W, T, dow, p) => it("stretch", "mobility", "Dynamic stretching", T(45, 15, p.min || 15), "Animal-style stretches and dynamic moves.") },
    custom: { n: "Own item", make: (W, T, dow, p) => it(TKEY[p.ty] || "bag", p.ty || "endurance", "My exercise", T(40, 20, 15), "") },
    custommin: { n: "Own item without a timer (walk, pool…)", make: (W, T, dow, p) => it(TKEY[p.ty] || "bag", p.ty || "endurance", "My activity", null, "", { min: 30, manual: true }) },
  };

  // Неделя по умолчанию — неделя Бориса. id пункта постоянный: по нему держится отметка ✓.
  const D = (kind, p) => ({ kind, p: p || {} });
  function defaultDay(dow) {
    const m = [D("warmup"), D("dribbling")], e = [D("warmup")];
    if (dow === 0 || dow === 3) m.push(D("walk"), D("pool", { min: 30 }));
    else if (dow === 1 || dow === 5) m.push(D("circuit"), D("animal"), D("pool", { min: 20 }));
    else m.push(D("strength", { ex: DAYEX[dow], long: dow === 6 }), D("pool", { min: 20 }));
    if (dow === 0 || dow === 3) e.push(D("lightbag", { min: 10 }), D("steps"), D("stretch", { min: 15 }), D("pool", { min: 30 }));
    else if (dow === 1) e.push(D("bag"), D("steps"), D("legs"), D("animal"), D("stretch", { min: 10 }), D("pool", { min: 35 }));
    else if (dow === 2) e.push(D("bag"), D("steps"), D("animal"), D("stretch", { min: 10 }), D("pool", { min: 35 }));
    else if (dow === 4 || dow === 6) e.push(D("lightbag", { min: 15, note: "No lunges, no sprints — legs were loaded this morning." }), D("stretch", { min: 15 }), D("pool", { min: 35 }));
    else e.push(D("reaction"), D("animal"), D("stretch", { min: 10 }), D("pool", { min: 35 }));
    m.forEach((x, i) => { x.id = "m" + i; }); e.forEach((x, i) => { x.id = "e" + i; });
    return { m, e };
  }
  // Свой день: wt_tpl = {dow: {m: [...], e: [...]}}; o — что человек поменял (название, тип, подсказка, числа).
  function template(dow) {
    const u = ls.get("wt_tpl", {})[dow];
    return u && Array.isArray(u.m) && Array.isArray(u.e) ? JSON.parse(JSON.stringify(u)) : defaultDay(dow);
  }
  function saveTemplate(dow, t) {
    const all = ls.get("wt_tpl", {});
    if (t === null) delete all[dow]; else all[dow] = t;
    ls.set("wt_tpl", all);
  }
  const isCustom = (dow) => !!ls.get("wt_tpl", {})[dow];
  function applyO(y, o, W) {
    if (!o) return y;
    if (o.title) y.title = o.title;
    if (o.note) y.note = o.note;
    if (o.ty && TYPES[o.ty]) y.ty = o.ty;
    if (Array.isArray(o.tm) && y.tm) { y.tm = [o.tm[0], o.tm[1], shorter(o.tm[2], W)]; y.min = y.tm[2]; }
    if (o.min && !y.tm) y.min = o.min;
    return y;
  }
  // День программы: dow 0 = воскресенье … 6 = суббота; W — вид недели цикла.
  function day(dow, W) {
    const T = (w, r, t) => [w, r, shorter(t, W)], t = template(dow), out = { m: [], e: [] };
    for (const part of ["m", "e"]) for (const x of t[part]) {
      const K = KINDS[x.kind]; if (!K) continue;
      const y = K.make(W, T, dow, x.p || {}); if (!y) continue;
      applyO(y, x.o, W); y.id = y.slot = x.id; y.kind = x.kind; y.part = part;
      out[part].push(y);
    }
    return out;
  }
  // Упражнения: встроенные + свои (wt_ex = {id: {n, eq}}).
  const allEx = () => Object.assign({}, EX, ls.get("wt_ex", {}));

  // ---------- когда менять нагрузку (19.12.2026, по предложению GPT, правила утвердил Борис) ----------
  // Утренняя проверка: wt_check = {дата: {sleep, pulse, pain}} — «да» = плохо спал / пульс выше обычного / тянет или болит.
  // Порог «выше обычного» человек решает сам: числа программа не подбирает.
  const checkOf = (key) => ls.get("wt_check", {})[key] || null;
  function setCheck(key, c) { const all = ls.get("wt_check", {}); if (c) all[key] = c; else delete all[key]; ls.set("wt_check", all); }
  const bad = (c) => !!(c && (c.sleep || c.pulse || c.pain));
  // Почему день облегчён: свой ответ утром, либо раньше на этой неделе было два облегчённых дня подряд.
  function lightReason(date) {
    const key = ymd(date), c = checkOf(key);
    if (bad(c)) return { why: ["sleep", "pulse", "pain"].filter((k) => c[k]) };
    const sun = noon(date); sun.setDate(sun.getDate() - sun.getDay());
    let prev = false;
    for (let d = new Date(sun); ymd(d) < key; d.setDate(d.getDate() + 1)) {
      const b = bad(checkOf(ymd(d)));
      if (b && prev) return { why: ["week"] };
      prev = b;
    }
    return null;
  }
  // План на дату: пункты с постоянным id (slot) — по нему ставится отметка. Облегчённый день идёт как «Лёгкая» неделя.
  function plan(date) {
    const st = state(date);
    if (!st || st.before) return null;
    const light = lightReason(date), c = checkOf(ymd(date));
    const p = day(date.getDay(), light ? 5 : st.week);
    if (c && c.pain) for (const x of [...p.m, ...p.e]) if (x.ty === "power" || x.ty === "speed") x.warn = true;
    return { st, light, m: p.m, e: p.e, all: [...p.m, ...p.e] };
  }
  // Подход на технический максимум в неделю «Максимальная сила»: wt_tops = {упражнение: [{d, ok, ap}]}, ap — прибавка уже сделана.
  const topsOf = () => ls.get("wt_tops", {});
  function setTop(ex, key, ok) {
    const all = topsOf(), xs = (all[ex] || []).filter((x) => x.d !== key);
    if (ok !== null) xs.push({ d: key, ok }); xs.sort((a, b) => (a.d < b.d ? -1 : 1));
    all[ex] = xs; ls.set("wt_tops", all);
  }
  // Подсказки по весам на цикл [from, to]: чисто — +2,5 кг; не вышло два цикла подряд — вес стоит, искать помеху.
  function cycleAdvice(from, to, prevFrom) {
    const out = [], all = topsOf();
    for (const [ex, xs] of Object.entries(all)) {
      const cur = xs.filter((x) => x.d >= from && x.d <= to), last = cur[cur.length - 1];
      if (!last) continue;
      if (last.ok) out.push({ ex, kind: "add", done: !!last.ap, d: last.d });
      else {
        const prev = xs.filter((x) => x.d >= prevFrom && x.d < from), pl = prev[prev.length - 1];
        out.push({ ex, kind: pl && !pl.ok ? "stuck" : "stay" });
      }
    }
    return out;
  }
  function applyAdd(ex, key) {
    const w = ls.get("wt_weights", {}), cur = tmOf(ex);
    if (!cur) return;
    w[ex] = w[ex] || {}; w[ex].tm = cur + 2.5; ls.set("wt_weights", w);
    const all = topsOf(); for (const x of all[ex] || []) if (x.d === key) x.ap = true; ls.set("wt_tops", all);
  }
  // Отметки пунктов программы: множество «дата|slot» из журнала wt_log (поле p).
  function doneSet() {
    const s = new Set();
    for (const x of ls.get("wt_log", [])) if (x.p) s.add(x.d + "|" + x.p);
    return s;
  }
  // Итог по датам: сколько пунктов сделано, пропущено (день прошёл), впереди; по типам нагрузки.
  function summary(dates) {
    const done = doneSet(), today = ymd(new Date()), r = { done: 0, missed: 0, ahead: 0, min: 0, light: 0, byType: {}, days: [] };
    for (const d of dates) {
      const p = plan(d); if (!p) continue;
      if (p.light && ymd(d) <= today) r.light++;
      const key = ymd(d), past = key < today, row = { d, key, m: [], e: [], light: p.light };
      for (const x of p.all) {
        const ok = done.has(key + "|" + x.slot), stt = ok ? "done" : past ? "missed" : "ahead";
        r[stt]++; if (ok) r.min += x.min;
        const t = r.byType[x.ty] = r.byType[x.ty] || { done: 0, missed: 0, ahead: 0 }; t[stt]++;
        row[x.part].push({ x, stt });
      }
      r.days.push(row);
    }
    return r;
  }
  // Отрезки таймера «работа / отдых» на total минут (оператор 28.12.2026: перед стартом видеть, сколько подходов).
  // Одно место для таймера (app.js строит по ним дорожку) и для программы: последняя работа может выйти короче.
  function slots(work, rest, total) {
    const out = [], end = total * 60;
    let t = 0;
    while (t < end - 0.5) {
      const w1 = Math.min(end, t + work); out.push({ kind: "work", t0: t, t1: w1 }); t = w1;
      if (t >= end - 0.5) break;
      const r1 = Math.min(end, t + rest); out.push({ kind: "rest", t0: t, t1: r1 }); t = r1;
    }
    return out;
  }
  // «подходов: 12 (последний 20 с)» — последний указывается, только если он короче работы.
  function setsText(work, rest, total) {
    const L = window.L || ((s, v) => s);
    const w = slots(work, rest, total).filter((z) => z.kind === "work"), z = w[w.length - 1];
    const last = z ? Math.round(z.t1 - z.t0) : 0;
    return L("sets: {n}", { n: w.length }) + (z && last < work - 0.5 ? L(" (last {s} s)", { s: last }) : "");
  }
  // Период дня: неделя цикла и лёгкий день — одной строкой для программы и таймера.
  function periodText(date) {
    const L = window.L || ((s, v) => s), p = plan(date);
    if (!p) return "";
    const W = WEEKS[p.st.week - 1];
    return L("Cycle {c} · week {w} of {t}: {n}", { c: p.st.cycle, w: p.st.pos, t: p.st.len, n: L(W.n) }) + (p.light ? " · 🌿 " + L("Light day") : "");
  }
  // Ссылка на таймер с числами пункта; p — место пункта в дне, по нему таймер ставит отметку.
  function href(x) {
    if (!x.tm) return null;
    const L = window.L || ((s) => s);
    return `${x.k}.html?w=${x.tm[0]}&r=${x.tm[1]}&t=${x.tm[2]}&p=${x.slot || ""}&n=${encodeURIComponent(L(x.title) + " · " + L(TYPES[x.ty].n) + ". " + L(x.note))}`;
  }
  // Вес на сегодня из технического максимума, округлённый до 2,5 кг.
  function weightFor(exId, pct) {
    const tm = tmOf(exId);
    if (!tm) return null;
    return pct.map((p) => Math.round(tm * p / 2.5) * 2.5);
  }
  // Сколько раз каждый ключ стоит в программе на неделе (без разминки) — для плана на главной.
  function weekCounts(sunday) {
    const c = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday.getTime() + i * DAY), s = state(d);
      if (!s || s.before) continue;
      const p = day(d.getDay(), s.week);
      for (const x of [...p.m, ...p.e]) if (x.k !== "warmup") c[x.k] = (c[x.k] || 0) + 1;
    }
    return c;
  }

  window.PROG = { weeksOf, DEFAULT_WEEKS, ls, ymd, tmOf, DEFAULT_TM, plan, doneSet, summary, DAY, parse, state, day, href, weightFor, weekCounts, WEEKS, TYPES, EX, DAYEX,
                  KINDS, template, saveTemplate, defaultDay, isCustom, allEx, PCT,
                  checkOf, setCheck, lightReason, topsOf, setTop, cycleAdvice, applyAdd, noon, slots, setsText, periodText,
                  active: () => !!(ls.get("wt_prog", null) || {}).start };
})();
