import { useRef, useState } from "react";
import { formatDate } from "../utils.js";
import EntryDetails, { DailyFeedback, EntrySummary } from "./EntryDetails.jsx";
import EntryForm from "./EntryForm.jsx";
import Button from "./ui/Button.jsx";
import { Card, CardTitle, Count, PageHeader } from "./ui/Layout.jsx";
import { EmptyState, FormMessage, ResourceView } from "./ui/States.jsx";

const VISIBLE_ENTRIES = 7;

export default function Entries({ entries, foods, onSave, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [success, setSuccess] = useState("");
  const [removal, setRemoval] = useState({ error: "", success: "" });
  const [removingId, setRemovingId] = useState(null);
  // Cambia después de guardar, para empezar con un formulario limpio.
  const [formNumber, setFormNumber] = useState(0);
  const formHeading = useRef(null);

  function startForm(entry) {
    setEditing(entry);
    setSuccess("");
    setFormNumber((number) => number + 1);
    // En celular el formulario está encima de la lista: el foco también lo trae a la vista.
    formHeading.current.focus();
  }

  async function save(payload) {
    await onSave(payload, editing?.id);
    setSuccess(editing ? "Tu registro se actualizó." : "Tu registro quedó guardado. Gracias por hacer una pausa.");
    setEditing(null);
    setFormNumber((number) => number + 1);
  }

  async function remove(entry) {
    if (!window.confirm(`¿Eliminar el registro del ${formatDate(entry.entryDate)}? Esta acción no se puede deshacer.`)) return;
    setRemovingId(entry.id);
    setRemoval({ error: "", success: "" });
    try {
      await onDelete(entry);
      if (editing?.id === entry.id) {
        setEditing(null);
        setFormNumber((number) => number + 1);
      }
      if (selected?.id === entry.id) setSelected(null);
      setRemoval({ error: "", success: "El registro se eliminó." });
    } catch (deleteError) {
      setRemoval({ error: deleteError.message, success: "" });
    } finally {
      setRemovingId(null);
    }
  }

  const all = entries.data ?? [];
  const visible = showAll ? all : all.slice(0, VISIBLE_ENTRIES);

  return (
    <div className="space-y-7">
      <PageHeader description="Comparte solo lo que te resulte cómodo. Puedes registrar un día una sola vez." title="Mi día" />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <Card>
          <CardTitle headingRef={formHeading} icon={editing ? "edit" : "day"}>{editing ? "Editar mi día" : "¿Cómo fue tu día?"}</CardTitle>
          <EntryForm
            entry={editing}
            foods={foods}
            key={formNumber}
            onCancel={() => startForm(null)}
            onChange={() => setSuccess("")}
            onSave={save}
            success={success}
          />
        </Card>
        <Card className="space-y-5">
          <CardTitle aside={entries.data && <Count>{all.length}</Count>} icon="history">Registros recientes</CardTitle>
          <FormMessage {...removal} />
          <ResourceView label="Cargando registros…" resource={entries}>
            <DailyFeedback entries={all} />
            {all.length === 0 ? <EmptyState icon="day">Tus registros aparecerán aquí. Empieza por hoy, sin presiones.</EmptyState> : (
              <ul className="space-y-3">
                {visible.map((entry) => (
                  <li className="rounded-2xl border border-line bg-white p-4" key={entry.id}>
                    <p className="font-semibold text-forest-800">{formatDate(entry.entryDate)}</p>
                    <div className="mt-2"><EntrySummary entry={entry} /></div>
                    {entry.foods.length > 0 && <p className="mt-2 text-sm leading-6 text-muted">Alimentos: {entry.foods.map((food) => `${food.name} (${food.foodGroup})`).join(", ")}</p>}
                    {entry.notes && <p className="mt-2 line-clamp-3 text-sm leading-6 whitespace-pre-wrap text-muted wrap-anywhere">{entry.notes}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button aria-label={`Detalle del ${formatDate(entry.entryDate)}`} onClick={() => setSelected(entry)} variant="soft">Detalle</Button>
                      <Button aria-label={`Editar el ${formatDate(entry.entryDate)}`} icon="edit" onClick={() => startForm(entry)} variant="secondary">Editar</Button>
                      <Button aria-label={`Eliminar el ${formatDate(entry.entryDate)}`} disabled={removingId !== null} icon="trash" onClick={() => remove(entry)} variant="danger">{removingId === entry.id ? "Eliminando…" : "Eliminar"}</Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {all.length > VISIBLE_ENTRIES && (
              <Button className="w-full" onClick={() => setShowAll((value) => !value)} variant="secondary">{showAll ? "Ver menos" : `Ver los ${all.length} registros`}</Button>
            )}
          </ResourceView>
        </Card>
      </div>
      {selected && <EntryDetails entry={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
