import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteFooter from "../../components/site-footer";
import SiteHeader from "../../components/site-header";
import { projects } from "../projects";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} | Yohance Pawania`,
    description: project.description,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return (
    <div className="site-shell">
      <SiteHeader current="projects" />
      <main className="page-content">
        <Link className="back-link" href="/projects">← all projects</Link>
        <h1 className="page-title">{project.title}</h1>
        <p className="page-intro">{project.description}</p>
        <div className="project-detail-image" role="img" aria-label={`Image placeholder for ${project.title}`}>image later</div>
        <p className="writing-empty">Writeup coming soon.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
