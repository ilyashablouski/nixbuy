import path from 'path';

import type { NextConfig } from 'next';

const IMAGES_REMOTE_HOST = process.env.NEXT_IMAGES_REMOTE_HOST || 'dev-api.nixbuy.com'; // remote image host

const nextConfig: NextConfig = {
  output: 'standalone', // Enable standalone build
  reactStrictMode: false,

  sassOptions: {
    includePaths: [path.join(__dirname, 'src/assets/styles')],
    additionalData: `@use "services.scss" as *;`,
  },

  images: {
    domains: ['placehold.co'], // temporary
    dangerouslyAllowSVG: true, // temporary
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      {
        protocol: 'https',
        hostname: IMAGES_REMOTE_HOST,
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.yandexcloud.net',
        port: '',
        pathname: '/**',
      },
    ],
  },

  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });

    return config;
  },
};

export default nextConfig;
