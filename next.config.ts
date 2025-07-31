import type { NextConfig } from "next";

// Check if the current environment is production.
const isProduction = process.env.NODE_ENV === 'production';

// Define the hostnames for different environments.
const prodS3Hostname = 'production-eversince-upload.s3.ap-east-1.amazonaws.com';
const devS3Hostname = 'develop-eversince-upload.s3.ap-east-1.amazonaws.com';

// Start with the common remote pattern for all environments.
// Use NonNullable to ensure we're working with the concrete ImageConfigComplete type for remotePatterns.
const remotePatterns: NonNullable<NextConfig['images']>['remotePatterns'] = [
  {
    protocol: 'https',
    hostname: 'eversince-be-production.up.railway.app',
  },
];

// Conditionally push the correct S3 hostname based on the environment.
if (isProduction) {
  // Use production S3 hostname in production.
  remotePatterns.push({
    protocol: 'https',
    hostname: prodS3Hostname,
  });
} else {
  // Use development S3 hostname otherwise.
  remotePatterns.push({
    protocol: 'https',
    hostname: devS3Hostname,
  });
}

// Define the main Next.js configuration object.
const nextConfig: NextConfig = {
  // Assign the conditionally built remotePatterns array to the images configuration.
  images: {
    remotePatterns, // This is now correctly typed
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Don't bundle these modules on the client.
      config.externals.push('bufferutil', 'utf-8-validate');
    }
    return config;
  },
};

export default nextConfig;