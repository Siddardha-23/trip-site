import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Phoenix to San Francisco road trip",
    short_name: "Road trip",
    description: "Dec 26 – Jan 1 · 6 nights · 7 friends",
    start_url: "/",
    display: "standalone",
    background_color: "#f3f5f4",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
