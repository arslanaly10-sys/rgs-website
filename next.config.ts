import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async redirects() {
    // Old rgsksa.com addresses keep working after the switch
    const moved: [string, string][] = [
      ["video", "videos"],
      ["videos", "videos"],
      ["news", "news"],
      ["brochures", "brochures"],
      ["blogs", "blog"],
      ["blog", "blog"],
      ["gallery", "gallery"],
      ["privacy", "privacy"],
    ];
    return [
      { source: "/", destination: "/en", permanent: false },
      ...moved.map(([from, to]) => ({ source: `/${from}`, destination: `/en/${to}`, permanent: true })),
      { source: "/:lang(en|ar)/video", destination: "/:lang/videos", permanent: true },
      { source: "/:lang(en|ar)/blogs", destination: "/:lang/blog", permanent: true },
    ];
  },
};

export default nextConfig;
