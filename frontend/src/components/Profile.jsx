import { useState } from "react";
import { ACTIVITY_LEVELS } from "../labels.js";
import { deleteAccount } from "../reactAuth.js";
import Button from "./ui/Button.jsx";
import { Choice, Field, FieldGroup, TextInput } from "./ui/Fields.jsx";
import { Card, CardTitle, IconBadge, PageHeader } from "./ui/Layout.jsx";
import Modal from "./ui/Modal.jsx";
import { FormMessage, ResourceView } from "./ui/States.jsx";

export default function Profile({ profile, user, onSave, onAccountDeleted }) {
  return (
    <div className="space-y-7">
      <PageHeader description="Estos datos son opcionales y solo están asociados a tu cuenta." title="Mi perfil" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Card>
          <div className="flex items-center gap-4">
            <IconBadge className="size-14" name="user" />
            <div className="min-w-0">
              <h2 className="text-xl font-semibold tracking-tight text-forest-800 wrap-anywhere">{user.name}</h2>
              <p className="text-sm text-muted wrap-anywhere">{user.email}</p>
            </div>
          </div>
          {profile.data && (
            <dl className="mt-6 divide-y divide-line border-t border-line">
              <Row label="Peso" value={profile.data.weightKg && `${profile.data.weightKg} kg`} />
              <Row label="Estatura" value={profile.data.heightCm && `${profile.data.heightCm} cm`} />
              <Row label="Nivel de actividad" value={ACTIVITY_LEVELS[profile.data.activityLevel]} />
            </dl>
          )}
        </Card>
        <Card className="space-y-6">
          <CardTitle description="Puedes completar solo lo que quieras." icon="edit">Tus datos</CardTitle>
          <ResourceView label="Cargando tu perfil…" resource={profile}>
            {profile.data && <ProfileForm onSave={onSave} profile={profile.data} />}
          </ResourceView>
        </Card>
      </div>
      <DeleteAccount onDeleted={onAccountDeleted} />
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5 last:pb-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={value ? "font-semibold text-forest-800" : "text-sm text-muted"}>{value || "Sin indicar"}</dd>
    </div>
  );
}

function ProfileForm({ profile, onSave }) {
  const [form, setForm] = useState({
    weightKg: String(profile.weightKg ?? ""),
    heightCm: String(profile.heightCm ?? ""),
    activityLevel: profile.activityLevel ?? ""
  });
  const [message, setMessage] = useState({ error: "", success: "" });
  const [busy, setBusy] = useState(false);

  function update(name, value) {
    setMessage({ error: "", success: "" });
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setMessage({ error: "", success: "" });
    const weightKg = form.weightKg === "" ? null : Number(form.weightKg);
    const heightCm = form.heightCm === "" ? null : Number(form.heightCm);
    if (weightKg !== null && !(weightKg >= 20 && weightKg <= 400)) {
      setMessage({ error: "El peso debe estar entre 20 y 400 kg.", success: "" });
      return;
    }
    if (heightCm !== null && !(heightCm >= 50 && heightCm <= 260)) {
      setMessage({ error: "La estatura debe estar entre 50 y 260 cm.", success: "" });
      return;
    }
    setBusy(true);
    try {
      await onSave({ weightKg, heightCm, activityLevel: form.activityLevel || null });
      setMessage({ error: "", success: "Tu perfil se actualizó." });
    } catch (saveError) {
      setMessage({ error: saveError.message, success: "" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={submit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field hint="opcional" label="Peso en kg">
          <TextInput inputMode="decimal" max="400" min="20" name="weightKg" onChange={(event) => update("weightKg", event.target.value)} placeholder="Entre 20 y 400" step="0.01" type="number" value={form.weightKg} />
        </Field>
        <Field hint="opcional" label="Estatura en cm">
          <TextInput inputMode="decimal" max="260" min="50" name="heightCm" onChange={(event) => update("heightCm", event.target.value)} placeholder="Entre 50 y 260" step="0.01" type="number" value={form.heightCm} />
        </Field>
      </div>
      <FieldGroup hint="opcional" legend="Nivel de actividad">
        <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
          {Object.entries(ACTIVITY_LEVELS).map(([value, label]) => (
            <Choice checked={form.activityLevel === value} key={value} name="activityLevel" onChange={() => update("activityLevel", value)} value={value}>{label}</Choice>
          ))}
          <Choice checked={form.activityLevel === ""} name="activityLevel" onChange={() => update("activityLevel", "")} value="">Prefiero no indicar</Choice>
        </div>
      </FieldGroup>
      <FormMessage {...message} />
      <Button className="min-h-12 w-full sm:w-auto sm:px-8" disabled={busy} type="submit">{busy ? "Guardando…" : "Guardar perfil"}</Button>
    </form>
  );
}

function DeleteAccount({ onDeleted }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [password, setPassword] = useState("");

  function closeConfirmation() {
    setConfirming(false);
    setPassword("");
    setError("");
  }

  async function remove(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await deleteAccount(password);
      onDeleted();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-3xl border border-clay-200 bg-clay-50 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-lg font-semibold text-clay-700">Eliminar mi cuenta</h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-ink">Se eliminarán tu perfil, registros diarios, alimentos asociados y sesiones de ejercicio. Esta acción no se puede deshacer.</p>
        </div>
        <Button disabled={busy} icon="trash" onClick={() => setConfirming(true)} variant="danger">Eliminar cuenta</Button>
      </div>
      {!confirming && <FormMessage error={error} />}
      {confirming && (
        <Modal onClose={closeConfirmation} title="Confirma la eliminación de tu cuenta">
          <form className="space-y-5" onSubmit={remove}>
            <p className="text-sm leading-6 text-muted">
              Esta acción eliminará tu perfil y tus registros asociados de forma permanente. Escribe tu contraseña actual para continuar.
            </p>
            <Field label="Contraseña actual">
              <TextInput autoComplete="current-password" maxLength={72} minLength={8} name="password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
            </Field>
            <FormMessage error={error} />
            <div className="flex flex-wrap justify-end gap-3">
              <Button disabled={busy} onClick={closeConfirmation} variant="secondary">Cancelar</Button>
              <Button disabled={busy} icon="trash" type="submit" variant="danger">
                {busy ? "Eliminando…" : "Confirmar y eliminar"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
