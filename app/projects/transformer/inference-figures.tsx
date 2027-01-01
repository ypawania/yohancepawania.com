"use client";

import { useContext, useState } from "react";
import { PassageMotion } from "./scroll-reader";

const positions = [1, 2, 3, 4, 5, 6, 7];

export function ForwardPass() {
  const { openingStep } = useContext(PassageMotion);

  return (
    <figure className="transformer-figure transformer-forward-pass" data-step={openingStep}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/transformer/forward-pass.png" width={1697} height={729}
        alt="One forward pass: prompt tokens become embeddings, repeated decoder blocks apply masked attention and an MLP, and the final row is projected to vocabulary logits to select the next token." />
    </figure>
  );
}

export function CacheComparison() {
  const { advanced: scrollMode } = useContext(PassageMotion);
  const [selectedMode, setCached] = useState<boolean | null>(null);
  const cached = selectedMode ?? scrollMode;

  return (
    <figure className="transformer-figure transformer-comparison" data-cached={cached || undefined}>
      <figcaption>Attention scores for the seventh token</figcaption>
      <div className="transformer-cache-modes" role="group" aria-label="Compare cache modes">
        <button type="button" aria-pressed={!cached} onClick={() => setCached(false)}>Recompute all rows</button>
        <button type="button" aria-pressed={cached} onClick={() => setCached(true)}>Use the KV cache</button>
      </div>
      <table className="transformer-score-matrix" aria-label={cached ? "Cached attention scores, 1 by 7" : "Uncached attention scores, 7 by 7"}>
        <caption>Key position →</caption>
        <thead>
          <tr>
            <th scope="col">Query ↓</th>
            {positions.map((key) => <th scope="col" key={key}>{key}</th>)}
          </tr>
        </thead>
        <tbody>
          {positions.map((query) => (
            <tr key={query} className={query < 7 ? "transformer-prefix-row" : undefined} aria-hidden={cached && query < 7 || undefined}>
              <th scope="row"><span>{query}</span></th>
              {positions.map((key) => {
                const state = key > query ? "masked" : query < 7 ? "recomputed" : cached && key < 7 ? "cached" : "new";
                return <td key={key} data-state={state} aria-label={state}><span>{state === "masked" ? "–" : ""}</span></td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="transformer-score-key" aria-label="Score matrix legend">
        <li data-state="recomputed">Recomputed prefix</li>
        <li data-state="cached">New query, cached key</li>
        <li data-state="new">New query, freshly computed key</li>
        <li data-state="masked">Masked</li>
      </ul>
      <p aria-live="polite">
        {cached
          ? "One query × seven keys. The first six keys and values come from the cache. Position 7 is computed now."
          : "Seven queries × seven keys. The first six rows are recomputed even though only row 7 is needed."}
      </p>
    </figure>
  );
}

export function TwoPasses() {
  return (
    <figure className="transformer-figure transformer-two-passes">
      <figcaption>Where token 7 comes from and where it goes</figcaption>
      <ol>
        <li>
          <strong>First pass</strong>
          <span>Read positions 1–6</span>
          <span>Use row 6 to choose token 7</span>
        </li>
        <li>
          <strong>Second pass</strong>
          <span>Read token 7 with keys and values from positions 1–6</span>
          <span>Use row 7 to choose token 8</span>
        </li>
      </ol>
      <p>The first pass fills the cache. The second pass adds the key and value for position 7.</p>
    </figure>
  );
}

export function ScoreScaling() {
  return (
    <figure className="transformer-figure transformer-scaling">
      <figcaption>Scale the surviving scores for “cat”</figcaption>
      <table>
        <thead><tr><th scope="col">Key</th><th scope="col">Raw score</th><th scope="col">After dividing by √2</th></tr></thead>
        <tbody>
          <tr><th scope="row">the · position 1</th><td>1</td><td>0.71</td></tr>
          <tr><th scope="row">cat · position 2</th><td>2</td><td>1.41</td></tr>
        </tbody>
      </table>
    </figure>
  );
}
