import { useState } from "react";
import { MOODS, foodGroupStyle } from "../labels.js";
import { groupFoods, localDate } from "../utils.js";
import Button from "./ui/Button.jsx";
import { Choice, Field, FieldGroup, NumberStepper, TextArea, TextInput } from "./ui/Fields.jsx";
import Icon from "./ui/Icon.jsx";
import { EmptyState, FormMessage, ResourceView } from "./ui/States.jsx";

/** Formulario para crear o editar el registro de un día. */
export default function EntryForm({ entry, foods, success, onChange, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({
    entryDate: entry?.entryDate ?? localDate(),
    sleepHours: String(entry?.sleepHours ?? ""),
    waterGlasses: String(entry?.waterGlasses ?? ""),
    mood: entry?.mood ?? "",
    notes: entry?.notes ?? "",
    foodIds: entry?.foods.map((food) => food.id) ?? []
  }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(name, value) {
    setError("");
    onChange();
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    const sleepHours = Number(form.sleepHours);
    const waterGlasses = Number(form.waterGlasses);
    if (!Number.isFinite(sleepHours) || sleepHours < 0 || sleepHours > 24) {
      setError("Las horas de sueño deben estar entre 0 y 24.");
      return;
    }
    if (!Number.isInteger(waterGlasses) || waterGlasses < 0 || waterGlasses > 50) {
      setError("Los vasos de agua deben ser un número entero entre 0 y 50.");
      return;
    }
    setBusy(true);
    try {
      await onSave({
        entryDate: form.entryDate,
        sleepHours,
        waterGlasses,
        mood: form.mood || null,
        notes: form.notes.trim() || null,
        foodIds: form.foodIds
      });
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-6 space-y-7" onSubmit={submit}>
      <Field label="Fecha">
        <TextInput name="entryDate" onChange={(event) => update("entryDate", event.target.value)} required type="date" value={form.entryDate} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberStepper icon="moon" label="Horas de sueño" max="24" min="0" name="sleepHours" onChange={(value) => update("sleepHours", value)} placeholder="Ej. 7.5" required step="0.5" unit="media hora de sueño" value={form.sleepHours} />
        <NumberStepper icon="drop" label="Vasos de agua" max="50" min="0" name="waterGlasses" onChange={(value) => update("waterGlasses", value)} placeholder="Ej. 6" required step="1" unit="un vaso de agua" value={form.waterGlasses} />
      </div>
      <FieldGroup legend="¿Cómo te sentiste?">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {MOODS.map(({ value, icon }) => (
            <Choice checked={form.mood === value} icon={icon} key={value} name="mood" onChange={() => update("mood", value)} value={value}>{value}</Choice>
          ))}
          <Choice checked={form.mood === ""} name="mood" onChange={() => update("mood", "")} value="">Prefiero no decir</Choice>
        </div>
      </FieldGroup>
      <FoodPicker foods={foods} onChange={(foodIds) => update("foodIds", foodIds)} selected={form.foodIds} />
      <Field hint="opcional" label="Una nota para ti">
        <TextArea maxLength={1000} name="notes" onChange={(event) => update("notes", event.target.value)} placeholder="¿Qué te gustaría recordar de hoy?" value={form.notes} />
      </Field>
      <FormMessage error={error} success={success} />
      <div className="flex flex-wrap gap-3">
        <Button className="min-h-12 flex-1 basis-44" disabled={busy} type="submit">{busy ? "Guardando…" : entry ? "Guardar cambios" : "Guardar mi día"}</Button>
        {entry && <Button className="min-h-12" disabled={busy} onClick={onCancel} variant="secondary">Cancelar</Button>}
      </div>
    </form>
  );
}

function FoodPicker({ foods, selected, onChange }) {
  const chosen = selected.length;
  return (
    <FieldGroup
      aside={chosen > 0 && <span className="ml-auto rounded-full bg-sage-100 px-3 py-1 text-sm font-semibold text-forest-700" role="status">{chosen} {chosen === 1 ? "elegido" : "elegidos"}</span>}
      hint="opcional"
      legend="¿Qué alimentos comiste?"
    >
      <ResourceView label="Cargando alimentos…" resource={foods}>
        {foods.data?.length === 0 ? <EmptyState>Todavía no hay alimentos en el catálogo.</EmptyState> : (
          <div className="grid gap-5 rounded-2xl bg-sage-50 p-4 sm:grid-cols-2">
            {[...groupFoods(foods.data ?? [])].map(([group, items]) => (
              <div aria-label={group} key={group} role="group">
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-forest-700"><Icon className="size-4.5 text-sage-600" name={foodGroupStyle(group).icon} />{group}</p>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2">
                  {items.map((food) => (
                    <Choice
                      checked={selected.includes(food.id)}
                      key={food.id}
                      name="foodIds"
                      onChange={(event) => onChange(event.target.checked ? [...selected, food.id] : selected.filter((id) => id !== food.id))}
                      type="checkbox"
                      value={food.id}
                    >
                      {food.name}
                    </Choice>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </ResourceView>
    </FieldGroup>
  );
}
