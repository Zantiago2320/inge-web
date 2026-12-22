import { useState } from "react";
import Brand from "./Brand.jsx";
import HealthNotice from "./ui/HealthNotice.jsx";
import Icon from "./ui/Icon.jsx";
import Modal from "./ui/Modal.jsx";

const PAGES = [
  { id: "dashboard", label: "Resumen", icon: "home" },
  { id: "entries", label: "Mi día", icon: "day" },
  { id: "history", label: "Historial", icon: "history" },
  { id: "exercises", label: "Ejercicio", icon: "weights" },
  { id: "stats", label: "Estadísticas", icon: "chart" },
  { id: "foods", label: "Alimentos", icon: "leaf" },
  { id: "profile", label: "Perfil", icon: "user" },
  { id: "help", label: "Ayuda", icon: "help" }
];
// En celular caben cuatro accesos directos; los demás quedan en "Más".
const MOBILE_IDS = ["dashboard", "entries", "exercises", "stats"];
const MOBILE_PAGES = PAGES.filter((page) => MOBILE_IDS.includes(page.id));
const MORE_PAGES = PAGES.filter((page) => !MOBILE_IDS.includes(page.id));

/** Encabezado, navegación y espacio de contenido, adaptados a cada tamaño de pantalla. */
export default function AppShell({ user, activePage, onNavigate, onSignOut, children }) {
  const [showMore, setShowMore] = useState(false);

  function goTo(page) {
    setShowMore(false);
    onNavigate(page);
  }

  return (
    <div className="min-h-dvh md:flex">
      <aside className="sticky top-0 hidden h-dvh w-28 shrink-0 flex-col overflow-y-auto border-r border-sage-200 bg-sage-100 px-3 py-6 md:flex lg:w-68 lg:px-5">
        <button className="rounded-2xl p-1 text-left" onClick={() => goTo("dashboard")} type="button">
          <Brand className="flex-col text-center lg:flex-row lg:text-left" nameClass="max-lg:text-sm" />
        </button>
        <nav aria-label="Navegación principal" className="mt-7 grid gap-1">
          {PAGES.map((page) => <SideLink active={activePage === page.id} key={page.id} onClick={() => goTo(page.id)} page={page} />)}
        </nav>
        <div className="mt-auto pt-6">
          <p className="hidden truncate px-4 pb-2 text-sm text-muted lg:block">{user.name}</p>
          <button className="flex min-h-12 w-full flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-xs font-medium text-forest-700 transition-colors hover:bg-sage-200 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-sm" onClick={onSignOut} type="button">
            <Icon name="logout" />Cerrar sesión
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-20 border-b border-sage-200 bg-sage-100 px-4 py-2.5 md:hidden">
        <button className="min-h-11 rounded-2xl" onClick={() => goTo("dashboard")} type="button"><Brand /></button>
      </header>

      <main className="min-w-0 flex-1 px-4 pt-7 pb-32 sm:px-6 md:px-8 md:pt-10 md:pb-10 xl:px-12">
        <div className="mx-auto max-w-6xl">
          {children}
          <footer className="mt-12"><HealthNotice /></footer>
        </div>
      </main>

      <nav aria-label="Navegación principal" className="fixed inset-x-0 bottom-0 z-20 flex justify-between border-t border-sage-200 bg-ivory px-1.5 pt-1.5 pb-[max(.375rem,env(safe-area-inset-bottom))] sm:justify-around md:hidden">
        {MOBILE_PAGES.map((page) => <TabLink active={activePage === page.id} icon={page.icon} key={page.id} label={page.label} onClick={() => goTo(page.id)} />)}
        <TabLink active={MORE_PAGES.some((page) => page.id === activePage)} aria-haspopup="dialog" icon="more" label="Más" onClick={() => setShowMore(true)} />
      </nav>

      {showMore && (
        <Modal onClose={() => setShowMore(false)} title={`Hola, ${user.name}`}>
          <nav aria-label="Más secciones" className="grid gap-1">
            {MORE_PAGES.map((page) => (
              <button aria-current={activePage === page.id ? "page" : undefined} className="flex min-h-13 items-center gap-3 rounded-2xl px-4 text-left font-medium text-forest-800 transition-colors hover:bg-sage-50 aria-[current]:bg-sage-100" key={page.id} onClick={() => goTo(page.id)} type="button">
                <Icon className="size-5 text-sage-600" name={page.icon} />{page.label}
              </button>
            ))}
            <button className="mt-2 flex min-h-13 items-center gap-3 border-t border-line px-4 pt-2 text-left font-medium text-forest-800" onClick={onSignOut} type="button">
              <Icon className="size-5 text-sage-600" name="logout" />Cerrar sesión
            </button>
          </nav>
        </Modal>
      )}
    </div>
  );
}

function SideLink({ page, active, onClick }) {
  return (
    <button
      aria-current={active ? "page" : undefined}
      className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-xs font-medium transition-colors lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-[.9375rem] ${active ? "bg-forest-700 text-ivory" : "text-forest-800 hover:bg-sage-200"}`}
      onClick={onClick}
      type="button"
    >
      <Icon name={page.icon} />{page.label}
    </button>
  );
}

function TabLink({ icon, label, active, ...props }) {
  return (
    <button aria-current={active ? "page" : undefined} className={`flex min-h-13 min-w-13 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-xs font-medium ${active ? "text-forest-800" : "text-muted"}`} type="button" {...props}>
      <span className={`grid h-7 w-12 place-items-center rounded-full transition-colors ${active ? "bg-sage-200" : ""}`}><Icon name={icon} /></span>
      {label}
    </button>
  );
}
