import Icon from "./Icon.jsx";

/** Título y descripción con los que empieza cada sección. */
export function PageHeader({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight text-forest-800 wrap-anywhere sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl leading-7 text-muted">{description}</p>}
      </div>
      {children}
    </header>
  );
}

export function Card({ as: Tag = "section", className = "", children, ...props }) {
  return <Tag className={`min-w-0 rounded-3xl border border-line bg-ivory p-5 shadow-card sm:p-7 ${className}`} {...props}>{children}</Tag>;
}

/** Título de tarjeta. `headingRef` permite llevar el foco hasta él, por ejemplo al editar. */
export function CardTitle({ icon, tone, headingRef, description, aside, children }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {icon && <IconBadge name={icon} tone={tone} />}
        <div className="min-w-0">
          <h2 className="scroll-mt-24 text-xl font-semibold tracking-tight text-forest-800 outline-none" ref={headingRef} tabIndex={headingRef ? -1 : undefined}>{children}</h2>
          {description && <p className="mt-0.5 text-sm leading-6 text-muted">{description}</p>}
        </div>
      </div>
      {aside}
    </div>
  );
}

const BADGE_TONES = {
  sage: "bg-sage-100 text-forest-700",
  lake: "bg-lake-50 text-lake-700",
  honey: "bg-honey-50 text-honey-700",
  clay: "bg-clay-50 text-clay-700"
};

export function IconBadge({ name, tone = "sage", className = "size-11" }) {
  return <span className={`grid shrink-0 place-items-center rounded-2xl ${BADGE_TONES[tone]} ${className}`}><Icon name={name} /></span>;
}

export function Count({ children }) {
  return <span className="shrink-0 rounded-full bg-sage-100 px-3 py-1 text-sm font-semibold text-forest-700 tabular-nums">{children}</span>;
}

/** Dato destacado con su etiqueta. Va dentro de un <dl>. */
export function StatTile({ icon, tone, label, value, detail }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-3xl border border-line bg-ivory p-4 shadow-card sm:p-5">
      <dt className="flex flex-col items-start gap-2 text-sm font-medium text-muted sm:flex-row sm:items-center sm:gap-3">
        <IconBadge className="size-9" name={icon} tone={tone} />
        {label}
      </dt>
      <dd className="mt-auto text-2xl font-semibold tracking-tight text-forest-800 sm:text-3xl">{value}</dd>
      {detail && <dd className="-mt-2 text-sm text-muted">{detail}</dd>}
    </div>
  );
}
