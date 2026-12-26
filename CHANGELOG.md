# Changelog

User-visible changes to the published packages, skills, and GitHub Action.
Versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased: hig-doctor-core 0.2.1, hig-doctor 2.2.0, hig-mcp 0.2.5

- The CLI summary lists the ten worst concerns with file, line, rule and fix.
  Before, it printed totals only and you needed `--stdout` to find the code.
- Every reference topic was compared with Apple's live page on 2026-12-26, and
  that date replaces 2025-02-02. Updated to match: Siri, SharePlay, Wallet,
  Apple Pay, layout, search fields, menus, sheets, sidebars, scroll views,
  gestures, pointing devices, Live Activities, App Shortcuts, widgets, app
  icons, branding, searching, privacy, drag and drop, generative AI, machine
  learning, in-app purchase and designing for macOS. Updated guidance is written
  in our own words.
- New topic: snippets. `in-app-purchase` and `spatial-interactions` point to the
  pages Apple moved them to.
- Topic pages on the website show `npx hig-doctor .` with a copy button.
- `drift:seed` takes its date from `HIG_SNAPSHOT_DATE`, so the two can't differ.

## 2026-11-28: hig-doctor-core 0.2.0, hig-doctor 2.1.0, hig-mcp 0.2.4

- Skills follow the Agent Skills spec: `version` moved under `metadata` (the
  official `agentskills validate` rejected all 14 before), descriptions are
  about half as long and name neighboring skills, and the validator now rejects
  non-spec frontmatter fields.
- Skills read and write `.agents/apple-design-context.md`, falling back to the
  older `.claude/` path, and point to `npx hig-doctor .` for auditing code.
- GitHub Action pins Bun 1.4.4 instead of `latest`.
- Removed the retired Codex plugin recipe.
- `hig-mcp --http` listens on 127.0.0.1 only and rejects non-local `Host`
  headers. It previously bound every interface, exposing file-reading audit
  tools to the network. It also serves only `/mcp` exactly (it matched any path
  starting with `/mcp`).
- The Markdown report (`--export`, `--stdout`, MCP `hig_audit`) no longer asks an
  AI to score categories 1-10 or carries generic per-category checklists. It
  explains concerns versus detectors instead.
- The CLI summary reports severity first. Small projects with critical concerns
  were told only that results were "less meaningful".
- CLI rejects unknown flags and invalid values with exit 2. `--fail-on=bogus`
  previously disabled the gate silently, and `-h` was read as a directory.
- Published packages require Node 22 or later (`engines: >=22`; Node 20 is
  end of life), replacing the dev-only `24.x` pin.
- Inline suppressions work in CRLF files (#197).
- `flutter/colors-red-blue` no longer matches design tokens like
  `AppColors.white` (#201).
- File paths are POSIX everywhere (scanner output, baseline keys), so a baseline
  written on Windows matches on macOS and Linux (#201). Regenerate Windows
  baselines once with `--write-baseline`.
- The report no longer pulls HIG references from `../skills` or `../../skills`
  next to the audited project.
- Core API: `ScanCache.save(path)` tracks touched entries itself; `keyOf` and
  the `touched` argument are gone.
- Docs state 75 concern checks; the other 356 rules only detect usage.
- Core no longer exports the internal benchmark harness (`runBenchmark`,
  `BENCHMARK_CASES`). Breaking for anyone importing them; none of the shipped
  tools did.

## @raintree-technology/hig-doctor-core

### [0.1.3] - 2026-09-04

**Changed**

- Established this package as the canonical audit engine and rule catalog for
  the CLI, MCP server, website, and generated demonstration data.

### [0.1.2] - 2026-09-02

**Fixed**

- Match `onMouseOver` and `onMouseOut` accessibility concerns within one JSX
  element so handlers on separate elements cannot satisfy each other.
- Preserve valid `onFocus` and `onBlur` counterparts regardless of their
  attribute order or line position inside the element.

### [0.1.1] - 2026-07-26

**Fixed**

- Report the opening element's line for JSX findings and honor inline
  suppressions in the AST tier.
- Fall back to regex analysis when Bun resolves a missing TypeScript compiler
  to an unusable stub module.
- Include analysis-tier availability in cache identity so caches cannot replay
  AST findings in environments without the AST tier.
- Scan native platform directories unless the project is Flutter or React
  Native, and normalize Windows paths before applying config overrides.
- Keep safe CSS fixes out of comments and strings, including multi-line forms.

**Added**

- `suggestFixInContent`, which uses surrounding file context when producing
  machine-readable edits.

### [0.1.0] - 2026-07-21

Initial release of the extracted rule engine.

**Added**

- `audit` pipeline (scan → detect → categorize → report) with config, baseline,
  inline suppression, and content-hash cache support.
- Tiered analysis: `detectPatterns` (regex base tier), `analyzeFile` (regex +
  Swift structural + TypeScript-compiler JSX refinement, each finding tagged
  with its engine).
- Rule catalog with stable IDs, severities, engines, HIG citations, and fix
  guidance (`ruleCatalog`, `getRuleById`); 431 rules across 14 frameworks.
- SARIF 2.1.0 output (`toSarif`) with suggested fixes.
- Baseline (`createBaseline` / `applyBaseline`), config (`loadConfig` /
  `applyConfig`), fixes (`suggestFix` / `applyFixes`), and cache (`ScanCache`) APIs.

## hig-doctor (CLI)

### [2.0.3] - 2026-09-04

**Changed**

- Consume the canonical core package without a separately maintained website
  audit engine or rule catalog.
- Add a Codex packaging recipe that invokes this exact release for audits.

### [2.0.2] - 2026-09-02

**Fixed**

- Bundle the corrected element-scoped hover and focus accessibility matching
  from the audit engine.

### [2.0.1] - 2026-07-26

**Fixed**

- Reject missing and non-directory audit targets instead of reporting them
  clean with exit code 0.
- Include the analysis engine in JSON findings.
- Preserve comments and strings when `--fix` converts physical CSS alignment
  to logical alignment.
- Keep the npm executable entry intact under current npm manifest normalization.
- Bundle the corrected AST line reporting, suppressions, cache identity,
  platform-directory scanning, and Windows config override behavior from the
  audit engine.

### [2.0.0] - 2026-07-21

Engine, distribution, and workflow overhaul.

**Added**

- **Tiered analysis**: a regex base tier plus a TypeScript-compiler JSX tier
  (`ast-tsx`, optional `typescript` dependency) and a dependency-free Swift
  structural tier that cut false positives on multi-line JSX, spread props, and
  chained Swift accessibility modifiers. Every finding is tagged with the engine
  that produced it.
- **Stable rule IDs** (`framework/label-slug`) with per-rule HIG citation, engine
  tag, and fix guidance; the full catalog is documented in `docs/rules.md`.
- **Config**: `hig-doctor.config.json` (disable rules, remap severities, ignore
  globs, per-path overrides), inline `hig-disable-next-line` / `hig-disable-file`
  suppressions, and a `--config` / `--no-config` flag.
- **Baselines**: `--write-baseline` snapshots existing concerns so a gate only
  fails on new violations; content-keyed so code motion doesn't resurrect them.
- **SARIF 2.1.0**: `--format sarif` for GitHub code scanning, with rule
  metadata, HIG helpUris, and suggested fixes.
- **Autofixes**: `--fix` applies safe mechanical fixes (logical text-align,
  viewport `user-scalable`/`maximum-scale`); unsafe transforms surface as
  machine-readable suggestions in `--json` and SARIF.
- **Content-hash cache**: `--cache` re-analyzes only changed files.
- Dedicated **UIKit, AppKit, watchOS, and visionOS** rule sections; the ruleset
  grows to **431 rules** across 14 frameworks, now Apple-platform-weighted.

**Changed**

- Now built on the extracted `@raintree-technology/hig-doctor-core` engine; the package moved to
  `packages/cli` in the restructured monorepo.
- `--json` schema bumped to 2: adds `toolVersion`, `higSnapshot`, `config`,
  `baseline`, and a per-concern `concerns` array with fix/suggestion/HIG fields.

### [1.0.0] - 2026-05-28

Initial public release on npm.

**Added**

- HIG compliance auditor covering **348 rules** across 12 frameworks: SwiftUI,
  UIKit, AppKit, React, React Native, Flutter, Vue, Svelte, Angular, Jetpack
  Compose, Android XML, and plain HTML/CSS.
- Severity model: findings are graded **critical**, **serious**, or **moderate**,
  alongside detected positive patterns.
- Output modes: pretty terminal summary (default), `--export` (writes
  `hig-audit.md`), `--stdout` (full markdown to stdout), and `--json` (machine
  output to stdout, progress to stderr).
- `--fail-on <critical|serious|moderate>` CI gate that exits non-zero when a
  finding at or above the given severity is present.
- `--exclude <glob>` flag and `.higauditignore` file support for skipping paths,
  with `.gitignore`-style glob matching (`*`, `**`, `?`, directory pruning).
- Node 20+ distribution: the published package is an esbuild bundle
  (`dist/index.js`) with zero runtime dependencies. Also runs directly under Bun
  from source.

### Notes

- Detection is fully local: no source ever leaves the machine, no network calls.
- The published package does not redistribute Apple's Human Interface Guidelines
  reference content; it ships only the auditor.

## hig-mcp

### [0.2.3] - 2026-09-04

**Changed**

- Consume the canonical core package without a separately maintained website
  audit engine or rule catalog.
- Add a Codex packaging recipe that starts this exact release through `npx`.

### [0.2.2] - 2026-09-02

**Fixed**

- Bundle the corrected element-scoped hover and focus accessibility matching
  for `hig_audit` and `hig_audit_file`.

### [0.2.1] - 2026-07-26

**Fixed**

- Produce file-context-aware CSS suggestions without rewriting comments or
  strings.
- Keep the npm executable entry intact under current npm manifest normalization.
- Bundle the corrected AST line reporting, suppressions, cache identity,
  platform-directory scanning, and Windows config override behavior from the
  audit engine.

### [0.2.0] - 2026-07-21

**Added**

- `hig_search`: BM25 full-text search across every HIG reference topic, so
  agents find guidance by natural language instead of the skill taxonomy.
- `hig_audit_file`: audit a single file (the fast loop after writing code),
  returning per-finding rule ID, severity, fix guidance, HIG citation, and a
  machine-readable suggested edit.
- `hig_explain_finding`: full rule metadata plus an excerpt of the cited HIG
  reference, keyed by rule ID with near-match suggestions.
- Streamable HTTP transport via `--http [port]` alongside stdio.
- Structured (`structuredContent`) output on every tool.

**Changed**

- The published package now bundles the skills corpus (`dist/skills`), so
  `npx hig-mcp` works with no clone; `HIG_SKILLS_DIR` becomes an optional override.
- Now built on the extracted `@raintree-technology/hig-doctor-core` engine.

### [0.1.0] - 2026-05-28

Initial public release on npm.

**Added**

- MCP stdio server exposing the HIG Doctor skills corpus and HIG auditor as
  tools for AI coding agents (Claude Desktop, Cursor, Windsurf, Claude Code).
- Tools:
  - `hig_list_skills`: enumerate available skills with descriptions and reference topics.
  - `hig_lookup`: fetch HIG reference markdown by skill, or skill + topic.
  - `hig_audit`: run the HIG compliance audit on a project directory, returning
    severity counts, a markdown report, and an optional `fail_on` pass/fail gate.
- Skills directory resolution order: `$HIG_SKILLS_DIR`, module-adjacent `skills/`,
  monorepo dev layout, then `$PWD/skills`.
- Input validation: slug arguments are checked against a kebab-case allowlist and
  `hig_audit.directory` must be absolute, before any filesystem access.
- Node 20+ distribution as an esbuild bundle (`dist/index.js`); also runs directly
  under Bun from source.

### Notes

- The published package does not bundle Apple's HIG reference content (Apple IP).
  Point `HIG_SKILLS_DIR` at a local clone's `skills/` directory.
