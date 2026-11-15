import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permit this machine’s network addresses for phone previews in development.
  allowedDevOrigins: Object.values(networkInterfaces()).flatMap(entries =>
    (entries ?? []).filter(entry => entry.family === "IPv4" && !entry.internal).map(entry => entry.address)
  ),
  // Template detail URLs need a single 301, before framework slash normalization.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      // Preserve Next's existing 308 slash removal everywhere except template details.
      { source: "/:path((?!templates/[^/]+/$).+)/", destination: "/:path", statusCode: 308 },
      ...["es", "de", "it"].flatMap((locale) => [
        { source: `/${locale}`, destination: "/", permanent: false },
        { source: `/${locale}/:path*`, destination: "/:path*", permanent: false },
      ]),
    ];
  },
  /* config options here */
  // NEXT_DIST_DIR 允许测试构建写到独立目录,不影响运行中的 dev 实例(.next)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["sharp", "ffmpeg-static"],
  outputFileTracingIncludes: { "/api/internal/jobs/recover": ["./node_modules/ffmpeg-static/ffmpeg"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
