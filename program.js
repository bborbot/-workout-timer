// Программа Бориса (19.12.2026): цикл из 5 недель, неделя с воскресенья, ввод по циклам (этап 1–3).
// Хранится в телефоне: wt_prog = {start:"ГГГГ-ММ-ДД", hold:N}; веса — wt_weights (weights.js).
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
  const STAGES = ["", "Stage 1 of 3: mornings only", "Stage 2 of 3: + weights, animal moves, three evenings", "Stage 3 of 3: full program"];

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
    // Оператор 19.12.2026: с первого дня полная программа (утро и вечер), этапы не применяются —
    // что не сделано, видно по отметкам. Ветки stage 1–2 в day() оставлены на случай возврата.
    return { start: st.start, wi, cycle, week, pos, len, weeks, stage: 3, dow: date.getDay() };
  }

  const it = (k, ty, title, tm, note, extra) => Object.assign({ k, ty, title, tm, min: tm ? tm[2] : 0, note: note || "" }, extra || {});
  const shorter = (x, week) => (week === 5 ? Math.max(5, Math.round(x * 2 / 3)) : x);

  // День программы: dow 0 = воскресенье … 6 = суббота.
  function day(dow, week, stage) {
    const W = week, m = [], e = [], LIGHT = W === 5;
    const T = (w, r, t) => [w, r, shorter(t, W)];
    const warm = () => it("warmup", "warmup", "Warm-up", [60, 20, 8], "3–4 moves: joint circles, rope flow, stick or nothing, squats, dynamic stretch.");
    const pool = (min) => it("bag", LIGHT ? "recovery" : "endurance", "Pool", null, "Swim at an easy steady pace.", { min, manual: true });

    // ---------- утро ----------
    m.push(warm());
    const reactDrib = W === 3 && (dow === 1 || dow === 5) ? " Part of it: reaction drills with the ball (react to a signal, change hands)." : "";
    const DRIB = [null,
      it("animal", "endurance", "Basketball dribbling", T(180, 30, 20), "Non-stop, medium pace, 3-minute stretches."),
      it("animal", "strength", "Basketball dribbling", T(60, 30, 20), "1.5 kg ball: low and slow, max 5 min in a row; then the normal ball."),
      it("animal", "speed", "Basketball dribbling", T(30, 30, 20), "Normal ball: 30 s as fast as you can / 30 s easy." + reactDrib),
      it("animal", "technique", "Basketball dribbling", T(120, 30, 20), "Technique, calm: hitting the ball cleanly."),
      it("animal", "recovery", "Basketball dribbling", T(120, 20, 20), "Calm, for pleasure."),
    ];
    m.push(DRIB[W]);
    if (dow === 0 || dow === 3) {
      m.push(it("bag", "endurance", "Long walk", null, "4–5 hours, steady pace.", { min: 270, manual: true }));
      m.push(pool(30));
    } else if (dow === 1 || dow === 5) {
      if (stage >= 2) {
        const CIRC = [null,
          it("bag", "endurance", "Weights circuit", T(90, 60, 13), "5 rounds: 4–5 moves × 4 reps each, then rest. Light dumbbells 3–5 kg or band."),
          it("strength", "strength", "Weights circuit", T(90, 90, 12), "4 rounds × 4 reps of 4–5 moves. Kettlebell 16–20 kg."),
          it("jumps", "power", "Power: jumps & throws", T(20, 40, 15), "Jumps with the band, kettlebell swings or snatches, 1.5 kg ball throws. Every rep as fast as you can."),
          it("strength", "strength", "Weights circuit", T(60, 120, 9), "2–3 rounds × 2–3 reps, heavy kettlebell."),
          it("bag", "recovery", "Weights circuit", T(90, 90, 9), "2 rounds, light."),
        ];
        m.push(CIRC[W]);
        m.push(animalOf(W, T));
      }
      m.push(pool(20));
    } else {   // вт, чт, сб — силовая в зале
      const sat = dow === 6, marSat = sat && W === 1;
      const ST = [null,
        marSat ? it("strength", "strength", "Strength: long day", [40, 120, 60], (stage === 1 ? "4" : "5") + " sets × 5 exercises at 70 %: the three below + 2 of your choice.")
               : it("strength", "endurance", "Strength", T(40, 75, 30), "5 sets at 50 %."),
        it("strength", "strength", "Strength", T(40, 120, 30), "3 sets at 70 %."),
        it("strength", "speed", "Strength", T(30, 60, 25), "3 sets at 30–40 %, each set as fast as you can."),
        it("strength", "strength", "Strength: back-off", T(30, 180, 40), "Warm-up sets (rest ~1 min) → technical max × 1 (rest 3–4 min) → −10 % × 2 → −10 % × 3 (rest ~2 min)."),
        it("strength", "recovery", "Strength", T(40, 90, 30), "2–3 sets at 30–40 %, calm."),
      ];
      const s = ST[W]; s.ex = DAYEX[dow]; s.pct = marSat ? [0.7] : PCT[W];
      m.push(s);
      m.push(pool(20));
    }

    // ---------- вечер ----------
    const steps = () => W === 3 && dow === 1
      ? it("speed", "speed", "Reaction", T(10, 50, 10), "Instead of the footwork: tennis ball, slips, reaction to a signal.")
      : it("speed", "technique", "Boxing footwork", T(60, 30, 10), "Boxing steps, calm: step-drag (forward, back, sideways), L-step, pivot, switch step, cross step.");
    const bagW = () => [null,
      it("bag", "endurance", "Heavy bag", T(180, 60, 10), "3-minute rounds, medium pace."),
      it("jumps", "power", "Heavy bag", T(20, 40, 10), "About 10 punches per round, each at full power."),
      it("speed", "speed", "Heavy bag", T(20, 40, 10), "As many fast, light punches as you can. Or shadow boxing with the band."),
      it("bag", "technique", "Heavy bag", T(120, 60, 10), "Technique only."),
      it("bag", "recovery", "Heavy bag", T(120, 60, 10), "Easy."),
    ][W];
    const lightBag = (min, note) => it("bag", "recovery", "Light boxing", T(120, 60, min), note);
    const stretch = (min) => it("stretch", "mobility", "Dynamic stretching", T(45, 15, min || 15), "Animal-style stretches and dynamic moves.");
    const reaction = () => it("speed", "speed", "Speed & reaction", W === 3 ? T(10, 50, 20) : T(20, 40, 20),
      "No gym tonight: agility ladder, tennis ball, shadow boxing with the band.");
    const epool = () => pool(35);

    if (stage === 2 && (dow === 1 || dow === 3 || dow === 5)) {
      e.push(warm());
      if (dow === 5) e.push(reaction()); else { e.push(dow === 3 ? lightBag(10, "Light, relaxed.") : bagW()); e.push(steps()); }
      e.push(stretch());
    } else if (stage === 3) {
      e.push(warm());
      if (dow === 0 || dow === 3) {
        e.push(lightBag(10, "Light, relaxed.")); e.push(steps()); e.push(stretch()); e.push(pool(30));
      } else if (dow === 1) {
        e.push(bagW()); e.push(steps());
        if (!LIGHT) e.push(it("jumps", "power", "Legs outside", T(40, 20, 20), "Leg swings, lunges, jumps onto the kerb, step-ups. Your choice how hard."));
        e.push(animalOf(W, T)); e.push(stretch(10)); e.push(epool());
      } else if (dow === 2) {
        e.push(bagW()); e.push(steps()); e.push(animalOf(W, T)); e.push(stretch(10)); e.push(epool());
      } else if (dow === 4 || dow === 6) {
        e.push(lightBag(15, "No lunges, no sprints — legs were loaded this morning.")); e.push(stretch()); e.push(epool());
      } else if (dow === 5) {
        e.push(reaction()); e.push(animalOf(W, T)); e.push(stretch(10)); e.push(epool());
      }
    }
    return { m, e };
  }
  function animalOf(W, T) {
    return [null,
      it("animal", "endurance", "Animal moves", T(60, 15, 15), "Slow, long flows."),
      it("animal", "strength", "Animal moves", T(30, 30, 15), "Holds: bear, crab, ape — hold the position."),
      it("animal", "speed", "Animal moves", T(20, 40, 15), "Fast. At least half on the legs: deer, horse, frog jumps."),
      it("animal", "mobility", "Animal moves", T(45, 15, 15), "Mobility only, no effort."),
      it("animal", "recovery", "Animal moves", T(45, 15, 10), "Easy flows."),
    ][W];
  }

  // План на дату: пункты с местом в дне (slot: m0, m1 … e0 …) — по нему ставится отметка.
  function plan(date) {
    const st = state(date);
    if (!st || st.before) return null;
    const p = day(date.getDay(), st.week, st.stage);
    p.m.forEach((x, i) => { x.slot = "m" + i; }); p.e.forEach((x, i) => { x.slot = "e" + i; });
    return { st, m: p.m, e: p.e, all: [...p.m, ...p.e] };
  }
  // Отметки пунктов программы: множество «дата|slot» из журнала wt_log (поле p).
  function doneSet() {
    const s = new Set();
    for (const x of ls.get("wt_log", [])) if (x.p) s.add(x.d + "|" + x.p);
    return s;
  }
  // Итог по датам: сколько пунктов сделано, пропущено (день прошёл), впереди; по типам нагрузки.
  function summary(dates) {
    const done = doneSet(), today = ymd(new Date()), r = { done: 0, missed: 0, ahead: 0, min: 0, byType: {}, days: [] };
    for (const d of dates) {
      const p = plan(d); if (!p) continue;
      const key = ymd(d), past = key < today, row = { d, key, m: [], e: [] };
      for (const x of p.all) {
        const ok = done.has(key + "|" + x.slot), stt = ok ? "done" : past ? "missed" : "ahead";
        r[stt]++; if (ok) r.min += x.min;
        const t = r.byType[x.ty] = r.byType[x.ty] || { done: 0, missed: 0, ahead: 0 }; t[stt]++;
        row[x.slot[0]].push({ x, stt });
      }
      r.days.push(row);
    }
    return r;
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
      const p = day(d.getDay(), s.week, s.stage);
      for (const x of [...p.m, ...p.e]) if (x.k !== "warmup") c[x.k] = (c[x.k] || 0) + 1;
    }
    return c;
  }

  window.PROG = { weeksOf, DEFAULT_WEEKS, ls, ymd, tmOf, DEFAULT_TM, plan, doneSet, summary, DAY, parse, state, day, href, weightFor, weekCounts, WEEKS, STAGES, TYPES, EX, DAYEX,
                  active: () => !!(ls.get("wt_prog", null) || {}).start };
})();
