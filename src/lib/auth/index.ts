import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { getEnv } from "@/config/env";
import { getDb } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { writeAudit } from "@/modules/analytics/audit";
import { PASSWORD_MIN_LENGTH } from "./constants";

function createAuth() {
  const env = getEnv();
  const db = getDb();

  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: prismaAdapter(db, { provider: "postgresql" }),
    advanced: { database: { generateId: "uuid" } },
    user: {
      additionalFields: {
        // input: false — jamais acceptés depuis le navigateur (08 §6.3).
        role: { type: "string", input: false, defaultValue: "JOURNALIST" },
        status: { type: "string", input: false, defaultValue: "INVITED" },
      },
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true, // comptes réservés à l'équipe, créés par un administrateur
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: 128,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 60 * 60,
      sendResetPassword: async ({ user, url }) => {
        // Non attendu, pour ne pas révéler l'existence d'un compte par le temps de réponse.
        void sendEmail({
          to: user.email,
          subject: "GSM — Réinitialisation de votre mot de passe",
          text: `Bonjour ${user.name},\n\nDéfinissez un nouveau mot de passe (lien valable 1 heure) :\n${url}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez ce message.`,
        });
      },
      onPasswordReset: async ({ user }) => {
        // Un compte invité est activé en définissant son mot de passe.
        await db.user.updateMany({
          where: { id: user.id, status: "INVITED" },
          data: { status: "ACTIVE", emailVerified: true },
        });
        await writeAudit({ userId: user.id, action: "auth.password_reset", entityType: "User", entityId: user.id });
      },
    },
    session: { expiresIn: 60 * 60 * 8, updateAge: 60 * 60 }, // expire après 8 h d'inactivité
    rateLimit: {
      enabled: env.NODE_ENV !== "test",
      storage: "database",
      window: 60,
      max: 100,
      customRules: {
        "/sign-in/email": { window: 60, max: 5 },
        "/request-password-reset": { window: 300, max: 3 },
        "/reset-password": { window: 300, max: 5 },
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const user = await db.user.findUnique({ where: { id: session.userId }, select: { status: true } });
            if (user?.status !== "ACTIVE") {
              throw new APIError("UNAUTHORIZED", { message: "Identifiants invalides" });
            }
          },
          after: async (session) => {
            await writeAudit({ userId: session.userId, action: "auth.login", entityType: "User", entityId: session.userId });
          },
        },
        delete: {
          after: async (session) => {
            await writeAudit({ userId: session.userId, action: "auth.session_ended", entityType: "User", entityId: session.userId });
          },
        },
      },
    },
    hooks: {
      after: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-in/email" && ctx.context.returned instanceof APIError) {
          await writeAudit({ userId: null, action: "auth.login_failed", entityType: "User" });
        }
      }),
    },
    plugins: [nextCookies()], // doit rester le dernier
  });
}

let instance: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  instance ??= createAuth();
  return instance;
}
