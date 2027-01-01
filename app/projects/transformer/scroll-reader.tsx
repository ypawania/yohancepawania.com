"use client";

import { createContext, useEffect, useRef, useState, type ReactNode } from "react";

export const PassageMotion = createContext({ advanced: false, openingStep: 0 });

type Passage = {
  id: number;
  prose: ReactNode;
  media: ReactNode;
};

export default function ScrollReader({ heading, passages, closing }: { heading: ReactNode; passages: Passage[]; closing: ReactNode }) {
  const text = useRef<HTMLDivElement>(null);
  const alignedAnchor = useRef(false);
  const [wide, setWide] = useState(false);
  const [active, setActive] = useState({ index: 0, advanced: false, openingStep: 0 });

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1080px)");
    if (!text.current) return;
    const pane = text.current;
    const sections = Array.from(pane.querySelectorAll<HTMLElement>("[data-passage]"));
    let frame = 0;

    function sync() {
      frame = 0;
      if (!query.matches) return;
      const remaining = pane.scrollHeight - pane.scrollTop - pane.clientHeight;
      const readingOffset = Math.max(Math.min(180, pane.clientHeight * 0.26), pane.clientHeight - remaining - 64);
      const readingLine = pane.getBoundingClientRect().top + readingOffset;
      const index = pane.scrollTop < 10 ? 0 :
        Math.max(0, sections.findLastIndex((section) => section.getBoundingClientRect().top <= readingLine));
      const rect = sections[index]?.getBoundingClientRect();
      const advanced = Boolean(rect && readingLine - rect.top > rect.height * 0.55);
      // Use the distance to the tokenization handoff so all four beats fit at any desktop height.
      const nextTop = sections[1]?.getBoundingClientRect().top ?? readingLine;
      const openingLength = pane.scrollTop + nextTop - readingLine;
      const openingStep = index === 0 && openingLength > 0
        ? Math.min(4, Math.floor(5 * pane.scrollTop / openingLength))
        : 0;
      setActive((previous) =>
        previous.index === index && previous.advanced === advanced && previous.openingStep === openingStep
          ? previous
          : { index, advanced, openingStep }
      );
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }

    function resize() {
      setWide(query.matches);
      schedule();
    }

    resize();
    query.addEventListener("change", resize);
    window.addEventListener("resize", schedule);
    pane.addEventListener("scroll", schedule, { passive: true });
    return () => {
      query.removeEventListener("change", resize);
      window.removeEventListener("resize", schedule);
      pane.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!wide || alignedAnchor.current) return;
    alignedAnchor.current = true;
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView();
  }, [wide]);

  const passage = passages[active.index];

  return (
    <div className="transformer-reader" data-wide={wide || undefined}>
      {wide && passage && (
        <aside className="transformer-stage" aria-label="Diagram and code for this passage">
          <div className="transformer-stage-frame" key={passage.id}>
            <PassageMotion.Provider value={active}>{passage.media}</PassageMotion.Provider>
          </div>
        </aside>
      )}
      <div className="transformer-reader-text" ref={text} tabIndex={wide ? 0 : undefined} aria-label={wide ? "Article text" : undefined}>
        <div className="transformer-reader-heading">{heading}</div>
        {passages.map(({ id, prose, media }) => (
          <div className="transformer-passage" data-passage key={id}>
            <div className="transformer-prose">{prose}</div>
            {!wide && media}
          </div>
        ))}
        <div className="transformer-passage transformer-prose">{closing}</div>
      </div>
    </div>
  );
}
