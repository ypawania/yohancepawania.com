"use client";

import { useEffect, useState, type ReactNode } from "react";
import WriteUpMedia, { type Media } from "./write-up-media";

type Section = { id: string; title: string };
type Position = { media: number; section: number };

export default function Walkthrough({ media, sections, children }: {
  media: Media[];
  sections: Section[];
  children: ReactNode;
}) {
  const [position, setPosition] = useState<Position>({ media: -1, section: 0 });
  const activeMedia = media[position.media] ?? media[0];

  useEffect(() => {
    const markers = media.map(({ id, activationId }) => document.getElementById(activationId ?? id));
    const headings = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;

    function syncPosition() {
      frame = 0;
      const viewport = window.innerHeight;
      const remaining = document.documentElement.scrollHeight - window.scrollY - viewport;
      const readingLine = Math.max(viewport * 0.5, viewport - remaining - 24);
      const nextMedia = markers.findLastIndex((marker) => marker && marker.getBoundingClientRect().top <= readingLine);
      const nextSection = Math.max(0, headings.findLastIndex((heading) => heading && heading.getBoundingClientRect().top <= readingLine));
      setPosition((previous) => previous.media === nextMedia && previous.section === nextSection
        ? previous
        : { media: nextMedia, section: nextSection });
    }

    function scheduleSync() {
      if (!frame) frame = requestAnimationFrame(syncPosition);
    }

    syncPosition();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync);
    return () => {
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      cancelAnimationFrame(frame);
    };
  }, [media, sections]);

  useEffect(() => {
    const next = media[Math.max(0, position.media) + 1];
    if (next?.kind === "diagram" && window.matchMedia("(min-width: 901px)").matches) {
      const image = new Image();
      image.src = next.src;
    }
  }, [media, position.media]);

  return (
    <div className="transformer-walkthrough">
      <noscript><style>{".transformer-walkthrough { display: block; } .transformer-stage { display: none; } .transformer-inline-media { display: block; }"}</style></noscript>
      <aside className="transformer-stage" aria-label="Current figure">
        {activeMedia && (
          <div className="transformer-stage-content" key={activeMedia.id}>
            <WriteUpMedia media={activeMedia} inPane />
          </div>
        )}
      </aside>
      <article className="transformer-article">
        <nav className="transformer-contents" aria-label="Write-up contents">
          <details className="transformer-chapters">
            <summary>Contents</summary>
            <ul>
              {sections.map(({ id, title }, index) => (
                <li key={id}>
                  <a href={`#${id}`} aria-current={position.section === index ? "location" : undefined}
                    onClick={(event) => { event.currentTarget.closest("details")?.removeAttribute("open"); }}>
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </details>
          <details className="transformer-notation">
            <summary>Notation</summary>
            <dl>
              <div><dt><var>T</var></dt><dd>Sequence length in tokens</dd></div>
              <div><dt><var>d<sub>model</sub></var></dt><dd>Features per token in the model</dd></div>
              <div><dt><var>Q</var></dt><dd>Queries, one row per query position</dd></div>
              <div><dt><var>K</var></dt><dd>Keys, one row per key position</dd></div>
              <div><dt><var>V</var></dt><dd>Values mixed by the attention weights</dd></div>
            </dl>
          </details>
        </nav>
        {children}
      </article>
    </div>
  );
}
