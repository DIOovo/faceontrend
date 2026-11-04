import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return ["es", "de", "it"].flatMap((locale) => [
      { source: `/${locale}`, destination: "/", permanent: false },
      {
      source: `/${locale}/:path*`,
      destination: "/:path*",
      permanent: false,
      },
    ]);
  },
  /* config options here */
  // NEXT_DIST_DIR 允许测试构建写到独立目录,不影响运行中的 dev 实例(.next)
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["sharp"],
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
