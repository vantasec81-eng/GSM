import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", ".next-e2e/**", ".data/**", "src/generated/**", "next-env.d.ts", "playwright-report/**", "test-results/**"]),
  {
    // Les composants React ne doivent pas accéder directement à Prisma (06 §4.2).
    files: ["src/components/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: ["@/lib/db/*", "@/generated/prisma/client"] }],
    },
  },
]);
