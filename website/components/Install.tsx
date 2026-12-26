"use client";

import { Check, ChevronDown, MessageSquare } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { CopyStatus, useCopyToClipboard } from "@/lib/useCopyToClipboard";
import { AUDIT_COMMAND, INSTALL_COMMAND, REPO_URL } from "@/lib/utils";

const otherMethods = [
  {
    label: "Manual",
    command: `git clone --depth 1 ${REPO_URL}.git && mkdir -p .claude/skills && cp -r hig-doctor/skills/* .claude/skills/`,
  },
  { label: "Audit CLI", command: AUDIT_COMMAND },
  { label: "MCP server", command: "npx -y hig-mcp" },
] as const;

const firstQuestions = [
  "How should I design the navigation for my iPad app?",
  "What colors should I use for dark mode?",
  "How do I add Apple Pay to my checkout flow?",
];

export default function Install() {
  const { copied, copy } = useCopyToClipboard();

  return (
    <section
      id="install"
      aria-labelledby="install-heading"
      className="py-20 sm:py-28"
    >
      <div className="mx-auto max-w-3xl px-6">
        <div className="rounded-xl border text-card-foreground shadow glass">
          <div className="p-6 pb-4 text-center">
            <h2
              id="install-heading"
              className="text-3xl sm:text-5xl font-semibold leading-none tracking-tight"
            >
              Install HIG Doctor with one command
            </h2>
            <p className="text-lg text-muted-foreground mt-3">
              Run the command in your project. A supported Agent Skills client
              can then discover the installed skills.
            </p>
          </div>
          <div className="space-y-6 p-6 pt-0">
            <div className="flex items-center gap-2">
              <code className="flex-1 min-w-0 px-4 py-3 rounded-lg bg-[#1d1d1f] dark:bg-[#0a0a0a] text-white/80 text-xs sm:text-sm font-mono overflow-x-auto">
                {INSTALL_COMMAND}
              </code>
              <CopyButton text={INSTALL_COMMAND} label="Copy install command" />
            </div>

            <p className="text-sm text-muted-foreground text-center">
              After installation, ask your agent a design question. Skill
              discovery depends on the client you use.
            </p>

            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare
                  className="h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium">Copy a question to try</p>
              </div>
              <div className="space-y-2">
                {firstQuestions.map((question) => (
                  <button
                    type="button"
                    key={question}
                    onClick={() => copy(question, question)}
                    className="w-full text-left px-3.5 py-2.5 rounded-lg bg-background border text-sm text-muted-foreground hover:text-foreground hover:border-foreground/20 transition-colors cursor-pointer flex items-center gap-2"
                    aria-label={`Copy: ${question}`}
                  >
                    <span className="flex-1">{question}</span>
                    {copied === question && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-green-500"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ))}
              </div>
              <CopyStatus active={copied !== null} />
            </div>

            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
                Other ways to install and use it
                <ChevronDown
                  className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="space-y-2 pt-1 pb-4">
                {otherMethods.map((method) => (
                  <div
                    key={method.label}
                    className="flex items-center gap-3 rounded-lg bg-muted/50 px-4 py-3 text-sm"
                  >
                    <span className="text-muted-foreground font-medium min-w-[80px]">
                      {method.label}
                    </span>
                    <code className="flex-1 font-mono text-xs truncate text-muted-foreground">
                      {method.command}
                    </code>
                    <CopyButton
                      text={method.command}
                      label={`Copy ${method.label} command`}
                      className="h-7 w-7"
                    />
                  </div>
                ))}
              </div>
            </details>

            <p className="text-xs text-muted-foreground text-center">
              Having trouble?{" "}
              <a
                href={`${REPO_URL}/issues`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-foreground transition-colors"
              >
                Open an issue
                <span className="sr-only"> (opens in new tab)</span>
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
