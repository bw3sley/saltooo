import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Saltooo",
    short_name: "Saltooo",
    description: "Duas palavras. Uma letra por vez.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f5ec",
    theme_color: "#f8f5ec",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
