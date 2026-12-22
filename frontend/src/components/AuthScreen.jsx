import { useState } from "react";
import { authenticate } from "../reactAuth.js";
import Brand from "./Brand.jsx";
import Button from "./ui/Button.jsx";
import { Field, TextInput } from "./ui/Fields.jsx";
import HealthNotice from "./ui/HealthNotice.jsx";
import Icon from "./ui/Icon.jsx";
import Segmented from "./ui/Segmented.jsx";
import { FormMessage } from "./ui/States.jsx";

const MODES = [["login", "Iniciar sesión"], ["register", "Crear cuenta"]];

export default function AuthScreen({ onAuthenticated, notice }) {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const registering = mode === "register";

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const values = new FormData(event.currentTarget);
    const payload = {
      email: String(values.get("email")).trim(),
      password: String(values.get("password"))
    };
    if (registering) payload.name = String(values.get("name")).trim();
    try {
      onAuthenticated(await authenticate(mode, payload));
    } catch (authError) {
      setError(authError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.05fr_1fr]">
      <section className="relative flex flex-col overflow-hidden bg-sage-100 px-5 pt-6 pb-20 sm:px-10 lg:p-14">
        <Brand />
        <div className="relative z-10 mt-8 max-w-xl lg:my-auto">
          <h1 className="text-3xl leading-tight font-semibold tracking-tight text-forest-800 sm:text-5xl">
            Pequeños pasos, <br className="max-sm:hidden" />un día a la vez.
          </h1>
          <p className="mt-4 leading-7 text-ink sm:mt-6 sm:text-lg sm:leading-8">Registra cómo descansas y te sientes. Lo importante es observarte con amabilidad.</p>
          <HealthNotice className="mt-5 lg:mt-8" />
          <p className="mt-6 hidden items-start gap-3 text-muted lg:flex"><Icon className="mt-0.5 size-5 text-sage-600" name="sprout" />Un registro sencillo puede ayudarte a notar tus propios patrones.</p>
        </div>
        <Icon className="pointer-events-none absolute -right-16 -bottom-20 size-72 stroke-[0.6] text-sage-200 lg:size-96" name="leaf" />
      </section>

      <main className="relative z-10 -mt-12 grid content-center px-4 pb-10 sm:px-10 lg:mt-0 lg:py-12">
        <div className="mx-auto w-full max-w-md">
          <div className="rounded-3xl border border-line bg-ivory p-5 shadow-card sm:p-8">
            <Segmented label="Acceso" onChange={changeMode} options={MODES} value={mode} />
            <h2 className="mt-7 text-2xl font-semibold tracking-tight text-forest-800">{registering ? "Empecemos con calma" : "Qué bueno verte"}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {registering ? "Crea tu cuenta para guardar tus registros de forma privada." : "Ingresa para continuar con tu registro."}
            </p>
            {notice && <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-honey-50 p-3.5 text-sm leading-6 text-honey-700" role="status"><Icon className="mt-0.5 size-5" name="alert" />{notice}</p>}
            <form className="mt-6 space-y-5" onSubmit={submit}>
              {registering && <Field label="Nombre"><TextInput autoComplete="name" maxLength={120} name="name" required /></Field>}
              <Field label="Correo electrónico"><TextInput autoComplete="email" maxLength={190} name="email" required type="email" /></Field>
              <Field hint={registering ? "mínimo 8 caracteres" : undefined} label="Contraseña">
                <TextInput autoComplete={registering ? "new-password" : "current-password"} maxLength={72} minLength={registering ? 8 : undefined} name="password" required type="password" />
              </Field>
              <FormMessage error={error} />
              <Button className="min-h-12 w-full" disabled={busy} type="submit">{busy ? "Un momento…" : registering ? "Crear mi cuenta" : "Iniciar sesión"}</Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
