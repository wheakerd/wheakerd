import { readFile } from "node:fs/promises";

// One palette for every image: six hues that keep dark text readable, a day
// field and a night field, and glass that is milky by day and smoked by night.
const hues = {
  violet: "#a29ffb",
  coral: "#ff8f7a",
  amber: "#ffc94d",
  mint: "#5fd6b0",
  sky: "#72c5ff",
  pink: "#ff9fcd",
  dark: "#1d1a3d",
};
const themes = {
  light: {
    field: "#dcdcfa", ink: "#1d1a3d", soft: "#4a4680", glass: "rgb(255 255 255 / 0.58)",
    edge: "rgb(255 255 255 / 0.95)", orb: "#ff8f7a", star: "transparent", tag: "#eceafd", "key-top": "#ffffff", "key-side": "#b4b0e4",
    page: "#ffffff", "page-ink": "#1f2328", "page-soft": "#59636e",
  },
  dark: {
    field: "#221e4a", ink: "#f6f4ff", soft: "#cbc7f0", glass: "rgb(24 20 54 / 0.62)",
    edge: "rgb(255 255 255 / 0.45)", orb: "#fbeecb", star: "#fbeecb", tag: "#2c2658", "key-top": "#453e80", "key-side": "#120f2b",
    page: "#0d1117", "page-ink": "#f0f6fc", "page-soft": "#9da7b3",
  },
};

function variables(roles) {
  return Object.entries(roles)
    .map(([role, color]) => `--${role}: ${color};`)
    .join(" ");
}

// "auto" follows the reader's color scheme inside one file. The narrow-screen
// images need it: GitHub rewrites every <source> that names a color scheme.
// Without a theme only the hues are defined, for images that suit both.
export function themeCss(theme) {
  const shared = `:root { ${variables(hues)} }`;
  if (!theme) return shared;
  return theme === "auto"
    ? `${shared} :root { ${variables(themes.light)} } @media (prefers-color-scheme: dark) { :root { ${variables(themes.dark)} } }`
    : `${shared} :root { ${variables(themes[theme])} }`;
}

// An SVG inside <img> cannot load files, so the fonts it uses travel with it.
// `subset` picks the smaller files that hold only the letters of the names.
export async function fontCss(markup, subset = "") {
  const used = ["mono", "casual", "display"].filter((name) => markup.includes(`"${name}"`));
  const faces = await Promise.all(
    used.map(async (name) => {
      const font = await readFile(new URL(`../assets/fonts/${name}${subset}.woff2`, import.meta.url));
      return `@font-face { font-family: ${name}; src: url(data:font/woff2;base64,${font.toString("base64")}) format("woff2"); }`;
    }),
  );
  return faces.join(" ");
}

export function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

// Text helper: role is mono, casual, or display; color is a theme variable.
export function text(x, y, size, role, color, value, extra = "") {
  return `<text x="${x}" y="${y}" class="${role}" font-size="${size}" style="fill: var(--${color})" ${extra}>${escapeXml(value)}</text>`;
}

export async function svg({ width, height, title, description, body, theme, subset, defs = "", css = "" }) {
  const roles = `.mono { font-family: "mono", monospace; white-space: pre; } .casual { font-family: "casual", sans-serif; } .display { font-family: "display", sans-serif; }`;
  const usedRoles = roles
    .split(/(?<=\}) /)
    .filter((rule) => body.includes(`class="${rule.slice(1, rule.indexOf(" "))}"`))
    .join(" ");
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title description">
  <title id="title">${escapeXml(title)}</title>
  <desc id="description">${escapeXml(description)}</desc>
  <style>
    ${themeCss(theme)}
    ${await fontCss(usedRoles, subset)}
    ${usedRoles}
    ${css}
  </style>
  <defs>${defs}</defs>
${body}
</svg>
`;
  return markup.replace(/[ \t]+$/gm, "").replace(/\n{2,}/g, "\n");
}

// A short explanation that replays: every loop lasts 10 s, moves for about 3 s
// and rests complete. An image cannot wait until the reader scrolls to it, so a
// single run would end unseen. Loops start at different seconds, and readers
// who ask for less motion get the resting picture.
export function loop(animations) {
  const rules = Object.entries(animations).map(
    ([name, frames]) =>
      `.${name} { animation: ${name} 10s linear infinite; transform-box: fill-box; transform-origin: center; } @keyframes ${name} { ${frames} }`,
  );
  return `${rules.join("\n    ")}
    @media (prefers-reduced-motion: reduce) { ${Object.keys(animations).map((name) => `.${name}`).join(", ")} { animation: none; } }`;
}

// Frosted glass: a blurred copy of the scene behind the panel, a tint, an edge.
// The scene must be a <g id="scene"> that covers the whole canvas.
export function frost(width, height, blur) {
  return `<filter id="frost" filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}"><feGaussianBlur stdDeviation="${blur}" /></filter>`;
}

export function glass(id, x, y, width, height, radius) {
  const box = `x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}"`;
  return `<clipPath id="${id}"><rect ${box} /></clipPath>
  <g clip-path="url(#${id})"><use href="#scene" filter="url(#frost)" /></g>
  <rect ${box} style="fill: var(--glass); stroke: var(--edge)" stroke-width="1.5" />`;
}
