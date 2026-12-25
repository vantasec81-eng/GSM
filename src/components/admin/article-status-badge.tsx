import type { ArticleStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

export const STATUS_LABELS: Record<ArticleStatus, string> = {
  DRAFT: "Brouillon",
  SUBMITTED: "Soumis",
  CHANGES_REQUESTED: "Correction demandée",
  APPROVED: "Approuvé",
  SCHEDULED: "Programmé",
  PUBLISHED: "Publié",
  ARCHIVED: "Archivé",
};

const STYLES: Record<ArticleStatus, string> = {
  DRAFT: "bg-neutral-100",
  SUBMITTED: "bg-info-50 ring-info-500",
  CHANGES_REQUESTED: "bg-danger-50 ring-danger-500",
  APPROVED: "bg-success-50 ring-success-500",
  SCHEDULED: "bg-warning-50 ring-warning-500",
  PUBLISHED: "bg-success-50 ring-success-500",
  ARCHIVED: "bg-neutral-100",
};

export function ArticleStatusBadge({ status }: { status: ArticleStatus }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-neutral-300 ring-inset", STYLES[status])}>
      {STATUS_LABELS[status]}
    </span>
  );
}
