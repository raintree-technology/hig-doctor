import AuditDemo from "@/components/AuditDemo";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Install from "@/components/Install";
import Skills from "@/components/Skills";
import { Separator } from "@/components/ui/separator";
import { getSkillSummaries } from "@/lib/topics";

function SectionDivider() {
  return (
    <div className="mx-auto max-w-6xl px-6">
      <Separator className="opacity-60" />
    </div>
  );
}

async function getStars(): Promise<number | null> {
  try {
    const res = await fetch(
      "https://api.github.com/repos/raintree-technology/hig-doctor",
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data.stargazers_count === "number"
      ? data.stargazers_count
      : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const stars = await getStars();
  const skills = getSkillSummaries();
  const topicCount = skills.reduce((n, s) => n + s.references.length, 0);
  return (
    <div className="photo-bg min-h-screen">
      <Header />
      <main id="main-content" className="relative z-10">
        <Hero
          stars={stars}
          skillCount={skills.length}
          topicCount={topicCount}
        />
        <SectionDivider />
        <AuditDemo />
        <SectionDivider />
        <Skills skills={skills} />
        <SectionDivider />
        <Install />
      </main>
      <Footer />
    </div>
  );
}
