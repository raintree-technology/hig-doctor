// hig-doctor CLI. Published as an esbuild bundle (dist/index.js) that gets its
// shebang at build time; run from source with `bun src/cli.ts`.
import {
  audit,
  createBaseline,
  writeBaseline,
  toSarif,
  getRuleById,
  suggestFixInContent,
  applyFixes,
  BASELINE_FILENAME,
  HIG_SNAPSHOT_DATE,
} from "@raintree-technology/hig-doctor-core";
import type { Severity, PatternMatch, ScannedFile } from "@raintree-technology/hig-doctor-core";
import { stat, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import pkg from "../package.json";

const tty = process.stderr.isTTY ?? false;
const ansi = (code: string) => (tty ? `\x1b[${code}m` : "");
const c = {
  reset: ansi("0"),
  bold: ansi("1"),
  dim: ansi("2"),
  red: ansi("31"),
  green: ansi("32"),
  yellow: ansi("33"),
  cyan: ansi("36"),
  white: ansi("37"),
  bgRed: ansi("41;37"),
  bgYellow: ansi("43;30"),
  bgGreen: ansi("42;30"),
};

/** How many concerns the terminal summary lists before pointing to the full report. */
const LISTED_CONCERNS = 10;

const HELP = `
${c.bold}hig-doctor${c.reset} ${pkg.version}: Apple HIG and accessibility audit

${c.bold}Usage:${c.reset} hig-doctor [directory] [skills-dir] [options]

  directory    Project to audit ${c.dim}(default: cwd)${c.reset}
  skills-dir   Skills directory ${c.dim}(auto-detected)${c.reset}

${c.bold}Output${c.reset} ${c.dim}(default: summary with the worst ${LISTED_CONCERNS} concerns)${c.reset}
  --json                JSON report on stdout
  --format sarif        SARIF 2.1.0 on stdout, for GitHub code scanning
  --stdout              Full Markdown report on stdout
  --export              Write the Markdown report to <directory>/hig-audit.md
  --fix                 Apply safe fixes in place; print the rest as suggestions

${c.bold}Gating and scope${c.reset}
  --fail-on <level>     Exit 1 on any concern at or above critical | serious | moderate
  --exclude <glob>      Skip matching paths ${c.dim}(repeatable, comma-separated; also .higauditignore)${c.reset}
  --config <path>       Use this hig-doctor.config.json   ${c.dim}--no-config to skip discovery${c.reset}
  --baseline <path>     Use this baseline file            ${c.dim}--no-baseline to ignore one${c.reset}
  --write-baseline      Snapshot current concerns into ${BASELINE_FILENAME}
  --cache               Re-scan only changed files ${c.dim}(.hig-cache.json)${c.reset}
  -h, --help            Show this help

Inline suppressions: ${c.dim}hig-disable-next-line <rule-id> -- reason${c.reset}, ${c.dim}hig-disable-file${c.reset}.
Exit codes: 0 ok, 1 --fail-on tripped, 2 usage error, 3 internal error.
`;

function usageError(message: string): never {
  process.stderr.write(`${c.red}Error:${c.reset} ${message}\nRun hig-doctor --help for usage.\n`);
  process.exit(2);
}

function parseCli() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        help: { type: "boolean", short: "h" },
        json: { type: "boolean" },
        format: { type: "string" },
        stdout: { type: "boolean" },
        export: { type: "boolean" },
        fix: { type: "boolean" },
        "fail-on": { type: "string" },
        exclude: { type: "string", multiple: true },
        config: { type: "string" },
        "no-config": { type: "boolean" },
        baseline: { type: "string" },
        "no-baseline": { type: "boolean" },
        "write-baseline": { type: "boolean" },
        cache: { type: "boolean" },
      },
    });
  } catch (err) {
    usageError(err instanceof Error ? err.message : String(err));
  }
}

const SEVERITIES: Severity[] = ["critical", "serious", "moderate"];

function tripped(counts: Record<Severity, number>, failOn: Severity | null): boolean {
  if (!failOn) return false;
  return SEVERITIES.slice(0, SEVERITIES.indexOf(failOn) + 1).some(s => counts[s] > 0);
}

function bar(positives: number, concerns: number, total: number, width = 20): string {
  if (total === 0) return c.dim + "░".repeat(width) + c.reset;
  const good = Math.round((positives / total) * width);
  const bad = Math.round((concerns / total) * width);
  return `${c.green}${"█".repeat(good)}${c.dim}${"░".repeat(Math.max(0, width - good - bad))}${c.red}${"█".repeat(bad)}${c.reset}`;
}

function spinner() {
  if (!tty) return { update(msg: string) { process.stderr.write(`${msg}\n`); }, done(msg: string) { process.stderr.write(`${msg}\n`); } };
  const frames = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
  let i = 0;
  let msg = "";
  let timer: ReturnType<typeof setInterval> | undefined;
  const render = () => process.stderr.write(`\r\x1b[K${c.cyan}${frames[i++ % frames.length]}${c.reset} ${msg}`);
  return {
    update(next: string) {
      msg = next;
      timer ??= setInterval(render, 80);
      render();
    },
    done(final: string) {
      clearInterval(timer);
      process.stderr.write(`\r\x1b[K${c.green}✓${c.reset} ${final}\n`);
    },
  };
}

async function main() {
  const { values: opt, positionals } = parseCli();
  if (opt.help) {
    process.stdout.write(HELP);
    process.exit(0);
  }

  const failOnArg = opt["fail-on"];
  if (failOnArg !== undefined && !SEVERITIES.includes(failOnArg as Severity)) {
    usageError(`--fail-on must be critical, serious, or moderate (got "${failOnArg}")`);
  }
  const failOn = (failOnArg as Severity | undefined) ?? null;
  if (opt.format !== undefined && opt.format !== "sarif") usageError(`--format must be "sarif"`);
  if (positionals.length > 2) usageError(`unexpected argument "${positionals[2]}"`);

  const directory = positionals[0] ?? process.cwd();
  const skillsDir = positionals[1];
  const exclude = (opt.exclude ?? []).flatMap(e => e.split(",")).map(s => s.trim()).filter(Boolean);

  // A bad path would otherwise scan zero files and pass a --fail-on gate.
  const info = await stat(resolve(directory)).catch(() => null);
  if (!info) usageError(`Directory not found: ${directory}`);
  if (!info.isDirectory()) usageError(`Not a directory: ${directory}`);

  const appName = basename(resolve(directory));
  const s = spinner();
  s.update(`Scanning ${c.bold}${appName}${c.reset}...`);
  const result = await audit(directory, skillsDir, {
    exclude,
    configPath: opt.config,
    noConfig: opt["no-config"],
    baselinePath: opt.baseline,
    // A baseline must never absorb the findings being snapshotted into it.
    noBaseline: opt["no-baseline"] || opt["write-baseline"],
    cache: opt.cache,
  });
  const { categories, scanResult, allMatches, markdown } = result;
  s.done(`Scanned ${c.bold}${scanResult.codeFiles.length}${c.reset} code + ${c.bold}${scanResult.styleFiles.length}${c.reset} style files`);

  for (const warning of result.configWarnings) {
    process.stderr.write(`${c.yellow}Warning:${c.reset} ${warning}\n`);
  }
  if (result.baselined > 0) {
    const stale = result.baselineStale > 0 ? `; ${result.baselineStale} stale entries (re-run --write-baseline)` : "";
    process.stderr.write(`${c.dim}Baseline absorbed ${result.baselined} known concern(s)${stale}.${c.reset}\n`);
  }

  const files = new Map<string, ScannedFile>();
  for (const f of [...scanResult.codeFiles, ...scanResult.styleFiles, ...scanResult.markupFiles]) {
    files.set(f.relativePath, f);
  }
  const suggestionFor = (m: PatternMatch) => {
    const content = files.get(m.file)?.content;
    return content === undefined ? null : suggestFixInContent(m, content);
  };

  const sum = (key: "critical" | "serious" | "moderate" | "concerns" | "positives" | "patterns") =>
    categories.reduce((n, cat) => n + cat[key], 0);
  const counts = { critical: sum("critical"), serious: sum("serious"), moderate: sum("moderate") };
  const gateTripped = tripped(counts, failOn);
  const exit = () => process.exit(gateTripped ? 1 : 0);
  const fileCount = scanResult.codeFiles.length + scanResult.styleFiles.length;
  const perFile = fileCount > 0 ? allMatches.length / fileCount : 0;
  const lowDensity = perFile < 4 && allMatches.length < 500;

  if (opt.fix) {
    let applied = 0;
    const pending: string[] = [];
    for (const file of files.values()) {
      const matches = allMatches.filter(m => m.file === file.relativePath);
      if (matches.length === 0) continue;
      const fixed = applyFixes(file.content, matches);
      if (fixed.applied.length > 0) {
        await writeFile(file.absolutePath, fixed.content);
        applied += fixed.applied.length;
        for (const f of fixed.applied) {
          process.stdout.write(`  ${c.green}fixed${c.reset} ${file.relativePath}:${f.line} ${c.dim}${f.ruleId}${c.reset}\n`);
        }
      }
      for (const sug of fixed.suggestions) {
        pending.push(`  ${c.dim}${file.relativePath}:${sug.line}${c.reset} ${sug.ruleId}: ${sug.description}`);
      }
    }
    process.stdout.write(`\n${c.green}✓${c.reset} Applied ${c.bold}${applied}${c.reset} safe fix(es).\n`);
    if (pending.length > 0) {
      process.stdout.write(`\n${c.yellow}${pending.length} suggestion(s)${c.reset} need review (not applied):\n${pending.join("\n")}\n`);
      process.stdout.write(`\n  ${c.dim}--json or --format sarif include these as machine-readable edits.${c.reset}\n`);
    }
    process.exit(0);
  }

  if (opt["write-baseline"]) {
    const target = opt.baseline ?? join(resolve(directory), BASELINE_FILENAME);
    await writeBaseline(target, createBaseline(allMatches, new Date().toISOString().slice(0, 10)));
    const n = allMatches.filter(m => m.type === "concern").length;
    process.stderr.write(`${c.green}✓${c.reset} Baseline written to ${c.bold}${target}${c.reset} (${n} concern(s))\n`);
    process.exit(0);
  }

  if (opt.format === "sarif") {
    const sarif = toSarif(allMatches, { toolVersion: pkg.version, snapshotDate: HIG_SNAPSHOT_DATE, getFix: suggestionFor });
    process.stdout.write(JSON.stringify(sarif, null, 2));
    exit();
  }

  if (opt.stdout) {
    process.stdout.write(markdown);
    exit();
  }

  if (opt.export) {
    const outPath = join(resolve(directory), "hig-audit.md");
    await writeFile(outPath, markdown);
    process.stderr.write(`${c.green}✓${c.reset} Audit exported to ${c.bold}${outPath}${c.reset}\n`);
    exit();
  }

  if (opt.json) {
    process.stdout.write(JSON.stringify({
      schemaVersion: 2,
      toolVersion: pkg.version,
      higSnapshot: HIG_SNAPSHOT_DATE,
      lowDensity,
      config: { path: result.configPath, warnings: result.configWarnings },
      baseline: { path: result.baselinePath, absorbed: result.baselined, stale: result.baselineStale },
      concerns: allMatches.filter(m => m.type === "concern").map(m => {
        const meta = getRuleById(m.ruleId);
        const suggestion = suggestionFor(m);
        return {
          ruleId: m.ruleId,
          severity: m.severity,
          engine: m.engine,
          file: m.file,
          line: m.line,
          pattern: m.pattern,
          excerpt: m.lineContent,
          fix: meta?.fix ?? null,
          hig: meta?.hig ?? null,
          suggestion: suggestion ? { before: suggestion.before, after: suggestion.after, safe: suggestion.safe } : null,
        };
      }),
      frameworks: scanResult.frameworks,
      files: { code: scanResult.codeFiles.length, style: scanResult.styleFiles.length, config: scanResult.configFiles.length },
      severities: counts,
      totals: { concerns: sum("concerns"), positives: sum("positives"), patterns: sum("patterns") },
      failOn,
      gateTripped,
      categories: categories.map(cat => ({
        name: cat.label,
        skill: cat.skillName,
        detections: cat.matches.length,
        concerns: cat.concerns,
        positives: cat.positives,
        patterns: cat.patterns,
        severities: { critical: cat.critical, serious: cat.serious, moderate: cat.moderate },
        files: cat.files,
      })),
    }, null, 2));
    exit();
  }

  // Terminal summary.
  const out = (line = "") => process.stdout.write(`${line}\n`);
  const sev = (n: number, label: string, color: string) => (n > 0 ? `${color}${n} ${label}${c.reset}` : "");
  const badge =
    counts.critical > 0 ? `${c.bgRed} ${counts.critical} critical ${c.reset}`
    : counts.serious > 0 ? `${c.bgYellow} ${counts.serious} serious ${c.reset}`
    : counts.moderate > 0 ? `${c.bgYellow} ${counts.moderate} moderate ${c.reset}`
    : `${c.bgGreen} clean ${c.reset}`;
  const sep = c.dim + "─".repeat(Math.min(process.stdout.columns || 72, 72)) + c.reset;
  const labelW = 24;

  out();
  out(`  ${c.bold}HIG Audit: ${appName}${c.reset}  ${badge}`);
  out(`  ${c.dim}${scanResult.frameworks.join(", ")} · ${allMatches.length} detections · ${fileCount} files${c.reset}`);
  out();
  out(`  ${sep}`);
  for (const cat of categories) {
    const label = cat.label.length > labelW ? `${cat.label.slice(0, labelW - 1)}…` : cat.label.padEnd(labelW);
    const detail = [
      sev(cat.positives, "good", c.green),
      sev(cat.critical, "critical", c.red),
      sev(cat.serious, "serious", c.yellow),
      sev(cat.moderate, "moderate", c.yellow),
    ].filter(Boolean).join(" ");
    out(`  ${c.white}${label}${c.reset} ${c.dim}${String(cat.matches.length).padStart(5)}${c.reset}  ${bar(cat.positives, cat.concerns, cat.matches.length)}  ${detail}`);
  }
  out(`  ${sep}`);
  out(`  ${"Totals".padEnd(labelW)} ${String(allMatches.length).padStart(5)}  ${[
    sev(sum("positives"), "good", c.green),
    sev(counts.critical, "critical", c.red),
    sev(counts.serious, "serious", c.yellow),
    sev(counts.moderate, "moderate", c.yellow),
    sev(sum("patterns"), "patterns", c.dim),
  ].filter(Boolean).join("  ")}`);
  out();

  if (counts.critical > 0) out(`  ${c.red}Critical issues found:${c.reset} accessibility-breaking concerns.`);
  else if (counts.serious > 0) out(`  ${c.yellow}Serious issues found:${c.reset} significant usability concerns.`);
  else if (counts.moderate > 0) out(`  ${c.yellow}Moderate issues found.${c.reset}`);
  else out(`  ${c.green}No concerns detected.${c.reset}`);

  // Where to start: the worst concerns, each with its place, rule and fix.
  const rank = (m: PatternMatch) => SEVERITIES.indexOf(m.severity ?? "moderate");
  const concerns = allMatches
    .filter(m => m.type === "concern")
    .sort((a, b) => rank(a) - rank(b) || a.file.localeCompare(b.file) || a.line - b.line);
  const severityColor = { critical: c.red, serious: c.yellow, moderate: c.dim };
  if (concerns.length > 0) out();
  for (const m of concerns.slice(0, LISTED_CONCERNS)) {
    const severity = m.severity ?? "moderate";
    out(`  ${severityColor[severity]}${severity.padEnd(8)}${c.reset}  ${c.bold}${m.file}:${m.line}${c.reset}  ${c.dim}${m.ruleId}${c.reset}`);
    out(`            ${getRuleById(m.ruleId)?.fix ?? m.pattern}`);
  }
  if (concerns.length > LISTED_CONCERNS) {
    out(`  ${c.dim}${concerns.length - LISTED_CONCERNS} more. --stdout lists every one.${c.reset}`);
  }
  if (concerns.length > 0 && (lowDensity || failOn)) out();
  if (lowDensity) out(`  ${c.dim}Few UI patterns found (${perFile.toFixed(1)}/file); this project may not be UI-focused.${c.reset}`);
  if (failOn) out(`  ${c.dim}--fail-on ${failOn}${c.reset} · ${gateTripped ? `${c.red}gate tripped` : `${c.green}gate clean`}${c.reset}`);
  out();
  out(`  ${c.dim}--export writes the full report; --stdout prints it for an agent.${c.reset}`);
  out();
  exit();
}

main().catch((e) => {
  // Exit 3 keeps "the audit crashed" distinct from 1 (gate tripped) and 2 (usage).
  process.stderr.write(`${c.red}Error:${c.reset} ${e instanceof Error ? e.message : String(e)}\n`);
  process.exit(3);
});
