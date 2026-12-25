import { AppError } from "@/lib/errors";
import { can, type Actor, type Permission } from "./permissions";

export function assertCan(actor: Actor, permission: Permission) {
  if (!can(actor.role, permission)) throw new AppError("FORBIDDEN", "Action non autorisée");
}
