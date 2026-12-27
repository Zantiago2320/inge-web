import { apiRequest, saveSession } from "./reactApi.js";

export async function authenticate(mode, formData) {
  const path = mode === "register" ? "/api/auth/register" : "/api/auth/login";
  const result = await apiRequest(path, {
    method: "POST",
    authenticated: false,
    body: formData
  });
  const user = { name: result.name, email: result.email };
  saveSession(result.token, user);
  return user;
}

export function deleteAccount(password) {
  return apiRequest("/api/auth/me", { method: "DELETE", body: { password } });
}
