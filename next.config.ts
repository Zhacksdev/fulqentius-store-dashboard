import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // lencana mode pengembangan jangan menutupi tombol "Muat Excel/CSV asli"
  devIndicators: { position: "bottom-right" },
  agentRules: false,
};

export default nextConfig;
