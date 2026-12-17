import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PokePals Clubhouse — Pokémon Cards for Kids",
    short_name: "PokePals",
    description: "Collect cards, battle friends, and invent your own Pokémon.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#FFF6DE",
    theme_color: "#172B4D",
    categories: ["games", "education", "kids"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Battle Arena", short_name: "Battle", url: "/", description: "Pick a buddy and battle!" },
      { name: "Create Lab", short_name: "Create", url: "/", description: "Invent your own Pokémon" },
    ],
  };
}
