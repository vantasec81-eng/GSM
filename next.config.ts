import type { NextConfig } from "next";

// CSP volontairement partielle : une politique script-src stricte (nonces) sera
// ajoutée et testée avec les fournisseurs réellement utilisés (08 §15.4, P1).
const securityHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]
    : []),
];

const config: NextConfig = {
  poweredByHeader: false,
  output: "standalone",
  // Données locales et fichiers de travail exclus de l'image de production.
  outputFileTracingExcludes: { "/**": [".data/**", ".env*", "tests/**", "*.md"] },
  // Les tests e2e utilisent leur propre dossier pour cohabiter avec `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default config;
