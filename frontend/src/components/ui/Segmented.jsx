/** Interruptor para elegir una entre pocas vistas, por ejemplo Semana o Mes. */
export default function Segmented({ label, options, value, onChange, className = "" }) {
  return (
    <div aria-label={label} className={`flex gap-1 rounded-full bg-sage-100 p-1 ${className}`} role="group">
      {options.map(([id, text]) => (
        <button
          aria-pressed={value === id}
          className={`min-h-11 flex-1 rounded-full px-4 text-sm font-semibold transition-colors ${value === id ? "bg-forest-700 text-ivory" : "text-forest-800 hover:bg-sage-200"}`}
          key={id}
          onClick={() => onChange(id)}
          type="button"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
