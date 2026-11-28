export default function TopicContent({ html }: { html: string }) {
  return (
    <article
      className="prose-hig"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: built by lib/markdown.ts, which runs rehype-sanitize
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
