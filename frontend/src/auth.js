import { apiRequest, clearToken, setToken } from "./api.js";

export async function authenticate(mode, formData) {
  const path = mode === "register" ? "/api/auth/register" : "/api/auth/login";
  const result = await apiRequest(path, {
    method: "POST",
    authenticated: false,
    body: formData
  });
  setToken(result.token);
  return result;
}

export async function deleteAccount() {
  await apiRequest("/api/auth/me", { method: "DELETE" });
  clearToken();
}

export function signOut() {
  clearToken();
}
