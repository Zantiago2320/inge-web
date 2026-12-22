import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Pide datos a la API y guarda su estado. Cada sección usa el suyo, así un error en una no afecta a las demás.
 * `data` es null hasta la primera respuesta; al recargar se conserva lo anterior para que la pantalla no parpadee.
 */
export function useResource(load) {
  const [state, setState] = useState({ data: null, error: "" });
  const lastRequest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++lastRequest.current;
    setState((current) => ({ ...current, error: "" }));
    try {
      const data = await load();
      if (request === lastRequest.current) setState({ data, error: "" });
    } catch (error) {
      if (request === lastRequest.current) setState((current) => ({ ...current, error: error.message }));
    }
  }, [load]);

  useEffect(() => {
    reload();
    // Al salir de la cuenta se descartan las respuestas que lleguen tarde.
    return () => { lastRequest.current++; };
  }, [reload]);

  return { ...state, reload, setData: (data) => setState({ data, error: "" }) };
}
