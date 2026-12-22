import { useRef } from "react";
import Icon from "./Icon.jsx";

const CONTROL_CLASS = "min-h-12 w-full min-w-0 rounded-2xl border border-field bg-white px-4 text-ink transition-colors placeholder:text-muted/80 hover:border-sage-600 focus:border-forest-700 focus:outline-2 focus:outline-sage-300";

export function Field({ label, hint, className = "", children }) {
  return (
    <label className={`block min-w-0 text-sm font-medium text-ink ${className}`}>
      <span className="mb-2 block">{label} {hint && <span className="font-normal text-muted">({hint})</span>}</span>
      {children}
    </label>
  );
}

export function TextInput(props) {
  return <input className={CONTROL_CLASS} {...props} />;
}

export function TextArea(props) {
  return <textarea className={`${CONTROL_CLASS} py-3 leading-6`} rows="3" {...props} />;
}

/** Campo numérico con botones para restar y sumar. También se puede escribir el valor. */
export function NumberStepper({ label, unit, icon, onChange, value, ...props }) {
  const input = useRef(null);

  function move(direction) {
    // El navegador respeta el mínimo, el máximo y el paso definidos en el campo.
    if (direction > 0) input.current.stepUp();
    else input.current.stepDown();
    onChange(input.current.value);
  }

  return (
    <div className="min-w-0 rounded-2xl bg-sage-50 p-4">
      <label className="flex items-center gap-2 text-sm font-medium text-ink" htmlFor={`field-${props.name}`}>
        <Icon className="size-5 text-sage-600" name={icon} />{label}
      </label>
      <div className="mt-3 flex items-center gap-2">
        <StepButton icon="minus" label={`Restar ${unit}`} onClick={() => move(-1)} />
        <input
          className="min-h-12 w-full min-w-0 rounded-2xl border border-field bg-white px-2 text-center text-xl font-semibold text-forest-800 [appearance:textfield] placeholder:text-base placeholder:font-normal placeholder:text-muted/80 focus:border-forest-700 focus:outline-2 focus:outline-sage-300 [&::-webkit-inner-spin-button]:appearance-none"
          id={`field-${props.name}`}
          onChange={(event) => onChange(event.target.value)}
          ref={input}
          type="number"
          value={value}
          {...props}
        />
        <StepButton icon="plus" label={`Sumar ${unit}`} onClick={() => move(1)} />
      </div>
    </div>
  );
}

function StepButton({ icon, label, onClick }) {
  return (
    <button aria-label={label} className="grid size-11 shrink-0 place-items-center rounded-full bg-sage-200 text-forest-700 transition-colors hover:bg-sage-300" onClick={onClick} type="button">
      <Icon name={icon} />
    </button>
  );
}

/** Opción que se elige tocándola. Por dentro es una casilla o un botón de opción normal. */
export function Choice({ type = "radio", icon, className = "", children, ...props }) {
  return (
    <label className={`relative flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-2xl border border-line bg-white px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-sage-400 has-checked:border-forest-700 has-checked:bg-sage-100 has-checked:text-forest-800 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sage-400 ${className}`}>
      <input className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-2xl opacity-0" type={type} {...props} />
      {icon && <Icon className="size-5 text-sage-600" name={icon} />}
      <span className="min-w-0 wrap-anywhere">{children}</span>
      {type === "checkbox" && <Icon className="ml-auto hidden size-4 peer-checked:block" name="check" />}
    </label>
  );
}

export function FieldGroup({ legend, hint, icon, aside, children }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 flex w-full items-center gap-2 text-sm font-medium text-ink">
        {icon && <Icon className="size-5 text-sage-600" name={icon} />}
        <span>{legend} {hint && <span className="font-normal text-muted">({hint})</span>}</span>
        {aside}
      </legend>
      {children}
    </fieldset>
  );
}
