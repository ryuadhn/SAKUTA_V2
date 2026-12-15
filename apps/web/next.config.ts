import type { NextConfig } from "next";

const apiBaseUrl = process.env.API_BASE_URL ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  // Semua panggilan /api/* diteruskan ke FastAPI, jadi browser tetap same-origin
  // dan cookie refresh tidak butuh SameSite=None.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiBaseUrl}/:path*` }];
  },
};

export default nextConfig;
