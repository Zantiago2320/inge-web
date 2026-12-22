import logo from "../../assets/images/logo.svg";

/** Logo y nombre de la aplicación. */
export default function Brand({ className = "", nameClass = "" }) {
  return (
    <span className={`flex min-w-0 items-center gap-3 ${className}`}>
      <img alt="" className="size-10 shrink-0" height="40" src={logo} width="40" />
      <span className={`text-lg leading-tight font-semibold tracking-tight text-forest-800 ${nameClass}`}>Salud y Hábitos</span>
    </span>
  );
}
