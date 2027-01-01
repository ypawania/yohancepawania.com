import type { Metadata } from "next";
import Link from "next/link";
import HomeContent from "../components/home-content";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";

export const metadata: Metadata = {
  title: "Projects | Yohance Pawania",
  description: "Selected software and hardware projects by Yohance Pawania.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="site-shell home-aligned-shell">
      <SiteHeader current="projects" />
      <main className="home-aligned-content">
        <div className="home-content home-layout-reference" aria-hidden="true" inert>
          <HomeContent />
        </div>
        <div>
          <h1 className="page-title">projects</h1>
          <details className="project-series">
            <summary>Inference from first principles</summary>
            <ul className="project-list">
              <li><Link href="/projects/transformer-linear-algebra">Shapes and KV cache</Link></li>
              <li className="project-planned">Batching and paging</li>
              <li className="project-planned">Speculative decoding</li>
            </ul>
          </details>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
