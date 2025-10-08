const nextConfig = {
  experimental: { serverComponentsExternalPackages: ['fast-xml-parser'] },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  env: { CUSTOM_KEY: process.env.CUSTOM_KEY },
};
module.exports = nextConfig;
