import type { MetadataRoute } from "next";
import { getAllTopicSlugs } from "@/lib/topics";
import { SITE_URL } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/topics", ...getAllTopicSlugs().map((s) => `/topics/${s}`)].map(
    (path) => ({ url: `${SITE_URL}${path}` }),
  );
}
