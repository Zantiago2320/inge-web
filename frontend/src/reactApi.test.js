import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest, clearSession, getStoredUser, getToken, saveSession, SESSION_EXPIRED_EVENT } from "./reactApi.js";

afterEach(() => {
  clearSession();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("API session handling", () => {
  it("clears authenticated session and emits an expiry event on 401", async () => {
    saveSession("expired-token", { name: "Rosa", email: "rosa@example.com" });
    const onExpired = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ status: 401, message: "No autorizado", errors: {} }),
      { status: 401, headers: { "content-type": "application/json" } }
    )));

    await expect(apiRequest("/api/entries")).rejects.toMatchObject({ status: 401 });
    expect(getToken()).toBeNull();
    expect(getStoredUser()).toBeNull();
    expect(onExpired).toHaveBeenCalledOnce();
    window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  });

  it("does not expire a session when a public login request receives 401", async () => {
    saveSession("still-valid-token", { name: "Rosa", email: "rosa@example.com" });
    const onExpired = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ status: 401, message: "Correo o contraseña incorrectos", errors: {} }),
      { status: 401, headers: { "content-type": "application/json" } }
    )));

    await expect(apiRequest("/api/auth/login", { method: "POST", authenticated: false, body: {} }))
      .rejects.toMatchObject({ status: 401 });
    expect(getToken()).toBe("still-valid-token");
    expect(onExpired).not.toHaveBeenCalled();
    window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  });
});
