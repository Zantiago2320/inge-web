// Vista "Estadísticas": rachas, promedios y gráficas del usuario autenticado.
import { friendlyError } from "./api.js";
import { createBarChart } from "./charts.js";
import { getSummary, listEntries } from "./entries.js";

const results = document.querySelector("#stats-results");
const details = document.querySelector("#stats-details");
const emptyMessage = document.querySelector("#stats-empty");
const errorBox = document.querySelector("#stats-error");
const periodButtons = document.querySelectorAll("[data-period]");

const updateSleepChart = createBarChart(document.querySelector("#sleep-chart"), {
  name: "Horas de sueño por día",
  seriesClass: "chart-bar-sleep",
  formatValue: formatHours,
  minTop: 10,
  band: { from: 7, to: 9 }
});
const updateWaterChart = createBarChart(document.querySelector("#water-chart"), {
  name: "Vasos de agua por día",
  seriesClass: "chart-bar-water",
  formatValue: formatGlasses,
  minTop: 4
});

let period = "WEEK";
let lastRequest = 0;

periodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    period = button.dataset.period;
    markPeriod();
    loadStats();
  });
});
document.querySelector("#stats-retry").addEventListener("click", loadStats);

/** Pide los datos actuales al backend y actualiza toda la vista. */
export async function loadStats() {
  const request = ++lastRequest;
  errorBox.classList.add("hidden");
  results.setAttribute("aria-busy", "true");
  let summary;
  let entries;
  try {
    [summary, entries] = await Promise.all([getSummary(period), listEntries()]);
  } catch (error) {
    if (request !== lastRequest) return;
    // Se oculta lo anterior: podría corresponder a otro período.
    results.classList.add("hidden");
    setText("#stats-error-text", friendlyError(error));
    errorBox.classList.remove("hidden");
    return;
  }
  // Si el usuario cambió de período o cerró sesión mientras cargaba, esta respuesta ya no sirve.
  if (request !== lastRequest) return;
  renderStreaks(summary, entries);
  renderSummary(summary, entries);
  results.removeAttribute("aria-busy");
  results.classList.remove("hidden");
}

/** Borra los datos de la pantalla al cerrar sesión. */
export function resetStats() {
  lastRequest++;
  period = "WEEK";
  markPeriod();
  results.classList.add("hidden");
  errorBox.classList.add("hidden");
  for (const id of ["#streak-current", "#streak-best", "#streak-sleep"]) setText(id, "—");
  setText("#streak-note", "");
  updateSleepChart([]);
  updateWaterChart([]);
  document.querySelector("#mood-list").replaceChildren();
  document.querySelector("#stats-table-body").replaceChildren();
}

function markPeriod() {
  periodButtons.forEach((button) => {
    const active = button.dataset.period === period;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function renderStreaks(summary, entries) {
  // summary.to es "hoy" según el backend, así ambas rachas usan la misma fecha.
  const today = summary.to;
  const dates = new Set(entries.map((entry) => entry.entryDate).filter((date) => date <= today));
  const { current, best } = registrationStreaks(dates, today);
  setText("#streak-current", formatDays(current));
  setText("#streak-best", formatDays(best));
  setText("#streak-sleep", formatNights(summary.streak));

  let note = "Las pausas también son parte del camino. Puedes retomar cuando quieras.";
  if (dates.has(today)) note = "Ya registraste el día de hoy. Gracias por hacer una pausa para ti.";
  else if (current > 0) note = "Hoy aún no tiene registro. Tu racha sigue contando hasta ayer; súmalo si te apetece.";
  setText("#streak-note", note);
}

/** Racha actual y más larga de días con registro. Si hoy falta, la actual se cuenta desde ayer. */
function registrationStreaks(dates, today) {
  let current = 0;
  let day = dates.has(today) ? today : addDays(today, -1);
  while (dates.has(day)) {
    current++;
    day = addDays(day, -1);
  }

  let best = 0;
  let run = 0;
  let previous = null;
  for (const date of [...dates].sort()) {
    run = previous && addDays(previous, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    previous = date;
  }
  return { current, best };
}

function renderSummary(summary, entries) {
  // El backend solo envía los días con registro; aquí se completan los demás como vacíos.
  const byDate = new Map(summary.daily.map((point) => [point.date, point]));
  const days = [];
  for (let date = summary.from; date <= summary.to; date = addDays(date, 1)) {
    const point = byDate.get(date);
    days.push({ date, sleep: point?.sleepHours ?? null, water: point?.waterGlasses ?? null });
  }

  setText("#stats-range", `Últimos ${days.length} días: ${formatRange(summary.from, summary.to)}`);
  setText("#stat-days", `${summary.daysLogged} de ${days.length}`);
  setText("#stat-sleep", summary.avgSleepHours === null ? "—" : formatHours(summary.avgSleepHours));
  setText("#stat-water", summary.avgWaterGlasses === null ? "—" : formatGlasses(summary.avgWaterGlasses));
  setText("#stat-exercise", summary.exerciseSessions);

  const hasEntries = summary.daysLogged > 0;
  emptyMessage.classList.toggle("hidden", hasEntries);
  details.classList.toggle("hidden", !hasEntries);
  updateSleepChart(days.map(({ date, sleep }) => ({ date, value: sleep })));
  updateWaterChart(days.map(({ date, water }) => ({ date, value: water })));
  renderMoods(entries.filter((entry) => entry.entryDate >= summary.from && entry.entryDate <= summary.to));
  renderTable(days);
}

function renderMoods(entries) {
  const counts = new Map();
  for (const { mood } of entries) if (mood) counts.set(mood, (counts.get(mood) || 0) + 1);
  const moods = [...counts].sort((a, b) => b[1] - a[1]);
  const highest = moods[0]?.[1];
  document.querySelector("#mood-list").replaceChildren(...moods.map(([mood, count]) => {
    const row = document.createElement("li");
    row.className = "mood-row";
    const track = document.createElement("span");
    track.className = "mood-track";
    const bar = document.createElement("span");
    bar.className = "mood-bar";
    bar.style.width = `${(count / highest) * 100}%`;
    track.append(bar);
    row.append(textElement("span", mood), track, textElement("strong", formatDays(count)));
    return row;
  }));

  const withoutMood = entries.filter((entry) => !entry.mood).length;
  let note = "";
  if (!moods.length) note = "En este período no indicaste tu ánimo. Es opcional.";
  else if (withoutMood) note = `${formatDays(withoutMood)} con registro sin ánimo indicado.`;
  setText("#mood-note", note);
}

function renderTable(days) {
  document.querySelector("#stats-table-body").replaceChildren(...[...days].reverse().map(({ date, sleep, water }) => {
    const row = document.createElement("tr");
    const heading = textElement("th", formatDate(date, { weekday: "short", day: "numeric", month: "short" }));
    heading.scope = "row";
    row.append(
      heading,
      textElement("td", sleep === null ? "Sin registro" : formatHours(sleep)),
      textElement("td", water === null ? "Sin registro" : formatGlasses(water))
    );
    return row;
  }));
}

function addDays(value, amount) {
  // Se calcula en UTC para que un cambio de horario no altere la fecha.
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function formatDate(value, options) {
  return new Intl.DateTimeFormat("es", options).format(new Date(`${value}T12:00:00`));
}

function formatRange(from, to) {
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long" })
    .formatRange(new Date(`${from}T12:00:00`), new Date(`${to}T12:00:00`));
}

function formatHours(value) { return `${value} h`; }
function formatGlasses(value) { return `${value} ${value === 1 ? "vaso" : "vasos"}`; }
function formatDays(value) { return `${value} ${value === 1 ? "día" : "días"}`; }
function formatNights(value) { return `${value} ${value === 1 ? "noche" : "noches"}`; }

function setText(selector, text) {
  document.querySelector(selector).textContent = text;
}

function textElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}
