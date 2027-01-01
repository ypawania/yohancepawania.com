import type { MetadataRoute } from "next";
import { projects } from "./projects/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://yohancepawania.com",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: "https://yohancepawania.com/projects",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: "https://yohancepawania.com/writing",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    { url: "https://yohancepawania.com/writing/get-the-small-things-right" },
    ...projects.map((project) => ({
      url: `https://yohancepawania.com/projects/${project.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
