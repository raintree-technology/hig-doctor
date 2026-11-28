import { readFileSync } from "node:fs";
import { getAllTopicMetas, getAllTopicSlugs } from "@/lib/topics";

// The reference file exactly as committed (frontmatter, attribution, body), for agents.
export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllTopicSlugs().map((slug) => ({ slug }));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const topic = getAllTopicMetas().find((m) => m.slug === slug);
  if (!topic) return new Response("Not found", { status: 404 });

  return new Response(readFileSync(topic.filePath, "utf-8"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      // Alternate form of /topics/<slug>; keep it out of search results.
      "X-Robots-Tag": "noindex",
    },
  });
}
