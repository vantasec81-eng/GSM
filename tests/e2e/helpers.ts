import type { Page } from "@playwright/test";

export async function login(page: Page, email: string, password = "mot-de-passe-de-test-123") {
  await page.goto("/connexion");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}
