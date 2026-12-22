import Icon from "./Icon.jsx";

const VARIANTS = {
  primary: "bg-forest-700 text-ivory shadow-sm hover:bg-forest-800",
  secondary: "border border-sage-300 bg-ivory text-forest-700 hover:bg-sage-50",
  soft: "bg-sage-100 text-forest-700 hover:bg-sage-200",
  danger: "border border-clay-200 bg-ivory text-clay-700 hover:bg-clay-50"
};

/** Botón común de la aplicación. Mide al menos 44 px de alto para pulsarlo con comodidad. */
export default function Button({ variant = "primary", icon, className = "", children, ...props }) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors disabled:cursor-default disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      type="button"
      {...props}
    >
      {icon && <Icon className="size-4.5" name={icon} />}
      {children}
    </button>
  );
}
