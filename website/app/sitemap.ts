import type { MetadataRoute } from "next";
import { canonicalTopicSlug, getAllTopicSlugs } from "@/lib/topics";
import { SITE_URL } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const topics = getAllTopicSlugs().filter((s) => canonicalTopicSlug(s) === s);
  return ["", "/topics", ...topics.map((s) => `/topics/${s}`)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
