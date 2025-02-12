import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  sassOptions: {
    includePaths: [path.join(__dirname, "src/assets/styles")],
    additionalData: `@use "services.scss" as *;`
  }
};

export default nextConfig;
