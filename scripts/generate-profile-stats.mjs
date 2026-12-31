import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";


// The card uses the profile's palette and its embedded Recursive fonts, so it
// matches the pictures in assets/.
const hues = { violet: "#a29ffb", coral: "#ff8f7a", amber: "#ffc94d", mint: "#5fd6b0", sky: "#72c5ff", dark: "#1d1a3d" };
const pages = {
  light: { page: "#ffffff", "page-ink": "#1f2328", "page-soft": "#59636e" },
  dark: { page: "#0d1117", "page-ink": "#f0f6fc", "page-soft": "#9da7b3" },
};
const fontFaces = (
  await Promise.all(
    ["display", "casual", "mono"].map(async (name) => {
      const font = await readFile(new URL(`../assets/fonts/${name}.woff2`, import.meta.url));
      return `@font-face { font-family: ${name}; src: url(data:font/woff2;base64,${font.toString("base64")}) format("woff2"); }`;
    }),
  )
).join("\n    ");

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function text(x, y, size, font, color, value, extra = "") {
  return `<text x="${x}" y="${y}" class="${font}" font-size="${size}" style="fill: var(--${color})" ${extra}>${escapeXml(value)}</text>`;
}

function variables(roles) {
  return Object.entries(roles).map(([role, color]) => `--${role}: ${color};`).join(" ");
}

// "both" holds the two palettes in one file, for the narrow layout: day by
// default, night when the file is addressed with #night, which README.md does.
// A picture cannot read the reader's scheme itself: WebKit gets that wrong in <img>.
function svg({ title, description, theme, width, height, body }) {
  const colors =
    theme === "both"
      ? `:root { ${variables({ ...hues, ...pages.light })} } :root:target { ${variables(pages.dark)} }`
      : `:root { ${variables({ ...hues, ...pages[theme] })} }`;
  return `<svg xmlns="http://www.w3.org/2000/svg"${theme === "both" ? ' id="night"' : ""} width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title description">
  <title id="title">${escapeXml(title)}</title>
  <desc id="description">${escapeXml(description)}</desc>
  <style>
    ${colors}
    ${fontFaces}
    .display { font-family: display, sans-serif; } .casual { font-family: casual, sans-serif; } .mono { font-family: mono, monospace; white-space: pre; }
  </style>
${body}
</svg>
`;
}

const username = process.env.GITHUB_USER || "wheakerd";
const organizationNames = (process.env.GITHUB_ORGS || "")
  .split(",")
  .map((organization) => organization.trim())
  .filter(Boolean);
const lightOutputPath = resolve(
  process.argv[2] || "dist/readme-tools_github-readme-stats.svg",
);
const darkOutputPath = resolve(
  process.argv[3] || "dist/readme-tools_github-readme-stats-dark.svg",
);
const mobileOutputPath = resolve(
  process.argv[4] || "dist/readme-tools_github-readme-stats-mobile.svg",
);
const token = process.env.GITHUB_TOKEN;

const publicHeaders = {
  Accept: "application/vnd.github+json",
  "User-Agent": `${username}-profile-readme`,
  "X-GitHub-Api-Version": "2022-11-28",
};

async function getJson(url) {
  const authenticatedHeaders = token
    ? { ...publicHeaders, Authorization: `Bearer ${token}` }
    : publicHeaders;
  let response = await fetch(url, { headers: authenticatedHeaders });

  // Repository-scoped Actions tokens cannot use every user-level API route.
  // These endpoints are public, so retry anonymously before failing the job.
  if (token && [401, 403, 404].includes(response.status)) {
    response = await fetch(url, { headers: publicHeaders });
  }

  if (!response.ok) {
    throw new Error(`GitHub API returned ${response.status} for ${url}`);
  }

  return response.json();
}

async function getPaginatedRepositories(urlForPage) {
  const repositories = [];

  for (let page = 1; ; page += 1) {
    const batch = await getJson(urlForPage(page));

    repositories.push(...batch);

    if (batch.length < 100) {
      return repositories;
    }
  }
}

function getPublicRepositories() {
  return getPaginatedRepositories(
    (page) =>
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&per_page=100&page=${page}`,
  );
}

function getPublicOrganizationRepositories(organization) {
  return getPaginatedRepositories(
    (page) =>
      `https://api.github.com/orgs/${encodeURIComponent(organization)}/repos?type=public&sort=updated&per_page=100&page=${page}`,
  );
}

function formatNumber(value) {
  return new Intl.NumberFormat("en-US").format(value);
}

const [profile, repositories, organizationRepositoryGroups] = await Promise.all([
  getJson(`https://api.github.com/users/${encodeURIComponent(username)}`),
  getPublicRepositories(),
  Promise.all(
    organizationNames.map(async (organization) => ({
      organization,
      repositories: await getPublicOrganizationRepositories(organization),
    })),
  ),
]);

const ownedProjects = repositories.filter(
  (repository) =>
    !repository.fork &&
    !repository.archived &&
    repository.name.toLowerCase() !== username.toLowerCase(),
);
const organizationProjects = organizationRepositoryGroups
  .flatMap(({ repositories: organizationRepositories }) => organizationRepositories)
  .filter((repository) => !repository.fork && !repository.archived);
const projects = [...ownedProjects, ...organizationProjects];
const languageCounts = new Map();

for (const { language } of projects) {
  if (language) languageCounts.set(language, (languageCounts.get(language) || 0) + 1);
}

const languages = [...languageCounts.entries()]
  .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
  .slice(0, 5);
const languageTotal = Math.max(1, languages.reduce((total, [, count]) => total + count, 0));
const recentProjects = projects
  .filter((repository) => !repository.name.startsWith("."))
  .sort((left, right) => right.pushed_at.localeCompare(left.pushed_at))
  .slice(0, 3);
const figures = [
  [formatNumber(organizationProjects.length), "SuperKernel repos"],
  [formatNumber(ownedProjects.length), "original projects"],
  [formatNumber(profile.public_repos), "public repos"],
  [new Date(profile.created_at).getUTCFullYear(), "on GitHub since"],
];

function formatDay(value) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(value),
  );
}

const layouts = {
  desktop: {
    width: 1200,
    height: 356,
    size: 22,
    figure: 78,
    tile: { width: 285, height: 144, radius: 18, pad: 24, value: 84, label: 118 },
    tiles: [[0, 0], [305, 0], [610, 0], [915, 0]],
    recent: { x: 0, end: 540, title: 200, rows: [242, 284, 326] },
    languages: { x: 610, width: 590, title: 200, bar: 216, barHeight: 50, others: 300 },
  },
  mobile: {
    width: 360,
    height: 424,
    size: 14,
    figure: 46,
    tile: { width: 176, height: 88, radius: 12, pad: 14, value: 50, label: 73 },
    tiles: [[0, 0], [184, 0], [0, 96], [184, 96]],
    recent: { x: 2, end: 358, title: 214, rows: [242, 270, 298] },
    languages: { x: 2, width: 356, title: 344, bar: 354, barHeight: 32, others: 408 },
  },
};
const tileHues = ["violet", "coral", "amber", "mint"];
const recentHues = ["coral", "sky", "mint"];

function drawStats(layoutName, theme) {
  const { width, height, size, figure, tile, tiles, recent, languages: bar } = layouts[layoutName];
  const [[topLanguage, topCount] = ["None yet", 0], ...otherLanguages] = languages;
  const topWidth = Math.round((topCount / languageTotal) * bar.width);
  const others = otherLanguages.map(([language, count]) => `${language} ${count}`).join(", ");
  const body = [
    theme === "both" ? `<rect width="${width}" height="${height}" style="fill: var(--page)" />` : "",
    ...figures.flatMap(([value, label], index) => {
      const [x, y] = tiles[index];
      return [
        `<rect x="${x}" y="${y}" width="${tile.width}" height="${tile.height}" rx="${tile.radius}" style="fill: var(--${tileHues[index]})" />`,
        text(x + tile.pad - 2, y + tile.value, figure, "display", "dark", value),
        text(x + tile.pad, y + tile.label, size, "casual", "dark", label),
      ];
    }),
    text(recent.x, recent.title, size, "casual", "page-soft", "Recently pushed"),
    text(recent.end, recent.title, size, "casual", "page-soft", `as of ${formatDay(Date.now())}`, 'text-anchor="end"'),
    ...recentProjects.flatMap(({ name, pushed_at: pushedAt }, index) => {
      const y = recent.rows[index];
      return [
        `<circle cx="${recent.x + size * 0.36}" cy="${y - size * 0.34}" r="${size * 0.36}" style="fill: var(--${recentHues[index]})" />`,
        text(recent.x + size * 1.25, y, size, "mono", "page-ink", name),
        text(recent.end, y, size, "casual", "page-soft", formatDay(pushedAt), 'text-anchor="end"'),
      ];
    }),
    text(bar.x, bar.title, size, "casual", "page-soft", "Languages by repository"),
    `<rect x="${bar.x}" y="${bar.bar}" width="${bar.width}" height="${bar.barHeight}" rx="${bar.barHeight / 4}" style="fill: var(--sky)" />`,
    `<rect x="${bar.x}" y="${bar.bar}" width="${topWidth}" height="${bar.barHeight}" rx="${bar.barHeight / 4}" style="fill: var(--violet)" />`,
    text(bar.x + size * 0.7, bar.bar + bar.barHeight / 2 + size * 0.35, size, "mono", "dark", `${topLanguage} ${topCount}`),
    others ? text(bar.x, bar.others, size, "casual", "page-soft", `also ${others}`) : "",
  ];
  return svg({
    title: `${username} public GitHub activity`,
    description:
      "Repository counts, the most recently pushed projects, and languages by repository across the personal profile and the SuperKernel organization.",
    theme,
    width,
    height,
    body: body.filter(Boolean).map((line) => `  ${line}`).join("\n"),
  });
}

const outputs = [
  [lightOutputPath, await drawStats("desktop", "light")],
  [darkOutputPath, await drawStats("desktop", "dark")],
  [mobileOutputPath, await drawStats("mobile", "both")],
];

for (const [outputPath, image] of outputs) {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, image, "utf8");
}

console.log(
  `Generated ${outputs.length} stats images for ${username} from ${repositories.length} public repositories and ${organizationProjects.length} public organization repositories.`,
);
