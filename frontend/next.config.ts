import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  allowedDevOrigins: ["192.168.29.55"],
  // Use less RAM during builds (Next.js 15+)
  experimental: {
    webpackMemoryOptimizations: true,
  },
  // Smaller dev bundles — helps on 8GB RAM machines
  modularizeImports: {
    "lucide-react": {
      transform: "lucide-react/dist/esm/icons/{{member}}",
    },
  },
};

export default nextConfig;
