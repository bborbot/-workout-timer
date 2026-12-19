// Веса: технический максимум и журнал рабочих весов по упражнениям; копия всех данных в файл и обратно.
// wt_weights = {id: {tm: кг, log: [{d, kg}]}}, wt_bar = вес грифа.
"use strict";
const P = window.PROG, $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const W = () => P.ls.get("wt_weights", {});
const num = (v) => { const x = parseFloat(String(v).replace(",", ".")); return Number.isFinite(x) && x >= 0 && x < 1000 ? x : null; };

function render() {
  $("bar").value = P.ls.get("wt_bar", 20);
  const w = W();
  $("list").innerHTML = Object.entries(P.EX).map(([id, e]) => {
    const r = w[id] || {}, last = (r.log || []).slice(-3).reverse();
    const hist = last.length ? last.map((x) => `${x.d.slice(8)}.${x.d.slice(5, 7)}: <b>${x.kg} kg</b>`).join(" · ") : "no entries yet";
    return `<div class="slot" data-id="${id}"><h3>${esc(e.n)} <small class="note">${esc(e.eq)}</small></h3>
      <div class="row"><span class="lbl">Tech max</span><input class="kg tm" type="number" inputmode="decimal" step="0.5" value="${r.tm != null ? r.tm : ""}"><span class="note">kg</span></div>
      <div class="row"><span class="lbl">Today</span><input class="kg today" type="number" inputmode="decimal" step="0.5" placeholder="kg"><button class="add">Log</button></div>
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
    if (!confirm(`Restore ${keys.length} items from ${f.name}? Current data on this phone will be replaced.`)) return;
    for (const k of keys) localStorage.setItem(k, data[k]);
    alert("Restored."); render();
  } catch (err) { alert("This file is not a workouts copy."); }
  e.target.value = "";
});
render();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
