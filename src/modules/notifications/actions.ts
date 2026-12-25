"use server";

import { runAction } from "@/lib/actions";
import { requireUser } from "@/modules/auth/session";
import { markRead } from "./service";

export async function markReadAction(id?: string) {
  const user = await requireUser();
  return runAction(() => markRead(user.id, id));
}
