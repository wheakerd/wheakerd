import { layout, measure } from "./metrics.mjs";
import { frost, glass, loop, svg, text } from "./theme.mjs";

const page = (theme, width, height) =>
  theme === "auto" ? `<rect width="${width}" height="${height}" style="fill: var(--page)" />` : "";
const ink = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

// Wrapped text with highlighter strokes behind the words between asterisks.
function paragraph(value, { x, y, size, limit, leading, hue, color = "page-ink" }) {
  const lines = layout(value, size, "casual", limit);
  return {
    bottom: y + (lines.length - 1) * leading,
    markup: lines
      .map((line, index) => {
        const base = y + index * leading;
        const marks = line.marks.map(
          ({ start, end }) =>
            `<path d="M${(x + start - 3).toFixed(1)} ${(base - size * 0.3).toFixed(1)}L${(x + end + 4).toFixed(1)} ${(base - size * 0.42).toFixed(1)}L${(x + end + 2).toFixed(1)} ${(base + size * 0.2).toFixed(1)}L${(x + start - 5).toFixed(1)} ${(base + size * 0.28).toFixed(1)}Z" style="fill: var(--${hue})" fill-opacity="0.5" />`,
        );
        return marks.join("") + text(x, base, size, "casual", color, line.text);
      })
      .join("\n  "),
  };
}

// One line runs through every heading. It starts as a tangle and ends straight,
// addressed to the reader. Each figure enters at 0,0 and leaves at 420,0.
const figures = {
  tangle: `<circle cx="206" cy="-54" r="56" style="fill: var(--amber)" />
    <path class="thread" d="M0 0C60 0 66 -78 118 -88S196 -26 152 -10S84 -58 146 -100S262 -78 232 -24S150 -14 188 -74S318 -112 312 -52S246 -2 288 -22S350 0 420 0" />`,
  loops: `<circle cx="126" cy="-50" r="25" style="fill: var(--coral)" /><circle cx="266" cy="-50" r="25" style="fill: var(--sky)" />
    <path class="thread" d="M0 0H70C150 0 176 -34 164 -66S96 -92 88 -50S130 0 210 0C290 0 316 -34 304 -66S236 -92 228 -50S270 0 350 0H420" />`,
  steps: `<path d="M64 0V-32H376V0Z" style="fill: var(--mint)" /><path d="M126 -32V-64H314V-32Z" style="fill: var(--sky)" /><path d="M188 -64V-96H252V-64Z" style="fill: var(--violet)" />
    <path class="thread" d="M0 0H64V-32H126V-64H188V-96H252V-64H314V-32H376V0H420" />`,
  plug: `<rect x="172" y="-80" width="58" height="50" rx="12" style="fill: var(--sky)" /><rect x="282" y="-86" width="58" height="62" rx="16" style="fill: var(--amber)" />
    <path class="thread" d="M0 0H50C110 0 100 -55 150 -55H172M172 -68a12 12 0 0 1 12 -12H218a12 12 0 0 1 12 12V-42a12 12 0 0 1 -12 12H184a12 12 0 0 1 -12 -12ZM230 -67H256M230 -43H256M282 -70a16 16 0 0 1 16 -16H324a16 16 0 0 1 16 16V-40a16 16 0 0 1 -16 16H298a16 16 0 0 1 -16 -16ZM340 -55C392 -55 356 0 420 0" />`,
  pulse: `<circle cx="196" cy="-50" r="50" style="fill: var(--mint)" />
    <path class="thread" d="M0 0H84L108 -36L132 0H160L194 -104L228 16L248 0H286L306 -28L326 0H420" />`,
  letter: `<rect x="300" y="-84" width="112" height="76" rx="12" style="fill: var(--pink)" />
    <path class="thread" d="M0 0H270C292 0 300 -8 300 -28V-72a12 12 0 0 1 12 -12H400a12 12 0 0 1 12 12V-20a12 12 0 0 1 -12 12H312M304 -78L356 -40L408 -78" />`,
};

export const headings = [
  ["understandable", "tangle", ["Systems that stay", "understandable"]],
  ["projects", "loops", ["Selected projects"]],
  ["superkernel", "steps", ["SuperKernel"]],
  ["toolbox", "plug", ["Systems toolbox"]],
  ["activity", "pulse", ["GitHub activity"]],
  ["contact", "letter", ["Get in touch"]],
];

export function heading(theme, [, figure, lines]) {
  const narrow = theme === "auto";
  const { width, size, leading, scale, start, first, drop, stroke } = narrow
    ? { width: 360, size: 28, leading: 32, scale: 0.4, start: 186, first: 26, drop: 56, stroke: 3 }
    : { width: 1200, size: 54, leading: 58, scale: 1, start: 742, first: lines.length > 1 ? 50 : 78, drop: 40, stroke: 5 };
  const base = first + (lines.length - 1) * leading + drop;
  const height = base + (narrow ? 10 : 20);
  const closes = figure === "letter" ? "" : `M${start + 420 * scale} ${base}H${width}`;
  return svg({
    title: lines.join(" "),
    description: `Section heading: ${lines.join(" ")}`,
    theme,
    width,
    height,
    subset: "-names",
    css: `.thread { fill: none; stroke: var(--page-ink); stroke-width: ${stroke / scale}px; stroke-linecap: round; stroke-linejoin: round; }`,
    body: `  ${page(theme, width, height)}
  ${lines.map((line, index) => text(0, first + index * leading, size, "display", "page-ink", line)).join("\n  ")}
  <path d="M${stroke / 2} ${base}H${start}${closes}" ${ink} style="stroke: var(--page-ink)" stroke-width="${stroke}" />
  <g transform="translate(${start} ${base}) scale(${scale})">
    ${figures[figure]}
  </g>`,
  });
}

function box(cx, cy, halfWidth, halfHeight, depth, hue) {
  const top = `M${cx} ${cy - halfHeight}L${cx + halfWidth} ${cy}L${cx} ${cy + halfHeight}L${cx - halfWidth} ${cy}Z`;
  const side = (sign) =>
    `M${cx + sign * halfWidth} ${cy}L${cx} ${cy + halfHeight}V${cy + halfHeight + depth}L${cx + sign * halfWidth} ${cy + depth}Z`;
  return `<path d="${side(1)}${side(-1)}${top}" style="fill: var(--${hue})" /><path d="${side(-1)}" style="fill: var(--dark)" fill-opacity="0.28" /><path d="${top}" fill="white" fill-opacity="0.4" />`;
}

const sheet = (x, y, turn) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M0 0H34L48 14V64H0Z" fill="white" style="stroke: var(--dark)" stroke-width="4" stroke-linejoin="round" /><path d="M10 26H38M10 38H38M10 50H26" style="stroke: var(--violet)" stroke-width="4" stroke-linecap="round" /></g>`;

// Drawn on a 260 by 170 area each.
const vignettes = [
  {
    name: "SuperKernel",
    words: "a component framework for *long-running* Swoole applications",
    hue: "amber",
    art: `<circle cx="126" cy="88" r="80" style="fill: var(--violet)" /><path d="M126 26A62 62 0 1 1 68 66" ${ink} style="stroke: var(--dark)" stroke-width="6" /><path d="M56 82L67 62L87 74" ${ink} style="stroke: var(--dark)" stroke-width="6" />${box(126, 96, 34, 16, 12, "sky")}${box(126, 76, 34, 16, 12, "amber")}`,
  },
  {
    name: "Single binaries",
    words: "tooling that packages a PHP project into *one file*",
    hue: "mint",
    art: `<circle cx="188" cy="92" r="70" style="fill: var(--sky)" /><path d="M138 98H160M152 88L162 98L152 108" ${ink} style="stroke: var(--dark)" stroke-width="6" /><g class="sheet-0">${sheet(8, 62, -12)}</g><g class="sheet-1">${sheet(44, 40, 4)}</g><g class="sheet-2">${sheet(76, 62, 14)}</g><g class="whole">${box(208, 72, 38, 18, 42, "mint")}</g>`,
  },
  {
    name: "Automation",
    words: "that keeps running systems *legible*",
    hue: "coral",
    art: `<circle cx="96" cy="92" r="76" style="fill: var(--coral)" /><rect x="34" y="36" width="172" height="112" rx="14" style="fill: var(--dark)" /><path d="M54 66H112M54 90H138M54 114H96" ${ink} style="stroke: var(--mint)" stroke-width="8" /><path d="M126 66H150M152 90H168" ${ink} style="stroke: var(--amber)" stroke-width="8" /><path d="M196 128L226 158" ${ink} style="stroke: var(--violet)" stroke-width="15" /><circle cx="170" cy="100" r="37" fill="white" fill-opacity="0.24" stroke="white" stroke-width="7" />`,
  },
];
// The files slide into the package one after another, 7.5 s into the loop.
const pack = (at, x, y) => {
  const inside = `transform: translate(${x}px, ${y}px) scale(0.42);`;
  return `0%, ${at}% { opacity: 1; transform: none; animation-timing-function: cubic-bezier(0.77, 0, 0.175, 1); } ${at + 5}% { opacity: 1; ${inside} } ${at + 5.1}%, 90% { opacity: 0; ${inside} } 90.1% { opacity: 0; transform: none; } 94%, 100% { opacity: 1; transform: none; }`;
};
const packing = loop({
  "sheet-0": pack(75, 170, 3),
  "sheet-1": pack(77.5, 141, 20),
  "sheet-2": pack(80, 115, -4),
  whole: "0%, 84% { transform: none; } 86% { transform: scale(1.04); } 88.5%, 100% { transform: none; }",
});
const promise = "Most of it is open source, and all of it is written to be *read as easily as it runs*.";

export function intro(theme) {
  const narrow = theme === "auto";
  const parts = [];
  let height;
  if (narrow) {
    vignettes.forEach(({ name, words, hue, art }, index) => {
      const y = index * 122;
      parts.push(`<g transform="translate(0 ${y + 4}) scale(0.56)">${art}</g>`);
      parts.push(text(152, y + 34, 19, "display", "page-ink", name));
      parts.push(paragraph(words, { x: 152, y: y + 57, size: 14, limit: 204, leading: 20, hue }).markup);
    });
    const end = paragraph(promise, { x: 2, y: 392, size: 15, limit: 352, leading: 23, hue: "violet" });
    parts.push(end.markup);
    height = end.bottom + 12;
  } else {
    let bottom = 0;
    vignettes.forEach(({ name, words, hue, art }, index) => {
      const x = index * 412;
      parts.push(`<g transform="translate(${x} 0) scale(1.12)">${art}</g>`);
      parts.push(text(x, 236, 32, "display", "page-ink", name));
      const caption = paragraph(words, { x, y: 272, size: 22, limit: 376, leading: 32, hue });
      parts.push(caption.markup);
      bottom = Math.max(bottom, caption.bottom);
    });
    const end = paragraph(promise, { x: 0, y: bottom + 64, size: 24, limit: 1190, leading: 34, hue: "violet" });
    parts.push(end.markup);
    height = end.bottom + 18;
  }
  const width = narrow ? 360 : 1200;
  return svg({
    title: "What I build",
    description: `I build the layer underneath PHP services. ${vignettes.map(({ name, words }) => `${name}: ${words}.`).join(" ")} ${promise}`.replaceAll("*", ""),
    theme,
    css: packing,
    width,
    height: Math.ceil(height),
    body: `  ${page(theme, width, Math.ceil(height))}${parts.join("\n  ")}`,
  });
}

const superkernelText = [
  "SuperKernel is a component-oriented PHP framework for long-running Swoole applications, built on *native PHP attributes*, a *PSR-11 container*, and the standard PSR interfaces. Every component is its own Composer package, so an application pulls in exactly the pieces it runs.",
  "It is in its release candidate stage: the components and the skernel project tool ship together as *1.0.0-rc.N* pre-releases, and only fixes land before 1.0.0.",
];

export function superkernel(theme) {
  const narrow = theme === "auto";
  const width = narrow ? 360 : 1200;
  const style = narrow ? { x: 2, size: 14.6, limit: 354, leading: 23 } : { x: 0, size: 23, limit: 1196, leading: 36 };
  let y = narrow ? 18 : 26;
  const parts = superkernelText.map((value, index) => {
    const block = paragraph(value, { ...style, y, hue: ["violet", "amber"][index] });
    y = block.bottom + style.leading * 1.5;
    return block.markup;
  });
  const height = Math.ceil(y - style.leading * 1.5 + style.size * 0.6);
  return svg({
    title: "About SuperKernel",
    description: superkernelText.join(" ").replaceAll("*", ""),
    theme,
    width,
    height,
    body: `  ${page(theme, width, height)}${parts.join("\n  ")}`,
  });
}

// What the framework covers, not which packages do it: the organization page
// lists those, and they change. Glyphs are drawn on a 60 by 60 area.
const areas = [
  ["Application", "amber", "console commands, events, and exception handling", "M8 16L24 30L8 44M30 46H52"],
  ["Container", "sky", "autowired services and typed configuration", "M30 6L54 18V42L30 54L6 42V18ZM6 18L30 30L54 18M30 30V54"],
  ["Attributes", "violet", "collected at build, restored at start", "M10 16L7 44M20 16L17 44M2 25H24M1 35H23M38 10H31V50H38M50 10H57V50H50"],
  ["AOP", "coral", "aspects woven in through source transformation", "M2 30H16M44 30H58M30 14L46 30L30 46L14 30ZM30 24V36M24 30H36"],
  ["Swoole", "mint", "HTTP serving, processes, and connection pools", "M4 16C14 4 22 28 32 16S50 4 56 16M4 32C14 20 22 44 32 32S50 20 56 32M4 48C14 36 22 60 32 48S50 36 56 48"],
  ["Integrations", "pink", "logging, MySQL, Redis, and files", "M22 14a14 14 0 1 0 0 28h6M38 46a14 14 0 1 0 0 -28h-6M20 30H40"],
];

export function superkernelAreas(theme) {
  const narrow = theme === "auto";
  const { width, columns, margin, gap, pad, panel, name, size, leading, glyph, blur, radius } = narrow
    ? { width: 360, columns: 1, margin: 12, gap: 10, pad: 16, panel: 84, name: 21, size: 14, leading: 19, glyph: 0.62, blur: 11, radius: 12 }
    : { width: 1200, columns: 3, margin: 32, gap: 22, pad: 24, panel: 158, name: 33, size: 20.5, leading: 29, glyph: 0.95, blur: 20, radius: 16 };
  const panelWidth = (width - margin * 2 - gap * (columns - 1)) / columns;
  const rows = Math.ceil(areas.length / columns);
  const height = margin * 2 + rows * panel + (rows - 1) * gap;
  const back = [];
  const front = [];
  areas.forEach(([area, hue, words, path], index) => {
    const x = margin + (index % columns) * (panelWidth + gap);
    const y = margin + Math.floor(index / columns) * (panel + gap);
    const r = name * (narrow ? 1.9 : 2);
    const side = 60 * glyph;
    back.push(`<circle cx="${x + panelWidth - r * 0.55}" cy="${y + r * 0.5}" r="${r}" style="fill: var(--${hue})" />`);
    front.push(glass(`panel-${index}`, x, y, panelWidth, panel, radius));
    front.push(text(x + pad, y + pad + name * 0.72, name, "display", "ink", area));
    front.push(`<g transform="translate(${x + panelWidth - side - pad * 0.8} ${y + pad * 0.72}) scale(${glyph})"><path d="${path}" ${ink} style="stroke: var(--ink)" stroke-width="5" /></g>`);
    front.push(paragraph(words, { x: x + pad, y: y + pad + name * 0.72 + leading * (narrow ? 1.2 : 1.35), size, limit: panelWidth - pad * (narrow ? 5 : 3.4), leading, hue, color: "ink" }).markup);
  });
  return svg({
    title: "What SuperKernel covers",
    description: areas.map(([area, , words]) => `${area}: ${words}.`).join(" "),
    theme,
    width,
    height,
    defs: frost(width, height, blur) + `<clipPath id="canvas"><rect width="${width}" height="${height}" rx="${radius * 1.4}" /></clipPath>`,
    body: `  <g clip-path="url(#canvas)">
  <g id="scene"><rect width="${width}" height="${height}" style="fill: var(--field)" />${back.join("")}</g>
  ${front.join("\n  ")}
  </g>`,
  });
}

const keyboard = [
  ["High-performance PHP runtimes and services", "violet", ["PHP", "Swoole", "TypeScript", "Vue", "Java"]],
  ["Distributed systems, network software, and tooling", "sky", ["Go", "Rust", "C/C++", "Linux", "Bash", "Lua"]],
  ["Containers, reproducible workflows, and tools", "mint", ["Docker", "Git", "Redis", "MySQL", "PostgreSQL", "CI/CD"]],
];

// The toolbox as a keyboard: the first key of each row carries the row's color,
// and CI/CD sits where Enter does.
export function toolbox(theme) {
  const narrow = theme === "auto";
  const { width, pad, size, key, gap, label, lift, radius } = narrow
    ? { width: 360, pad: 14, size: 17, key: 48, gap: 6, label: 12.6, lift: 7, radius: 9 }
    : { width: 1200, pad: 34, size: 30, key: 92, gap: 12, label: 20, lift: 13, radius: 15 };
  const limit = width - pad * 2;
  const parts = [];
  let y = pad;
  for (const [kind, hue, tools] of keyboard) {
    parts.push(text(pad + 2, y + label * 0.9, label, "casual", "soft", kind));
    y += Math.round(label * 1.6);
    const natural = (tool) => measure(tool, size, "display") + size * (tool === "CI/CD" ? 3 : 1.7);
    const rows = [[]];
    for (const tool of tools) {
      const used = rows.at(-1).reduce((total, other) => total + natural(other) + gap, 0);
      if (used > 0 && used + natural(tool) > limit) rows.push([]);
      rows.at(-1).push(tool);
    }
    for (const row of rows) {
      const extra = (limit - gap * (row.length - 1) - row.reduce((total, tool) => total + natural(tool), 0)) / row.length;
      let x = pad;
      for (const tool of row) {
        const keyWidth = natural(tool) + extra;
        const enter = tool === "CI/CD";
        const accent = tool === tools[0] ? hue : enter ? "coral" : "";
        const shape = (dy, h, r) => `x="${x.toFixed(1)}" y="${y + dy}" width="${keyWidth.toFixed(1)}" height="${h}" rx="${r}"`;
        parts.push(`<rect ${shape(0, key, radius)} style="fill: var(--${accent || "key-side"})" />`);
        if (accent) parts.push(`<rect ${shape(0, key, radius)} style="fill: var(--dark)" fill-opacity="0.38" />`);
        parts.push(`<rect ${shape(0, key - lift, radius)} style="fill: var(--${accent || "key-top"})" />`);
        const center = x + keyWidth / 2 - (enter ? size * 0.62 : 0);
        const middle = y + (key - lift) / 2;
        parts.push(text(center.toFixed(1), (middle + size * 0.35).toFixed(1), size, "display", accent ? "dark" : "ink", tool, 'text-anchor="middle"'));
        if (enter) {
          const ax = center + measure(tool, size, "display") / 2 + size * 0.45;
          const u = size / 10;
          parts.push(`<path d="M${(ax + 8 * u).toFixed(1)} ${(middle - 3.4 * u).toFixed(1)}v${(4.6 * u).toFixed(1)}h${(-7.4 * u).toFixed(1)}m${(2.8 * u).toFixed(1)} ${(-2.8 * u).toFixed(1)}l${(-2.8 * u).toFixed(1)} ${(2.8 * u).toFixed(1)}l${(2.8 * u).toFixed(1)} ${(2.8 * u).toFixed(1)}" ${ink} style="stroke: var(--dark)" stroke-width="${(1.3 * u).toFixed(1)}" />`);
        }
        x += keyWidth + gap;
      }
      y += key + gap;
    }
    y += narrow ? 10 : 14;
  }
  const height = Math.round(y - gap - (narrow ? 10 : 14) + pad);
  return svg({
    title: "Systems toolbox",
    description: keyboard.map(([kind, , tools]) => `${kind}: ${tools.join(", ")}.`).join(" "),
    theme,
    width,
    height,
    body: `  <rect width="${width}" height="${height}" rx="${radius * 1.9}" style="fill: var(--field)" />
  ${parts.join("\n  ")}`,
  });
}

export function microBinaries(theme) {
  const narrow = theme === "auto";
  const words = "Also in progress: prebuilt, with an API that picks the right build for a PHP version and extension set.";
  const [width, height] = narrow ? [360, 226] : [1200, 196];
  const boxes = narrow
    ? `${box(52, 34, 34, 16, 30, "coral")}${box(120, 34, 34, 16, 30, "sky")}${box(86, 54, 34, 16, 30, "violet")}`
    : `${box(100, 58, 62, 30, 52, "coral")}${box(224, 58, 62, 30, 52, "sky")}${box(162, 92, 62, 30, 52, "violet")}`;
  const at = narrow ? { x: 24, title: 134, y: 156, size: 14, limit: 318, leading: 19, name: 23 } : { x: 356, title: 84, y: 118, size: 21, limit: 790, leading: 30, name: 38 };
  return svg({
    title: "Prebuilt PHP micro binaries",
    description: words,
    theme,
    width,
    height,
    defs: frost(width, height, narrow ? 9 : 16) + `<clipPath id="canvas"><rect width="${width}" height="${height}" rx="${narrow ? 16 : 24}" /></clipPath>`,
    body: `  <g clip-path="url(#canvas)">
  <g id="scene"><rect width="${width}" height="${height}" style="fill: var(--amber)" /><circle cx="${width - 60}" cy="${narrow ? 30 : 20}" r="${narrow ? 60 : 130}" style="fill: var(--pink)" />${boxes}</g>
  ${narrow ? glass("panel", 10, 104, 340, 112, 12) : glass("panel", 324, 26, 850, 144, 18)}
  ${text(at.x, at.title, at.name, "display", "ink", "PHP micro binaries")}
  ${paragraph(words, { ...at, hue: "amber", color: "ink" }).markup}
  </g>`,
  });
}

// The page closes on the hero's sky: the line has become a flight path.
export function contact(theme) {
  const narrow = theme === "auto";
  const [width, height] = narrow ? [360, 334] : [1200, 372];
  const words =
    "For project questions and bug reports, open an issue in the relevant repository. For collaboration around PHP infrastructure, runtime performance, Linux tooling, or developer automation, write to";
  const plane = `<path d="M0 0L-116 44L-78 60Z" fill="white" /><path d="M0 0L-78 60L-60 98Z" style="fill: var(--pink)" /><path d="M0 0L-60 98L-46 72Z" style="fill: var(--violet)" /><path d="M0 0L-46 72L-8 88Z" fill="white" /><path d="M0 0L-116 44L-78 60L-60 98L-46 72L-8 88ZM0 0L-78 60M0 0L-46 72" ${ink} style="stroke: var(--dark)" stroke-width="4" />`;
  const at = narrow ? { x: 24, y: 152, size: 14, limit: 314, leading: 20 } : { x: 80, y: 96, size: 22, limit: 640, leading: 33 };
  const block = paragraph(words, { ...at, hue: "pink", color: "ink" });
  return svg({
    title: "Get in touch",
    description: `${words} wheakerd@gmail.com. Build deep. Ship clean. Keep the system legible.`,
    theme,
    width,
    height,
    defs: frost(width, height, narrow ? 9 : 16) + `<clipPath id="canvas"><rect width="${width}" height="${height}" rx="${narrow ? 16 : 24}" /></clipPath>`,
    body: `  <g clip-path="url(#canvas)">
  <g id="scene"><rect width="${width}" height="${height}" style="fill: var(--field)" />
    ${narrow ? `<circle cx="76" cy="126" r="62" style="fill: var(--orb)" />` : `<circle cx="800" cy="300" r="128" style="fill: var(--orb)" />`}
    ${narrow ? `<path d="M-4 96C80 110 60 30 130 40S150 96 176 78S220 66 238 60" ${ink} style="stroke: var(--ink)" stroke-width="3" stroke-dasharray="1 9" />` : `<path d="M690 372C760 220 900 330 930 230S840 150 900 130S1000 150 1026 132" ${ink} style="stroke: var(--ink)" stroke-width="5" stroke-dasharray="1 15" />`}
    <g transform="${narrow ? "translate(316 22) scale(0.62)" : "translate(1144 74)"}">${plane}</g>
  </g>
  ${narrow ? glass("panel", 10, 124, 340, 200, 14) : glass("panel", 44, 44, 716, 284, 18)}
  ${block.markup}
  ${text(at.x, block.bottom + (narrow ? 38 : 62), narrow ? 24 : 45, "display", "ink", "wheakerd@gmail.com")}
  ${text(at.x, block.bottom + (narrow ? 62 : 102), narrow ? 12.5 : 20, "casual", "soft", "Build deep. Ship clean. Keep the system legible.")}
  </g>`,
  });
}

// Everything that can be clicked is a luggage tag. The color sits at the tip;
// the body follows the theme and carries its own background, so it always reads.
export function tag(label, hue, arrow = "out") {
  const end = 36 + label.length * 8.4;
  const width = Math.ceil(end + 32);
  const shape = `M15 1H${width - 9}a8 8 0 0 1 8 8V27a8 8 0 0 1 -8 8H15L3 21.500a5 5 0 0 1 0 -7Z`;
  const arrows = { out: `M${end + 8} 23l8 -9m-7 0h7v7.500`, down: `M${end + 12} 12v12m-5 -5l5 5l5 -5` };
  return svg({
    title: label,
    description: arrow === "down" ? `Go to ${label}` : `Open ${label}`,
    theme: "auto",
    width,
    height: 36,
    subset: "-names",
    defs: `<clipPath id="tag"><path d="${shape}" /></clipPath>`,
    body: `  <g clip-path="url(#tag)"><rect width="${width}" height="36" style="fill: var(--tag)" /><rect width="27" height="36" style="fill: var(--${hue})" /></g>
  <path d="${shape}" fill="none" style="stroke: var(--${hue})" stroke-width="2" />
  <circle cx="15" cy="18" r="4" style="fill: var(--dark)" />
  ${text(36, 23, 14, "mono", "ink", label)}
  <path d="${arrows[arrow]}" ${ink} style="stroke: var(--ink)" stroke-width="2" />`,
  });
}
