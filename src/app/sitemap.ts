import type { MetadataRoute } from "next";

const BASE_URL = "https://buchstabiene.fuerst.one";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/spielanleitung", "/ueber"].map((path) => ({
    url: `${BASE_URL}${path}`,
  }));
}
