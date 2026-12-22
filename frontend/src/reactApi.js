export const SESSION_EXPIRED_EVENT = "salud-habitos:unauthorized";
const TOKEN_KEY = "salud-habitos-token";
const USER_KEY = "salud-habitos-user";
const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const rawUser = sessionStorage.getItem(USER_KEY);
  if (!rawUser) return null;
  try {
    return JSON.parse(rawUser);
  } catch {
    clearSession();
    return null;
  }
}

export function saveSession(token, user) {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

function errorMessage(payload, status) {
  if (payload && typeof payload === "object") {
    if (payload.message || payload.detail) return payload.message || payload.detail;
    if (payload.errors && typeof payload.errors === "object") {
      return Object.values(payload.errors).join(" ");
    }
  }
  return `La solicitud no pudo completarse (${status}).`;
}

// fetch lanza TypeError cuando no logra conectarse con el servidor.
function connectionError() {
  return new ApiError("No pudimos conectar con el servidor. Comprueba que el backend esté encendido.", 0);
}

export async function apiRequest(path, { method = "GET", body, authenticated = true } = {}) {
  const token = authenticated ? getToken() : null;
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  }).catch(() => { throw connectionError(); });

  if (authenticated && response.status === 401) {
    clearSession();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("json") ? await response.json() : await response.text();
  if (!response.ok) {
    const errors = payload && typeof payload === "object" ? payload.errors || {} : {};
    throw new ApiError(errorMessage(payload, response.status), response.status, errors);
  }
  return payload;
}
