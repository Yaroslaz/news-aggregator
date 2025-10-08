import { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['fast-xml-parser']
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ]
  },
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY
  }
}

export default nextConfig
