import type { MetadataRoute } from "next";
import { PUBLIC_LAUNCH } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return { rules: PUBLIC_LAUNCH ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" } };
}
