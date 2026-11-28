// Renders the Markdown audit report.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ScanResult } from "./scanner";
import type { CategorySummary } from "./categorizer";

function formatDate(): string {
  return new Date().toISOString().split("T")[0];
}

function langForFile(file: string): string {
  if (file.endsWith(".swift")) return "swift";
  if (file.endsWith(".tsx") || file.endsWith(".jsx")) return "tsx";
  if (file.endsWith(".ts") || file.endsWith(".js")) return "typescript";
  if (file.endsWith(".css") || file.endsWith(".scss")) return "css";
  if (file.endsWith(".html") || file.endsWith(".htm")) return "html";
  if (file.endsWith(".dart")) return "dart";
  if (file.endsWith(".kt")) return "kotlin";
  return "";
}

function commentPrefix(file: string): string {
  if (file.endsWith(".css") || file.endsWith(".scss")) return "/* ";
  return "// ";
}

function commentSuffix(file: string): string {
  if (file.endsWith(".css") || file.endsWith(".scss")) return " */";
  return "";
}

function escapeMarkdownText(value: string): string {
  return value
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/([`*_{}\[\]()#+.!|-])/g, "\\$1");
}

function longestRun(value: string, char: string): number {
  let longest = 0;
  let current = 0;
  for (const c of value) {
    if (c === char) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  }
  return longest;
}

function fenceFor(matches: CategorySummary["matches"]): string {
  const longestTildeRun = matches.reduce(
    (max, match) => Math.max(max, longestRun(match.lineContent, "~")),
    0,
  );
  return "~".repeat(Math.max(3, longestTildeRun + 1));
}

function sanitizeExcerptLine(value: string): string {
  return value.replace(/[\r\n\t]+/g, " ");
}

function renderExcerpts(category: CategorySummary): string {
  const lines: string[] = [];
  const byFile = new Map<string, typeof category.matches>();
  for (const m of category.matches) {
    if (!byFile.has(m.file)) byFile.set(m.file, []);
    byFile.get(m.file)!.push(m);
  }

  for (const [file, matches] of byFile) {
    const lang = langForFile(file);
    const cp = commentPrefix(file);
    const cs = commentSuffix(file);
    const fence = fenceFor(matches);
    lines.push(`**${escapeMarkdownText(file)}**`);
    lines.push(`${fence}${lang}`);
    for (const m of matches.slice(0, 15)) {
      const tag = m.type === "concern" ? ` ${cp}⚠ concern${cs}` : m.type === "positive" ? ` ${cp}✓ good${cs}` : "";
      lines.push(`L${m.line}: ${sanitizeExcerptLine(m.lineContent)}${tag}`);
    }
    if (matches.length > 15) {
      lines.push(`${cp}... and ${matches.length - 15} more matches${cs}`);
    }
    lines.push(fence);
    lines.push("");
  }

  return lines.join("\n");
}

export async function loadSkillContent(skillsDir: string, skillName: string): Promise<string | null> {
  try {
    const skillPath = join(skillsDir, skillName, "SKILL.md");
    const content = await readFile(skillPath, "utf-8");
    const stripped = content.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)/, "");
    const principlesMatch = stripped.match(/## Key Principles\r?\n([\s\S]*?)(?=\r?\n## |$)/);
    return principlesMatch ? principlesMatch[1].trim() : stripped.slice(0, 2000);
  } catch {
    return null;
  }
}

export function generateAuditMarkdown(
  scanResult: ScanResult,
  categories: CategorySummary[],
  skillsDir: string | null,
  skillContents?: Map<string, string>,
): string {
  const lines: string[] = [];
  const appName = scanResult.directory.split("/").pop() || "App";

  // Header
  lines.push(`# HIG Audit: ${appName}`);
  lines.push("");
  lines.push(`**Generated**: ${formatDate()}`);
  lines.push(`**Project**: ${scanResult.directory}`);
  lines.push(`**Frameworks detected**: ${scanResult.frameworks.join(", ")}`);
  const fileCounts = [
    `${scanResult.codeFiles.length} code`,
    `${scanResult.styleFiles.length} style`,
    `${scanResult.configFiles.length} config`,
  ].join(", ");
  lines.push(`**Files scanned**: ${fileCounts}`);
  lines.push("");

  // Summary stats
  const totalConcerns = categories.reduce((s, c) => s + c.concerns, 0);
  const totalPositives = categories.reduce((s, c) => s + c.positives, 0);
  const totalPatterns = categories.reduce((s, c) => s + c.patterns, 0);
  lines.push(`**Quick stats**: ${totalConcerns} potential concerns, ${totalPositives} positive patterns, ${totalPatterns} component usages detected across ${categories.length} HIG categories`);
  lines.push("");

  lines.push("## How to use this report");
  lines.push("");
  lines.push("Concerns are probable problems found by static rules; positives and patterns only record what the code uses. Check each concern against the HIG reference under its category, then fix it or document why it does not apply. Automated findings do not establish HIG or accessibility conformance.");
  lines.push("");

  // Categories
  for (const category of categories) {
    lines.push(`## Category: ${category.label}`);
    lines.push("");
    lines.push(`*${category.matches.length} detections across ${category.fileCount} file(s): ${category.concerns} concern(s), ${category.positives} positive(s)*`);
    lines.push("");

    lines.push("### Code Excerpts");
    lines.push("");
    if (category.matches.length > 0) {
      lines.push(renderExcerpts(category));
    } else {
      lines.push("*No patterns detected for this category.*");
      lines.push("");
    }

    lines.push("### HIG Reference");
    lines.push("");
    const content = skillContents?.get(category.skillName);
    if (content) {
      lines.push(content);
    } else {
      lines.push(`*Load reference from skill: ${category.skillName}*`);
    }
    lines.push("");
  }

  return lines.join("\n");
}
