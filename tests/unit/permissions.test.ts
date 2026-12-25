import { describe, expect, it } from "vitest";
import { can, canEditArticle } from "@/modules/auth/permissions";
import { checkTransition, TRANSITIONS, type EditorialAction } from "@/modules/editorial/workflow";

const journalist = { id: "j", role: "JOURNALIST" } as const;
const chief = { id: "c", role: "EDITOR_IN_CHIEF" } as const;
const statuses = ["DRAFT", "SUBMITTED", "CHANGES_REQUESTED", "APPROVED", "SCHEDULED", "PUBLISHED", "ARCHIVED"] as const;

describe("permissions", () => {
  it("réserve les utilisateurs et paramètres à l'administrateur", () => {
    for (const p of ["users.manage", "settings.manage"] as const) {
      expect(can("ADMIN", p)).toBe(true);
      expect(can("EDITOR_IN_CHIEF", p)).toBe(false);
      expect(can("JOURNALIST", p)).toBe(false);
    }
  });

  it("limite le journaliste à ses brouillons et corrections", () => {
    expect(canEditArticle(journalist, { authorId: "j", status: "DRAFT" })).toBe(true);
    expect(canEditArticle(journalist, { authorId: "j", status: "SUBMITTED" })).toBe(false);
    expect(canEditArticle(journalist, { authorId: "autre", status: "DRAFT" })).toBe(false);
    expect(canEditArticle(chief, { authorId: "autre", status: "PUBLISHED" })).toBe(true);
  });
});

describe("workflow éditorial", () => {
  it("n'autorise jamais un journaliste à approuver, programmer, publier ou archiver", () => {
    for (const action of ["approve", "requestChanges", "schedule", "unschedule", "publish", "archive"] as const) {
      for (const status of statuses) {
        expect(checkTransition(journalist, { authorId: "j", status }, action)).toEqual({ ok: false, code: "FORBIDDEN" });
      }
    }
  });

  it("interdit de soumettre l'article d'un autre", () => {
    expect(checkTransition(journalist, { authorId: "x", status: "DRAFT" }, "submit").ok).toBe(false);
  });

  it("n'atteint PUBLISHED que depuis APPROVED ou SCHEDULED", () => {
    const sources = (Object.keys(TRANSITIONS) as EditorialAction[]).flatMap((action) =>
      statuses.filter((status) => {
        const result = checkTransition(chief, { authorId: "c", status }, action);
        return result.ok && result.to === "PUBLISHED";
      }),
    );
    expect(sources).toEqual(["APPROVED", "SCHEDULED"]);
  });
});
