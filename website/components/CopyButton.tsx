"use client";

import { Check, Copy } from "lucide-react";
import { CopyStatus, useCopyToClipboard } from "@/lib/useCopyToClipboard";
import { cn } from "@/lib/utils";

/** Icon button that copies `text` and announces success to screen readers. */
export default function CopyButton({
  text,
  label,
  className,
}: {
  text: string;
  label: string;
  className?: string;
}) {
  const { copied, copy } = useCopyToClipboard();
  const Icon = copied ? Check : Copy;
  return (
    <>
      <button
        type="button"
        onClick={() => copy(text)}
        aria-label={label}
        className={cn(
          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <Icon
          className={cn("h-4 w-4", copied && "text-green-500")}
          aria-hidden="true"
        />
      </button>
      <CopyStatus active={copied !== null} />
    </>
  );
}
