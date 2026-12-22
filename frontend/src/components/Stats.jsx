import { useEffect, useState } from "react";
import { getSummary } from "../data.js";
import { moodIcon } from "../labels.js";
import { countMoods, fillDays, registrationStreaks } from "../statsUtils.js";
import { formatDays, formatGlasses, formatHours, formatNights } from "../utils.js";
import BarChart from "./BarChart.jsx";
import Icon from "./ui/Icon.jsx";
import { Card, CardTitle, PageHeader, StatTile } from "./ui/Layout.jsx";
import Segmented from "./ui/Segmented.jsx";
import { EmptyState, ErrorBanner, LoadingState } from "./ui/States.jsx";

const PERIODS = [["WEEK", "Semana"], ["MONTH", "Mes"]];

export default function Stats({ entries }) {
  const [period, setPeriod] = useState("WEEK");
  const [summary, setSummary] = useState(null);
  const [summaryError, setSummaryError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Si se cambia de período o de vista mientras carga, esa respuesta ya no sirve.
    let current = true;
    setSummaryError("");
    getSummary(period)
      .then((result) => { if (current) setSummary(result); })
      .catch((loadError) => {
        if (!current) return;
        setSummary(null);
        setSummaryError(loadError.message);
      });
    return () => { current = false; };
  }, [period, attempt]);

  const error = entries.error || summaryError;
  const busy = summary?.period !== period;

  function retry() {
    setAttempt((value) => value + 1);
    if (entries.error) entries.reload();
  }

  return (
    <div className="space-y-7">
      <PageHeader description="Tus rachas y promedios, solo como referencia personal." title="Estadísticas">
        <Segmented className="w-full sm:w-64" label="Período de las estadísticas" onChange={setPeriod} options={PERIODS} value={period} />
      </PageHeader>
      {error ? <ErrorBanner message={error} onRetry={retry} />
        : !entries.data || !summary ? <LoadingState label="Cargando tus estadísticas…" />
          : <div aria-busy={busy} className={`space-y-6 ${busy ? "opacity-60" : ""}`}><Results entries={entries.data} summary={summary} /></div>}
    </div>
  );
}

function Results({ entries, summary }) {
  const days = fillDays(summary);
  const hasEntries = summary.daysLogged > 0;

  return (
    <>
      <section>
        <h2 className="font-semibold text-forest-800">Últimos {days.length} días <span className="font-normal text-muted">· {formatRange(summary.from, summary.to)}</span></h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatTile icon="calendar" label="Días registrados" value={`${summary.daysLogged} de ${days.length}`} />
          <StatTile icon="moon" label="Sueño promedio" value={summary.avgSleepHours === null ? "—" : formatHours(summary.avgSleepHours)} />
          <StatTile icon="drop" label="Agua promedio" tone="lake" value={summary.avgWaterGlasses === null ? "—" : formatGlasses(summary.avgWaterGlasses)} />
          <StatTile icon="weights" label="Sesiones de ejercicio" tone="honey" value={summary.exerciseSessions} />
        </dl>
      </section>

      {hasEntries ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardTitle icon="moon">Horas de sueño</CardTitle>
            <p className="mt-3 text-sm leading-6 text-muted">
              <span aria-hidden="true" className="mr-1.5 inline-block h-2.5 w-4 rounded-sm bg-sage-200" />
              La franja clara marca de 7 a 9 horas, solo como referencia.
            </p>
            <BarChart band={{ from: 7, to: 9 }} barClass="fill-chart-sleep" formatValue={formatHours} minTop={10} name="Horas de sueño por día" points={days.map(({ date, sleep }) => ({ date, value: sleep }))} />
          </Card>
          <Card>
            <CardTitle icon="drop" tone="lake">Vasos de agua</CardTitle>
            <p className="mt-3 text-sm leading-6 text-muted">Lo que registraste cada día, sin una meta fija.</p>
            <BarChart barClass="fill-chart-water" formatValue={formatGlasses} minTop={4} name="Vasos de agua por día" points={days.map(({ date, water }) => ({ date, value: water }))} />
          </Card>
        </div>
      ) : <EmptyState icon="chart">Aún no hay registros en este período. Cuando guardes un día en Mi día, verás aquí tus gráficas.</EmptyState>}

      <div className={`grid gap-6 ${hasEntries ? "xl:grid-cols-2" : ""}`}>
        <Streaks entries={entries} summary={summary} />
        {hasEntries && <Moods entries={entries} summary={summary} />}
      </div>
      {hasEntries && <DataTable days={days} />}
    </>
  );
}

function Streaks({ entries, summary }) {
  // summary.to es "hoy" según el backend, así ambas rachas usan la misma fecha.
  const { current, best, loggedToday } = registrationStreaks(entries, summary.to);

  let note = "Las pausas también son parte del camino. Puedes retomar cuando quieras.";
  if (loggedToday) note = "Ya registraste el día de hoy. Gracias por hacer una pausa para ti.";
  else if (current > 0) note = "Hoy aún no tiene registro. Tu racha sigue contando hasta ayer; súmalo si te apetece.";

  return (
    <Card>
      <CardTitle icon="flame" tone="honey">Tus rachas</CardTitle>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-forest-700 p-5 text-ivory sm:col-span-2">
          <dt className="text-sm font-medium text-sage-100">Racha de registro actual</dt>
          <dd className="mt-1 text-4xl font-semibold tracking-tight">{formatDays(current)}</dd>
          <dd className="mt-1 text-sm text-sage-100">Días seguidos con registro</dd>
        </div>
        <Streak detail="Días seguidos con registro" label="Tu racha más larga" value={formatDays(best)} />
        <Streak detail="Noches seguidas de 7 a 9 horas" label="Racha de descanso" value={formatNights(summary.streak)} />
      </dl>
      <p className="mt-4 text-sm leading-6 text-muted">{note}</p>
    </Card>
  );
}

function Streak({ label, value, detail }) {
  return (
    <div className="rounded-2xl bg-sage-50 p-4">
      <dt className="text-sm font-medium text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-tight text-forest-800">{value}</dd>
      <dd className="mt-1 text-sm text-muted">{detail}</dd>
    </div>
  );
}

function Moods({ entries, summary }) {
  const { moods, withoutMood } = countMoods(entries, summary);
  let note = "";
  if (!moods.length) note = "En este período no indicaste tu ánimo. Es opcional.";
  else if (withoutMood) note = `${formatDays(withoutMood)} con registro sin ánimo indicado.`;

  return (
    <Card>
      <CardTitle icon="good">Cómo te sentiste</CardTitle>
      {moods.length > 0 && (
        <ul className="mt-6 space-y-5">
          {moods.map(([mood, count]) => (
            <li key={mood}>
              <p className="flex items-center gap-2 text-sm">
                <Icon className="size-5 text-sage-600" name={moodIcon(mood)} />
                <span className="min-w-0 wrap-anywhere">{mood}</span>
                <strong className="ml-auto shrink-0 font-semibold text-forest-800">{formatDays(count)}</strong>
              </p>
              <div className="mt-2 h-2.5 rounded-full bg-sage-100">
                <div className="h-full rounded-full bg-chart-sleep" style={{ width: `${(count / moods[0][1]) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="mt-5 text-sm leading-6 text-muted">{note}</p>}
    </Card>
  );
}

function DataTable({ days }) {
  return (
    <Card as="details">
      <summary className="py-2.5 font-semibold text-forest-800">Ver los datos en una tabla</summary>
      <table className="mt-4 w-full text-left text-sm tabular-nums">
        <thead className="text-muted">
          <tr><th className="py-2.5" scope="col">Día</th><th className="py-2.5" scope="col">Sueño</th><th className="py-2.5" scope="col">Agua</th></tr>
        </thead>
        <tbody className="divide-y divide-line">
          {[...days].reverse().map(({ date, sleep, water }) => (
            <tr key={date}>
              <th className="py-2.5 pr-2 font-normal" scope="row">{formatDay(date)}</th>
              <td className="py-2.5 pr-2">{sleep === null ? "Sin registro" : formatHours(sleep)}</td>
              <td className="py-2.5">{water === null ? "Sin registro" : formatGlasses(water)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function formatDay(value) {
  return new Intl.DateTimeFormat("es", { weekday: "short", day: "numeric", month: "short" })
    .format(new Date(`${value}T12:00:00`));
}

function formatRange(from, to) {
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long" })
    .formatRange(new Date(`${from}T12:00:00`), new Date(`${to}T12:00:00`));
}
