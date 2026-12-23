import { fileURLToPath } from 'node:url';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { IMAGE_HOSTS } from './lib/image-hosts.js';

/** @type {import('next').NextConfig} */
const baseConfig = {
  transpilePackages: ['next-mdx-remote'],
  reactStrictMode: false, // Disable Strict Mode
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      'react-icons',
      'framer-motion',
      '@radix-ui/react-icons',
      'embla-carousel-react',
      'recharts',
      'date-fns',
    ],
  },
  images: {
    remotePatterns: [
      ...IMAGE_HOSTS,
      { hostname: 'strapi.bayesian-labs.com', protocol: 'https' },
      { hostname: 'localhost', protocol: 'http' },
    ],
    // Uploads get a new address each time, so a resized copy never goes stale.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
};

/** @type {import('next').NextConfig} */
export default function nextConfig(phase) {
  return {
    ...baseConfig,
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    ...(process.env.NEXT_OUTPUT_STANDALONE === '1' && {
      output: 'standalone',
      outputFileTracingRoot: fileURLToPath(new URL('../../', import.meta.url)),
    }),
  };
}
