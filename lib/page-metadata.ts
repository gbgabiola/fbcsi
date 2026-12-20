import type { Metadata } from "next";
import { church } from "./church";

export const logoImage = {
  url: church.logo,
  width: 2048,
  height: 1176,
  alt: "Official church logo",
};

/** Page metadata with a canonical URL; Next replaces rather than merges `openGraph`, so each page sets it in full. */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
}: {
  title?: string;
  description: string;
  path: string;
  type?: "website" | "article";
}): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      locale: "en_PH",
      siteName: church.name,
      title: title ? `${title} | ${church.name}` : church.title,
      description,
      url: path,
      images: [logoImage],
    },
  };
}
