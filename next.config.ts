import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Deploy cleanly under https://sktech.lk/santa
  basePath: "/santa",
  serverExternalPackages: ["@electric-sql/pglite"],
  images: {
    unoptimized: true,
  },
  async rewrites() {
    const port = process.env.PORT || "3000";
    return {
      beforeFiles: [
        // Preserve root /api/health endpoint (HTTP 200) for platform healthchecks when basePath is active
        {
          source: "/api/health",
          destination: `http://127.0.0.1:${port}/santa/api/health`,
          basePath: false,
        },
      ],
    };
  },
  async redirects() {
    return [
      // Redirect bare domain root "/" to "/santa"
      {
        source: "/",
        destination: "/santa",
        basePath: false,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
