/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'cdn1.epicgames.com',
      'cdn2.epicgames.com',
      'store-images.s-microsoft.com',
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.epicgames.com',
      },
    ],
  },
}

module.exports = nextConfig
