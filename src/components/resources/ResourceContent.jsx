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

const DROP_CAP =
  "first-letter:font-serif first-letter:font-bold first-letter:text-[#b4553a] first-letter:float-left first-letter:pt-[10px] first-letter:pr-4 first-letter:text-[88px] first-letter:leading-[.82] md:first-letter:text-[118px]";

const linkClass =
  "text-[#b4553a] underline underline-offset-2 hover:text-[#9a432b]";

export default function ResourceContent({ content, title, variant = "default" }) {
  if (!content) return null;

  const markdown = stripDuplicateTitle(content, title);
  const editorial = variant === "editorial";

  let paragraphIndex = 0;

  const heading = (level) => ({ children }) => {
    const classes = editorial
      ? {
          1: "font-serif font-bold text-[34px] md:text-[56px] leading-[1.02] tracking-[-.025em] text-[#2b2724] mt-16 mb-6 [animation:ed-rise_.9s_both]",
          2: "font-serif font-bold text-[34px] md:text-[56px] leading-[1.02] tracking-[-.025em] text-[#2b2724] mt-16 mb-6 [animation:ed-rise_.9s_both]",
          3: "font-serif font-semibold text-[24px] md:text-[30px] leading-[1.1] tracking-[-.01em] text-[#2b2724] mt-10 mb-4",
          4: "font-semibold text-[18px] md:text-[20px] text-[#2b2724] mt-8 mb-3"
        }[level]
      : {
          1: "text-xl md:text-2xl font-bold text-foreground mt-8 mb-3 first:mt-0",
          2: "text-lg md:text-xl font-bold text-foreground mt-8 mb-3 first:mt-0",
          3: "text-base md:text-lg font-semibold text-foreground mt-6 mb-2",
          4: "text-base font-semibold text-foreground mt-5 mb-2"
        }[level];

    const Tag = `h${level}`;
    return <Tag className={classes}>{children}</Tag>;
  };

  const paragraph = ({ children }) => {
    const isFirst = paragraphIndex === 0;
    paragraphIndex += 1;

    if (!editorial) {
      return <p className="mb-4">{children}</p>;
    }

    return (
      <p
        className={`text-[17px] md:text-[19px] leading-[1.85] text-[#3a3531] ${
          isFirst ? `${DROP_CAP} mb-10` : "mb-5"
        }`}
      >
        {children}
      </p>
    );
  };

  return (
    <div
      className={
        editorial
          ? "text-[#3a3531]"
          : "text-base md:text-[17px] leading-7 md:leading-8 text-foreground/90"
      }
    >
      <ReactMarkdown
        components={{
          h1: heading(1),
          h2: heading(2),
          h3: heading(3),
          h4: heading(4),
          p: paragraph,
          ul: ({ children }) => (
            <ul
              className={`list-disc space-y-2 mb-5 marker:text-[#b4553a] ${
                editorial
                  ? "pl-5 md:pl-6 text-[17px] md:text-[19px] leading-[1.85]"
                  : "pl-5 md:pl-6"
              }`}
            >
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol
              className={`list-decimal space-y-2 mb-5 marker:font-semibold marker:text-[#b4553a] ${
                editorial
                  ? "pl-5 md:pl-6 text-[17px] md:text-[19px] leading-[1.85]"
                  : "pl-5 md:pl-6"
              }`}
            >
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => (
            <strong
              className={
                editorial
                  ? "font-semibold text-[#2b2724]"
                  : "font-semibold text-foreground"
              }
            >
              {children}
            </strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          blockquote: ({ children }) =>
            editorial ? (
              <blockquote className="my-8 border-l-4 border-[#b4553a] pl-6 font-serif text-[22px] md:text-[26px] leading-[1.35] text-[#2b2724]">
                {children}
              </blockquote>
            ) : (
              <blockquote className="my-5 border-l-4 border-primary/30 pl-4 italic text-muted-foreground">
                {children}
              </blockquote>
            ),
          hr: () => (
            <hr
              className={
                editorial ? "my-12 border-[#e8ddcd]" : "my-8 border-border"
              }
            />
          ),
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
                className={linkClass}
              >
                {children}
              </a>
            );
          },
          code: ({ children }) => (
            <code className="rounded bg-muted px-1.5 py-0.5 text-sm">
              {children}
            </code>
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