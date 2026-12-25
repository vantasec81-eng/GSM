import { z } from "zod";

const optional = z.preprocess((v) => (v === "" ? undefined : v), z.string().optional());

export const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    RESEND_API_KEY: optional,
    EMAIL_FROM: optional,
    S3_ENDPOINT: optional,
    S3_REGION: optional,
    S3_BUCKET: optional,
    S3_ACCESS_KEY_ID: optional,
    S3_SECRET_ACCESS_KEY: optional,
    /** Stockage local des médias : développement et version d'essai. */
    UPLOAD_DIR: optional,
    /** Version d'essai : ni S3 ni service d'e-mail requis, site non indexé. */
    TEST_MODE: z.preprocess((v) => v === "true", z.boolean()),
    /** Adresse publique du journal (liens canoniques, sitemap). */
    NEXT_PUBLIC_SITE_URL: z.preprocess((v) => (v === "" ? undefined : v), z.url().optional()),
    CRON_SECRET: z.preprocess((v) => (v === "" ? undefined : v), z.string().min(32).optional()),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== "production") return;
    const services = ["RESEND_API_KEY", "EMAIL_FROM", "S3_REGION", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"] as const;
    const required = ["CRON_SECRET" as const, ...(env.TEST_MODE ? [] : services)];
    for (const key of required) {
      if (!env[key]) ctx.addIssue({ code: "custom", path: [key], message: "obligatoire en production" });
    }
  });

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    // Uniquement les noms et messages : jamais les valeurs.
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")} (${i.message})`).join(", ");
    throw new Error(`Variables d'environnement invalides : ${issues}`);
  }
  cached = parsed.data;
  return cached;
}

export function getSiteUrl(): string {
  const env = getEnv();
  return (env.NEXT_PUBLIC_SITE_URL ?? env.BETTER_AUTH_URL).replace(/\/+$/, "");
}
