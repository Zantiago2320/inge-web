import { useLayoutEffect, useRef, useState } from "react";

const HEIGHT = 270;
const MARGIN = { top: 22, right: 6, bottom: 38, left: 28 };
const MAX_BAR_WIDTH = 28;
const BASELINE = HEIGHT - MARGIN.bottom;
const LABEL_CLASS = "fill-muted text-xs tabular-nums";

/**
 * Gráfica de barras por día, dibujada con SVG (sin librerías externas).
 * Cada punto es { date: "2026-12-22", value: número }, o value: null si ese día no hay registro.
 */
export default function BarChart({ name, points, barClass, formatValue, minTop, band }) {
  const container = useRef(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(null);

  // Se dibuja al ancho real para que los textos no se encojan en el celular.
  useLayoutEffect(() => {
    setWidth(container.current.clientWidth);
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  const last = points.length - 1;
  const plotWidth = width - MARGIN.left - MARGIN.right;
  const slot = plotWidth / points.length;
  const barWidth = Math.min(MAX_BAR_WIDTH, Math.max(2, slot - 2));
  const isWeek = points.length <= 7;
  const { top, step } = scaleFor(Math.max(minTop, ...points.map((point) => point.value ?? 0)));
  const y = (value) => BASELINE - (value / top) * (BASELINE - MARGIN.top);
  const center = (index) => MARGIN.left + slot * (index + 0.5);
  const ticks = Array.from({ length: top / step + 1 }, (_, index) => index * step);
  const logged = points.filter((point) => point.value !== null).length;
  const activePoint = active === null ? null : points[active];

  function showNearest(event) {
    const position = event.clientX - event.currentTarget.getBoundingClientRect().left - MARGIN.left;
    setActive(Math.min(last, Math.max(0, Math.floor(position / slot))));
  }

  function onKeyDown(event) {
    if (event.key === "Escape") return setActive(null);
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((current) => current === null ? last : Math.min(last, Math.max(0, current + move)));
  }

  return (
    <div className="relative mt-4 min-h-[270px]" ref={container}>
      {width > 0 && (
        <svg
          aria-label={`${name}: ${logged} de ${points.length} días con registro. Usa las flechas para recorrer los días; los valores también están en la tabla.`}
          className="block touch-pan-y rounded-lg focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-700"
          height={HEIGHT}
          onBlur={() => setActive(null)}
          onFocus={() => setActive((current) => current ?? last)}
          onKeyDown={onKeyDown}
          onPointerDown={showNearest}
          onPointerLeave={(event) => { if (event.pointerType !== "touch") setActive(null); }}
          onPointerMove={showNearest}
          role="img"
          tabIndex={0}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          width={width}
        >
          {band && <rect className="fill-sage-200/70" height={y(band.from) - y(band.to)} width={plotWidth} x={MARGIN.left} y={y(band.to)} />}
          {ticks.map((tick) => (
            <g key={tick}>
              <line className="stroke-line" x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} />
              <text className={LABEL_CLASS} textAnchor="end" x={MARGIN.left - 8} y={y(tick) + 4}>{tick}</text>
            </g>
          ))}
          {points.map((point, index) => {
            // Un cero registrado se ve como una línea mínima; un día sin registro queda vacío.
            const height = point.value === null ? 0 : Math.max(2, BASELINE - y(point.value));
            return (
              <g key={point.date}>
                {point.value !== null && (
                  <path className={`${barClass} ${active === index ? "opacity-75" : ""}`} d={roundedBar(center(index) - barWidth / 2, BASELINE - height, barWidth, height)} />
                )}
                {point.value !== null && isWeek && (
                  <text className="fill-ink text-xs font-semibold" textAnchor="middle" x={center(index)} y={BASELINE - height - 6}>{point.value}</text>
                )}
                <DateLabel center={center(index)} date={point.date} fromLast={last - index} isWeek={isWeek} right={width - MARGIN.right} />
              </g>
            );
          })}
        </svg>
      )}
      {activePoint && width > 0 && (
        <div
          className="pointer-events-none absolute z-10 grid gap-0.5 whitespace-nowrap rounded-xl bg-forest-900 px-3.5 py-2 text-xs text-ivory"
          style={{
            left: center(active),
            top: Math.max(54, y(activePoint.value ?? 0) - 8),
            // Se desplaza según la posición para que nunca se salga por los lados.
            transform: `translate(-${(center(active) / width) * 100}%, -100%)`
          }}
        >
          <strong className="text-sm">{activePoint.value === null ? "Sin registro" : formatValue(activePoint.value)}</strong>
          <span>{formatDay(activePoint.date, { weekday: "long", day: "numeric", month: "long" })}</span>
        </div>
      )}
    </div>
  );
}

function DateLabel({ date, center, fromLast, isWeek, right }) {
  if (isWeek) {
    return (
      <>
        <text className={LABEL_CLASS} textAnchor="middle" x={center} y={BASELINE + 17}>{formatDay(date, { weekday: "short" })}</text>
        <text className={LABEL_CLASS} textAnchor="middle" x={center} y={BASELINE + 32}>{formatDay(date, { day: "numeric" })}</text>
      </>
    );
  }
  // En el mes solo se rotula un día por semana, contando desde el más reciente.
  if (fromLast % 7 !== 0) return null;
  const isLast = fromLast === 0;
  return (
    <text className={LABEL_CLASS} textAnchor={isLast ? "end" : "middle"} x={isLast ? right : center} y={BASELINE + 18}>
      {formatDay(date, { day: "numeric", month: "short" })}
    </text>
  );
}

/** Elige divisiones enteras para el eje: como máximo cinco. */
function scaleFor(max) {
  const step = [1, 2, 3, 4, 5, 10].find((candidate) => max / candidate <= 5) ?? Math.ceil(max / 5);
  return { step, top: Math.ceil(max / step) * step };
}

function roundedBar(x, y, width, height) {
  const radius = Math.min(6, width / 2, height);
  return `M${x},${y + height} V${y + radius} Q${x},${y} ${x + radius},${y} H${x + width - radius} Q${x + width},${y} ${x + width},${y + radius} V${y + height} Z`;
}

function formatDay(value, options) {
  return new Intl.DateTimeFormat("es", options).format(new Date(`${value}T12:00:00`));
}
