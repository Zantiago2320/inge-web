import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EntryForm from "./EntryForm.jsx";
import ExerciseForm from "./ExerciseForm.jsx";
import Profile from "./Profile.jsx";

// Comprueban que cada formulario envía justo los campos que espera el backend.
const type = (label, value) => fireEvent.change(screen.getByLabelText(label, { selector: "input" }), { target: { value } });
const submit = (name) => fireEvent.submit(screen.getByRole("button", { name }).closest("form"));
const ready = (data) => ({ data, error: "", reload: vi.fn() });

afterEach(cleanup);

describe("daily entry form", () => {
  const foods = [
    { id: 1, foodGroup: "Fruta", name: "Pera", description: null },
    { id: 2, foodGroup: "Verdura", name: "Brócoli", description: null }
  ];

  it("sends the selected foods as foodIds", async () => {
    const onSave = vi.fn().mockResolvedValue();
    render(<EntryForm entry={null} foods={ready(foods)} onChange={vi.fn()} onSave={onSave} />);
    type("Fecha", "2026-03-01");
    type("Horas de sueño", "7.5");
    type("Vasos de agua", "6");
    fireEvent.click(screen.getByLabelText("Bien"));
    fireEvent.click(screen.getByLabelText("Brócoli"));
    submit("Guardar mi día");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({
      entryDate: "2026-03-01", sleepHours: 7.5, waterGlasses: 6, mood: "Bien", notes: null, foodIds: [2]
    }));
  });

  it("can be saved when the food catalog failed, and shows the server message", async () => {
    const onSave = vi.fn().mockRejectedValue(new Error("Ya existe un registro para esa fecha"));
    render(<EntryForm entry={null} foods={{ data: null, error: "Sin conexión", reload: vi.fn() }} onChange={vi.fn()} onSave={onSave} />);
    type("Horas de sueño", "8");
    type("Vasos de agua", "5");
    submit("Guardar mi día");
    expect(await screen.findByText("Ya existe un registro para esa fecha")).toBeTruthy();
    expect(onSave.mock.calls[0][0].foodIds).toEqual([]);
  });
});

describe("exercise form", () => {
  it("sends sets, repetitions and weight as numbers for a strength session", async () => {
    const onSave = vi.fn().mockResolvedValue();
    render(<ExerciseForm onChange={vi.fn()} onSave={onSave} session={null} />);
    fireEvent.click(screen.getByLabelText("Pesas (fuerza)"));
    type("Nombre de la actividad", "Piernas");
    type("Fecha", "2026-03-01");
    fireEvent.click(screen.getByLabelText("Media"));
    type("Ejercicio 1", "Sentadilla");
    type("Series", "3");
    type("Repeticiones", "10");
    submit("Guardar sesión");
    expect(screen.getByRole("alert").textContent).toContain("el peso");
    type(/Peso en kg/, "0");
    submit("Guardar sesión");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({
      sessionDate: "2026-03-01", activityType: "PESAS", activityName: "Piernas", durationMinutes: null, intensity: "MEDIA", notes: null,
      strengthExercises: [{ exerciseName: "Sentadilla", sets: 3, repetitions: 10, weightKg: 0 }]
    }));
  });
});

describe("profile", () => {
  it("validates the weight and sends empty fields as null", async () => {
    const onSave = vi.fn().mockResolvedValue();
    render(<Profile onAccountDeleted={vi.fn()} onSave={onSave} profile={ready({ weightKg: null, heightCm: null, activityLevel: null })} user={{ name: "Ana", email: "ana@example.com" }} />);
    type(/Peso en kg/, "10");
    submit("Guardar perfil");
    expect(screen.getByRole("alert").textContent).toContain("entre 20 y 400");
    type(/Peso en kg/, "62.5");
    submit("Guardar perfil");
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ weightKg: 62.5, heightCm: null, activityLevel: null }));
  });
});
