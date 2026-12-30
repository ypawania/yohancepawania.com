import { readFile } from "node:fs/promises";
import path from "node:path";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import Walkthrough from "./walkthrough";
import WriteUpMedia, { InlineCode, type Media } from "./write-up-media";
import "./write-up.css";

type Block = string | Media | { kind: "code"; code: string };

export default async function TransformerWriteUp() {
  const article = await readFile(path.join(process.cwd(), "app/projects/transformer/write-up.md"), "utf8");
  const media: Media[] = [];
  const sections = article.trim().split(/^### /m).filter(Boolean).map((section) => {
    const newline = section.indexOf("\n");
    const title = section.slice(0, newline);
    const id = title.toLowerCase().replaceAll("ï", "i").replace(/[^a-z0-9]+/g, "-");
    const markdown = section.slice(newline).trim();
    const blocks: Block[] = [];
    let offset = 0;

    for (const match of markdown.matchAll(/^!\[([^\]]+)\]\(([^)]+)\)$|^```python\n([\s\S]*?)\n^```$|^\{\{(overview|cache-comparison)\}\}$/gm)) {
      const before = markdown.slice(offset, match.index).trim();
      if (before) blocks.push(before);

      if (match[3] !== undefined) {
        blocks.push({ kind: "code", code: match[3] });
      } else {
        const mediaId = `media-${media.length + 1}`;
        const item: Media = match[4] === "overview"
          ? { id: mediaId, kind: "overview" }
          : match[4] === "cache-comparison"
            ? { id: mediaId, kind: "cache-comparison", activationId: id }
            : { id: mediaId, kind: "diagram", label: match[1], src: match[2] };
        blocks.push(item);
        media.push(item);
      }
      offset = match.index + match[0].length;
    }

    const tail = markdown.slice(offset).trim();
    if (tail) blocks.push(tail);
    return { id, title, blocks };
  });

  return (
    <Walkthrough media={media} sections={sections.map(({ id, title }) => ({ id, title }))}>
      {sections.map(({ id, title, blocks }) => (
        <section className="transformer-section" id={id} key={id}>
          <h2>{title}</h2>
          {blocks.map((block, index) => typeof block === "string" ? (
            <Markdown key={index} remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
              {block}
            </Markdown>
          ) : block.kind === "code" ? (
            <InlineCode key={index} label={title} code={block.code} />
          ) : (
            <div className="transformer-media-anchor" id={block.id} key={block.id}>
              <div className="transformer-inline-media"><WriteUpMedia media={block} /></div>
            </div>
          ))}
        </section>
      ))}
    </Walkthrough>
  );
}
