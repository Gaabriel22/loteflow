import type { NextConfig } from "next"
import { getSecurityHeaders } from "./config/security-headers.mjs"

const isDevelopment = process.env.NODE_ENV === "development"

const nextConfig: NextConfig = {
  /* config options here */
  output: "export",
  images: { unoptimized: true },
  allowedDevOrigins: ["127.0.0.1"],
  poweredByHeader: false,
  ...(isDevelopment
    ? {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: Object.entries(
                getSecurityHeaders({ development: true }),
              ).map(([key, value]) => ({ key, value })),
            },
          ]
        },
      }
    : {}),
  // A exportação de robots/sitemap exige force-static, incompatível com Cache Components nesta versão.
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}

export default nextConfig
