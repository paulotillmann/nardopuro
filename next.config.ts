import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
};

initOpenNextCloudflareForDev();

export default nextConfig;
