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
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Don't bundle these modules on the client
      config.externals.push('bufferutil', 'utf-8-validate');
    }
    return config;
  },
};

export default nextConfig;
