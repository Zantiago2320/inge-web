// Gráfica de barras por día, dibujada con SVG (sin librerías externas).

const SVG_NS = "http://www.w3.org/2000/svg";
const HEIGHT = 220;
const MARGIN = { top: 22, right: 6, bottom: 38, left: 28 };
const MAX_BAR_WIDTH = 24;

/**
 * Prepara una gráfica dentro de `container` y devuelve una función para darle datos.
 * Cada punto es { date: "2026-12-22", value: número } o { date, value: null } si ese día no hay registro.
 */
export function createBarChart(container, { name, seriesClass, formatValue, minTop, band = null }) {
  const svg = svgElement("svg", { class: "chart-svg", height: HEIGHT, role: "img", tabindex: "0" });
  const tooltip = document.createElement("div");
  tooltip.className = "chart-tooltip hidden";
  const tooltipValue = document.createElement("strong");
  const tooltipDate = document.createElement("span");
  tooltip.append(tooltipValue, tooltipDate);
  container.replaceChildren(svg, tooltip);

  let points = [];
  let width = 0;
  let activeIndex = -1;
  let columns = [];

  function draw() {
    svg.replaceChildren();
    columns = [];
    hideTooltip();
    if (!width || !points.length) return;

    svg.setAttribute("width", width);
    svg.setAttribute("viewBox", `0 0 ${width} ${HEIGHT}`);
    const plotWidth = width - MARGIN.left - MARGIN.right;
    const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
    const baseline = MARGIN.top + plotHeight;
    const { top, step } = scaleFor(Math.max(minTop, ...points.map((point) => point.value ?? 0)));
    const y = (value) => baseline - (value / top) * plotHeight;

    if (band) {
      svg.append(svgElement("rect", {
        class: "chart-band", x: MARGIN.left, width: plotWidth, y: y(band.to), height: y(band.from) - y(band.to)
      }));
    }
    for (let tick = 0; tick <= top; tick += step) {
      svg.append(
        svgElement("line", { class: "chart-grid", x1: MARGIN.left, x2: width - MARGIN.right, y1: y(tick), y2: y(tick) }),
        svgText(tick, { x: MARGIN.left - 8, y: y(tick) + 4, "text-anchor": "end" })
      );
    }

    const slot = plotWidth / points.length;
    const barWidth = Math.min(MAX_BAR_WIDTH, Math.max(2, slot - 2));
    const isWeek = points.length <= 7;
    points.forEach((point, index) => {
      const center = MARGIN.left + slot * (index + 0.5);
      let bar = null;
      if (point.value !== null) {
        // Un cero registrado se ve como una línea mínima; un día sin registro queda vacío.
        const height = Math.max(2, baseline - y(point.value));
        bar = svgElement("path", {
          class: `chart-bar ${seriesClass}`,
          d: roundedBar(center - barWidth / 2, baseline - height, barWidth, height)
        });
        svg.append(bar);
        if (isWeek) {
          svg.append(svgText(point.value, { class: "chart-value", x: center, y: baseline - height - 6, "text-anchor": "middle" }));
        }
      }
      columns.push({ center, bar, top: point.value === null ? baseline : y(point.value) });
      drawDateLabel(point.date, index, center, baseline, isWeek);
    });
  }

  function drawDateLabel(date, index, center, baseline, isWeek) {
    if (isWeek) {
      svg.append(
        svgText(formatDay(date, { weekday: "short" }), { x: center, y: baseline + 17, "text-anchor": "middle" }),
        svgText(formatDay(date, { day: "numeric" }), { x: center, y: baseline + 32, "text-anchor": "middle" })
      );
      return;
    }
    // En el mes solo se rotula un día por semana, contando desde el más reciente.
    const fromLast = points.length - 1 - index;
    if (fromLast % 7 !== 0) return;
    const isLast = fromLast === 0;
    svg.append(svgText(formatDay(date, { day: "numeric", month: "short" }), {
      x: isLast ? width - MARGIN.right : center, y: baseline + 18, "text-anchor": isLast ? "end" : "middle"
    }));
  }

  function showTooltip(index) {
    if (!columns[index]) return;
    columns[activeIndex]?.bar?.classList.remove("active");
    activeIndex = index;
    const { center, bar, top } = columns[index];
    const point = points[index];
    bar?.classList.add("active");
    tooltipValue.textContent = point.value === null ? "Sin registro" : formatValue(point.value);
    tooltipDate.textContent = formatDay(point.date, { weekday: "long", day: "numeric", month: "long" });
    tooltip.classList.remove("hidden");
    const left = Math.min(Math.max(0, center - tooltip.offsetWidth / 2), width - tooltip.offsetWidth);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${Math.max(0, top - tooltip.offsetHeight - 8)}px`;
  }

  function hideTooltip() {
    columns[activeIndex]?.bar?.classList.remove("active");
    activeIndex = -1;
    tooltip.classList.add("hidden");
  }

  function showNearest(event) {
    if (!columns.length) return;
    const position = event.clientX - svg.getBoundingClientRect().left - MARGIN.left;
    const slot = (width - MARGIN.left - MARGIN.right) / columns.length;
    showTooltip(Math.min(columns.length - 1, Math.max(0, Math.floor(position / slot))));
  }

  svg.addEventListener("pointermove", showNearest);
  svg.addEventListener("pointerdown", showNearest);
  svg.addEventListener("pointerleave", (event) => {
    // En pantallas táctiles el dato sigue visible al levantar el dedo.
    if (event.pointerType !== "touch") hideTooltip();
  });
  svg.addEventListener("focus", () => { if (activeIndex < 0) showTooltip(points.length - 1); });
  svg.addEventListener("blur", hideTooltip);
  svg.addEventListener("keydown", (event) => {
    if (event.key === "Escape") return hideTooltip();
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    const start = activeIndex < 0 ? points.length - 1 : activeIndex + move;
    showTooltip(Math.min(points.length - 1, Math.max(0, start)));
  });

  // Se redibuja al ancho real para que los textos no se encojan en el celular.
  new ResizeObserver(([entry]) => {
    const nextWidth = Math.floor(entry.contentRect.width);
    if (nextWidth === width) return;
    width = nextWidth;
    draw();
  }).observe(container);

  return function update(nextPoints) {
    points = nextPoints;
    const logged = points.filter((point) => point.value !== null).length;
    svg.setAttribute("aria-label", `${name}: ${logged} de ${points.length} días con registro. Usa las flechas para recorrer los días; los valores también están en la tabla.`);
    draw();
  };
}

/** Elige divisiones enteras para el eje: como máximo cinco. */
function scaleFor(max) {
  const step = [1, 2, 3, 4, 5, 10].find((candidate) => max / candidate <= 5) ?? Math.ceil(max / 5);
  return { step, top: Math.ceil(max / step) * step };
}

function roundedBar(x, y, width, height) {
  const radius = Math.min(4, width / 2, height);
  return `M${x},${y + height} V${y + radius} Q${x},${y} ${x + radius},${y} H${x + width - radius} Q${x + width},${y} ${x + width},${y + radius} V${y + height} Z`;
}

function formatDay(value, options) {
  return new Intl.DateTimeFormat("es", options).format(new Date(`${value}T12:00:00`));
}

function svgElement(tag, attributes) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

function svgText(content, attributes) {
  const element = svgElement("text", { class: "chart-label", ...attributes });
  element.textContent = content;
  return element;
}
