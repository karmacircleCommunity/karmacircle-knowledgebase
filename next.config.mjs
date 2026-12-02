import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // The first version of this site served pages without the /docs prefix.
  async redirects() {
    return [
      { source: '/llms-small.txt', destination: '/llms.txt', permanent: false },
      ...['start-here', 'platform', 'events', 'organizations', 'payments', 'accounts', 'web-app'].map(
      (area) => ({ source: `/${area}/:path*`, destination: area === 'start-here' ? '/docs' : `/docs/${area}`, permanent: false }),
      ),
    ];
  },
  async rewrites() {
    return [
      {
        source: '/docs/:path*.md',
        destination: '/llms.mdx/docs/:path*.md',
      },
      {
        source: '/docs/:path*.txt',
        destination: '/llms.mdx/docs/:path*.txt',
      },
    ];
  },
};

export default withMDX(config);
