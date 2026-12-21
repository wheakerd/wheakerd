import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

import * as artwork from "./artwork.mjs";
import * as sections from "./sections.mjs";

// Draws every committed image. Pass --check to compare the files instead.
const check = process.argv.includes("--check");
const root = new URL("../assets/", import.meta.url);
const images = new Map();

// Wide images come in a dark and a light file. The narrow one follows the
// reader's scheme by itself, because GitHub rewrites sources that name one.
function add(name, draw, narrow = draw) {
  images.set(`${name}.svg`, () => draw("dark"));
  images.set(`${name}-light.svg`, () => draw("light"));
  if (narrow) images.set(`${name}-mobile.svg`, () => narrow("auto"));
}

add("hero", artwork.hero, artwork.heroMobile);
add("intro", sections.intro);
add("axiom-card", artwork.axiomCard, null);
add("mimic-card", artwork.mimicCard, null);
add("micro-binaries", sections.microBinaries);
add("superkernel", sections.superkernel);
add("superkernel-areas", sections.superkernelAreas);
add("toolbox", sections.toolbox);
add("contact", sections.contact);
for (const heading of sections.headings) add(`headings/${heading[0]}`, (theme) => sections.heading(theme, heading));

for (const [label, hue, arrow] of [
  ["projects", "coral", "down"],
  ["superkernel", "violet", "down"],
  ["toolbox", "sky", "down"],
  ["contact", "pink", "down"],
  ["all projects", "coral"],
  ["super-kernel", "violet"],
  ["skernel", "violet"],
]) {
  images.set(`tags/${arrow ? "to-" : ""}${label.replace(" ", "-")}.svg`, () => sections.tag(label, hue, arrow));
}

const problems = [];

for (const folder of ["", "headings/", "tags/"]) {
  await mkdir(new URL(folder, root), { recursive: true });
  for (const entry of await readdir(new URL(folder, root))) {
    if (!entry.endsWith(".svg") || images.has(folder + entry)) continue;
    problems.push(`assets/${folder}${entry} is no longer drawn by any script; delete it`);
  }
}

for (const [file, draw] of images) {
  const url = new URL(file, root);
  const image = await draw();
  if (!check) await writeFile(url, image, "utf8");
  else if ((await readFile(url, "utf8").catch(() => "")) !== image) problems.push(`assets/${file} is out of date; run node scripts/generate-theme-assets.mjs`);
}

// The README must show no image that does not exist.
const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");

for (const [, file] of readme.matchAll(/\.\/assets\/([\w./-]+\.svg)/g)) {
  if (!images.has(file)) problems.push(`README.md shows assets/${file}, which no script draws`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log(check ? "Theme assets are up to date." : `Generated ${images.size} images.`);
}
