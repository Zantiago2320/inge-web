import { useRef, useState } from "react";
import { ACTIVITY_TYPES, INTENSITIES } from "../labels.js";
import { formatDate } from "../utils.js";
import ExerciseForm from "./ExerciseForm.jsx";
import Button from "./ui/Button.jsx";
import Icon from "./ui/Icon.jsx";
import { Card, CardTitle, Count, IconBadge, PageHeader } from "./ui/Layout.jsx";
import { EmptyState, FormMessage, ResourceView } from "./ui/States.jsx";

export default function Exercises({ sessions, onSave, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [success, setSuccess] = useState("");
  const [removal, setRemoval] = useState({ error: "", success: "" });
  const [removing, setRemoving] = useState(false);
  // Cambia después de guardar, para empezar con un formulario limpio.
  const [formNumber, setFormNumber] = useState(0);
  const formHeading = useRef(null);

  function resetForm(session) {
    setEditing(session);
    setFormNumber((number) => number + 1);
  }

  function startForm(session) {
    resetForm(session);
    setSuccess("");
    setRemoval({ error: "", success: "" });
    // En celular el formulario está encima de la lista: el foco también lo trae a la vista.
    formHeading.current.focus();
  }

  async function save(payload) {
    await onSave(payload, editing?.id);
    setSuccess(editing ? "La sesión se actualizó." : "Tu sesión quedó guardada.");
    setRemoval({ error: "", success: "" });
    resetForm(null);
  }

  async function remove(session) {
    if (!window.confirm(`¿Eliminar la sesión "${session.activityName}"?`)) return;
    setRemoving(true);
    setSuccess("");
    setRemoval({ error: "", success: "" });
    try {
      await onDelete(session);
      if (editing?.id === session.id) resetForm(null);
      setRemoval({ error: "", success: "La sesión se eliminó." });
    } catch (deleteError) {
      setRemoval({ error: deleteError.message, success: "" });
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader description="Registra la actividad física que hiciste, a tu ritmo." title="Ejercicio" />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card>
          <CardTitle headingRef={formHeading} icon={editing ? "edit" : "weights"}>{editing ? "Editar sesión" : "Nueva sesión"}</CardTitle>
          <ExerciseForm key={formNumber} onCancel={() => startForm(null)} onChange={() => setSuccess("")} onSave={save} session={editing} success={success} />
        </Card>
        <Card className="space-y-5">
          <CardTitle aside={sessions.data && <Count>{sessions.data.length}</Count>} icon="history">Tus sesiones</CardTitle>
          <FormMessage {...removal} />
          <ResourceView label="Cargando sesiones…" resource={sessions}>
            {sessions.data?.length === 0 ? <EmptyState icon="weights">Aún no tienes sesiones guardadas. Si quieres, registra un movimiento de hoy.</EmptyState> : (
              <ul className="space-y-3">
                {sessions.data?.map((session) => <SessionItem disabled={removing} key={session.id} onEdit={() => startForm(session)} onRemove={() => remove(session)} session={session} />)}
              </ul>
            )}
          </ResourceView>
        </Card>
      </div>
    </div>
  );
}

function SessionItem({ session, disabled, onEdit, onRemove }) {
  const type = ACTIVITY_TYPES[session.activityType];
  return (
    <li className="rounded-2xl border border-line bg-white p-4">
      <div className="flex items-start gap-3">
        <IconBadge name={type?.icon ?? "weights"} />
        <div className="min-w-0">
          <h3 className="font-semibold text-forest-800 wrap-anywhere">{session.activityName}</h3>
          <p className="mt-0.5 text-sm text-muted">{formatDate(session.sessionDate)} · {type?.label ?? session.activityType}</p>
        </div>
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
        {session.durationMinutes && <li className="flex items-center gap-1.5"><Icon className="size-4.5 text-sage-600" name="timer" />{session.durationMinutes} min</li>}
        {session.intensity && <li className="flex items-center gap-1.5"><Icon className="size-4.5 text-honey-700" name="flame" />Intensidad {(INTENSITIES[session.intensity] ?? session.intensity).toLowerCase()}</li>}
      </ul>
      {session.strengthExercises.length > 0 && (
        <ul className="mt-3 space-y-1.5 rounded-2xl bg-sage-50 p-3.5 text-sm leading-6 text-ink">
          {session.strengthExercises.map((exercise) => (
            <li className="wrap-anywhere" key={exercise.id}>
              <strong className="font-semibold">{exercise.exerciseName}:</strong> {exercise.sets} {exercise.sets === 1 ? "serie" : "series"} × {exercise.repetitions} repeticiones{exercise.weightKg ? ` · ${exercise.weightKg} kg` : ""}
            </li>
          ))}
        </ul>
      )}
      {session.notes && <p className="mt-3 text-sm leading-6 whitespace-pre-wrap text-muted wrap-anywhere">{session.notes}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button aria-label={`Editar ${session.activityName}`} disabled={disabled} icon="edit" onClick={onEdit} variant="secondary">Editar</Button>
        <Button aria-label={`Eliminar ${session.activityName}`} disabled={disabled} icon="trash" onClick={onRemove} variant="danger">Eliminar</Button>
      </div>
    </li>
  );
}
