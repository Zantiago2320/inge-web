import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteAccount } from "../reactAuth.js";
import Profile from "./Profile.jsx";

vi.mock("../reactAuth.js", () => ({ deleteAccount: vi.fn() }));
vi.mock("./ui/Modal.jsx", () => ({
  default: ({ title, onClose, children }) => (
    <div aria-label={title} role="dialog">
      <button onClick={onClose} type="button">Cerrar modal</button>
      {children}
    </div>
  )
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function renderProfile(onAccountDeleted = vi.fn()) {
  render(
    <Profile
      onAccountDeleted={onAccountDeleted}
      onSave={vi.fn()}
      profile={{ data: null, error: "", reload: vi.fn() }}
      user={{ name: "Ana", email: "ana@example.com" }}
    />
  );
  return onAccountDeleted;
}

describe("account deletion confirmation", () => {
  it("requires the current password and signs out only after successful deletion", async () => {
    deleteAccount.mockResolvedValue(null);
    const onAccountDeleted = renderProfile();

    fireEvent.click(screen.getByRole("button", { name: "Eliminar cuenta" }));
    fireEvent.change(screen.getByLabelText("Contraseña actual"), { target: { value: "current-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar y eliminar" }));

    await waitFor(() => {
      expect(deleteAccount).toHaveBeenCalledWith("current-password");
      expect(onAccountDeleted).toHaveBeenCalledOnce();
    });
  });

  it("keeps the account active and reports an incorrect password", async () => {
    deleteAccount.mockRejectedValue(new Error("La contraseña actual no es correcta."));
    const onAccountDeleted = renderProfile();

    fireEvent.click(screen.getByRole("button", { name: "Eliminar cuenta" }));
    fireEvent.change(screen.getByLabelText("Contraseña actual"), { target: { value: "incorrect-password" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar y eliminar" }));

    expect((await screen.findByRole("alert")).textContent).toContain("La contraseña actual no es correcta.");
    expect(onAccountDeleted).not.toHaveBeenCalled();
  });
});
