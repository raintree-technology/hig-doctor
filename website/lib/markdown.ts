import type { Element, Root } from "hast";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { EXIT, visit } from "unist-util-visit";
import { getTopicSlugSet } from "./topics";

const HIG_BASE =
  "https://developer.apple.com/design/human-interface-guidelines/";

/** Drops the file's `# title`; the page template already renders the h1. */
function rehypeStripLeadingH1() {
  return (tree: Root) => {
    visit(tree, "element", (node: Element, index, parent) => {
      if (node.tagName === "h1" && parent && typeof index === "number") {
        parent.children.splice(index, 1);
        return EXIT;
      }
    });
  };
}

/** Points Apple HIG links at the local /topics page when we have that topic. */
function rehypeRewriteHigLinks() {
  return (tree: Root) => {
    const slugs = getTopicSlugSet();
    visit(tree, "element", (node: Element) => {
      const href = node.tagName === "a" ? node.properties?.href : undefined;
      if (typeof href !== "string" || !href.startsWith(HIG_BASE)) return;
      const [path, anchor] = href.slice(HIG_BASE.length).split("#", 2);
      const slug = path.replace(/\/$/, "");
      if (!slugs.has(slug)) return;
      node.properties.href = `/topics/${slug}${anchor ? `#${anchor}` : ""}`;
      delete node.properties.target;
      delete node.properties.rel;
    });
  };
}

export interface TocEntry {
  id: string;
  text: string;
}

/** h2 outline of rendered topic HTML, for the "On this page" nav. */
export function extractH2Outline(html: string): TocEntry[] {
  const entries: TocEntry[] = [];
  const re = /<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g;
  let m = re.exec(html);
  while (m !== null) {
    const text = m[2].replace(/<[^>]+>/g, "").trim();
    if (text) entries.push({ id: m[1], text });
    m = re.exec(html);
  }
  return entries;
}

export async function renderMarkdown(content: string): Promise<string> {
  const result = await unified()
    .use(remarkParse)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeStripLeadingH1)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, { behavior: "wrap" })
    .use(rehypeRewriteHigLinks)
    .use(rehypeStringify)
    .process(content);

  return String(result);
}
