import type { NextConfig } from "next";

const repositoryName = process.env.GITHUB_REPOSITORY?.split("/")[1];
const isGitHubPagesBuild = process.env.GITHUB_ACTIONS === "true";

const nextConfig: NextConfig = {
  // GitHub Pages serves project sites from /<repository>/ rather than /.
  // Keep local and Cloudflare development unchanged; the prefix is only used
  // by the deployment workflow.
  ...(isGitHubPagesBuild && repositoryName
    ? {
        basePath: `/${repositoryName}`,
        assetPrefix: `/${repositoryName}/`,
      }
    : {}),
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
