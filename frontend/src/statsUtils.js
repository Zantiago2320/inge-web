// Cálculos de la vista "Estadísticas". Las fechas son textos "2026-12-22", como los envía la API.

export function addDays(value, amount) {
  // Se calcula en UTC para que un cambio de horario no altere la fecha.
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

/** Racha actual y más larga de días con registro. Si hoy falta, la actual se cuenta desde ayer. */
export function registrationStreaks(entries, today) {
  const dates = new Set(entries.map((entry) => entry.entryDate).filter((date) => date <= today));
  const loggedToday = dates.has(today);
  let current = 0;
  let day = loggedToday ? today : addDays(today, -1);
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
  return { current, best, loggedToday };
}

/** El backend solo envía los días con registro; aquí se completan los demás como vacíos. */
export function fillDays({ from, to, daily }) {
  const byDate = new Map(daily.map((point) => [point.date, point]));
  const days = [];
  for (let date = from; date <= to; date = addDays(date, 1)) {
    const point = byDate.get(date);
    days.push({ date, sleep: point?.sleepHours ?? null, water: point?.waterGlasses ?? null });
  }
  return days;
}

/** Días por estado de ánimo dentro del período, del más frecuente al menos frecuente. */
export function countMoods(entries, { from, to }) {
  const inPeriod = entries.filter((entry) => entry.entryDate >= from && entry.entryDate <= to);
  const counts = new Map();
  for (const { mood } of inPeriod) if (mood) counts.set(mood, (counts.get(mood) || 0) + 1);
  return {
    moods: [...counts].sort((a, b) => b[1] - a[1]),
    withoutMood: inPeriod.filter((entry) => !entry.mood).length
  };
}
