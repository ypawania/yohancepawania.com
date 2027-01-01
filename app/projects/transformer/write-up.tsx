import { readFile } from "node:fs/promises";
import path from "node:path";
import { Fragment, type ReactNode } from "react";
import Markdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { CacheComparison, ForwardPass, ScoreScaling, TwoPasses } from "./inference-figures";
import ScrollReader from "./scroll-reader";
import WriteUpMedia from "./write-up-media";
import "./write-up.css";

const mediaMarkers = /^\{\{(forward-pass|scale-scores|cache-comparison|two-passes|generation-loops|python:(?:forward|uncached|attention|cached))\}\}$|^!\[([^\]]*)\]\(([^)]+)\)$|^```python\n([\s\S]*?)\n^```$/gm;

function headingId(title: string) {
  return title.toLowerCase().replaceAll("ï", "i").replace(/[^a-z0-9]+/g, "-");
}

function ArticleMarkdown({ children }: { children: string }) {
  return (
    <Markdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{
        h3: ({ children }) => {
          const id = headingId(String(children));
          return <h2 id={id}>{children}</h2>;
        },
        h4: ({ children }) => <h3 id={headingId(String(children))}>{children}</h3>,
      }}
    >
      {children}
    </Markdown>
  );
}

const attentionExamples = {
  "/assets/transformer/query-key-and-value-projections.png": {
    label: "Project queries, keys, and values",
    code: "q, k, v = project_qkv(x, wq, wk, wv)",
  },
  "/assets/transformer/attention-matrix.png": {
    label: "Score each query against the keys",
    code: "scores = q @ k.transpose(-2, -1)",
  },
  "/assets/transformer/causal-masking.png": {
    label: "Find the key positions each query can see",
    code: "positions = torch.arange(q.size(-2), device=q.device)\nallowed = positions[None, :] <= positions[:, None]",
  },
  "scale-scores": {
    label: "Scale scores by the key width",
    code: "scores = scores / math.sqrt(q.size(-1))",
  },
  "/assets/transformer/from-scores-to-head-output.png": {
    label: "Normalize scores and mix values",
    code: "weights = scores.masked_fill(~allowed, -torch.inf).softmax(dim=-1)\noutput = weights @ v",
  },
};

const attentionSteps = Object.entries(attentionExamples);

function CodeExample({ code, label, highlight, highlightFrom }: { code: string; label: string; highlight?: RegExp; highlightFrom?: number }) {
  return (
    <pre tabIndex={0} aria-label={label}><code>{code.split("\n").map((line, index) => (
      <Fragment key={index}>
        {index > 0 ? "\n" : null}
        <span className="transformer-code-line" data-highlight={
          (highlightFrom !== undefined && index >= highlightFrom) || highlight?.test(line) || undefined
        }>{line}</span>
      </Fragment>
    ))}</code></pre>
  );
}

export default async function TransformerWriteUp({ heading, footer }: { heading: ReactNode; footer: ReactNode }) {
  const [markdown, python] = await Promise.all([
    readFile(path.join(process.cwd(), "app/projects/transformer/write-up.md"), "utf8"),
    readFile(path.join(process.cwd(), "public/assets/transformer/inference.py"), "utf8"),
  ]);
  const snippets = new Map(
    [...python.matchAll(/^# snippet: (\w+)\n([\s\S]*?)^# end snippet$/gm)]
      .map(([, name, code]) => [name, code.trimEnd()])
  );
  const media = [...markdown.matchAll(mediaMarkers)];

  const passages = media.map((match, index) => {
    const previous = media[index - 1];
    const offset = previous ? previous.index + previous[0].length : 0;
    const prose = markdown.slice(offset, match.index).trim();
    const [, marker, label, src, inlineCode] = match;
    const code = marker?.startsWith("python:") ? snippets.get(marker.slice(7)) : inlineCode;
    const step = attentionSteps.findIndex(([asset]) => asset === (src ?? marker));
    const example = attentionSteps[step]?.[1];
    const earlierCode = attentionSteps.slice(0, step).map(([, item]) => item.code).join("\n");
    const figure = marker === "forward-pass" ? <ForwardPass /> :
      marker === "scale-scores" ? <ScoreScaling /> :
      marker === "cache-comparison" ? <CacheComparison /> :
      marker === "two-passes" ? <TwoPasses /> :
      src ? <WriteUpMedia src={src} label={label} /> : undefined;

    return {
      id: match.index,
      prose: <ArticleMarkdown>{prose}</ArticleMarkdown>,
      media: (
        <div className="transformer-passage-media" data-figure={Boolean(figure) || undefined}>
          {figure}
          {example && <CodeExample label={example.label} code={earlierCode ? `${earlierCode}\n${example.code}` : example.code}
            highlightFrom={earlierCode ? earlierCode.split("\n").length : 0} />}
          {marker === "cache-comparison" && (
            <CodeExample label="Append the new key and value and read the cache"
              code={"if previous is not None:\n    past_k, past_v = previous\n    k = torch.cat((past_k, k), dim=-2)\n    v = torch.cat((past_v, v), dim=-2)"} highlight={/torch\.cat/} />
          )}
          {marker === "generation-loops" && (
            <div className="transformer-loop-pair">
              {(["uncached", "cached"] as const).map((mode) => {
                const excerpt = snippets.get(mode)?.split("\n").filter((line) =>
                  /output = forward|cache = output|input_ids = |attention_mask = torch/.test(line)
                ).map((line) => line.trimStart()).join("\n") ?? "";
                const title = mode === "cached" ? "With a cache" : "Without a cache";
                return (
                  <section key={mode}>
                    <h3>{title}</h3>
                    <CodeExample code={excerpt} label={title} highlight={/output = forward|cache = output|input_ids = /} />
                  </section>
                );
              })}
            </div>
          )}
          {code && <CodeExample code={code} label="Python example" highlight={/output = forward|past_key_values|input_ids = next_token|torch\.cat/} />}
        </div>
      ),
    };
  });
  const last = media.at(-1);
  const offset = last ? last.index + last[0].length : 0;

  return (
    <article className="transformer-article">
      <ScrollReader heading={heading} passages={passages} closing={<><ArticleMarkdown>{markdown.slice(offset).trim()}</ArticleMarkdown>{footer}</>} />
    </article>
  );
}
