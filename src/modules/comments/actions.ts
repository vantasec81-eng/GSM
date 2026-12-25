"use server";

import { headers } from "next/headers";
import { runAction } from "@/lib/actions";
import { clientIp } from "@/lib/security/rate-limit";
import { requireUser } from "@/modules/auth/session";
import { deleteComment, moderateComment, submitComment } from "./service";

/** Publique : protégée par validation, limitation de débit, piège à robots et modération. */
export async function submitCommentAction(articleId: string, data: FormData) {
  const ip = clientIp(await headers());
  return runAction(async () => {
    await submitComment({
      articleId,
      name: String(data.get("name")),
      email: String(data.get("email")),
      content: String(data.get("content")),
      consent: (data.get("consent") === "on") as true,
      website: String(data.get("website") ?? ""),
    }, ip);
    return { message: "Votre commentaire a été envoyé et sera examiné avant publication." };
  });
}

export async function moderateCommentAction(id: string, decision: "APPROVED" | "REJECTED" | "SPAM") {
  const actor = await requireUser();
  return runAction(async () => {
    await moderateComment(actor, id, decision);
    return { message: "Commentaire traité." };
  });
}

export async function deleteCommentAction(id: string) {
  const actor = await requireUser();
  return runAction(async () => {
    await deleteComment(actor, id);
    return { message: "Commentaire supprimé." };
  });
}
