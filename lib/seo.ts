import type { Metadata } from "next";
import { getSeoMetadata } from "@/lib/data/public";

interface FallbackMetadata {
  title: string;
  description: string;
  canonical: string;
  openGraphTitle?: string;
  openGraphDescription?: string;
  openGraphType?: "website" | "profile" | "article";
}

/**
 * Merges CMS-managed SEO metadata from Supabase (`seo_metadata` table)
 * with route-specific static defaults.
 */
export async function buildPageMetadata(
  pageKey: string,
  fallback: FallbackMetadata
): Promise<Metadata> {
  const cms = await getSeoMetadata(pageKey);
  const title = cms?.title?.trim() || fallback.title;
  const description = cms?.description?.trim() || fallback.description;
  const canonical = cms?.canonical_url?.trim() || fallback.canonical;
  const keywords = cms?.keywords?.length ? cms.keywords : undefined;
  const ogImages = cms?.og_image_url?.trim()
    ? [{ url: cms.og_image_url.trim() }]
    : undefined;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title: cms?.title?.trim() || fallback.openGraphTitle || title,
      description:
        cms?.description?.trim() || fallback.openGraphDescription || description,
      url: canonical,
      type: fallback.openGraphType || "website",
      ...(ogImages ? { images: ogImages } : {}),
    },
  };
}
