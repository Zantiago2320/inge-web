import Icon from "./Icon.jsx";

/** Aviso de salud: se ve al entrar y al final de cada sección. */
export default function HealthNotice({ className = "" }) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl border border-honey-700/30 bg-honey-50 p-4 text-ink ${className}`} role="note">
      <Icon className="mt-0.5 size-6 text-honey-700" name="alert" />
      <div>
        <p className="font-semibold text-honey-700">Esta app no reemplaza a un profesional de la salud</p>
        <p className="mt-1 text-sm leading-6">Es una herramienta de seguimiento personal: no diagnostica ni trata. Si tienes dudas sobre tu bienestar, consulta a un profesional.</p>
      </div>
    </div>
  );
}
