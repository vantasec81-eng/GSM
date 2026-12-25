import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  resolve: { alias: { "@": path("./src"), "server-only": path("./tests/stubs/empty.ts") } },
  test: {
    include: ["tests/{unit,integration}/**/*.test.ts"],
    fileParallelism: false,
    env: {
      NODE_ENV: "test",
      // Base dédiée aux tests : elle est vidée à chaque exécution.
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? `postgresql://${process.env.USER}@localhost:5432/gsm_test`,
      BETTER_AUTH_SECRET: "secret-de-test-uniquement-0123456789abcdef",
      BETTER_AUTH_URL: "http://localhost:3000",
      UPLOAD_DIR: ".data/test-uploads",
    },
    globalSetup: "./tests/global-setup.ts",
  },
});
