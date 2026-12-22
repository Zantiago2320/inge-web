const API_BASE_URL = (window.APP_CONFIG?.apiBaseUrl || "http://localhost:8080").replace(/\/+$/, "");
const TOKEN_KEY = "salud-habitos-token";
const USER_KEY = "salud-habitos-user";

/** Aviso de que el backend ya no acepta la sesión guardada. */
export const SESSION_EXPIRED_EVENT = "salud-habitos:unauthorized";

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

/** Nombre y correo que entrega el inicio de sesión; duran lo mismo que el token. */
export function getUser() {
  return JSON.parse(sessionStorage.getItem(USER_KEY));
}

export function setUser({ name, email }) {
  sessionStorage.setItem(USER_KEY, JSON.stringify({ name, email }));
}

export function friendlyError(error) {
  // fetch lanza TypeError cuando no logra conectarse con el servidor.
  return error instanceof TypeError
    ? "No pudimos conectar con el servidor. Comprueba que el backend esté encendido."
    : error.message;
}

export async function apiRequest(path, { method = "GET", body, authenticated = true } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (authenticated && getToken()) headers.Authorization = `Bearer ${getToken()}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("json") ? await response.json() : await response.text();
  if (!response.ok) {
    const message = typeof payload === "object" ? payload.message || payload.detail : payload;
    const error = new Error(message || `La solicitud falló (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return payload;
}
