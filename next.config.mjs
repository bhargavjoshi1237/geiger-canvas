/** @type {import('next').NextConfig} */
const nextConfig = {
  // Excalidraw uses ESM internals that need transpilation in Next.js
  transpilePackages: ['@excalidraw/excalidraw'],
};

export default nextConfig;
