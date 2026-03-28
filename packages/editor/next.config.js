/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  // Next.js uses webpack by default (not Turbopack unless --turbo flag is used)
  webpack(config) {
    return config
  },
}

module.exports = nextConfig
