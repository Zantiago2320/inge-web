// Estados de la interfaz: carga, error, éxito y sin información. Cada uno tiene su propia forma e icono.
import Button from "./Button.jsx";
import Icon from "./Icon.jsx";

export function LoadingState({ label = "Cargando…" }) {
  return (
    <div role="status">
      <p className="text-sm text-muted">{label}</p>
      <div aria-hidden="true" className="mt-3 space-y-3 motion-safe:animate-pulse">
        <div className="h-16 rounded-2xl bg-sage-100" />
        <div className="h-16 rounded-2xl bg-sage-100/70" />
      </div>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-clay-200 bg-clay-50 p-4 text-sm leading-6 text-clay-700" role="alert">
      <p className="flex min-w-0 flex-1 basis-56 items-start gap-2.5"><Icon className="mt-0.5 size-5" name="alert" />{message}</p>
      {onRetry && <Button icon="retry" onClick={onRetry} variant="danger">Intentar de nuevo</Button>}
    </div>
  );
}

export function EmptyState({ icon = "leaf", children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-sage-300 bg-sage-50 px-5 py-8 text-center">
      <Icon className="size-8 text-sage-600" name={icon} />
      <p className="max-w-sm text-sm leading-6 text-muted">{children}</p>
    </div>
  );
}

/** Resultado de guardar o eliminar. */
export function FormMessage({ error, success }) {
  if (error) {
    return <p className="flex items-start gap-2.5 rounded-2xl bg-clay-50 p-3.5 text-sm leading-6 text-clay-700" role="alert"><Icon className="mt-0.5 size-5" name="alert" />{error}</p>;
  }
  if (success) {
    return <p className="flex items-start gap-2.5 rounded-2xl bg-sage-100 p-3.5 text-sm leading-6 text-forest-700" role="status"><Icon className="mt-0.5 size-5" name="check" />{success}</p>;
  }
  return null;
}

/** Muestra la carga o el error de un recurso y, cuando ya hay datos, su contenido. */
export function ResourceView({ resource, label, children }) {
  return (
    <>
      {resource.error && <ErrorBanner message={resource.error} onRetry={resource.reload} />}
      {resource.data ? children : !resource.error && <LoadingState label={label} />}
    </>
  );
}
