export function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDate(value) {
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(`${value}T12:00:00`));
}

const withUnit = (value, singular, plural) => `${value} ${value === 1 ? singular : plural}`;
export const formatHours = (value) => `${value} h`;
export const formatGlasses = (value) => withUnit(value, "vaso", "vasos");
export const formatDays = (value) => withUnit(value, "día", "días");
export const formatNights = (value) => withUnit(value, "noche", "noches");

/** Mensaje orientativo según el registro de hoy; vacío si hoy no hay registro. */
export function dailyFeedback(entries, today = localDate()) {
  const entry = entries.find((item) => item.entryDate === today);
  if (!entry) return "";
  if (entry.sleepHours < 6) {
    return "Dormiste menos de 6 horas. Si te es posible, priorizar el descanso puede ser un gesto amable contigo.";
  }
  if (entry.sleepHours >= 7 && entry.sleepHours <= 9) {
    return "Registraste entre 7 y 9 horas de sueño. Ojalá el descanso te haya sentado bien.";
  }
  return `Registraste ${formatGlasses(entry.waterGlasses)} de agua. Escucha tu sed y tu contexto; cada día puede ser distinto.`;
}

export function summarizeWeek(entries, referenceDate = new Date()) {
  const firstDay = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate() - 6);
  const from = localDate(firstDay);
  const to = localDate(referenceDate);
  const recent = entries.filter((entry) => entry.entryDate >= from && entry.entryDate <= to);
  const count = recent.length;
  return {
    count,
    averageSleep: count ? recent.reduce((sum, entry) => sum + entry.sleepHours, 0) / count : 0,
    averageWater: count ? recent.reduce((sum, entry) => sum + entry.waterGlasses, 0) / count : 0,
    entries: recent
  };
}

export function groupFoods(foods) {
  return foods.reduce((groups, food) => {
    const currentGroup = groups.get(food.foodGroup) || [];
    currentGroup.push(food);
    groups.set(food.foodGroup, currentGroup);
    return groups;
  }, new Map());
}
