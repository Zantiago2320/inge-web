import { moodIcon } from "../labels.js";
import { dailyFeedback, formatDate, formatGlasses, formatHours } from "../utils.js";
import Icon from "./ui/Icon.jsx";
import { IconBadge } from "./ui/Layout.jsx";
import Modal from "./ui/Modal.jsx";

/** Mensaje amable sobre el registro de hoy. */
export function DailyFeedback({ entries }) {
  const message = dailyFeedback(entries);
  if (!message) return null;
  return (
    <p className="flex items-start gap-3 rounded-2xl bg-sage-100 p-4 text-sm leading-6 text-forest-800" role="status">
      <Icon className="mt-0.5 size-5 text-sage-600" name="leaf" />{message}
    </p>
  );
}

/** Sueño, agua y ánimo de un día, en una línea. */
export function EntrySummary({ entry }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
      <li className="flex items-center gap-1.5"><Icon className="size-4.5 text-sage-600" name="moon" />{formatHours(entry.sleepHours)} de sueño</li>
      <li className="flex items-center gap-1.5"><Icon className="size-4.5 text-lake-700" name="drop" />{formatGlasses(entry.waterGlasses)}</li>
      {entry.mood && <li className="flex items-center gap-1.5"><Icon className="size-4.5 text-honey-700" name={moodIcon(entry.mood)} />{entry.mood}</li>}
    </ul>
  );
}

export default function EntryDetails({ entry, onClose }) {
  return (
    <Modal onClose={onClose} title={formatDate(entry.entryDate)}>
      <dl className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3">
        <Detail icon="moon" label="Sueño" value={formatHours(entry.sleepHours)} />
        <Detail icon="drop" label="Agua" tone="lake" value={formatGlasses(entry.waterGlasses)} />
        <Detail icon={moodIcon(entry.mood)} label="Ánimo" tone="honey" value={entry.mood || "No indicado"} />
      </dl>
      <h3 className="mt-6 font-semibold text-forest-800">Nota</h3>
      <p className="mt-1.5 text-sm leading-6 whitespace-pre-wrap text-muted wrap-anywhere">{entry.notes || "No agregaste una nota para este día."}</p>
      <h3 className="mt-6 font-semibold text-forest-800">Alimentos asociados</h3>
      {entry.foods.length ? (
        // El grupo acompaña al nombre porque un mismo alimento puede estar en dos grupos.
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {entry.foods.map((food) => <li className="rounded-full bg-sage-100 px-3.5 py-1.5 text-sm text-forest-800" key={food.id}>{food.name} ({food.foodGroup})</li>)}
        </ul>
      ) : <p className="mt-1.5 text-sm text-muted">No asociaste alimentos a este registro.</p>}
    </Modal>
  );
}

function Detail({ icon, tone, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-sage-50 p-3.5 min-[400px]:flex-col min-[400px]:items-start">
      <IconBadge className="size-9" name={icon} tone={tone} />
      <div>
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="font-semibold text-forest-800">{value}</dd>
      </div>
    </div>
  );
}
