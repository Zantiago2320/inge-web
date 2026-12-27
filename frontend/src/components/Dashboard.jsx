import { addDays } from "../statsUtils.js";
import { foodGroupStyle } from "../labels.js";
import { formatDate, formatDays, formatGlasses, formatHours, localDate, summarizeWeek } from "../utils.js";
import { DailyFeedback, EntrySummary } from "./EntryDetails.jsx";
import Button from "./ui/Button.jsx";
import Icon from "./ui/Icon.jsx";
import { Card, CardTitle, IconBadge, PageHeader, StatTile } from "./ui/Layout.jsx";
import { EmptyState, ResourceView } from "./ui/States.jsx";

export default function Dashboard({ user, entries, suggestions, onNavigate }) {
  return (
    <div className="space-y-7">
      <PageHeader description="Un registro honesto vale más que uno perfecto." title={`Hola, ${user.name || "qué bueno verte"}.`}>
        <p className="flex items-center gap-2 rounded-full bg-sage-100 px-4 py-2 text-sm font-medium text-forest-800">
          <Icon className="size-4.5 text-sage-600" name="calendar" />
          {new Intl.DateTimeFormat("es", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}
        </p>
      </PageHeader>
      <ResourceView label="Cargando tu resumen semanal…" resource={entries}>
        {entries.data && <Overview entries={entries.data} onNavigate={onNavigate} suggestions={suggestions} />}
      </ResourceView>
    </div>
  );
}

function Overview({ entries, onNavigate, suggestions }) {
  const summary = summarizeWeek(entries);
  const today = localDate();
  const loggedToday = entries.some((entry) => entry.entryDate === today);
  const latest = entries.slice(0, 3);

  return (
    <>
      <div className="grid gap-6 rounded-3xl bg-forest-700 p-6 text-ivory shadow-card sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{loggedToday ? "Ya registraste tu día" : "¿Cómo va tu día?"}</h2>
          <p className="mt-2 max-w-lg leading-7 text-sage-100">
            {loggedToday ? "Gracias por hacer una pausa para ti. Puedes volver a editarlo cuando quieras." : "Toma un momento para anotar tu descanso, tu agua y cómo te sientes."}
          </p>
          <button className="mt-5 min-h-12 rounded-full bg-ivory px-6 text-sm font-semibold text-forest-800 transition-colors hover:bg-sage-100" onClick={() => onNavigate("entries")} type="button">
            {loggedToday ? "Ver mi día" : "Registrar mi día"}
          </button>
        </div>
        <WeekStrip entries={entries} today={today} />
      </div>
      <DailyFeedback entries={entries} />
      <SuggestionsPanel resource={suggestions} />
      <dl className="grid gap-4 sm:grid-cols-3">
        <StatTile detail="Últimos siete días" icon="calendar" label="Registros esta semana" value={formatDays(summary.count)} />
        <StatTile detail="Según tus registros" icon="moon" label="Sueño promedio" value={summary.count ? formatHours(summary.averageSleep.toFixed(1)) : "—"} />
        <StatTile detail="Una referencia personal, no una meta" icon="drop" label="Agua promedio" tone="lake" value={summary.count ? formatGlasses(Number(summary.averageWater.toFixed(1))) : "—"} />
      </dl>
      <Card className="space-y-5">
        <CardTitle aside={<Button className="max-sm:px-4" onClick={() => onNavigate("history")} variant="soft">Ver historial</Button>} icon="history">Actividad reciente</CardTitle>
        {latest.length === 0 ? <EmptyState icon="day">Tus registros aparecerán aquí. Puedes empezar por hoy, sin presiones.</EmptyState> : (
          <ul className="divide-y divide-line">
            {latest.map((entry) => (
              <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 first:pt-0 last:pb-0" key={entry.id}>
                <span className="font-medium text-forest-800">{formatDate(entry.entryDate)}</span>
                <EntrySummary entry={entry} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function SuggestionsPanel({ resource }) {
  return (
    <ResourceView label="Preparando sugerencias para hoy…" resource={resource}>
      {resource.data && <Suggestions data={resource.data} />}
    </ResourceView>
  );
}

function Suggestions({ data }) {
  const groups = Object.entries(data.foodSuggestions ?? {})
    .filter(([, foods]) => Array.isArray(foods) && foods.length > 0);
  const hasSuggestions = data.sleepAlert || data.activeRestRecommended || groups.length > 0;

  return (
    <Card>
      <CardTitle description="Ideas basadas en tus registros recientes." icon="leaf">Sugerencias para hoy</CardTitle>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {data.sleepAlert && (
          <p className="rounded-2xl bg-honey-50 p-4 text-sm leading-6 text-honey-700" role="status">
            Registraste menos de 6 horas de sueño. Si puedes, prioriza descansar; cada persona y cada día son distintos.
          </p>
        )}
        {data.activeRestRecommended && (
          <p className="rounded-2xl bg-sage-50 p-4 text-sm leading-6 text-forest-800" role="status">
            Tus sesiones recientes sugieren considerar descanso activo, como caminar suave o estirar si te sienta bien.
          </p>
        )}
        {groups.map(([group, foods]) => {
          const style = foodGroupStyle(group);
          return (
            <section className="min-w-0 rounded-2xl bg-sage-50 p-4" key={group}>
              <h3 className="flex items-center gap-2 font-semibold text-forest-800">
                <IconBadge className="size-9" name={style.icon} tone={style.tone} />
                Opciones de {group.toLowerCase()}
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {foods.map((food) => <li className="rounded-full bg-white px-3 py-1.5 text-sm text-forest-800" key={food}>{food}</li>)}
              </ul>
            </section>
          );
        })}
        {!hasSuggestions && (
          <p className="text-sm leading-6 text-muted">Por ahora no hay sugerencias nuevas. Puedes seguir registrando tus hábitos a tu ritmo.</p>
        )}
      </div>
      <p className="mt-4 text-xs leading-5 text-muted">
        Son ideas generales basadas en tus registros; no reemplazan recomendaciones profesionales ni un plan alimentario.
      </p>
    </Card>
  );
}

/** Los últimos siete días: con marca los que tienen registro. */
function WeekStrip({ entries, today }) {
  const logged = new Set(entries.map((entry) => entry.entryDate));
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));
  return (
    <ol aria-label="Registros de los últimos siete días" className="grid grid-cols-7 gap-1 sm:max-w-md sm:gap-3 lg:w-88">
      {days.map((day) => {
        const date = new Date(`${day}T12:00:00`);
        return (
          <li className="flex min-w-0 flex-col items-center gap-2 text-xs text-sage-100" key={day}>
            <span aria-hidden="true">{new Intl.DateTimeFormat("es", { weekday: "short" }).format(date)}</span>
            <span className={`grid aspect-square w-full max-w-10 place-items-center rounded-full ${logged.has(day) ? "bg-sage-200 text-forest-800" : "border border-sage-400/60"}`}>
              {logged.has(day) && <Icon className="size-4.5" name="check" />}
              <span className="sr-only">{formatDate(day)}: {logged.has(day) ? "con registro" : "sin registro"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
