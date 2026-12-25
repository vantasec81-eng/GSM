/**
 * Création du premier administrateur (03 §21). Aucun identifiant n'est codé en dur :
 *   ADMIN_EMAIL=… ADMIN_NAME=… npm run admin:create
 * Le mot de passe est demandé au clavier sans être affiché.
 */
import { z } from "zod";
import { getAuth } from "@/lib/auth";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/constants";
import { getDb } from "@/lib/db";

function askHidden(question: string): Promise<string> {
  const { stdin, stdout } = process;
  if (!stdin.isTTY) throw new Error("Terminal interactif requis");
  stdout.write(question);
  stdin.setRawMode(true);
  stdin.setEncoding("utf8");
  stdin.resume();
  return new Promise((resolve) => {
    let value = "";
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.off("data", onData);
          stdin.setRawMode(false);
          stdin.pause();
          stdout.write("\n");
          return resolve(value);
        }
        if (char === "\u0003") process.exit(130);
        value = char === "\u007f" ? value.slice(0, -1) : value + char;
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  const { email, name } = z
    .object({ email: z.email().toLowerCase(), name: z.string().trim().min(2) })
    .parse({ email: process.env.ADMIN_EMAIL, name: process.env.ADMIN_NAME });
  const db = getDb();
  if (await db.user.findUnique({ where: { email } })) throw new Error("Ce compte existe déjà");

  const password = await askHidden(`Mot de passe (${PASSWORD_MIN_LENGTH} caractères minimum) : `);
  if (password.length < PASSWORD_MIN_LENGTH || password.length > 128) throw new Error("Longueur de mot de passe invalide");

  const hash = await (await getAuth().$context).password.hash(password);
  await db.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email, name, role: "ADMIN", status: "ACTIVE", emailVerified: true },
    });
    await tx.account.create({ data: { userId: user.id, accountId: user.id, providerId: "credential", password: hash } });
    await tx.auditLog.create({ data: { userId: null, action: "user.admin_bootstrap", entityType: "User", entityId: user.id } });
  });
  console.log("Administrateur créé.");
  await db.$disconnect();
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
