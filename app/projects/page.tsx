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
    <div className="site-shell">
      <SiteHeader current="projects" />
      <main className="page-content">
        <h1 className="page-title">projects</h1>
        <p className="page-intro">Selected work.</p>
        <div className="project-grid">
          {projects.map((project) => (
            <Link className="project-card" href={`/projects/${project.slug}`} key={project.slug} aria-label={`View ${project.title}`}>
              <div className="project-image" aria-hidden="true"><span>image later</span></div>
              <div className="project-copy">
                <h2>{project.title}</h2>
                <p>{project.description}</p>
                <span className="project-action">view project →</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
