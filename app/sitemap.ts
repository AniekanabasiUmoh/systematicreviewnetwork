import type { MetadataRoute } from "next";
import {
  getAllEvents,
  getAllNews,
  getImpactStories,
  getProgrammes,
  getResources,
} from "@/lib/queries";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const url = (path: string) => new URL(path, siteUrl).toString();

/**
 * Keep public content discoverable without exposing admin, account, enrolment,
 * verification, Academy course, or course-player routes to search engines.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programmes, resources, events, news, stories] = await Promise.all([
    getProgrammes(),
    getResources(),
    getAllEvents(),
    getAllNews(),
    getImpactStories(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/programmes",
    "/resources",
    "/impact",
    "/team",
    "/events",
    "/news",
    "/academy",
    "/partner",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
  ].map((path) => ({ url: url(path), lastModified: new Date() }));

  return [
    ...staticPages,
    ...programmes
      .filter((item) => item.slug !== "beginner-academy")
      .map((item) => ({
        url: url(`/programmes/${item.slug}`),
        lastModified: item.updated_at,
      })),
    ...resources.map((item) => ({
      url: url(`/resources/${item.slug}`),
      lastModified: item.updated_at,
    })),
    ...events.map((item) => ({
      url: url(`/news/events/${item.slug}`),
      lastModified: item.updated_at,
    })),
    ...news.map((item) => ({
      url: url(`/news/${item.slug}`),
      lastModified: item.updated_at,
    })),
    ...stories.map((item) => ({
      url: url(`/impact/${item.slug}`),
    })),
  ];
}
