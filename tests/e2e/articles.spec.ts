import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test("de la rédaction à la publication", async ({ browser }) => {
  const journalist = await (await browser.newContext()).newPage();
  const chief = await (await browser.newContext()).newPage();

  await login(journalist, "journaliste@example.test");
  await journalist.getByRole("link", { name: "Articles" }).click();
  await journalist.getByRole("link", { name: "Nouvel article" }).click();
  await journalist.getByLabel("Titre", { exact: true }).fill("Une actualité de test");
  await journalist.getByLabel("Catégorie").selectOption({ label: "Politique" });
  await journalist.getByRole("button", { name: "+ Paragraphe" }).click();
  await journalist.getByLabel("Paragraphe 1").fill("Du texte **important** <script>alert(1)</script>");
  await journalist.getByRole("button", { name: "Enregistrer le brouillon" }).click();
  await expect(journalist).toHaveURL(/\/admin\/articles\/[0-9a-f-]{36}$/);
  const url = journalist.url();
  await expect(journalist.getByRole("button", { name: "Publier maintenant" })).toHaveCount(0);
  await journalist.getByRole("button", { name: "Soumettre à validation" }).click();
  await journalist.getByRole("button", { name: "Confirmer" }).click();
  await expect(journalist.getByLabel("Titre", { exact: true })).toBeDisabled();

  await login(chief, "chef@example.test");
  await chief.getByRole("link", { name: "Validation éditoriale" }).click();
  await chief.getByRole("link", { name: "Une actualité de test" }).click();
  await chief.getByLabel("Commentaire de relecture").fill("Ajoutez une source.");
  await chief.getByRole("button", { name: "Demander des corrections" }).click();
  await expect(chief.getByRole("heading", { name: "Retours éditoriaux" })).toBeVisible();

  await journalist.reload();
  await expect(journalist.getByText("Ajoutez une source.")).toBeVisible();
  await journalist.getByLabel("Paragraphe 1").fill("Du texte **important** <script>alert(1)</script> et sa source.");
  await expect(journalist.getByRole("button", { name: "Soumettre à validation" })).toBeDisabled();
  await journalist.getByRole("button", { name: "Enregistrer", exact: true }).click();
  await journalist.getByRole("button", { name: "Soumettre à validation" }).click();
  await journalist.getByRole("button", { name: "Confirmer" }).click();
  await expect(journalist.getByLabel("Titre", { exact: true })).toBeDisabled();

  await chief.goto(url);
  await chief.getByRole("button", { name: "Approuver" }).click();
  await chief.getByRole("button", { name: "Publier maintenant" }).click();
  await chief.getByRole("button", { name: "Confirmer" }).click();
  await expect(chief.getByRole("button", { name: "Archiver" })).toBeVisible();

  await chief.getByRole("link", { name: "Prévisualiser" }).click();
  await expect(chief.locator("article strong")).toHaveText("important");
  await expect(chief.locator("article")).toContainText("<script>alert(1)</script>");

  await chief.setViewportSize({ width: 375, height: 800 });
  for (const path of [url, `${url}/apercu`, "/admin/articles"]) {
    await chief.goto(path);
    expect(await chief.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
  await chief.goto(url);
  await chief.setViewportSize({ width: 1440, height: 900 });

  // Côté lecteur, sans session.
  const reader = await (await browser.newContext()).newPage();
  await reader.goto("/");
  await reader.getByRole("link", { name: "Une actualité de test" }).first().click();
  await expect(reader).toHaveURL(/\/article\/une-actualite-de-test$/);
  await expect(reader.getByRole("heading", { level: 1 })).toHaveText("Une actualité de test");
  await expect(reader.locator("article strong")).toHaveText("important");
  await reader.screenshot({ path: "test-results/article-desktop.png", fullPage: true });
  await reader.goto("/recherche?q=actualite");
  await expect(reader.getByText("1 résultat(s)")).toBeVisible();
  expect(await (await reader.request.get("/sitemap.xml")).text()).toContain("/article/une-actualite-de-test");

  await reader.setViewportSize({ width: 375, height: 800 });
  for (const path of ["/article/une-actualite-de-test", "/categorie/politique", "/recherche?q=test", "/"]) {
    await reader.goto(path);
    expect(await reader.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  }
  await reader.getByRole("button", { name: "Rubriques" }).click();
  await expect(reader.getByRole("link", { name: "Politique" }).first()).toBeVisible();
  await reader.screenshot({ path: "test-results/accueil-mobile.png", fullPage: true });

  // Archivé : l'article disparaît immédiatement du public.
  await chief.goto(url);
  await chief.getByRole("button", { name: "Archiver" }).click();
  await chief.getByRole("button", { name: "Confirmer" }).click();
  await expect(chief.getByText("Archivé", { exact: true })).toBeVisible();
  expect((await reader.request.get("/article/une-actualite-de-test")).status()).toBe(404);
});
