// sacrament-meetings/next.config.ts
import type { NextConfig } from "next";

// GitHub Codespaces sends the Origin header as localhost:3000 for forwarded
// ports. Trust it only inside a Codespace; on Vercel this list stays empty.
const isCodespace = Boolean(process.env.CODESPACE_NAME);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      allowedOrigins: isCodespace ? ["localhost:3000"] : [],
    },
  },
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