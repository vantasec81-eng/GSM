import { defineConfig } from "@playwright/test";

const url = "http://localhost:3100";

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  use: { baseURL: url, screenshot: "only-on-failure" },
  webServer: {
    // Base de test dédiée, réinitialisée avant de démarrer le serveur.
    command: "tsx --conditions=react-server tests/e2e/setup.ts && next dev -p 3100",
    url: `${url}/connexion`,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? `postgresql://${process.env.USER}@localhost:5432/gsm_test`,
      BETTER_AUTH_SECRET: "secret-de-test-uniquement-0123456789abcdef",
      BETTER_AUTH_URL: url,
      NEXT_DIST_DIR: ".next-e2e",
      UPLOAD_DIR: ".data/e2e-uploads",
    },
  },
});
