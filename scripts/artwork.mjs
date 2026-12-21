import { frost, glass, loop, svg, text } from "./theme.mjs";

const tagline = "Building a more understandable tomorrow";
// Advance of each character of the tagline in the casual font, in em.
const taglineStops = [
  0, 0.6, 1.19, 1.54, 1.89, 2.49, 2.84, 3.44, 4.04, 4.34, 4.94, 5.24, 6.09, 6.69, 7.14, 7.72, 8.02, 8.62, 9.22, 9.82,
  10.42, 10.87, 11.41, 11.89, 12.49, 13.09, 13.69, 14.29, 14.89, 15.24, 15.84, 16.14, 16.64, 17.24, 18.09, 18.69, 19.14,
  19.59, 20.18, 20.97,
];

// GreetingController from the http-server page of the SuperKernel documentation.
const code = [
  ["#[Controller('/greetings')]", "collected at build, no scan at start"],
  ["final readonly class GreetingController"],
  ["{"],
  ["    #[RequestMapping('/{name}')]", "{name} arrives as a typed value"],
  ["    public function show(string $name): array"],
  ["    {"],
  ["        return [", "an array goes out as JSON"],
  ["            'greeting' => \"Hello, {$name}!\","],
  ["        ];"],
  ["    }"],
  ["}"],
];
// What a SuperKernel application stands on, from the ground up.
const layers = [
  ["Linux", "mint"],
  ["PHP", "pink"],
  ["Swoole", "sky"],
  ["SuperKernel", "violet"],
  ["your code", "amber"],
];

function field(width, height, radius) {
  return `<rect width="${width}" height="${height}" rx="${radius}" style="fill: var(--field)" />`;
}

function slab(cx, cy, halfWidth, halfHeight, depth, [label, hue], index, size) {
  const slope = halfHeight / halfWidth;
  const angle = (Math.atan(slope) * 180) / Math.PI;
  const inset = size * 0.9;
  return `<g class="slab" style="animation-delay: ${(index * 0.16).toFixed(2)}s">
      <path d="M${cx - halfWidth} ${cy}L${cx} ${cy + halfHeight}V${cy + halfHeight + depth}L${cx - halfWidth} ${cy + depth}Z" style="fill: var(--${hue})" />
      <path d="M${cx + halfWidth} ${cy}L${cx} ${cy + halfHeight}V${cy + halfHeight + depth}L${cx + halfWidth} ${cy + depth}Z" style="fill: var(--${hue})" />
      <path d="M${cx - halfWidth} ${cy}L${cx} ${cy + halfHeight}V${cy + halfHeight + depth}L${cx - halfWidth} ${cy + depth}Z" style="fill: var(--dark)" fill-opacity="0.26" />
      <path d="M${cx} ${cy - halfHeight}L${cx + halfWidth} ${cy}L${cx} ${cy + halfHeight}L${cx - halfWidth} ${cy}Z" style="fill: var(--${hue})" fill-opacity="0.8" />
      <path d="M${cx} ${cy - halfHeight}L${cx + halfWidth} ${cy}L${cx} ${cy + halfHeight}L${cx - halfWidth} ${cy}Z" fill="white" fill-opacity="0.24" stroke="white" stroke-opacity="0.75" stroke-width="1.5" />
      <g transform="translate(${cx + inset} ${(cy + halfHeight - inset * slope + depth / 2 + size * 0.34).toFixed(1)}) skewY(${(-angle).toFixed(2)})">${text(0, 0, size, "display", "dark", label)}</g>
    </g>`;
}

function stars(points) {
  return points.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill: var(--star)" />`).join("");
}

function typedTagline(x, y, size) {
  const stops = taglineStops.map((stop) => (stop * size).toFixed(1)).join(";");
  return {
    defs: `<clipPath id="typed"><rect x="${x}" y="${y - size}" width="${Math.ceil(taglineStops.at(-1) * size + 2)}" height="${Math.ceil(size * 1.5)}"><animate attributeName="width" values="${stops}" calcMode="discrete" dur="2.6s" fill="freeze" /></rect></clipPath>`,
    body: `<g class="typed" clip-path="url(#typed)">${text(x, y, size, "casual", "soft", tagline)}</g><g class="still">${text(x, y, size, "casual", "soft", tagline)}</g>`,
  };
}

const heroText = {
  title: "Wheakerd, systems engineer and open-source builder",
  description:
    "Wheakerd. Building a more understandable tomorrow. A stack of glass layers, from the ground up: Linux, PHP, Swoole, SuperKernel, your code. In front of it a glass panel shows a short SuperKernel controller: its attributes are collected at build with no scan at start, the name in the route arrives as a typed value, and the returned array goes out as JSON.",
  css: `.still { display: none; } .slab { animation: settle 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
    @keyframes settle { from { transform: translateY(-26px); } }
    @media (prefers-reduced-motion: reduce) { .slab { animation: none; } .typed { display: none; } .still { display: inline; } }`,
};

export function hero(theme) {
  const [width, height] = [1200, 620];
  const typed = typedTagline(56, 200, 28);
  const size = 19;
  const advance = size * 0.6;
  const [px, py, line] = [84, 288, 27.5];
  const lines = code.map(([source, note], index) => {
    const y = py + index * line;
    const x = px + (source.length - source.trimStart().length) * advance;
    const end = px + source.length * advance;
    const marked = source.trimStart().startsWith("#[");
    return [
      marked ? `<rect x="${(x - 8).toFixed(1)}" y="${y - 20}" width="${(end - x + 16).toFixed(1)}" height="27" rx="6" style="fill: var(--amber)" />` : "",
      text(x.toFixed(1), y, size, "mono", marked ? "dark" : "ink", source.trim()),
      note ? text((end + 24).toFixed(1), y, 16.5, "casual", "soft", note) : "",
    ].join("");
  });
  return svg({
    ...heroText,
    theme,
    width,
    height,
    defs: frost(width, height, 15) + typed.defs + `<clipPath id="canvas"><rect width="${width}" height="${height}" rx="24" /></clipPath>`,
    body: `  <g clip-path="url(#canvas)">
  <g id="scene">
    ${field(width, height, 0)}
    ${stars([[664, 74, 2.5], [742, 40, 2], [702, 176, 2], [1168, 300, 2.5], [36, 40, 2], [600, 34, 2], [1120, 566, 2.5], [668, 604, 2]])}
    <circle cx="1082" cy="96" r="70" style="fill: var(--orb)" />
    ${layers.map((layer, index) => slab(924, 458 - index * 80, 212, 102, 42, layer, index, 24)).join("\n    ")}
  </g>
  ${text(50, 152, 120, "display", "ink", "Wheakerd")}
  ${typed.body}
  ${glass("panel", 52, 246, 712, 342, 18)}
  ${lines.join("\n  ")}
  </g>`,
  });
}

export function heroMobile(theme) {
  const [width, height] = [360, 684];
  const typed = typedTagline(18, 98, 15.4);
  const size = 12.6;
  const advance = size * 0.6;
  let y = 397;
  const lines = code.map(([source, note]) => {
    const indent = (source.length - source.trimStart().length) / 2;
    const x = 20 + indent * advance;
    const marked = source.trimStart().startsWith("#[");
    let markup = "";
    if (note) {
      y += 3;
      markup += text(x.toFixed(1), y, 12.8, "casual", "soft", note);
      y += 20;
    }
    if (marked) markup += `<rect x="${(x - 5).toFixed(1)}" y="${y - 13.5}" width="${(source.trim().length * advance + 10).toFixed(1)}" height="19" rx="5" style="fill: var(--amber)" />`;
    markup += text(x.toFixed(1), y, size, "mono", marked ? "dark" : "ink", source.trim());
    y += 19;
    return markup;
  });
  return svg({
    ...heroText,
    theme,
    width,
    height,
    defs: frost(width, height, 9) + typed.defs + `<clipPath id="canvas"><rect width="${width}" height="${height}" rx="16" /></clipPath>`,
    body: `  <g clip-path="url(#canvas)">
  <g id="scene">
    ${field(width, height, 0)}
    ${stars([[40, 150, 1.5], [326, 150, 2], [22, 250, 1.5], [340, 330, 1.5]])}
    <circle cx="286" cy="168" r="34" style="fill: var(--orb)" />
    ${layers.map((layer, index) => slab(180, 296 - index * 34, 128, 52, 25, layer, index, 14.5)).join("\n    ")}
  </g>
  ${text(16, 72, 64, "display", "ink", "Wheakerd")}
  ${typed.body}
  ${glass("panel", 8, 370, 344, 306, 14)}
  ${lines.join("\n  ")}
  </g>`,
  });
}

// `live` holds what moves. It stays out of the scene, so the frosted panel is
// not blurred again on every frame.
function card({ theme, name, summary, hue, art, live, css, description }) {
  const [width, height] = [415, 312];
  return svg({
    theme,
    width,
    height,
    title: name,
    description,
    css,
    defs: frost(width, height, 11) + `<clipPath id="canvas"><rect width="${width}" height="${height}" rx="18" /></clipPath>`,
    body: `  <g clip-path="url(#canvas)">
  <g id="scene"><rect width="${width}" height="${height}" style="fill: var(--${hue})" />${art}</g>
  ${live}
  ${glass("panel", 12, 172, width - 24, 128, 12)}
  ${text(28, 208, 30, "display", "ink", name)}
  ${summary.map((line, index) => text(28, 235 + index * 21, 15, "casual", "ink", line)).join("\n  ")}
  </g>`,
  });
}

// A tangled request passes a gate and leaves as checked, ordered steps.
export function axiomCard(theme) {
  const line = "M-10 60C40 10 90 40 60 90S0 130 40 60S140 40 110 110S30 150 74 84S124 92 160 92H420";
  const post = (x, height) => `<rect x="${x}" y="30" width="16" height="${height}" rx="8" style="fill: var(--violet)" />`;
  const step = (x, index) =>
    `<g class="step-${index}"><circle cx="${x}" cy="92" r="19" style="fill: var(--mint)" /><path d="M${x - 8} 92l6 7l11 -13" fill="none" style="stroke: var(--dark)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" /></g>`;
  // The light reaches the steps 2.15, 2.55, and 2.95 s into the loop.
  const confirm = (at) =>
    `0%, 3% { opacity: 1; transform: none; } 6%, ${at}% { opacity: 0.3; transform: scale(0.9); animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); } ${at + 2.4}%, 100% { opacity: 1; transform: none; }`;
  return card({
    theme,
    name: "axiom",
    hue: "coral",
    description: "Axiom: workflow guardrails for Codex and Claude Code. A tangled line passes a gate and leaves as three checked steps.",
    summary: ["Workflow guardrails for Codex and Claude Code.", "A request becomes clear, reviewable work, with", "explicit authorization and rollback."],
    art: `<circle cx="70" cy="190" r="96" style="fill: var(--amber)" />
    <path d="${line}" fill="none" style="stroke: var(--dark)" stroke-width="5" stroke-linecap="round" />${post(164, 170)}${post(196, 170)}`,
    live: `<path class="light" d="${line}" pathLength="100" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-dasharray="7 200" stroke-dashoffset="8" />
  ${post(164, 142)}${post(196, 142)}<rect x="154" y="24" width="68" height="18" rx="9" style="fill: var(--dark)" />
  ${[256, 316, 376].map(step).join("")}`,
    css: loop({
      light: "0%, 6% { stroke-dashoffset: 8; } 18% { stroke-dashoffset: -69.4; } 36.8%, 100% { stroke-dashoffset: -101; }",
      "step-0": confirm(21.5),
      "step-1": confirm(25.5),
      "step-2": confirm(29.5),
    }),
  });
}

// A syntax tree with one new node woven into it; the original nodes stay.
export function mimicCard(theme) {
  const node = (x, y, hue, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill: var(--${hue}); stroke: var(--dark)" stroke-width="4" />`;
  return card({
    theme,
    name: "mimic",
    hue: "sky",
    description: "Mimic: transparent AOP for PHP. A syntax tree with one new, larger node woven into a branch while the other nodes stay as they are.",
    summary: ["Transparent AOP for PHP. Rewrites syntax trees", "as classes load, so behavior is added without", "proxies or edits to your source files."],
    art: `<circle cx="350" cy="196" r="92" style="fill: var(--violet)" />
    <g fill="none" style="stroke: var(--dark)" stroke-width="4"><path d="M208 32L112 84M208 32L304 84M112 84L66 144M112 84L158 144M304 84L258 144M304 84L350 144" /></g>
    ${node(208, 32, "amber")}${node(112, 84, "mint")}${node(66, 144, "mint")}${node(158, 144, "mint")}${node(258, 144, "mint")}${node(350, 144, "mint")}${node(304, 84, "mint")}`,
    live: `<g class="woven"><g transform="translate(256 58)"><rect x="-24" y="-24" width="48" height="48" rx="14" style="fill: var(--coral); stroke: var(--dark)" stroke-width="4" /><path d="M0 -11V11M-11 0H11" style="stroke: var(--dark)" stroke-width="5" stroke-linecap="round" /></g></g>`,
    // The tree is shown without the node for a moment, then the node drops in.
    css: loop({
      woven:
        "0%, 50% { opacity: 1; transform: none; } 53% { opacity: 0; transform: none; } 53.1%, 60% { opacity: 0; transform: translateY(-34px); animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1); } 65%, 100% { opacity: 1; transform: none; }",
    }),
  });
}
