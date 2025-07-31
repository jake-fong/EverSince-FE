import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'develop-eversince-upload.s3.ap-east-1.amazonaws.com',
      },
    ],
  },
};

export default nextConfig;
