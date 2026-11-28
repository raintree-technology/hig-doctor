import { getAllTopicMetas } from "@/lib/topics";
import { REPO_URL, SITE_URL } from "@/lib/utils";

// https://llmstxt.org/
export const dynamic = "force-static";

export function GET() {
  const byCategory = Map.groupBy(getAllTopicMetas(), (t) => t.categoryName);
  const lines = [
    "# HIG Doctor",
    "",
    "> Apple Human Interface Guidelines as agent skills, from a February 2025 snapshot. Every topic below links to its raw markdown at `/raw/<slug>`.",
    "",
    "Source: https://developer.apple.com/design/human-interface-guidelines/ (Apple HIG content is © Apple Inc.)",
    "",
    "## Tools",
    "",
    `- [MCP server](${REPO_URL}/tree/main/packages/mcp#readme): HIG search, lookup, project and file audits, and finding explanations over stdio.`,
    `- [Audit CLI](${REPO_URL}#run-an-audit): \`npx hig-doctor .\` scans SwiftUI, UIKit, AppKit, web, Flutter, Compose and Android source.`,
    "",
  ];
  for (const [category, topics] of [...byCategory].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    lines.push(`## ${category}`, "");
    for (const t of topics.toSorted((a, b) => a.title.localeCompare(b.title))) {
      lines.push(
        `- [${t.title}](${SITE_URL}/raw/${t.slug})${t.excerpt ? `: ${t.excerpt}` : ""}`,
      );
    }
    lines.push("");
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
