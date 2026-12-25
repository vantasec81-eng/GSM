import { describe, expect, it } from "vitest";
import { envSchema } from "@/config/env";
import { hasValidBearer } from "@/lib/security/secret";

const base = {
  DATABASE_URL: "postgresql://u@localhost:5432/db",
  BETTER_AUTH_SECRET: "x".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3000",
};

describe("environnement", () => {
  it("accepte la configuration minimale de développement", () => {
    expect(envSchema.safeParse(base).success).toBe(true);
  });
  it("détecte une variable manquante ou un secret trop court", () => {
    expect(envSchema.safeParse({ ...base, DATABASE_URL: "" }).success).toBe(false);
    expect(envSchema.safeParse({ ...base, BETTER_AUTH_SECRET: "court" }).success).toBe(false);
  });
  it("exige e-mail et secret cron en production", () => {
    expect(envSchema.safeParse({ ...base, NODE_ENV: "production" }).success).toBe(false);
  });
});

describe("secret des tâches internes", () => {
  it("refuse sans secret configuré ou avec un mauvais jeton", () => {
    expect(hasValidBearer("Bearer abc", undefined)).toBe(false);
    expect(hasValidBearer(null, "abc")).toBe(false);
    expect(hasValidBearer("Bearer abd", "abc")).toBe(false);
    expect(hasValidBearer("Bearer abc", "abc")).toBe(true);
  });
});
