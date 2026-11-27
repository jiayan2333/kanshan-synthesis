import type { NextConfig } from "next";
const config: NextConfig = { devIndicators: false, distDir: process.env.KANSHAN_BUILD_DIR || ".next" };
export default config;

