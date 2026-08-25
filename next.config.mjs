/** @type {import('next').NextConfig} */
const isGitHubPagesBuild = process.env.GITHUB_ACTIONS === 'true';

const nextConfig = {
  reactStrictMode: true,
  ...(isGitHubPagesBuild ? { output: 'export' } : {}),
  trailingSlash: isGitHubPagesBuild,
  basePath: isGitHubPagesBuild ? process.env.NEXT_PUBLIC_BASE_PATH || '' : '',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
