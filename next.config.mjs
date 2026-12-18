/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
    agentUpgrade: false,
  },
  images: { unoptimized: true },
  agentRules: false,
};
export default nextConfig;
