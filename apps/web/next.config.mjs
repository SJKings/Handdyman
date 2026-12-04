import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // The shared package lives outside this folder (packages/shared)
  outputFileTracingRoot: root,
  turbopack: { root },
  poweredByHeader: false
};

export default nextConfig;
