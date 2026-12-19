// Веса: технический максимум и журнал рабочих весов по упражнениям; копия всех данных в файл и обратно.
// wt_weights = {id: {tm: кг, log: [{d, kg}]}}, wt_bar = вес грифа.
"use strict";
const P = window.PROG, $ = (id) => document.getElementById(id), L = window.L;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const W = () => P.ls.get("wt_weights", {});
const num = (v) => { const x = parseFloat(String(v).replace(",", ".")); return Number.isFinite(x) && x >= 0 && x < 1000 ? x : null; };

function render() {
  $("bar").value = P.ls.get("wt_bar", 20);
  const w = W();
  $("list").innerHTML = Object.entries(P.allEx()).map(([id, e]) => {
    const r = w[id] || {}, last = (r.log || []).slice(-3).reverse();
    const hist = last.length ? last.map((x) => `${x.d.slice(8)}.${x.d.slice(5, 7)}: <b>${window.LANG === "ru" ? String(x.kg).replace(".", ",") : x.kg} ${L("kg")}</b>`).join(" · ") : L("no entries yet");
    return `<div class="slot" data-id="${id}"><h3>${esc(L(e.n))} <small class="note">${esc(L(e.eq))}</small></h3>
      <div class="row"><span class="lbl">Tech max</span><input class="kg tm" type="number" inputmode="decimal" step="2.5" value="${P.tmOf(id) || ""}"><span class="note">kg</span></div>
      <div class="row"><span class="lbl">Today</span><input class="kg today" type="number" inputmode="decimal" step="2.5" placeholder="kg"><button class="add">Log</button></div>
      <p class="note">${hist}</p></div>`;
  }).join("");
}
$("list").addEventListener("change", (e) => {
  if (!e.target.classList.contains("tm")) return;
  const id = e.target.closest(".slot").dataset.id, w = W(), v = num(e.target.value);
  w[id] = w[id] || {}; if (v === null) delete w[id].tm; else w[id].tm = v;
  P.ls.set("wt_weights", w);
});
$("list").addEventListener("click", (e) => {
  if (!e.target.classList.contains("add")) return;
  const box = e.target.closest(".slot"), id = box.dataset.id, v = num(box.querySelector(".today").value);
  if (v === null) return;
  const w = W(); w[id] = w[id] || {}; w[id].log = w[id].log || [];
  w[id].log.push({ d: P.ymd(new Date()), kg: v }); P.ls.set("wt_weights", w); render();
});
$("bar").addEventListener("change", () => { const v = num($("bar").value); if (v !== null) P.ls.set("wt_bar", v); });

// Копия: все ключи wt_* (отметки, веса, программа, расписание, настройки таймеров).
$("export").addEventListener("click", async () => {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("wt_")) data[k] = localStorage.getItem(k); }
  const name = "workouts-backup-" + P.ymd(new Date()) + ".json";
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const file = new File([blob], name, { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click();
});
$("import").addEventListener("change", async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    const keys = Object.keys(data).filter((k) => k.startsWith("wt_") && typeof data[k] === "string");
    if (!keys.length) throw new Error("empty");
    if (!confirm(L("Restore {n} items from {f}? Current data on this phone will be replaced.", { n: keys.length, f: f.name }))) return;
    for (const k of keys) localStorage.setItem(k, data[k]);
    alert(L("Restored.")); render();
  } catch (err) { alert(L("This file is not a workouts copy.")); }
  e.target.value = "";
});
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
