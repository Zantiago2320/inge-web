import { foodGroupStyle } from "../labels.js";
import { groupFoods } from "../utils.js";
import { Card, CardTitle, Count, PageHeader } from "./ui/Layout.jsx";
import { EmptyState, ResourceView } from "./ui/States.jsx";

export default function Foods({ foods }) {
  return (
    <div className="space-y-7">
      <PageHeader description="Una guía para explorar opciones por grupo; no sustituye una recomendación nutricional." title="Alimentos" />
      <ResourceView label="Cargando el catálogo…" resource={foods}>
        {foods.data?.length === 0 ? <EmptyState>No hay alimentos disponibles en el catálogo en este momento.</EmptyState> : (
          <div className="grid items-start gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[...groupFoods(foods.data ?? [])].map(([group, items]) => (
              <Card key={group}>
                <CardTitle aside={<Count>{items.length}</Count>} {...foodGroupStyle(group)}>{group}</CardTitle>
                <ul className="mt-5 space-y-2.5">
                  {items.map((food) => (
                    <li className="rounded-2xl bg-sage-50 p-4" key={food.id}>
                      <h3 className="font-semibold text-forest-800">{food.name}</h3>
                      {food.description && <p className="mt-1 text-sm leading-6 text-muted">{food.description}</p>}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}
      </ResourceView>
    </div>
  );
}
