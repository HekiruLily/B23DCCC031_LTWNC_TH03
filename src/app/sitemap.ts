import type { MetadataRoute } from "next";
import { getPublicPosts } from "@/lib/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/$/, "");
  const posts = await getPublicPosts();

  return [
    {
      url: siteUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/posts`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...posts.map((post) => ({
      url: `${siteUrl}/posts/${post.id}`,
      lastModified: post.date,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
