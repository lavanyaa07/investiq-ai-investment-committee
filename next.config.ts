import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  // ── Turbopack root — suppresses the "multiple lockfiles" workspace warning ──
  turbopack: {
    root: path.resolve(__dirname),
  },

  // ── Production hardening ───────────────────────────────────────────────────
  poweredByHeader: false,

  // ── Vercel deployment notes ────────────────────────────────────────────────
  // The /api/research route makes external HTTP calls (Tavily + OpenRouter).
  // Free Vercel tier: 10s function timeout — AI calls will hit this limit.
  // Vercel Pro tier: 60s timeout — set maxDuration=60 in the route file.
  // The app always falls back to mock data if the timeout is exceeded.
};

export default nextConfig;
