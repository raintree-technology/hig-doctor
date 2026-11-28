import { INSTALL_COMMAND } from "@/lib/utils";
import CopyButton from "./CopyButton";

export default function TopicCTA() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3">
          Get HIG guidance in your AI
        </h2>
        <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
          Install HIG Doctor and get expert Apple design guidance directly in
          Claude Code.
        </p>
        <div className="inline-flex items-center gap-2 rounded-xl glass px-5 py-3">
          <code className="text-sm text-muted-foreground font-mono">
            {INSTALL_COMMAND}
          </code>
          <CopyButton
            text={INSTALL_COMMAND}
            label="Copy install command"
            className="h-8 w-8"
          />
        </div>
      </div>
    </section>
  );
}
