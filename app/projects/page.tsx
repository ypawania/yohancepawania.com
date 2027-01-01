import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = {
  title: "Projects | Yohance Pawania",
  description: "Selected software and hardware projects by Yohance Pawania.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="site-shell centered-shell">
      <SiteHeader current="projects" />
      <main className="page-content">
        <h1 className="page-title">projects</h1>
        <p className="project-series-description" id="inference-description">
          A series on how language models generate tokens.
        </p>
        <details className="project-series">
          <summary aria-describedby="inference-description">Inference from first principles</summary>
          <ul className="project-list">
            <li><Link href="/projects/transformer-linear-algebra">Shapes and KV cache</Link></li>
            <li className="project-planned">Batching and paging</li>
            <li className="project-planned">Speculative decoding</li>
          </ul>
        </details>
      </main>
      <SiteFooter />
    </div>
  );
}
