import { useEffect, useId, useRef } from "react";
import Icon from "./Icon.jsx";

/** Ventana sobre la página. Usa <dialog>, que ya maneja el foco y la tecla Escape. */
export default function Modal({ title, onClose, children }) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog
      aria-labelledby={titleId}
      className="mx-auto mt-auto mb-0 max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-ivory p-5 text-ink shadow-2xl backdrop:bg-forest-900/45 sm:my-auto sm:rounded-3xl sm:p-7"
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current.close(); }}
      onClose={onClose}
      ref={dialog}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="pt-1.5 text-xl font-semibold tracking-tight text-forest-800 wrap-anywhere" id={titleId}>{title}</h2>
        <button aria-label="Cerrar" className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-sage-100" onClick={() => dialog.current.close()} type="button">
          <Icon name="close" />
        </button>
      </div>
      <div className="mt-4">{children}</div>
    </dialog>
  );
}
