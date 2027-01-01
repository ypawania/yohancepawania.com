export default function WriteUpMedia({ src, label }: { src: string; label: string }) {
  return (
    <figure className="transformer-figure transformer-illustration">
      {/* Keep the transparent source diagrams at their original aspect ratio. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} width={2400} height={1350} loading="lazy" />
      {label && <figcaption>{label}</figcaption>}
    </figure>
  );
}
