import BrandMark from "@/components/BrandMark";
import { Separator } from "@/components/ui/separator";
import { REPO_URL as REPO } from "@/lib/utils";

const links = [
  { label: "Topics", href: "/topics" },
  {
    label: "MCP",
    href: `${REPO}/tree/main/packages/mcp#readme`,
  },
  { label: "Agent Skills", href: "https://agentskills.io" },
  { label: "llms.txt", href: "/llms.txt" },
  { label: "GitHub", href: REPO },
  { label: "Contributing", href: `${REPO}/blob/main/CONTRIBUTING.md` },
  { label: "MIT License", href: `${REPO}/blob/main/LICENSE` },
  { label: "Raintree Technology", href: "https://raintree.technology" },
];

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const linkClass =
  "hover:text-foreground hover:underline underline-offset-4 transition-colors";

export default function Footer() {
  return (
    <footer className="relative z-10">
      <Separator />
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-6 text-[13px] text-muted-foreground sm:flex-row sm:justify-between">
        <a
          href="/"
          className="inline-flex items-center gap-2 font-semibold text-foreground transition-opacity hover:opacity-70"
          aria-label="HIG Doctor home"
        >
          <BrandMark className="h-4 w-4 text-foreground" />
          HIG Doctor
        </a>
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
        >
          {links.map(({ label, href }) => {
            const external = href.startsWith("http");
            return (
              <a
                key={label}
                href={href}
                className={linkClass}
                {...(external && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
              >
                {label}
              </a>
            );
          })}
          <a
            href="https://x.com/raintree_tech"
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 transition-colors hover:text-foreground"
            aria-label="X (opens in new tab)"
          >
            <XIcon className="h-3.5 w-3.5" />
          </a>
        </nav>
      </div>
    </footer>
  );
}
