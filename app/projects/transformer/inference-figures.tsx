const prompt = ["the", "cat", "jumped", "on", "the", "table"];

const stages = [
  { title: "Token IDs", shape: "6", detail: "[3, 7, 12, 4, 3, 15]" },
  { title: "Embeddings", shape: "6 × 6", detail: "One row per token position" },
  { title: "Decoder blocks", shape: "6 × 6", detail: "Attention and MLP update each row" },
  { title: "Next-token logits", shape: "20", detail: "Project the last row onto the vocabulary" },
];

export function InferenceOverview() {
  return (
    <figure className="transformer-figure transformer-overview">
      <figcaption>One forward pass, from prompt to logits</figcaption>
      <ol className="transformer-prompt" aria-label="Prompt tokens">
        {prompt.map((token, index) => (
          <li key={index}><span>{index + 1}</span> {token}</li>
        ))}
      </ol>
      <ol className="transformer-pipeline">
        {stages.map(({ title, shape, detail }) => (
          <li key={title}>
            <strong>{title}</strong>
            <code>{shape}</code>
            <span>{detail}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

const positions = [1, 2, 3, 4, 5, 6, 7];

function ScoreMatrix({ cached }: { cached: boolean }) {
  const queries = cached ? [7] : positions;

  return (
    <table className="transformer-score-matrix" aria-label={cached ? "Cached scores by query and key position" : "Uncached scores by query and key position"}>
      <caption>Key position →</caption>
      <thead>
        <tr>
          <th scope="col">Query ↓</th>
          {positions.map((key) => <th scope="col" key={key}>{key}</th>)}
        </tr>
      </thead>
      <tbody>
        {queries.map((query) => (
          <tr key={query}>
            <th scope="row">{query}</th>
            {positions.map((key) => {
              const state = key > query ? "masked" : query < 7 ? "recomputed" : cached && key < 7 ? "cached" : "new";
              return <td key={key} data-state={state} aria-label={state}>{state === "masked" ? "–" : ""}</td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function CacheComparison() {
  return (
    <figure className="transformer-figure transformer-comparison">
      <figcaption>Decoding token 7 · attention scores in one head</figcaption>
      <div className="transformer-comparison-grid">
        <h3>Without cache <code>7 × 7</code></h3>
        <ScoreMatrix cached={false} />
        <h3>With cache <code>1 × 7</code></h3>
        <ScoreMatrix cached />
      </div>
      <ul className="transformer-score-key" aria-label="Score matrix legend">
        <li data-state="recomputed">Recomputed prefix</li>
        <li data-state="cached">New query, cached key</li>
        <li data-state="new">New query, freshly computed key</li>
        <li data-state="masked">Masked</li>
      </ul>
      <p>Both paths produce the same seventh row. With the cache, the weighted sum also reuses the first six value vectors.</p>
    </figure>
  );
}
