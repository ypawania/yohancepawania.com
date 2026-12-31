import { readFile } from "node:fs/promises";
import path from "node:path";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { CacheComparison, InferenceOverview } from "./inference-figures";
import WriteUpMedia from "./write-up-media";
import "./write-up.css";

const figureMarkers = /^(\{\{(?:overview|cache-comparison)\}\})$/m;

function headingId(title: string) {
  return title.toLowerCase().replaceAll("ï", "i").replace(/[^a-z0-9]+/g, "-");
}

function ArticleMarkdown({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{
        h3: ({ children }) => <h2 id={headingId(String(children))}>{children}</h2>,
        p: ({ node, children }) => {
          const child = node?.children[0];
          if (node?.children.length === 1 && child?.type === "element" && child.tagName === "img") {
            const { src, alt } = child.properties;
            if (typeof src === "string") return <WriteUpMedia src={src} label={typeof alt === "string" ? alt : ""} />;
          }
          return <p>{children}</p>;
        },
        pre: ({ children }) => <pre tabIndex={0} aria-label="Code example">{children}</pre>,
      }}
    >
      {children}
    </Markdown>
  );
}

export default async function TransformerWriteUp() {
  const markdown = await readFile(path.join(process.cwd(), "app/projects/transformer/write-up.md"), "utf8");

  return (
    <article className="transformer-article">
      {markdown.split(figureMarkers).map((part, index) => {
        if (part === "{{overview}}") return <InferenceOverview key={index} />;
        if (part === "{{cache-comparison}}") return <CacheComparison key={index} />;
        return <ArticleMarkdown key={index}>{part.trim()}</ArticleMarkdown>;
      })}
    </article>
  );
}
