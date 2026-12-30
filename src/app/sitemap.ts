import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://kshitizraj.com/", lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
