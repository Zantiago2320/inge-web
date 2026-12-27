import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Entries from "./Entries.jsx";

afterEach(cleanup);

const entriesResource = (data) => ({ data, error: "", reload: vi.fn() });
const foodsResource = { data: [], error: "", reload: vi.fn() };
const entry = {
  id: 17,
  entryDate: "2026-03-01",
  sleepHours: 7.5,
  waterGlasses: 6,
  mood: null,
  notes: null,
  foods: []
};

describe("daily entry deletion", () => {
  it("asks for confirmation and deletes the selected entry", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const onDelete = vi.fn().mockResolvedValue();
    render(<Entries entries={entriesResource([entry])} foods={foodsResource} onDelete={onDelete} onSave={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Eliminar el/ }));

    expect(window.confirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(entry));
    expect(await screen.findByText("El registro se eliminó.")).toBeTruthy();
  });

  it("does not delete when confirmation is cancelled", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const onDelete = vi.fn();
    render(<Entries entries={entriesResource([entry])} foods={foodsResource} onDelete={onDelete} onSave={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /Eliminar el/ }));

    expect(onDelete).not.toHaveBeenCalled();
  });
});
