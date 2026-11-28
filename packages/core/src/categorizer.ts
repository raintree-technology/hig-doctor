// Groups matches by HIG skill: rule category N maps to skill hig-N.
import type { PatternMatch } from "./patterns";

export interface CategorySummary {
  skillName: string;
  category: string;
  label: string;
  matches: PatternMatch[];
  concerns: number;
  positives: number;
  patterns: number;
  critical: number;
  serious: number;
  moderate: number;
  fileCount: number;
  files: string[];
}

const CATEGORY_LABELS: Record<string, string> = {
  "hig-foundations": "Foundations",
  "hig-components-layout": "Layout & Navigation",
  "hig-components-controls": "Controls",
  "hig-components-menus": "Menus & Actions",
  "hig-components-dialogs": "Dialogs & Presentations",
  "hig-components-search": "Search & Navigation",
  "hig-components-status": "Status & Progress",
  "hig-components-content": "Content Display",
  "hig-components-system": "System Integration",
  "hig-patterns": "Interaction Patterns",
  "hig-inputs": "Input Methods",
  "hig-technologies": "Apple Technologies",
  "hig-platforms": "Platform Adaptation",
};

export function categorizeMatches(matches: PatternMatch[]): CategorySummary[] {
  if (matches.length === 0) return [];

  const grouped = new Map<string, PatternMatch[]>();

  for (const match of matches) {
    const skillName = `hig-${match.category}`;
    if (!grouped.has(skillName)) {
      grouped.set(skillName, []);
    }
    grouped.get(skillName)!.push(match);
  }

  const categories: CategorySummary[] = [];

  for (const [skillName, skillMatches] of grouped) {
    const files = [...new Set(skillMatches.map(m => m.file))];
    const concerns = skillMatches.filter(m => m.type === "concern");
    categories.push({
      skillName,
      category: skillMatches[0].category,
      label: CATEGORY_LABELS[skillName] ?? skillName,
      matches: skillMatches,
      concerns: concerns.length,
      positives: skillMatches.filter(m => m.type === "positive").length,
      patterns: skillMatches.filter(m => m.type === "pattern").length,
      critical: concerns.filter(m => m.severity === "critical").length,
      serious: concerns.filter(m => m.severity === "serious").length,
      moderate: concerns.filter(m => m.severity === "moderate").length,
      fileCount: files.length,
      files,
    });
  }

  categories.sort((a, b) => b.matches.length - a.matches.length);

  return categories;
}
