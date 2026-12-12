import path from "path";
import type { NextConfig } from "next";

const pages = process.env.GITHUB_PAGES === "1";
const basePath = "/personal_blog";

const nextConfig: NextConfig = {
  output: pages ? "export" : "standalone",
  outputFileTracingRoot: path.join(__dirname),
  ...(pages
    ? {
        basePath,
        assetPrefix: basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: pages ? basePath : "",
  },
};

export default nextConfig;
