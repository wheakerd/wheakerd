<!--
  Words live here as Markdown. Pictures are hand-written SVG files in assets/, each styled by the CSS inside it.
  A picture with a night palette shows it when addressed as file.svg#night: the page picks the palette here.
  Narrow sources come first, and their night source says (prefers-color-scheme:dark) without a space on purpose.
  For a reader with a fixed theme, GitHub rewrites every source that has the space and drops its width condition.
-->
<picture>
  <source media="(max-width: 860px) and (prefers-color-scheme:dark)" srcset="./assets/hero-mobile.svg#night" />
  <source media="(max-width: 860px)" srcset="./assets/hero-mobile.svg" />
  <source media="(prefers-color-scheme: dark)" srcset="./assets/hero.svg#night" />
  <img src="./assets/hero.svg" width="100%" alt="Wheakerd. Building a more understandable tomorrow. A stack of glass layers, from the ground up: Linux, PHP, Swoole, SuperKernel, your code, with a short SuperKernel controller in front." />
</picture>

<p align="center">
  <a href="#selected-projects">Projects</a> · <a href="#superkernel">SuperKernel</a> · <a href="#systems-toolbox">Toolbox</a> · <a href="#get-in-touch">Contact</a>
</p>

## Systems that stay understandable

I build the layer underneath PHP services. Most of it is open source, and all of it is written to be read as easily as it runs.

<p><picture><img align="left" width="96" hspace="12" src="./assets/intro/superkernel.svg" alt="" /></picture><strong>SuperKernel</strong><br />A component framework for long-running Swoole applications.</p>
<br clear="left" />

<p><picture><img align="left" width="96" hspace="12" src="./assets/intro/binaries.svg" alt="" /></picture><strong>Single binaries</strong><br />Tooling that packages a PHP project into one file.</p>
<br clear="left" />

<p><picture><img align="left" width="96" hspace="12" src="./assets/intro/automation.svg" alt="" /></picture><strong>Automation</strong><br />Keeps running systems legible.</p>
<br clear="left" />

## Selected projects

<p>
  <a href="https://github.com/wheakerd/axiom"><img src="./assets/axiom.svg" width="49%" alt="axiom" /></a>
  <a href="https://github.com/wheakerd/mimic"><img src="./assets/mimic.svg" width="49%" alt="mimic" /></a>
</p>

### [axiom](https://github.com/wheakerd/axiom)

Workflow guardrails for Codex and Claude Code. Focused skills turn a request into clear, actionable work: intent
clarification, task planning, delegation across sessions, completion checks, and explicit authorization and rollback
for consequential actions.

### [mimic](https://github.com/wheakerd/mimic)

Transparent AOP for PHP. It intercepts class loading and transforms PHP syntax trees to add behavior without manual
proxies or edits to original source files.

Also in progress: [prebuilt PHP micro binaries](https://wheakerd.github.io), with an API that picks the right build
for a PHP version and extension set. [All projects →](https://github.com/wheakerd?tab=repositories&type=source)

## SuperKernel

[SuperKernel](https://github.com/super-kernel) is a component-oriented PHP framework for long-running Swoole
applications, built on native PHP attributes, a PSR-11 container, and the standard PSR interfaces. Every component is
its own Composer package, so an application pulls in exactly the pieces it runs.

| Area | What it covers |
| --- | --- |
| <picture><img src="./assets/areas/application.svg" width="24" height="24" align="absmiddle" alt="" /></picture>&nbsp; **Application** | Console commands, events, and exception handling |
| <picture><img src="./assets/areas/container.svg" width="24" height="24" align="absmiddle" alt="" /></picture>&nbsp; **Container** | Autowired services and typed configuration |
| <picture><img src="./assets/areas/attributes.svg" width="24" height="24" align="absmiddle" alt="" /></picture>&nbsp; **Attributes** | Collected at build, restored at start instead of scanned |
| <picture><img src="./assets/areas/aop.svg" width="24" height="24" align="absmiddle" alt="" /></picture>&nbsp; **AOP** | Aspects woven in through source transformation |
| <picture><img src="./assets/areas/swoole.svg" width="24" height="24" align="absmiddle" alt="" /></picture>&nbsp; **Swoole** | HTTP serving, processes, and connection pools |
| <picture><img src="./assets/areas/integrations.svg" width="24" height="24" align="absmiddle" alt="" /></picture>&nbsp; **Integrations** | Logging, MySQL, Redis, and files |

It is in its release candidate stage: the components and the
[skernel](https://github.com/super-kernel-tools/skernel) project tool ship together as `1.0.0-rc.N` pre-releases, and
only fixes land before `1.0.0`.

## Systems toolbox

**High-performance PHP runtimes and services**<br />
<kbd>PHP</kbd> <kbd>Swoole</kbd> <kbd>TypeScript</kbd> <kbd>Vue</kbd> <kbd>Java</kbd>

**Distributed systems, network software, and tooling**<br />
<kbd>Go</kbd> <kbd>Rust</kbd> <kbd>C/C++</kbd> <kbd>Linux</kbd> <kbd>Bash</kbd> <kbd>Lua</kbd>

**Containers, reproducible workflows, and tools**<br />
<kbd>Docker</kbd> <kbd>Git</kbd> <kbd>Redis</kbd> <kbd>MySQL</kbd> <kbd>PostgreSQL</kbd> <kbd>CI/CD</kbd>

## GitHub activity

Repository counts, recent pushes, and languages across my profile and the SuperKernel organization, refreshed daily.

<picture>
  <source media="(max-width: 860px) and (prefers-color-scheme:dark)" srcset="https://raw.githubusercontent.com/wheakerd/wheakerd/output/readme-tools_github-readme-stats-mobile.svg?v=7#night" />
  <source media="(max-width: 860px)" srcset="https://raw.githubusercontent.com/wheakerd/wheakerd/output/readme-tools_github-readme-stats-mobile.svg?v=7" />
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/wheakerd/wheakerd/output/readme-tools_github-readme-stats-dark.svg?v=7" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/wheakerd/wheakerd/output/readme-tools_github-readme-stats.svg?v=7" />
  <img src="https://raw.githubusercontent.com/wheakerd/wheakerd/output/readme-tools_github-readme-stats.svg?v=7" width="100%" alt="Repository counts, recently pushed projects, and languages for Wheakerd and SuperKernel" />
</picture>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/wheakerd/wheakerd/output/platane_grid_snake-dark.svg?v=3" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/wheakerd/wheakerd/output/platane_grid_snake.svg?v=3" />
  <img src="https://raw.githubusercontent.com/wheakerd/wheakerd/output/platane_grid_snake.svg?v=3" width="100%" alt="Wheakerd's contribution graph animated as a snake" />
</picture>

## Get in touch

<p><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/plane.svg#night" /><img align="right" width="120" hspace="12" src="./assets/plane.svg" alt="" /></picture>For project questions and bug reports, open an issue in the relevant repository. For collaboration around PHP infrastructure, runtime performance, Linux tooling, or developer automation, write to <a href="mailto:wheakerd@gmail.com">wheakerd@gmail.com</a>.</p>

Build deep. Ship clean. Keep the system legible.
