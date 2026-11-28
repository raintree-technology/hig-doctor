#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import { diagnose } from "./doctor.mjs";

const SEVERITY_ORDER = { error: 0, warning: 1 };

const location = (rootDirectory, filePath) =>
  filePath ? ` (${path.relative(rootDirectory, filePath) || "."})` : "";

const formatTextResult = (result, { verbose = false } = {}) => {
  const lines = [
    `hig-skill-validator: ${result.skillCount} skills, ${result.summary.errors} errors, ${result.summary.warnings} warnings`
  ];

  const findings = result.findings
    .filter((finding) => verbose || finding.severity === "error")
    .sort((left, right) =>
      SEVERITY_ORDER[left.severity] - SEVERITY_ORDER[right.severity] ||
      (left.skill ?? "repo").localeCompare(right.skill ?? "repo") ||
      left.ruleId.localeCompare(right.ruleId) ||
      left.message.localeCompare(right.message)
    );

  for (const finding of findings) {
    lines.push(
      `[${finding.severity.toUpperCase()}] [${finding.skill ?? "repo"}] ${finding.ruleId}: ${finding.message}${location(result.directory, finding.file)}`
    );
  }

  const hidden = result.findings.length - findings.length;
  if (hidden > 0) lines.push(`Use --verbose to view ${hidden} warning(s).`);
  if (result.findings.length === 0) lines.push("No issues found.");

  return lines.join("\n");
};

const HELP = `Usage: hig-skill-validator [directory] [options]

Options:
  --json         output full JSON report
  --strict       treat warnings as failures
  --verbose      show warnings in text output
  -h, --help     display help
`;

const parseArgs = (argv) => {
  const flags = { json: false, strict: false, verbose: false, help: false };
  let directory;

  for (const token of argv) {
    if (token === "-h" || token === "--help") flags.help = true;
    else if (token === "--json") flags.json = true;
    else if (token === "--strict") flags.strict = true;
    else if (token === "--verbose") flags.verbose = true;
    else if (token.startsWith("-")) throw new Error(`Unknown option: ${token}`);
    else if (directory !== undefined) throw new Error(`Unexpected argument: ${token}`);
    else directory = token;
  }

  return { directory: path.resolve(directory ?? "."), flags };
};

try {
  const { directory, flags } = parseArgs(process.argv.slice(2));

  if (flags.help) {
    process.stdout.write(HELP);
  } else {
    const result = await diagnose(directory, { strict: flags.strict });
    const output = flags.json
      ? JSON.stringify(result, null, 2)
      : formatTextResult(result, { verbose: flags.verbose });
    process.stdout.write(`${output}\n`);
    if (!result.summary.passed) process.exitCode = 1;
  }
} catch (error) {
  process.stderr.write(`hig-skill-validator: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
