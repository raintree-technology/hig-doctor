"use client";

import { ArrowRight, Github } from "lucide-react";
import { useEffect, useState } from "react";
import CopyButton from "@/components/CopyButton";
import { Button } from "@/components/ui/button";
import { cn, INSTALL_COMMAND, REPO_URL } from "@/lib/utils";

const terminalLines = [
  { type: "prompt", content: "claude" },
  { type: "blank", content: "" },
  {
    type: "user",
    content: "> How should I design the tab bar for my iPad app?",
  },
  { type: "blank", content: "" },
  { type: "system", content: "Loading hig-components-layout..." },
  { type: "system", content: "Reading references/tab-bars.md" },
  { type: "blank", content: "" },
  {
    type: "response",
    content: "Based on HIG Doctor's iPadOS tab-bar reference,",
  },
  {
    type: "response",
    content: "use a sidebar instead of a bottom tab bar.",
  },
  {
    type: "response",
    content: "iPadOS has more screen space, so a sidebar",
  },
  {
    type: "response",
    content: "gives users persistent, scannable navigation.",
  },
] as const;

export default function Hero({
  stars,
  skillCount,
  topicCount,
}: {
  stars: number | null;
  skillCount: number;
  topicCount: number;
}) {
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisibleLines(terminalLines.length);
      return;
    }

    const timer = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev >= terminalLines.length) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 350);
    return () => clearInterval(timer);
  }, []);

  return (
    <section
      aria-labelledby="hero-heading"
      className="pt-32 sm:pt-40 lg:pt-48 pb-20 sm:pb-28"
    >
      <div className="mx-auto max-w-6xl w-full px-6">
        <div className="mb-10 text-center sm:mb-16">
          <h1
            id="hero-heading"
            className="text-4xl sm:text-6xl lg:text-[80px] font-semibold tracking-[-0.015em] leading-[1.05] mb-5"
          >
            Give your AI structured
            <br />
            Apple design guidance
          </h1>
          <p className="mx-auto mb-4 max-w-3xl text-lg font-medium tracking-tight text-foreground/85 sm:text-2xl">
            HIG Doctor organizes Apple Human Interface Guidelines references for
            AI-assisted design and development.
          </p>
          <p className="mx-auto mb-8 hidden max-w-2xl text-lg tracking-tight text-muted-foreground sm:block sm:text-xl">
            Retrieve attributed guidance for iOS, iPadOS, macOS, watchOS, and
            visionOS. Verify consequential decisions against Apple&apos;s
            current documentation.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
            <Button size="lg" asChild>
              <a href="#install">
                Install HIG Doctor
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href="#try-it">See it in action</a>
            </Button>
          </div>

          <div className="mb-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 sm:mb-6 sm:gap-x-6 sm:gap-y-2">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Github className="h-3.5 w-3.5" />
              Star on GitHub
              {stars !== null && (
                <span className="ml-0.5 inline-flex items-center rounded-full bg-muted/50 px-2 py-0.5 text-xs tabular-nums">
                  {stars.toLocaleString()}
                </span>
              )}
              <span className="sr-only"> (opens in new tab)</span>
            </a>
            <span className="hidden text-muted-foreground/30 sm:inline">|</span>
            <span className="text-sm text-muted-foreground">
              {skillCount} skills.{" "}
              <a
                href="/topics"
                className="hover:text-foreground hover:underline underline-offset-4 transition-colors"
              >
                {topicCount} HIG reference topics
              </a>
              .
            </span>
          </div>

          <div className="inline-flex items-center gap-2 max-w-full">
            <code className="min-w-0 overflow-x-auto rounded-lg border bg-background/70 px-3 py-2.5 font-mono text-xs text-foreground/80 sm:px-4 sm:text-sm">
              {INSTALL_COMMAND}
            </code>
            <CopyButton text={INSTALL_COMMAND} label="Copy install command" />
          </div>
        </div>

        {/* Terminal demo */}
        <div
          className="max-w-3xl mx-auto rounded-xl border glass overflow-hidden shadow-lg"
          role="img"
          aria-label="Terminal showing Claude Code loading HIG skills to answer a design question about iPad tab bars"
        >
          <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]/80" />
              <div className="w-3 h-3 rounded-full bg-[#febc2e]/80" />
              <div className="w-3 h-3 rounded-full bg-[#28c840]/80" />
            </div>
            <span className="flex-1 text-center text-xs text-muted-foreground font-medium">
              Claude Code
            </span>
            <div className="w-[54px]" />
          </div>
          <div className="p-5 sm:p-6 font-mono text-sm leading-relaxed min-h-[240px] bg-[#1d1d1f] dark:bg-[#0a0a0a]">
            {terminalLines.slice(0, visibleLines).map((line, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: append-only static script
                key={i}
                className={cn(
                  "mb-0.5",
                  line.type === "prompt" && "text-white",
                  line.type === "user" && "text-white font-medium",
                  line.type === "system" && "text-white/60",
                  line.type === "response" && "text-white/80",
                  line.type === "blank" && "h-5",
                )}
              >
                {line.type === "prompt" && (
                  <span className="text-white/60">$ </span>
                )}
                {line.content}
              </div>
            ))}
            {visibleLines < terminalLines.length ? (
              <span
                className="inline-block w-2 h-4 bg-white/60 animate-pulse"
                aria-hidden="true"
              />
            ) : visibleLines > 0 ? (
              <div className="mt-3 pt-3 border-t border-white/10">
                <span className="text-white/30 text-xs">
                  ${" "}
                  <span className="inline-block w-1.5 h-3.5 bg-white/40 align-text-bottom animate-pulse" />
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
