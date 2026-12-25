import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("un visiteur anonyme est renvoyé vers la connexion", async ({ page }) => {
  await page.goto("/admin/dashboard");
  await expect(page).toHaveURL(/\/connexion$/);
});

test("un administrateur se connecte puis se déconnecte", async ({ page }) => {
  await login(page, "admin@example.test");
  await expect(page.getByRole("heading", { name: "Tableau de bord" })).toBeVisible();
  await expect(page.getByText("Utilisateurs")).toBeVisible();
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL(/\/connexion$/);
  await page.goto("/admin/dashboard");
  await expect(page).toHaveURL(/\/connexion$/);
});

test("un journaliste ne voit pas l'administration (mobile)", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await login(page, "journaliste@example.test");
  await expect(page.getByRole("heading", { name: "Tableau de bord" })).toBeVisible();
  await expect(page.getByText("Utilisateurs")).toHaveCount(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("les tentatives de connexion sont limitées", async ({ page }) => {
  for (let i = 0; i < 6; i++) {
    await login(page, "admin@example.test", "mauvais-mot-de-passe");
    await expect(page.getByRole("alert").filter({ hasText: /incorrect|Trop de tentatives/ })).toBeVisible();
  }
  await expect(page.getByText("Trop de tentatives")).toBeVisible();
});

test("la tâche interne exige son secret", async ({ request }) => {
  expect((await request.post("/api/v1/internal/publish-scheduled")).status()).toBe(401);
});
