import { useState } from "react";
import { ACTIVITY_TYPES, INTENSITIES, MAX_STRENGTH_EXERCISES, STRENGTH } from "../labels.js";
import { localDate } from "../utils.js";
import Button from "./ui/Button.jsx";
import { Choice, Field, FieldGroup, TextArea, TextInput } from "./ui/Fields.jsx";
import { FormMessage } from "./ui/States.jsx";

const emptyExercise = () => ({ exerciseName: "", sets: "", repetitions: "", weightKg: "" });
const isPositiveInteger = (value) => Number.isInteger(Number(value)) && Number(value) >= 1;

function initialForm(session) {
  return {
    sessionDate: session?.sessionDate ?? localDate(),
    activityType: session?.activityType ?? "CARDIO",
    activityName: session?.activityName ?? "",
    durationMinutes: String(session?.durationMinutes ?? ""),
    intensity: session?.intensity ?? "",
    notes: session?.notes ?? "",
    strengthExercises: session?.strengthExercises.length
      ? session.strengthExercises.map(({ exerciseName, sets, repetitions, weightKg }) => ({
        exerciseName, sets: String(sets), repetitions: String(repetitions), weightKg: String(weightKg ?? "")
      }))
      : [emptyExercise()]
  };
}

/** Formulario para crear o editar una sesión de ejercicio. */
export default function ExerciseForm({ session, success, onChange, onSave, onCancel }) {
  const [form, setForm] = useState(() => initialForm(session));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isStrength = form.activityType === STRENGTH;

  function update(name, value) {
    setError("");
    onChange();
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const exercises = isStrength ? form.strengthExercises : [];
    if (!form.activityName.trim()) {
      setError("Escribe el nombre de la actividad.");
      return;
    }
    if (form.durationMinutes && !isPositiveInteger(form.durationMinutes)) {
      setError("La duración debe ser un número entero de 1 minuto o más.");
      return;
    }
    if (exercises.some((exercise) => !exercise.exerciseName.trim() || !isPositiveInteger(exercise.sets) || !isPositiveInteger(exercise.repetitions) || exercise.weightKg === "")) {
      setError("Para una sesión de pesas, indica el ejercicio, las series, las repeticiones y el peso.");
      return;
    }
    setBusy(true);
    try {
      await onSave({
        sessionDate: form.sessionDate,
        activityType: form.activityType,
        activityName: form.activityName.trim(),
        durationMinutes: form.durationMinutes ? Number(form.durationMinutes) : null,
        intensity: form.intensity,
        notes: form.notes.trim() || null,
        strengthExercises: exercises.map((exercise) => ({
          exerciseName: exercise.exerciseName.trim(),
          sets: Number(exercise.sets),
          repetitions: Number(exercise.repetitions),
          weightKg: Number(exercise.weightKg)
        }))
      });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-6 space-y-6" onSubmit={submit}>
      <FieldGroup legend="Tipo de actividad">
        <div className="grid gap-2 sm:grid-cols-3">
          {Object.entries(ACTIVITY_TYPES).map(([value, { label, icon }]) => (
            <Choice checked={form.activityType === value} className="sm:min-h-24 sm:flex-col sm:justify-center sm:text-center" icon={icon} key={value} name="activityType" onChange={() => update("activityType", value)} value={value}>{label}</Choice>
          ))}
        </div>
      </FieldGroup>
      <Field label="Nombre de la actividad">
        <TextInput maxLength={120} name="activityName" onChange={(event) => update("activityName", event.target.value)} placeholder={isStrength ? "Ej. Rutina de piernas" : "Ej. Caminata en el parque"} required value={form.activityName} />
      </Field>
      <div className="grid items-end gap-5 sm:grid-cols-2">
        <Field label="Fecha">
          <TextInput name="sessionDate" onChange={(event) => update("sessionDate", event.target.value)} required type="date" value={form.sessionDate} />
        </Field>
        <Field hint={isStrength ? "opcional" : undefined} label="Duración en minutos">
          <TextInput inputMode="numeric" min="1" name="durationMinutes" onChange={(event) => update("durationMinutes", event.target.value)} placeholder="Ej. 30" required={!isStrength} type="number" value={form.durationMinutes} />
        </Field>
      </div>
      <FieldGroup legend="Intensidad">
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(INTENSITIES).map(([value, label]) => (
            <Choice checked={form.intensity === value} className="justify-center" key={value} name="intensity" onChange={() => update("intensity", value)} required value={value}>{label}</Choice>
          ))}
        </div>
      </FieldGroup>
      {isStrength && <StrengthExercises exercises={form.strengthExercises} onChange={(exercises) => update("strengthExercises", exercises)} />}
      <Field hint="opcional" label="Nota">
        <TextArea maxLength={500} name="notes" onChange={(event) => update("notes", event.target.value)} placeholder="¿Cómo te sentiste?" value={form.notes} />
      </Field>
      <FormMessage error={error} success={success} />
      <div className="flex flex-wrap gap-3">
        <Button className="min-h-12 flex-1 basis-44" disabled={busy} type="submit">{busy ? "Guardando…" : session ? "Guardar cambios" : "Guardar sesión"}</Button>
        {session && <Button className="min-h-12" disabled={busy} onClick={onCancel} variant="secondary">Cancelar</Button>}
      </div>
    </form>
  );
}

function StrengthExercises({ exercises, onChange }) {
  const set = (index, name, value) => onChange(exercises.map((exercise, row) => row === index ? { ...exercise, [name]: value } : exercise));

  return (
    <FieldGroup legend="Ejercicios de fuerza">
      <div className="space-y-3">
        {exercises.map((exercise, index) => (
          <div aria-label={`Ejercicio ${index + 1}`} className="space-y-4 rounded-2xl bg-sage-50 p-4" key={index} role="group">
            <Field label={`Ejercicio ${index + 1}`}>
              <TextInput maxLength={120} name="exerciseName" onChange={(event) => set(index, "exerciseName", event.target.value)} placeholder="Ej. Sentadilla" required value={exercise.exerciseName} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Series">
                <TextInput inputMode="numeric" min="1" name="sets" onChange={(event) => set(index, "sets", event.target.value)} required type="number" value={exercise.sets} />
              </Field>
              <Field label="Repeticiones">
                <TextInput inputMode="numeric" min="1" name="repetitions" onChange={(event) => set(index, "repetitions", event.target.value)} required type="number" value={exercise.repetitions} />
              </Field>
              <Field className="col-span-2" hint="0 si no usaste" label="Peso en kg">
                <TextInput inputMode="decimal" max="9999.99" min="0" name="weightKg" onChange={(event) => set(index, "weightKg", event.target.value)} required step="0.01" type="number" value={exercise.weightKg} />
              </Field>
            </div>
            {exercises.length > 1 && <Button icon="trash" onClick={() => onChange(exercises.filter((_, row) => row !== index))} variant="danger">Quitar ejercicio</Button>}
          </div>
        ))}
        <Button className="w-full" disabled={exercises.length >= MAX_STRENGTH_EXERCISES} icon="plus" onClick={() => onChange([...exercises, emptyExercise()])} variant="soft">Añadir otro ejercicio</Button>
      </div>
    </FieldGroup>
  );
}
