import "server-only";
import { Resend } from "resend";
import { getEnv } from "@/config/env";

/** Vrai quand aucun service d'envoi n'est configuré, hors production réelle. */
export function emailIsSimulated() {
  const env = getEnv();
  return (env.NODE_ENV !== "production" || env.TEST_MODE) && (!env.RESEND_API_KEY || !env.EMAIL_FROM);
}

export async function sendEmail(message: { to: string; subject: string; text: string }): Promise<boolean> {
  const env = getEnv();
  if (emailIsSimulated()) {
    if (env.NODE_ENV === "development") console.info(`[email non envoyé] ${message.subject}\n${message.text}`);
    return true;
  }
  const { error } = await new Resend(env.RESEND_API_KEY).emails.send({ from: env.EMAIL_FROM!, ...message });
  if (error) console.error(`[email] échec d'envoi : ${error.name}`);
  return !error;
}
