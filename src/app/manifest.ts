import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Café POS",
    short_name: "Café POS",
    description: "ระบบขายหน้าร้านสำหรับคาเฟ่",
    lang: "th",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f9edd6",
    theme_color: "#f9edd6",
    icons: [
      { src: "/app-icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
