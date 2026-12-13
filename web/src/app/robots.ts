import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://smartroadmanagement.prerith.dev";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/report", "/map", "/track", "/contractors", "/about", "/privacy"],
        disallow: ["/api/", "/dashboard/", "/login"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
