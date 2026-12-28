// Два языка (оператор 19.12.2026): английский — исходный, русский — по словарю.
// Выбор хранится в телефоне (wt_lang). Текст страниц переводится по точному совпадению узла
// (пробелы схлопываются); составные строки в коде идут через L("…", {n: …}).
// Длинные тексты подсказок — в двух вариантах на странице (.l-en / .l-ru), показ по <html lang>.
"use strict";
(function () {
  const RU = {
    // ---------- общее ----------
    "Workouts": "Тренировки", "Warm-up": "Разминка", "Power": "Взрыв", "Speed & Reaction": "Скорость и реакция",
    "Endurance": "Выносливость", "Coordination / Balance": "Координация / баланс", "Strength": "Сила", "Stretching": "Растяжка",
    "Speed": "Скорость", "Coord / Balance": "Координация", "Coordination": "Координация", "Technique": "Техника",
    "Mobility": "Подвижность", "Recovery": "Восстановление",
    "← all workouts": "← все тренировки", "← my program": "← моя программа", "← back to the timer": "← к таймеру",
    "Back to the timer": "К таймеру", "Back": "Назад", "← back": "← назад", "Done": "Готово", "kg": "кг",
    "This is the author’s personal view, not sports or medical advice.": "Это личный взгляд автора, а не спортивный или медицинский совет.",
    "If you have health problems or injuries, or the workouts are for a child, ask a doctor or a coach first.":
      "При проблемах со здоровьем, травмах или если тренировки для ребёнка — сначала спросите врача или тренера.",
    "This is the author’s personal view, not sports or medical advice. If you have health problems or injuries, or the workouts are for a child, ask a doctor or a coach first.":
      "Это личный взгляд автора, а не спортивный или медицинский совет. При проблемах со здоровьем, травмах или если тренировки для ребёнка — сначала спросите врача или тренера.",
    // ---------- главная ----------
    "📋 My program · 🏋 weights": "📋 Моя программа · 🏋 веса", "📖 What each workout means": "📖 Что значит каждая тренировка",
    "How recommendations, plan and marks work": "Как устроены рекомендации, план и отметки",
    "Recommended per week for a healthy adult (based on WHO guidance: 150–300 min of moderate or 75–150 min of vigorous activity, strength at least 2 days). Set your own weekly plan under each workout, or make a weekly schedule — then the plan is counted from it. A workout played in the app is marked automatically with its minutes; tap":
      "Рекомендации на неделю для здорового взрослого (по ВОЗ: 150–300 мин умеренной или 75–150 мин интенсивной нагрузки, силовые не меньше 2 дней). Задайте свой план под каждой тренировкой или составьте расписание — тогда план считается по нему. Тренировка, сыгранная в приложении, отмечается сама с минутами; нажмите",
    "if you trained without the app. At the start of a new week you will see how last week went. Marks are stored on this phone only.":
      "если тренировались без приложения. В начале новой недели вы увидите, как прошла прошлая. Отметки хранятся только в этом телефоне.",
    "before each workout · 5–10 min": "перед каждой тренировкой · 5–10 мин", "done today": "сделано сегодня",
    "My plan:": "Мой план:", "less": "меньше", "more": "больше", "📖 How to do it": "📖 Как делать",
    "1–2× a week · 15–20 min": "1–2 раза в неделю · 15–20 мин", "1× a week · 10–15 min": "1 раз в неделю · 10–15 мин",
    "2–3× a week · 20–40 min": "2–3 раза в неделю · 20–40 мин", "2× a week · 15–20 min": "2 раза в неделю · 15–20 мин",
    "2–3× a week, not on consecutive days · 30–45 min": "2–3 раза в неделю, не подряд · 30–45 мин",
    "2–3× a week or after each workout · 10–20 min": "2–3 раза в неделю или после каждой тренировки · 10–20 мин",
    "previous week": "прошлая неделя", "This week": "Эта неделя", "next week": "следующая неделя", "Last week": "Прошлая неделя",
    "Tap a coloured mark to remove it. Several workouts a day are fine, e.g. Warm-up → Strength → Stretching.":
      "Нажмите на цветную отметку, чтобы убрать её. Несколько тренировок в день — нормально, например Разминка → Сила → Растяжка.",
    "Install:": "Установка:",
    "iPhone — open this page in Safari, Share → Add to Home Screen. Android — open in Chrome, menu ⋮ → Install app (or Add to Home screen). Use this one “Workouts” icon: on iPhone, marks made in Safari and in the home-screen icon are kept separately. In each workout, tap “Save music for offline use” once.":
      "iPhone — откройте страницу в Safari, «Поделиться» → «На экран „Домой“». Android — в Chrome, меню ⋮ → «Установить приложение». Пользуйтесь одним значком «Workouts»: на iPhone отметки в Safari и в значке хранятся раздельно. В каждой тренировке один раз нажмите «Сохранить музыку для работы без сети».",
    "Music and licenses": "Музыка и лицензии", "Today": "Сегодня", "Morning": "Утро", "Day": "День", "Evening": "Вечер",
    "Rest day.": "День отдыха.", "rest": "отдых", "📋 program": "📋 программа", "🗓 schedule": "🗓 расписание",
    "🗓 make one": "🗓 составить", "open": "открыть", "My program": "Моя программа", "OK": "OK",
    "no goal": "без цели", "—": "—",
    // ---------- программа ----------
    "previous day": "предыдущий день", "next day": "следующий день",
    "Tap a coloured type label to see what it means and the tempo. “Start” opens the timer with the numbers of this item; the item is marked ✓ when played. Items without a timer: tap “Mark done”. An item not marked by the end of its day is ✗ missed; if you did it but forgot to mark it, open that day and tap “Mark as done”.":
      "Нажмите на цветную пометку типа — увидите, что она значит и в каком темпе работать. «Старт» открывает таймер с числами этого пункта; после проигрыша пункт отмечается ✓. Пункты без таймера — кнопка «Сделано». Пункт без отметки к концу дня — ✗ пропущен; если сделали, но забыли отметить, откройте тот день и нажмите «Отметить сделанным».",
    "🏋 Weights and technical max": "🏋 Веса и технический максимум", "Program settings": "Настройки программы",
    "Cycle start (a Sunday):": "Начало цикла (воскресенье):", "Save start date": "Сохранить дату начала",
    "Reset all timers to default numbers": "Вернуть всем таймерам числа по умолчанию", "Stop the program": "Остановить программу",
    "Start the program": "Начать программу", "Start": "Старт", "Over my own audio": "Поверх своего звука", "Voice: prepare, start, stop, finish": "Голос: приготовиться, старт, стоп, финиш",
    "Signals only, no music: your music, podcast or lesson keeps playing. Start it first, then Start here.": "Только сигналы, без музыки: ваша музыка, подкаст или урок продолжают играть. Сначала включите их, потом Старт здесь.", "Done without the timer": "Сделано без таймера",
    "Remove the mark": "Снять отметку", "Mark as done": "Отметить сделанным", "Mark done": "Сделано", "✓ done": "✓ сделано", "✗ missed": "✗ пропущено",
    "Before the start of the program.": "До начала программы.", "Minutes:": "Минуты:",
    "Remove the mark of this item?": "Снять отметку с этого пункта?", "This date is not a Sunday. Save anyway?": "Это не воскресенье. Всё равно сохранить?",
    "Reset work / rest / total of every timer to the default numbers? Your marks and weights stay.":
      "Вернуть работу / отдых / общее время всех таймеров к числам по умолчанию? Отметки и веса останутся.",
    "Stop the program? Marks and weights stay.": "Остановить программу? Отметки и веса останутся.",
    // недели
    "Marathon": "Марафон", "Back-off": "Back-off", "Strength base": "Силовая база", "Max strength": "Максимальная сила", "Light": "Лёгкая",
    "Volume. Strength days: 5 sets at 50 %. Saturday: long day, 5 exercises × 5 sets at 70 %.": "Объём. Силовые дни: 5 подходов по 50 %. Суббота — длинный день: 5 упражнений × 5 подходов по 70 %.",
    "3 sets of 8–10 reps at 70 % of your technical max: muscle and strength endurance, the base for heavy weights.": "3 подхода по 8–10 повторов на 70 % технического максимума: мышцы и силовая выносливость, база для больших весов.",
    "Speed endurance: 30–40 % of the technical max, every set as fast as you can.": "Скоростная выносливость: 30–40 % технического максимума, каждый подход как можно быстрее.",
    "Back-off sets: warm-up sets → technical max × 1 → −10 % × 2 → −10 % × 3. The hardest week.": "Подходы back-off: разминочные → технический максимум × 1 → −10 % × 2 → −10 % × 3. Самая тяжёлая неделя.",
    "Recovery: 30–40 %, calm pace; everything about a third shorter, no outdoor legs.": "Восстановление: 30–40 %, спокойный темп; всё примерно на треть короче, без ног на улице.",
    // типы нагрузки
    "Raise the pulse, loosen the joints. Easy to moderate tempo, almost no rest — only to switch moves.": "Поднять пульс, размять суставы. Лёгкий или средний темп, отдыха почти нет — только перейти к следующему движению.",
    "Keep working a long time without stopping. Steady tempo: you could still say a short phrase. Short, incomplete rest.": "Работать долго без остановки. Ровный темп: можно сказать короткую фразу. Отдых короткий, неполный.",
    "Heavy load, few reps, clean technique. Controlled tempo, long full rest between sets.": "Большой вес, мало повторений, чистая техника. Подконтрольный темп, долгий полный отдых между подходами.",
    "Explosive: every rep as fast and strong as you can. Full rest; stop the set when the speed drops.": "Взрывная работа: каждое повторение как можно быстрее и сильнее. Полный отдых; заканчивайте подход, когда скорость падает.",
    "Speed and reaction: fast with a light load or none. Short bursts at top speed, then rest.": "Скорость и реакция: быстро, с лёгким весом или без. Короткие отрезки на максимальной скорости, потом отдых.",
    "Control of the body in unusual moves and balance. Slow and controlled first, faster only when clean.": "Управление телом в непривычных движениях и равновесие. Сначала медленно и подконтрольно, быстрее — только когда чисто.",
    "Learning the skill. Calm tempo, quality over speed; stop before you get sloppy.": "Освоение навыка. Спокойный темп, качество важнее скорости; остановитесь до того, как станет небрежно.",
    "Range of motion: dynamic stretching. Slow, breathe, never into pain.": "Амплитуда движений: динамическая растяжка. Медленно, дышать, никогда не через боль.",
    "Easy work to recover. You should finish fresher than you started.": "Лёгкая работа для восстановления. Закончить надо свежее, чем начали.",
    // упражнения
    "Deadlift": "Становая тяга", "Overhead press": "Армейский жим", "Pull-up": "Подтягивания", "Leg press": "Жим ногами",
    "Hip thrust": "Ягодичный мост в станке", "Leg curl": "Бицепс бедра в станке", "Calf raise on a step": "Икры на ступеньке",
    "Forearms & fingers": "Предплечья и пальцы", "Bench press": "Жим лёжа", "Row to the waist": "Тяга к поясу", "Hack squat": "Хак-присед",
    "Kettlebell (circuits)": "Гиря (круги)", "Dumbbells (circuits)": "Гантели (круги)", "Band (circuits)": "Резинка (круги)",
    "barbell": "штанга", "body + weight": "своё тело + вес", "machine": "станок", "body / dumbbell": "своё тело / гантель",
    "dumbbells": "гантели", "barbell / machine": "штанга / станок", "kettlebell": "гиря", "band: no number, by thickness": "резинка: без числа, по толщине",
    // пункты программы
    "Basketball dribbling": "Баскетбольный дриблинг", "Long walk": "Длинная прогулка", "Pool": "Бассейн", "Weights circuit": "Круг с весом",
    "Power: jumps & throws": "Взрыв: прыжки и броски", "Strength: long day": "Сила: длинный день", "Strength: back-off": "Сила: back-off",
    "Reaction": "Реакция", "Speed & reaction": "Скорость и реакция", "{w} kg": "{w} кг", "Boxing footwork": "Работа ног в боксе", "Heavy bag": "Груша", "Light boxing": "Лёгкий бокс",
    "Dynamic stretching": "Динамическая растяжка", "Legs outside": "Ноги на улице", "Animal moves": "Animal moves",
    "3–4 moves: joint circles, rope flow, stick or nothing, squats, dynamic stretch.": "3–4 движения: вращения в суставах, rope flow, палка или без всего, приседания, динамическая растяжка.",
    "Swim at an easy steady pace.": "Плавать в лёгком ровном темпе.",
    "Non-stop, medium pace, 3-minute stretches.": "Без остановки, средний темп, отрезки по 3 минуты.",
    "1.5 kg ball: low and slow, max 5 min in a row; then the normal ball.": "Мяч 1,5 кг: низко и медленно, не больше 5 мин подряд; потом обычный мяч.",
    "Normal ball: 30 s as fast as you can / 30 s easy.": "Обычный мяч: 30 с как можно быстрее / 30 с спокойно.",
    "Normal ball: 30 s as fast as you can / 30 s easy. Part of it: reaction drills with the ball (react to a signal, change hands).": "Обычный мяч: 30 с как можно быстрее / 30 с спокойно. Часть времени — реакция с мячом (на сигнал, смена рук).",
    "Technique, calm: hitting the ball cleanly.": "Техника, спокойно: чисто попадать по мячу.", "Calm, for pleasure.": "Спокойно, для удовольствия.",
    "4–5 hours, steady pace.": "4–5 часов, ровный темп.",
    "5 rounds: 4–5 moves × 4 reps each, then rest. Light dumbbells 3–5 kg or band.": "5 кругов: 4–5 движений × 4 повтора, потом отдых. Лёгкие гантели 3–5 кг или резинка.",
    "4 rounds × 4 reps of 4–5 moves. Kettlebell 16–20 kg.": "4 круга × 4 повтора из 4–5 движений. Гиря 16–20 кг.",
    "Jumps with the band, kettlebell swings or snatches, 1.5 kg ball throws. Every rep as fast as you can.": "Прыжки с резинкой, махи или рывки гири, броски мяча 1,5 кг. Каждое повторение как можно быстрее.",
    "2–3 rounds × 2–3 reps, heavy kettlebell.": "2–3 круга × 2–3 повтора, тяжёлая гиря.", "2 rounds, light.": "2 круга, легко.",
    "5 sets × 5 exercises at 70 %: the three below + 2 of your choice.": "5 подходов × 5 упражнений по 70 %: три ниже + 2 на выбор.",
    "5 sets at 50 %.": "5 подходов по 50 %.", "3 sets at 70 %.": "3 подхода по 70 %.",
    "3 sets at 30–40 %, each set as fast as you can.": "3 подхода по 30–40 %, каждый как можно быстрее.",
    "Warm-up sets (rest ~1 min) → technical max × 1 (rest 3–4 min) → −10 % × 2 → −10 % × 3 (rest ~2 min).": "Разминочные подходы (отдых ~1 мин) → технический максимум × 1 (отдых 3–4 мин) → −10 % × 2 → −10 % × 3 (отдых ~2 мин).",
    "2–3 sets at 30–40 %, calm.": "2–3 подхода по 30–40 %, спокойно.",
    "Instead of the footwork: tennis ball, slips, reaction to a signal.": "Вместо шагов: теннисный мяч, уклоны, реакция на сигнал.",
    "Boxing steps, calm: step-drag (forward, back, sideways), L-step, pivot, switch step, cross step.": "Шаги в боксе, спокойно: шаг с подтягиванием (вперёд, назад, в стороны), L-шаг, разворот (пивот), смена стойки, перекрёстный шаг.",
    "3-minute rounds, medium pace.": "Раунды по 3 минуты, средний темп.", "About 10 punches per round, each at full power.": "Около 10 ударов за раунд, каждый в полную силу.",
    "As many fast, light punches as you can. Or shadow boxing with the band.": "Как можно больше быстрых лёгких ударов. Или бой с тенью с резинкой.",
    "Technique only.": "Только техника.", "Easy.": "Легко.", "Light, relaxed.": "Легко, расслабленно.",
    "No lunges, no sprints — legs were loaded this morning.": "Без выпадов и рывков — ноги нагружены утром.",
    "Animal-style stretches and dynamic moves.": "Растяжка в стиле animal moves и динамические движения.",
    "No gym tonight: agility ladder, tennis ball, shadow boxing with the band.": "Вечером зала нет: лестница на полу, теннисный мяч, бой с тенью с резинкой.",
    "Leg swings, lunges, jumps onto the kerb, step-ups. Your choice how hard.": "Махи ногами, выпады, запрыгивания на бордюр, степ. Нагрузку выбираете сами.",
    "Slow, long flows.": "Медленные длинные связки.", "Holds: bear, crab, ape — hold the position.": "Удержания: медведь, краб, обезьяна — держать позу.",
    "Fast. At least half on the legs: deer, horse, frog jumps.": "Быстро. Хотя бы половина — на ноги: олень, лошадь, лягушачьи прыжки.",
    "Mobility only, no effort.": "Только подвижность, без усилия.", "Easy flows.": "Лёгкие связки.",
    // свой день
    "Change": "Изменить", "+ Add": "+ Добавить", "Change this day": "Изменить этот день", "Change this day (already changed)": "Изменить этот день (уже изменён)",
    "Changing: {d} (every week)": "Меняю: {d} (каждую неделю)",
    "Changes apply to this weekday in every week. The week of the cycle still sets how hard each item is. Empty fields keep the program’s text and numbers.":
      "Изменения действуют на этот день недели каждую неделю. Насколько тяжело — по-прежнему задаёт неделя цикла. Пустые поля — текст и числа программы.",
    "Return this day to the default": "Вернуть этот день по умолчанию", "Finish changing": "Закончить изменения",
    "Name": "Название", "Type of load": "Тип нагрузки", "What to do": "Что делать", "Work, s": "Работа, с", "Rest, s": "Отдых, с",
    "Total, min": "Всего, мин", "Minutes": "Минуты", "Exercises": "Упражнения", "New exercise": "Новое упражнение", "name": "название",
    "Equipment": "Снаряд", "barbell, machine, dumbbells…": "штанга, станок, гантели…", "Save": "Сохранить",
    "Back to the program’s text and numbers": "Вернуть текст и числа программы", "Cancel": "Отмена", "not in this week": "не в эту неделю",
    "Return this day to the default program?": "Вернуть этот день к программе по умолчанию?",
    "Remove this item from every {d}?": "Убрать этот пункт — {d}, каждую неделю?",
    "Return the whole week to the default program": "Вернуть всю неделю к программе по умолчанию",
    "Return the whole week to the default program? Your own exercises and weights stay.": "Вернуть всю неделю к программе по умолчанию? Свои упражнения и веса останутся.",
    "Weights circuit (Power in the speed week)": "Круг с весом (в скоростную неделю — взрыв)", "Strength (gym)": "Силовая (зал)",
    "Own item": "Свой пункт", "Own item without a timer (walk, pool…)": "Свой пункт без таймера (прогулка, бассейн…)",
    "My exercise": "Моё упражнение", "My activity": "Моё занятие",
    // когда менять нагрузку
    "Morning check": "Утренняя проверка", "Slept badly?": "Плохо спал?", "Morning pulse above your usual?": "Пульс утром выше вашего обычного?",
    "Something pulls or hurts (joint, tendon)?": "Где-то тянет или болит (сустав, сухожилие)?",
    "Answer before the first workout. Any “yes” makes the day light.": "Ответьте до первой тренировки. Любое «да» делает день лёгким.",
    "No": "Нет", "Yes": "Да", "all fine": "всё в порядке", "slept badly": "плохо спал", "pulse above usual": "пульс выше обычного",
    "something hurts": "что-то болит", "two lightened days in a row this week": "на этой неделе два лёгких дня подряд",
    "Light day": "Лёгкий день", "Everything as in the Light week.": "Всё как в лёгкую неделю.",
    "Something hurts: skip or replace this today.": "Что-то болит: сегодня пропустите или замените.",
    "Technical max clean?": "Тех. максимум чисто?", "clean": "чисто", "not": "нет",
    "Missed two weeks in a row — change, remove or keep?": "Пропущено две недели подряд — заменить, убрать или оставить?",
    "Light days: {n}": "Лёгких дней: {n}", "Light days in the cycle: {n}": "Лёгких дней за цикл: {n}",
    "Weights for the next cycle": "Веса на следующий цикл",
    "technical max was clean — +2.5 kg next cycle.": "технический максимум чисто — в следующем цикле +2,5 кг.", "added": "прибавлено",
    "two cycles without a clean technical max — the weight stays; look at what gets in the way (sleep, technique, other load).":
      "два цикла без чистого технического максимума — вес остаётся; посмотрите, что мешает (сон, техника, остальная нагрузка).",
    "technical max was not clean — the weight stays.": "технический максимум не чисто — вес остаётся.",
    // ---------- веса ----------
    "Weights": "Веса", "Technical max": "Технический максимум",
    "— the heaviest weight you can lift with clean technique a few times. The program counts today’s weights from it.":
      "— самый большой вес, который вы чисто поднимаете несколько раз. От него программа считает вес на день.",
    "Log": "Записать",
    "— the weight you actually worked with today. Barbell weights include the bar. Weight step 2.5 kg.":
      "— вес, с которым вы реально работали сегодня. Вес штанги — вместе с грифом. Шаг веса 2,5 кг.",
    "Bar": "Гриф", "Backup": "Резервная копия", "Tech max": "Тех. максимум", "no entries yet": "записей пока нет",
    "Everything (marks, weights, program, schedule) lives on this phone only. Save a copy to Files now and then: if the app is removed, it can be restored.":
      "Всё (отметки, веса, программа, расписание) хранится только в этом телефоне. Время от времени сохраняйте копию в «Файлы»: если приложение удалится, всё можно восстановить.",
    "Save a copy": "Сохранить копию", "Restore from a copy": "Восстановить из копии", "Restored.": "Восстановлено.",
    "This file is not a workouts copy.": "Этот файл — не копия тренировок.",
    // ---------- расписание ----------
    "Weekly schedule": "Расписание на неделю",
    "Pick a day, then tap the workouts for the morning, the day or the evening. The schedule repeats every week; your weekly plan is counted from it. Stored on this phone only.":
      "Выберите день и нажмите тренировки на утро, день или вечер. Расписание повторяется каждую неделю, план недели считается по нему. Хранится только в этом телефоне.",
    "Use example week": "Взять пример недели", "Clear schedule": "Очистить расписание",
    "Replace your schedule with the example week?": "Заменить ваше расписание примером?", "Clear the whole weekly schedule?": "Очистить всё расписание?",
    "Sun": "Вс", "Mon": "Пн", "Tue": "Вт", "Wed": "Ср", "Thu": "Чт", "Fri": "Пт", "Sat": "Сб",
    "Sunday": "Воскресенье", "Monday": "Понедельник", "Tuesday": "Вторник", "Wednesday": "Среда", "Thursday": "Четверг", "Friday": "Пятница", "Saturday": "Суббота",
    // ---------- таймер ----------
    "Work": "Работа", "Parts": "Части", "Rest": "Отдых", "Total": "Всего", "Save workout to Files": "Сохранить тренировку в «Файлы»",
    "Save music for offline use": "Сохранить музыку для работы без сети", "My music": "Моя музыка",
    "Your own songs (MP3, M4A) from Files. Stored on this phone only.": "Ваши песни (MP3, M4A) из «Файлов». Хранятся только в этом телефоне.",
    "+ My tracks for work": "+ Мои треки для работы", "Remove my work tracks": "Убрать мои треки для работы",
    "+ My tracks for rest": "+ Мои треки для отдыха", "Remove my rest tracks": "Убрать мои треки для отдыха",
    "Before each change: beep-beep-beep (3-2-1), then a long tone: high — work, low — rest. Work can be split into parts (e.g. 10 + 10 + 10 s): a short click marks each new part, the music goes on. Built-in music: Kevin MacLeod,":
      "Перед каждой сменой: бип-бип-бип (3-2-1), потом длинный сигнал: высокий — работа, низкий — отдых. Работу можно разделить на части (например 10 + 10 + 10 с): короткий щелчок отмечает новую часть, музыка идёт дальше. Встроенная музыка: Kevin MacLeod,",
    "track list": "список треков", "Pause": "Пауза", "Resume": "Продолжить", "Again": "Ещё раз",
    "Done! Marked for today ✓": "Готово! Отмечено на сегодня ✓", "Get ready": "Приготовиться", "WORK": "РАБОТА",
    "Music saved — works offline ✓": "Музыка сохранена — работает без сети ✓", "Could not save — internet needed": "Не удалось сохранить — нужен интернет",
    "built-in music": "встроенная музыка", "Remove my tracks and use built-in music?": "Убрать мои треки и играть встроенную музыку?",
    // ---------- подсказки ----------
    "All workouts explained": "Что значит каждая тренировка", "Full description and the author’s preferences →": "Полное описание и предпочтения автора →",
    "Open the timer": "Открыть таймер", "Music": "Музыка",
    // ---------- составные (L с подстановкой) ----------
    "{a} · today": "{a} · сегодня", "Cycle {c} · week {w} of {t}: {n}": "Цикл {c} · неделя {w} из {t}: {n}",
    "Weeks of the cycle": "Недели цикла", "+ Add a week": "+ Добавить неделю", "Default: 5 weeks": "По умолчанию: 5 недель",
    "The cycle repeats in this order. Any week type can be used several times. Changing the list shifts where you are in the cycle.":
      "Цикл повторяется в этом порядке. Любой вид недели можно ставить несколько раз. Изменение списка сдвигает текущее место в цикле.",
    "Return the default cycle of 5 weeks?": "Вернуть цикл по умолчанию из 5 недель?", "up": "выше", "down": "ниже", "remove": "убрать",
    "A cycle of weeks starting on Sunday {d}. By default 5 weeks: Marathon → Strength base → Speed → Max strength → Light, then again; you can change the weeks in the program settings. Mornings and evenings from the first day; every item is marked ✓ done or ✗ missed.":
      "Цикл недель с воскресенья {d}. По умолчанию 5 недель: Марафон → Силовая база → Скорость → Максимальная сила → Лёгкая, потом снова; недели можно поменять в настройках программы. Утро и вечер с первого дня; каждый пункт отмечается ✓ сделано или ✗ пропущено.",
    "Cycle {c} · week {w}: {n}": "Цикл {c} · неделя {w}: {n}", "Cycle {c}": "Цикл {c}",
    "The program starts on {d}.": "Программа начинается {d}.", "{n} min": "{n} мин", "work {w} s · rest {r} s": "работа {w} с · отдых {r} с",
    "{d} done · {m} missed": "сделано {d} · пропущено {m}", " · {a} ahead": " · впереди {a}", " · {p} % of the past days": " · {p} % прошедших дней",
    " · {h} h": " · {h} ч", "{a}: {d} of {n}": "{a}: {d} из {n}", "Week {a} – {b}": "Неделя {a} – {b}", "{n} ahead": "впереди {n}",
    "Cycle: {d} done · {m} missed": "Цикл: сделано {d} · пропущено {m}",
    "A 5-week cycle starting on Sunday {d}: Marathon → Strength → Speed → Back-off → Light, then again. Mornings and evenings from the first day; every item is marked ✓ done or ✗ missed.":
      "Цикл из 5 недель с воскресенья {d}: Марафон → Сила → Скорость → Back-off → Лёгкая, потом снова. Утро и вечер с первого дня; каждый пункт отмечается ✓ сделано или ✗ пропущено.",
    "Today · {d}": "Сегодня · {d}", "My program · starts {d}": "Моя программа · начало {d}", "Tomorrow · {d}: {l}": "Завтра · {d}: {l}",
    "Today · no schedule yet": "Сегодня · расписания пока нет",
    "{n}× a week": "{n} раз в неделю", " · from program": " · по программе", " · from schedule": " · по расписанию",
    " · {n} min this week": " · {n} мин за неделю", "Workouts: {t} · {m} min · plan met: {a} of {b}": "Тренировок: {t} · {m} мин · план выполнен: {a} из {b}",
    "Remove “{n}” on {d}?": "Убрать «{n}» за {d}?", "{n} today. Minutes (leave empty if unknown):": "{n} сегодня. Минуты (пусто, если не знаете):",
    "Last week · {a} – {b}": "Прошлая неделя · {a} – {b}", "Plan met: {a} of {b} · {t} workouts · {m} min": "План выполнен: {a} из {b} · {t} тренировок · {m} мин",
    "{n} of {p}": "{n} из {p}",
    "{a} · part {k}/{n}": "{a} · часть {k}/{n}", "{a} · round {r}": "{a} · раунд {r}", "left {t}": "осталось {t}", "≈ {n} rounds": "≈ {n} раундов",
    "Preparing… {p}%": "Готовлю… {p}%", "Saving music… {a}/{b}": "Сохраняю музыку… {a}/{b}", "my tracks: {n}": "мои треки: {n}", "Part {n}": "Часть {n}",
    "Error: {e}": "Ошибка: {e}", "Could not save tracks: {e}": "Не удалось сохранить треки: {e}",
    "Restore {n} items from {f}? Current data on this phone will be replaced.": "Восстановить {n} записей из {f}? Текущие данные в телефоне заменятся.",
    // ---------- прогноз (26.12.2026) ----------
    "📈 Forecast: weight and figure": "📈 Прогноз: вес и фигура", "Forecast": "Прогноз",
    "An estimate, not a promise.": "Оценка, а не обещание.",
    "The numbers come from standard formulas and your own weighings. Real results depend on food, sleep and health. Before losing a lot of weight, see a doctor and have blood tests.":
      "Цифры — из общепринятых формул и ваших взвешиваний. Настоящий результат зависит от еды, сна и здоровья. Прежде чем сильно худеть, сходите к врачу и сдайте анализы.",
    "About you": "О вас", "Sex": "Пол", "male": "мужской", "female": "женский", "Age": "Возраст", "years": "лет",
    "Height": "Рост", "cm": "см", "Waist at the navel, morning": "Талия на уровне пупка, утром", "Food per day": "Еда в день",
    "kcal": "ккал", "Goal weight": "Цель по весу", "Weight": "Вес", "Today, in the morning": "Сегодня утром", "Mode": "Режим",
    "Walking only": "Только ходьба", "Strength only": "Только силовые", "Stretching only": "Только растяжка", "Full program": "Вся программа",
    "now": "сейчас", "goal": "цель", "Weight forecast": "Прогноз веса", "fat": "жир", "waist, cm": "талия, см", "{m} mo": "{m} мес.",
    "kg · months from today · the band is the corridor · dots are your weighings": "кг · месяцы от сегодня · полоса — коридор · точки — ваши взвешивания",
    "No weighings yet: enter today’s weight to start.": "Взвешиваний пока нет: введите сегодняшний вес.",
    "{h} h a week": "{h} ч в неделю", "not in your program: a typical amount": "в программе нет: взято обычное количество", "done in the last {n} days (marks ✓ and +)": "сделано за последние {n} дн. (отметки ✓ и +)", "by the plan of your program: less than a week of marks": "по плану программы: отметок меньше недели",
    "Fill in age, height, food per day and today’s weight.": "Заполните возраст, рост, еду в день и сегодняшний вес.",
    "Corrected by your weighings: {n} days, trend {t} kg a week.": "Подстроено по вашим взвешиваниям: {n} дн., тренд {t} кг в неделю.",
    "Your weighings correct only the full program: {n} days, trend {t} kg a week.": "Взвешивания подстраивают только всю программу: {n} дн., тренд {t} кг в неделю.",
    "Estimate by formulas.": "Оценка по формулам.",
    "To correct it by your weight: {n} more morning weighings.": "Чтобы подстроить по вашему весу, нужно ещё утренних взвешиваний: {n}.",
    "To correct it by your weight: {n} more days of weighings.": "Чтобы подстроить по вашему весу, нужно ещё дней взвешиваний: {n}.",
    "A scheme, not a photo: middle of the corridor, food {k} kcal a day.": "Схема, не фото: середина коридора, еда {k} ккал в день.",
    "Goal {g} kg: not within 2 years at this food.": "Цель {g} кг: за 2 года при такой еде не достигается.",
    "Goal {g} kg: from {a} months, or later than 2 years.": "Цель {g} кг: от {a} мес. или позже 2 лет.",
    "Goal {g} kg: in {a}–{c} months.": "Цель {g} кг: через {a}–{c} мес.",
    "All modes, kg": "Все режимы, кг", "At the same food: {k} kcal a day.": "При той же еде: {k} ккал в день.",
    "How it is counted": "Как считается", "Spending:": "Расход:", "Corridor:": "Коридор:", "Your own numbers:": "Ваши цифры:", "Fat and waist:": "Жир и талия:",
    "resting metabolism by age, height and weight (Mifflin–St Jeor) × 1.2 for everyday life, plus the workouts you actually did in the last 4 weeks (marks ✓ and +), by their type and minutes; with less than a week of marks — the plan of your program. Every day the difference “food minus spending” changes the weight and is split between fat and muscle: the less fat is left, the more muscle is lost; strength work holds the muscle.":
      "обмен в покое по возрасту, росту и весу (Миффлин — Сан Жеор) × 1,2 на обычную жизнь, плюс тренировки, которые вы на самом деле сделали за последние 4 недели (отметки ✓ и +), по их типу и минутам; если отметок меньше недели — по плану программы. Каждый день разница «еда минус расход» меняет вес и делится между жиром и мышцами: чем меньше осталось жира, тем больше теряется мышц; силовые мышцы берегут.",
    "formulas overstate what workouts burn, and the body adapts (more appetite, less movement outside workouts). The lower edge counts 60 % of the workout burn, the upper edge 40 % and 300 kcal a day more food than planned; while losing weight, the metabolism slows by about 20 kcal a day per kg lost.":
      "формулы завышают, сколько сжигают тренировки, а тело подстраивается (больше аппетит, меньше движения вне тренировок). Нижний край считает 60 % сжигания на тренировках, верхний — 40 % и на 300 ккал в день больше еды, чем в плане; при похудении обмен замедляется примерно на 20 ккал в день на каждый сброшенный кг.",
    "weigh yourself in the morning at least 3–4 times a week. After 3 weeks with at least 6 weighings the full program is corrected by your real trend: the forecast becomes yours, not a textbook’s.":
      "взвешивайтесь утром хотя бы 3–4 раза в неделю. Через 3 недели и хотя бы 6 взвешиваний вся программа подстраивается по вашему настоящему тренду: прогноз становится вашим, а не из учебника.",
    "fat share from the waist (relative fat mass, RFM); the waist in the forecast is counted back from the fat share. The figure is a scheme, not a photo.":
      "доля жира — по талии (относительная жировая масса, RFM); талия в прогнозе считается обратно из доли жира. Фигура — схема, а не фото.",
    // подходы перед стартом (28.12.2026)
    "sets: {n}": "подходов: {n}", " (last {s} s)": " (последний {s} с)", "timer {t} min": "таймер {t} мин",
  };
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  let lang = null;
  try { lang = localStorage.getItem("wt_lang"); } catch (e) {}
  if (lang !== "ru" && lang !== "en") lang = (navigator.language || "").toLowerCase().startsWith("ru") ? "ru" : "en";
  document.documentElement.lang = lang;

  function L(s, v) {
    let r = lang === "ru" && RU[s] !== undefined ? RU[s] : s;
    if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m));
    return r;
  }
  function trNode(n) {
    if (n.nodeType === 3) {
      const t = norm(n.nodeValue);
      // Перевод, равный оригиналу (Animal moves, Back-off, OK), не трогать: иначе наблюдатель
      // видит изменение и переписывает узел по кругу — 19.12 так повисла страница на телефоне.
      if (t && RU[t] !== undefined && RU[t] !== t) {
        const lead = n.nodeValue.match(/^\s*/)[0], tail = n.nodeValue.match(/\s*$/)[0];
        n.nodeValue = lead + RU[t] + tail;
      }
    } else if (n.nodeType === 1) {
      if (n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
      for (const a of ["placeholder", "aria-label", "title"]) {
        const v = n.getAttribute && n.getAttribute(a);
        if (v && RU[norm(v)] !== undefined && RU[norm(v)] !== norm(v)) n.setAttribute(a, RU[norm(v)]);
      }
      for (const c of n.childNodes) trNode(c);
    }
  }
  function toggle() {
    const b = document.createElement("button");
    b.className = "langbtn"; b.textContent = lang === "ru" ? "EN" : "RU";
    b.setAttribute("aria-label", lang === "ru" ? "Switch to English" : "Переключить на русский");
    b.addEventListener("click", () => { try { localStorage.setItem("wt_lang", lang === "ru" ? "en" : "ru"); } catch (e) {} location.reload(); });
    document.body.appendChild(b);
  }
  function start() {
    toggle();
    if (lang !== "ru") return;
    if (RU[norm(document.title)]) document.title = RU[norm(document.title)];
    trNode(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === "characterData") trNode(m.target);
        else for (const n of m.addedNodes) trNode(n);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.L = L; window.LANG = lang;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
