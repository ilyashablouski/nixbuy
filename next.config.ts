import path from "path";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone', // Добавлено для сборки standalone
  reactStrictMode: false,

  sassOptions: {
    includePaths: [path.join(__dirname, 'src/assets/styles')],
    additionalData: `@use "services.scss" as *;`,
  },

  images: {
    domains: ['placehold.co'], // временно
    dangerouslyAllowSVG: true,  // временно
    remotePatterns: [{
      protocol: 'https',
      hostname: 'lh3.googleusercontent.com',
    },
      {
        protocol: 'https',
        hostname: 'dev-api.nixbuy.com',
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
