import { useState } from "react";
import { formatDate } from "../utils.js";
import EntryDetails, { EntrySummary } from "./EntryDetails.jsx";
import Button from "./ui/Button.jsx";
import { Card, PageHeader } from "./ui/Layout.jsx";
import { EmptyState, ResourceView } from "./ui/States.jsx";

export default function History({ entries, onNavigate }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="space-y-7">
      <PageHeader description="Una mirada a tus días, sin juicios ni comparaciones." title="Historial" />
      <ResourceView label="Cargando tu historial…" resource={entries}>
        {entries.data?.length === 0 ? (
          <Card className="space-y-5 text-center">
            <EmptyState icon="history">Todavía no hay registros. Cuando quieras, puedes guardar uno desde Mi día.</EmptyState>
            <Button onClick={() => onNavigate("entries")}>Ir a Mi día</Button>
          </Card>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {entries.data?.map((entry) => (
              <Card as="li" className="flex flex-col gap-3" key={entry.id}>
                <h2 className="font-semibold text-forest-800">{formatDate(entry.entryDate)}</h2>
                <EntrySummary entry={entry} />
                {entry.notes && <p className="line-clamp-2 text-sm leading-6 text-muted wrap-anywhere">{entry.notes}</p>}
                <Button aria-label={`Ver detalle del ${formatDate(entry.entryDate)}`} className="mt-auto self-start" onClick={() => setSelected(entry)} variant="soft">Ver detalle</Button>
              </Card>
            ))}
          </ul>
        )}
      </ResourceView>
      {selected && <EntryDetails entry={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
