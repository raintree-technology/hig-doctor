import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import TopicCTA from "@/components/TopicCTA";
import TopicsExplorer, {
  type ExplorerCategory,
} from "@/components/TopicsExplorer";
import { Separator } from "@/components/ui/separator";
import { categories } from "@/lib/skills-data";
import { getSkillSummaries } from "@/lib/topics";
import { anchorFor, SITE_URL as BASE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Apple HIG Topics: Browse All Guidelines | HIG Doctor",
  description: `Browse all ${getSkillSummaries().reduce((n, s) => n + s.references.length, 0)} Apple Human Interface Guidelines topics. Design guidance for iOS, macOS, iPadOS, tvOS, visionOS, and watchOS components, patterns, and foundations.`,
  alternates: {
    canonical: "/topics",
  },
  openGraph: {
    title: "Apple HIG Topics: Browse All Guidelines",
    description:
      "Browse all Apple Human Interface Guidelines topics. Design guidance for components, patterns, foundations, and technologies.",
    url: "/topics",
    type: "website",
    siteName: "HIG Doctor",
    images: ["/opengraph-image"],
  },
};

export default function TopicsIndex() {
  const skills = getSkillSummaries();
  const totalTopics = skills.reduce((n, s) => n + s.references.length, 0);
  const grouped: ExplorerCategory[] = categories
    .map((cat) => ({
      categoryName: cat.name,
      anchor: anchorFor(cat.name),
      skills: skills
        .filter((s) => s.category === cat.name && s.references.length > 0)
        .map((s) => ({
          skillDisplayName: s.displayName,
          topics: s.references,
        })),
    }))
    .filter((cat) => cat.skills.length > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Apple HIG Topics",
        description: "Browse all Apple Human Interface Guidelines topics.",
        url: `${BASE_URL}/topics`,
        publisher: {
          "@type": "Organization",
          name: "Raintree Technology",
          url: "https://raintree.technology",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: BASE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Topics",
            item: `${BASE_URL}/topics`,
          },
        ],
      },
    ],
  };

  return (
    <div className="photo-bg min-h-screen">
      <Header variant="topic" />
      <main id="main-content" className="relative z-10 pt-20">
        <JsonLd data={jsonLd} />

        <div className="mx-auto max-w-6xl px-6">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-sm text-muted-foreground mb-8"
          >
            <a href="/" className="hover:text-foreground transition-colors">
              Home
            </a>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-foreground">Topics</span>
          </nav>

          <div className="text-center mb-10">
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">
              Apple HIG Topics
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Every Apple Human Interface Guidelines topic in HIG Doctor. Search
              it, or jump to a category.
            </p>
          </div>

          <TopicsExplorer categories={grouped} totalTopics={totalTopics} />
        </div>

        <div className="mx-auto max-w-6xl px-6">
          <Separator className="opacity-50" />
        </div>
        <TopicCTA />
      </main>
      <Footer />
    </div>
  );
}
