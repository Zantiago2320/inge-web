import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Workspace from "./Workspace.jsx";

vi.mock("../data.js", () => ({
  createEntry: vi.fn(),
  createExercise: vi.fn(),
  deleteEntry: vi.fn(),
  deleteExercise: vi.fn(),
  getProfile: vi.fn().mockResolvedValue({ weightKg: null, heightCm: null, activityLevel: null }),
  getSuggestions: vi.fn().mockResolvedValue({
    sleepAlert: false,
    activeRestRecommended: false,
    foodSuggestions: {}
  }),
  listEntries: vi.fn().mockResolvedValue([]),
  listExercises: vi.fn().mockResolvedValue([]),
  listFoods: vi.fn().mockResolvedValue([]),
  updateEntry: vi.fn(),
  updateExercise: vi.fn(),
  updateProfile: vi.fn()
}));

const renderWorkspace = () => render(<Workspace onSignOut={vi.fn()} user={{ name: "Ana", email: "ana@example.com" }} />);
const navButton = (name) => screen.getAllByRole("button", { name, exact: true })[0];

beforeEach(() => {
  window.scrollTo = vi.fn();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("workspace section navigation", () => {
  it("shows food and active-rest suggestions returned by the API", async () => {
    const { getSuggestions } = await import("../data.js");
    getSuggestions.mockResolvedValueOnce({
      sleepAlert: true,
      activeRestRecommended: true,
      foodSuggestions: { Fruta: ["Manzana"] }
    });

    renderWorkspace();

    expect(await screen.findByText("Opciones de fruta")).toBeTruthy();
    expect(screen.getByText("Manzana")).toBeTruthy();
    expect(screen.getByText(/considerar descanso activo/i)).toBeTruthy();
    expect(screen.getByText(/menos de 6 horas de sueño/i)).toBeTruthy();
  });

  it("synchronizes the section hash and keeps an unfinished entry form mounted", async () => {
    renderWorkspace();
    await waitFor(() => expect(window.location.hash).toBe("#dashboard"));

    fireEvent.click(navButton("Mi día"));
    expect(window.location.hash).toBe("#entries");
    fireEvent.change(screen.getByLabelText("Horas de sueño"), { target: { value: "7.5" } });
    fireEvent.click(navButton("Historial"));
    expect(window.location.hash).toBe("#history");
    fireEvent.click(navButton("Mi día"));

    expect(screen.getByLabelText("Horas de sueño").value).toBe("7.5");
  });

  it("opens the section named by the initial hash", async () => {
    window.history.replaceState(null, "", "/#profile");
    renderWorkspace();

    expect(await screen.findByRole("heading", { name: "Mi perfil" })).toBeTruthy();
    expect(window.location.hash).toBe("#profile");
  });

  it("follows browser history changes", async () => {
    renderWorkspace();
    await waitFor(() => expect(window.location.hash).toBe("#dashboard"));
    fireEvent.click(navButton("Mi día"));
    window.history.pushState(null, "", "#history");
    window.dispatchEvent(new PopStateEvent("popstate"));

    expect(await screen.findByRole("heading", { name: "Historial" })).toBeTruthy();
  });
});
