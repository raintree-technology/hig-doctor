"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Clipboard copy with an auto-resetting "copied" marker. `copied` holds the id
 * of the most-recently-copied item (or null) so a single hook can drive several
 * buttons. Pair with <CopyStatus> for an accessible, announced success state.
 */
export function useCopyToClipboard(resetMs = 2000) {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copy = useCallback(
    async (text: string, id = "default") => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        return; // insecure context or permission denied: never claim success
      }
      setCopied(id);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), resetMs);
    },
    [resetMs],
  );

  return { copied, copy };
}

/**
 * Visually hidden live region that announces copy success. aria-live on the
 * button itself does not reliably announce a change to its own label.
 */
export function CopyStatus({ active }: { active: boolean }) {
  return (
    <span aria-live="polite" aria-atomic="true" className="sr-only">
      {active ? "Copied to clipboard" : ""}
    </span>
  );
}
