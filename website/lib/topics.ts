import fs from "node:fs";
import path from "node:path";
import { categories } from "./skills-data";

export interface TopicMeta {
  slug: string;
  title: string;
  source: string;
  excerpt: string;
  skillName: string;
  skillDisplayName: string;
  categoryName: string;
  filePath: string;
}

export interface TopicData extends TopicMeta {
  content: string;
  relatedTopics: TopicMeta[];
  prevTopic: TopicMeta | null;
  nextTopic: TopicMeta | null;
}

/** Apple merged these pages into another; both copies stay in the skill, but search gets one. */
const MERGED_TOPICS: Record<string, string> = {
  "spatial-interactions": "nearby-interactions",
};

export const canonicalTopicSlug = (slug: string): string =>
  MERGED_TOPICS[slug] ?? slug;

const ATTRIBUTION_BLOCK =
  /^<!-- hig-doctor:attribution -->\n((?:>.*(?:\n|$))+)\n*/m;

/**
 * Splits the attribution blockquote off the topic body so the page can show it
 * as metadata. The raw markdown endpoint still serves the untouched file.
 */
export function splitAttribution(content: string): {
  body: string;
  snapshotDate: string | null;
} {
  const m = content.match(ATTRIBUTION_BLOCK);
  if (!m) return { body: content, snapshotDate: null };
  return {
    body: content.replace(ATTRIBUTION_BLOCK, "").replace(/^\n+/, ""),
    snapshotDate: m[1].match(/snapshot (\d{4}-\d{2}-\d{2})/i)?.[1] ?? null,
  };
}

const SKILLS_DIR = path.join(process.cwd(), "..", "skills");
const APPLE_HIG_SOURCE_PREFIX = "/design/human-interface-guidelines";

export function sanitizeTopicSourceUrl(rawSource: string): string {
  const trimmed = rawSource.trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return "";
    if (parsed.hostname !== "developer.apple.com") return "";
    if (
      parsed.pathname !== APPLE_HIG_SOURCE_PREFIX &&
      !parsed.pathname.startsWith(`${APPLE_HIG_SOURCE_PREFIX}/`)
    ) {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

function parseFrontmatter(raw: string): {
  title: string;
  source: string;
  content: string;
} {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
  const fields = m?.[1] ?? "";
  const field = (key: string) =>
    fields.match(new RegExp(`^${key}:\\s*(.*)$`, "m"))?.[1].trim() ?? "";
  return {
    title: field("title")
      .replace(/^["']|["']$/g, "")
      .replace(/\s*\|\s*Apple Developer Documentation$/, ""),
    source: sanitizeTopicSourceUrl(field("source")),
    content: m ? raw.slice(m[0].length).replace(/^\n+/, "") : raw,
  };
}

function extractExcerpt(content: string, maxLen = 155): string {
  const lines = content.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    // Skip headings, empty lines, table rows, horizontal rules, and list items that are too short
    if (
      !trimmed ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("|") ||
      trimmed.startsWith("---") ||
      trimmed.startsWith("```") ||
      trimmed.startsWith(">") ||
      trimmed.startsWith("<!--")
    )
      continue;
    // Strip markdown formatting: bold, italic, links, inline code
    const plain = trimmed
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // [text](url) -> text
      .replace(/\*\*([^*]+)\*\*/g, "$1") // **bold** -> bold
      .replace(/\*([^*]+)\*/g, "$1") // *italic* -> italic
      .replace(/`([^`]+)`/g, "$1") // `code` -> code
      .replace(/^[-*+]\s+/, ""); // list markers
    if (plain.length < 20) continue;
    if (plain.length <= maxLen) return plain;
    // Truncate at word boundary
    const truncated = plain.slice(0, maxLen).replace(/\s+\S*$/, "");
    return `${truncated}...`;
  }
  return "";
}

let _cachedMetas: TopicMeta[] | null = null;

export function getAllTopicMetas(): TopicMeta[] {
  if (_cachedMetas) return _cachedMetas;

  const metas: TopicMeta[] = [];

  for (const cat of categories) {
    for (const skill of cat.skills) {
      const refsDir = path.join(SKILLS_DIR, skill.name, "references");
      if (!fs.existsSync(refsDir)) continue;

      const files = fs.readdirSync(refsDir).filter((f) => f.endsWith(".md"));
      for (const file of files) {
        const slug = file.replace(/\.md$/, "");
        const filePath = path.join(refsDir, file);
        const raw = fs.readFileSync(filePath, "utf-8");
        const { title, source, content } = parseFrontmatter(raw);

        metas.push({
          slug,
          title: title || slug.replace(/-/g, " "),
          source,
          // Excerpt from the body only — the attribution block would otherwise
          // become the meta description of every topic page.
          excerpt: extractExcerpt(splitAttribution(content).body),
          skillName: skill.name,
          skillDisplayName: skill.displayName,
          categoryName: cat.name,
          filePath,
        });
      }
    }
  }

  _cachedMetas = metas;
  return metas;
}

export interface SkillSummary {
  name: string;
  displayName: string;
  description: string;
  category: string;
  references: { slug: string; title: string }[];
}

/** Skills with their reference topics, read from skills/ on disk. */
export function getSkillSummaries(): SkillSummary[] {
  const metas = getAllTopicMetas();
  return categories.flatMap((cat) =>
    cat.skills.map((skill) => ({
      name: skill.name,
      displayName: skill.displayName,
      description: skill.description,
      category: cat.name,
      references: metas
        .filter(
          (m) =>
            m.skillName === skill.name && canonicalTopicSlug(m.slug) === m.slug,
        )
        .map((m) => ({ slug: m.slug, title: m.title }))
        .sort((a, b) => a.title.localeCompare(b.title)),
    })),
  );
}

export function getAllTopicSlugs(): string[] {
  return getAllTopicMetas().map((m) => m.slug);
}

let _slugSet: Set<string> | null = null;
export function getTopicSlugSet(): Set<string> {
  _slugSet ??= new Set(getAllTopicSlugs());
  return _slugSet;
}

export function getTopicBySlug(slug: string): TopicData | null {
  const metas = getAllTopicMetas();
  const meta = metas.find((m) => m.slug === slug);
  if (!meta) return null;

  const raw = fs.readFileSync(meta.filePath, "utf-8");
  const { content } = parseFrontmatter(raw);

  // Related topics: same skill first, then same category, capped at 8
  const related: TopicMeta[] = [];
  const sameSkill = metas.filter(
    (m) => m.skillName === meta.skillName && m.slug !== slug,
  );
  const sameCategory = metas.filter(
    (m) =>
      m.categoryName === meta.categoryName &&
      m.skillName !== meta.skillName &&
      m.slug !== slug,
  );

  related.push(...sameSkill, ...sameCategory);
  const relatedTopics = related.slice(0, 8);

  // Sequential navigation within the skill (metas are in stable file order)
  const skillTopics = metas.filter((m) => m.skillName === meta.skillName);
  const idx = skillTopics.findIndex((m) => m.slug === slug);
  const prevTopic = idx > 0 ? skillTopics[idx - 1] : null;
  const nextTopic =
    idx >= 0 && idx < skillTopics.length - 1 ? skillTopics[idx + 1] : null;

  return {
    ...meta,
    content,
    relatedTopics,
    prevTopic,
    nextTopic,
  };
}
