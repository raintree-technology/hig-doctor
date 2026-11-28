import { resolve } from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // One canonical URL per page: requests with a trailing slash get a 308
  // redirect to the slash-less form, so search engines never see duplicates.
  trailingSlash: false,
  turbopack: {
    root: resolve(import.meta.dirname, ".."),
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async redirects() {
    return [
      {
        source: "/mcp",
        destination:
          "https://github.com/raintree-technology/hig-doctor/tree/main/packages/mcp#readme",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
