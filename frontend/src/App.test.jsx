import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";
import { clearSession, saveSession, SESSION_EXPIRED_EVENT } from "./reactApi.js";

beforeEach(() => {
  window.scrollTo = vi.fn();
  window.history.replaceState(null, "", "/");
  saveSession("test-token", { name: "Ana", email: "ana@example.com" });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("[]", {
    headers: { "content-type": "application/json" }
  })));
});

afterEach(() => {
  cleanup();
  clearSession();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

describe("expired session", () => {
  it("returns to sign-in and displays an expiry notice", async () => {
    render(<App />);
    clearSession();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));

    expect(await screen.findByText("Tu sesión terminó. Inicia sesión nuevamente.")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Correo electrónico" })).toBeTruthy();
  });
});
