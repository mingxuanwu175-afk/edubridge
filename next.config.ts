import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Keep previously shared product URLs working after adding the introduction.
        { source: "/", has: [{ type: "query", key: "board" }], destination: "/app" },
        { source: "/", has: [{ type: "query", key: "lang" }], destination: "/app" },
        { source: "/", destination: "/landing/index.html" },
        { source: "/index.html", destination: "/landing/index.html" },
        { source: "/zh.html", destination: "/landing/zh.html" },
        { source: "/en.html", destination: "/landing/en.html" },
        { source: "/site.webmanifest", destination: "/landing/site.webmanifest" },
        // Published scene URLs stay intact; product assets use /_next and /templates.
        ...["assets", "basis", "content", "draco", "fonts", "images", "webgl"].map(prefix => ({
          source: `/${prefix}/:path*`, destination: `/landing/${prefix}/:path*`,
        })),
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
