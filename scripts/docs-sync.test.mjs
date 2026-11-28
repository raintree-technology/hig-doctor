// Keeps generated and hand-written docs in step with the code.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (file) => readFileSync(path.join(root, file), "utf8");

test("README rule tables are up to date", () => {
  const before = read("README.md");
  execFileSync("bun", [path.join(root, "scripts/generate-rule-docs.ts")], { stdio: ["ignore", "ignore", "inherit"] });
  assert.equal(read("README.md"), before, "README rule tables are stale: run `bun run docs:rules` and commit");
});

test("README headline counts match the rule table", () => {
  const readme = read("README.md");
  const rows = [...readme.matchAll(/^\| [^|]+? \| (\d+) \| (\d+) \| (?:Apple HIG|HIG-aligned) \|$/gm)];
  const concerns = rows.reduce((n, m) => n + Number(m[1]), 0);
  const total = rows.reduce((n, m) => n + Number(m[1]) + Number(m[2]), 0);
  assert.match(readme, new RegExp(`\\*\\*${concerns} concern checks\\*\\*`));
  assert.match(readme, new RegExp(`Another ${total - concerns}\\s+detectors`));
  assert.match(readme, new RegExp(`\\(${total} rules in total\\)`));
  for (const m of readme.matchAll(/across (\d+) frameworks/g)) {
    assert.equal(Number(m[1]), rows.length);
  }
});

test("README audit sample matches the committed fixture", () => {
  const result = spawnSync(
    "bun",
    ["packages/cli/src/cli.ts", "scripts/fixtures/readme-audit", "--json"],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
  const audit = JSON.parse(result.stdout);
  const readme = read("README.md");
  for (const line of [
    `${audit.severities.moderate} moderate concerns · ${audit.frameworks[0]} · ${audit.files.code} file`,
    ...audit.concerns.map((c) => `${c.file}:${c.line} · ${c.ruleId}`),
  ]) {
    assert.ok(readme.includes(line), `README audit sample is missing: ${line}`);
  }
});
