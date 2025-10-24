import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    // Add support for local image paths
    unoptimized: process.env.NODE_ENV === 'development',
  },
};

export default nextConfig;
