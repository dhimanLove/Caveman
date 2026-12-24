/* eslint-disable unused-imports/no-unused-vars */
import { memo, useMemo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";

function resolveSrc(src: string, sourceUrl?: string): string {
  if (/^(https?:)?\/\//i.test(src)) return src;
  const repo = sourceUrl?.match(/github\.com\/([^/]+)\/([^/#?]+)/i);
  if (!repo) return src;
  const path = src.replace(/^(\.\/|\/)/, "");
  return `https://github.com/${repo[1]}/${repo[2].replace(/\.git$/i, "")}/raw/HEAD/${path}`;
}

const heading = "font-medium text-ink mt-6 mb-3";

export const MarkdownPreview = memo(function MarkdownPreview({
  text,
  sourceUrl,
}: {
  text: string;
  sourceUrl?: string;
}) {
  const components = useMemo<Components>(
    () => ({
      h1: ({ node, ...p }) => (
        <h1 {...p} className={`${heading} text-3xl border-b border-bone pb-3`} />
      ),
      h2: ({ node, ...p }) => (
        <h2 {...p} className={`${heading} text-xl border-b border-bone pb-2`} />
      ),
      h3: ({ node, ...p }) => <h3 {...p} className={`${heading} text-lg`} />,
      p: ({ node, ...p }) => <p {...p} className="my-3 text-sm leading-relaxed text-ink/70" />,
      ul: ({ node, ...p }) => (
        <ul {...p} className="my-3 ml-5 list-disc space-y-1.5 text-sm text-ink/70" />
      ),
      ol: ({ node, ...p }) => (
        <ol {...p} className="my-3 ml-5 list-decimal space-y-1.5 text-sm text-ink/70" />
      ),
      blockquote: ({ node, ...p }) => (
        <blockquote {...p} className="my-4 border-l-2 border-ink pl-4" />
      ),
      a: ({ node, ...p }) => (
        <a
          {...p}
          target="_blank"
          rel="noreferrer"
          className="text-electric-iris underline underline-offset-2"
        />
      ),
      img: ({ node, src, width, height, alt }) => (
        <img
          src={typeof src === "string" ? resolveSrc(src, sourceUrl) : undefined}
          alt={alt ?? ""}
          loading="lazy"
          style={{
            width: width ? Number(width) : undefined,
            height: height ? Number(height) : undefined,
          }}
          className="inline-block max-w-full align-middle"
        />
      ),
      table: ({ node, ...p }) => (
        <div className="my-5 overflow-x-auto rounded-lg border border-bone">
          <table {...p} className="w-full border-collapse text-left text-sm" />
        </div>
      ),
      th: ({ node, ...p }) => (
        <th {...p} className="border-b border-bone p-3 font-medium text-ink" />
      ),
      td: ({ node, ...p }) => <td {...p} className="border-b border-bone p-3 text-ink/70" />,
      pre: ({ node, ...p }) => (
        <pre
          {...p}
          className="readme-code-block my-5 overflow-x-auto rounded-lg border border-bone p-4 text-sm"
        />
      ),
    }),
    [sourceUrl],
  );

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      // Order matters: parse raw HTML, sanitize it, then add heading ids.
      rehypePlugins={[rehypeRaw, rehypeSanitize, rehypeSlug]}
      components={components}
    >
      {text}
    </ReactMarkdown>
  );
});
