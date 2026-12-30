import { CacheComparison, InferenceOverview } from "./inference-figures";

export type Media = { id: string; activationId?: string } & (
  | { kind: "diagram"; label: string; src: string }
  | { kind: "overview" }
  | { kind: "cache-comparison" }
);

export default function WriteUpMedia({ media, inPane = false }: { media: Media; inPane?: boolean }) {
  if (media.kind === "overview") return <InferenceOverview />;
  if (media.kind === "cache-comparison") return <CacheComparison />;

  return (
    <figure className="transformer-figure">
      {/* The original diagrams are transparent PNG exports with a shared aspect ratio. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={media.src} alt={media.label} width={2400} height={1350} loading={inPane ? "eager" : "lazy"} />
      <figcaption>{media.label}</figcaption>
    </figure>
  );
}

export function InlineCode({ label, code }: { label: string; code: string }) {
  return (
    <div className="transformer-code">
      <div className="transformer-code-header">Python</div>
      <pre tabIndex={0} aria-label={`Python code for ${label}`}><code>{code}</code></pre>
    </div>
  );
}
