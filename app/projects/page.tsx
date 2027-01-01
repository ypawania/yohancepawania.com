import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "../components/site-footer";
import SiteHeader from "../components/site-header";
import { projects } from "./projects";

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
        <ul className="project-list">
          {projects.map(({ slug, title }) => (
            <li key={slug}>
              <Link href={`/projects/${slug}`}>{title}</Link>
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
