export default function manifest() {
  return {
    name: "TeeJay Exchange",
    short_name: "TeeJay",
    description: "Send a gift to anyone, anywhere in the world.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Lets TeeJay share a product from the Amazon/Shein app straight into "Add from link" (Android)
    share_target: {
      action: "/admin/gifts/share",
      method: "GET",
      params: { title: "title", text: "text", url: "url" },
    },
    shortcuts: [
      { name: "Find me a gift", url: "/find", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Track a gift", url: "/track", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
