/** Fecha de hoy en el dispositivo, con el formato que usa la API: "2026-12-22". */
export function localDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function formatDate(value) {
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(`${value}T12:00:00`));
}
