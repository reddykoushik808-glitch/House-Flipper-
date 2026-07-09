import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["konva", "react-konva"],
  experimental: {
    optimizePackageImports: ["lucide-react"]
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false
    };
    return config;
  }
};

export default nextConfig;
