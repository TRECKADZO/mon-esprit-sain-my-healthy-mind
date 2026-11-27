import React from "react";
import ReactMarkdown from "react-markdown";
import { safeExternalUrl, openExternalUrl } from "@/lib/safeUrl";

const normalize = (value) =>
  (value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Le premier titre du Markdown reprend souvent le titre de la page :
// on le retire pour éviter un doublon en haut de l'article.
const stripDuplicateTitle = (markdown, title) => {
  const match = /^\s*#\s+(.+?)\s*(?:\r?\n)+/.exec(markdown);
  if (!match) return markdown;
  const pageWords = normalize(title).split(" ").slice(0, 3).join(" ");
  if (pageWords && normalize(match[1]).includes(pageWords)) {
    return markdown.slice(match[0].length);
  }
  return markdown;
};

export default function ResourceContent({ content, title }) {
  if (!content) return null;

  const markdown = stripDuplicateTitle(content, title);

  return (
    <div className="text-base md:text-[17px] leading-7 md:leading-8 text-foreground/90">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h2 className="text-xl md:text-2xl font-bold text-foreground mt-8 mb-3 first:mt-0">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg md:text-xl font-bold text-foreground mt-8 mb-3 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base md:text-lg font-semibold text-foreground mt-6 mb-2">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-base font-semibold text-foreground mt-5 mb-2">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="mb-4">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc pl-5 md:pl-6 space-y-2 mb-4 marker:text-primary">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 md:pl-6 space-y-2 mb-4 marker:text-primary marker:font-semibold">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className="my-5 border-l-4 border-primary/30 pl-4 italic text-muted-foreground">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-border" />,
          a: ({ href, children }) => {
            const safe = safeExternalUrl(href);
            if (!safe) return <span>{children}</span>;
            return (
              <a
                href={safe}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => {
                  event.preventDefault();
                  openExternalUrl(safe);
                }}
                className="text-primary underline underline-offset-2 hover:text-primary/80"
              >
                {children}
              </a>
            );
          },
          code: ({ children }) => (
            <code className="rounded bg-muted px-1.5 py-0.5 text-sm">{children}</code>
          ),
          pre: ({ children }) => (
            <pre className="my-4 overflow-x-auto rounded-xl bg-muted p-4 text-sm">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto">
              <table className="w-full border-collapse text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-border bg-muted px-3 py-2 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-border px-3 py-2">{children}</td>
          )
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}