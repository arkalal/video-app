/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  serverExternalPackages: ["@remotion/renderer"],
  turbopack: {},
};

export default nextConfig;
