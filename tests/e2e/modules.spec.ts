import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { login } from "./helpers";

// S'exécute après articles.spec et auth.spec (ordre alphabétique), avant la limitation de débit suivante.
test("paramètres, image, publicité, commentaire et pages du back-office", async ({ browser }) => {
  // Adresses distinctes : la limitation de connexion s'applique par adresse.
  const from = async (ip: string) => (await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": ip } })).newPage();
  const admin = await from("10.9.0.1");
  const errors: string[] = [];
  admin.on("pageerror", (e) => errors.push(e.message));
  await login(admin, "chef@example.test");
  await expect(admin.getByRole("heading", { name: "Tableau de bord" })).toBeVisible();

  // Image importée depuis l'éditeur, puis article publié.
  await admin.goto("/admin/articles/nouveau");
  await admin.getByLabel("Titre", { exact: true }).fill("Reportage illustré");
  await admin.getByLabel("Catégorie").selectOption({ label: "Politique" });
  await admin.getByText("Importer une image").click();
  const png = await sharp({ create: { width: 800, height: 450, channels: 3, background: "#990f18" } }).png().toBuffer();
  await admin.getByLabel("Image à importer").setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: png });
  await admin.getByLabel("Texte alternatif").fill("Photo du reportage");
  await admin.getByRole("button", { name: "Importer", exact: true }).click();
  await expect(admin.getByLabel("Image principale")).not.toHaveValue("");
  await admin.getByRole("button", { name: "+ Paragraphe" }).click();
  await admin.getByLabel("Paragraphe 1").fill("Le texte du reportage.");
  await admin.getByRole("button", { name: "Enregistrer le brouillon" }).click();
  await expect(admin).toHaveURL(/\/admin\/articles\/[0-9a-f-]{36}$/);
  await admin.getByRole("button", { name: "Soumettre à validation" }).click();
  await admin.getByRole("button", { name: "Confirmer" }).click();
  await admin.getByRole("button", { name: "Approuver" }).click();
  await admin.getByRole("button", { name: "Publier maintenant" }).click();
  await admin.getByRole("button", { name: "Confirmer" }).click();
  await expect(admin.getByRole("button", { name: "Archiver" })).toBeVisible();

  // Commentaire d'un lecteur, puis modération.
  const reader = await from("10.9.0.2");
  reader.on("pageerror", (e) => errors.push(e.message));
  await reader.goto("/article/reportage-illustre");
  await expect(reader.getByRole("img", { name: "Photo du reportage" })).toBeVisible();
  await reader.waitForLoadState("networkidle");
  await reader.getByLabel("Votre nom").fill("Fatou");
  await reader.getByLabel("Votre e-mail").fill("fatou@example.test");
  await reader.getByLabel("Votre commentaire").fill("Merci pour ce reportage.");
  await reader.getByRole("checkbox").check();
  await reader.getByRole("button", { name: "Envoyer" }).click();
  await expect(reader.getByRole("status").filter({ hasText: "examiné" })).toBeVisible();
  await reader.reload();
  await expect(reader.getByText("Merci pour ce reportage.")).toHaveCount(0);
  await admin.goto("/admin/commentaires");
  await admin.getByRole("button", { name: "Approuver" }).click();
  await expect(admin.getByText("Aucun commentaire.")).toBeVisible();
  await reader.reload();
  await expect(reader.getByText("Merci pour ce reportage.")).toBeVisible();

  for (const path of ["/admin/dashboard", "/admin/medias", "/admin/categories", "/admin/notifications", "/admin/profil"]) {
    await admin.goto(path);
    await expect(admin.getByRole("heading", { level: 1 })).toBeVisible();
  }
  await admin.goto("/admin/profil");
  await admin.getByLabel("Biographie").fill("Rédaction en chef.");
  await admin.getByLabel("Afficher ma page publique").check();
  await admin.getByRole("button", { name: "Enregistrer" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Profil enregistré" })).toBeVisible();
  await reader.getByRole("link", { name: "La rédaction" }).click();
  await expect(reader.getByRole("link", { name: "Test EDITOR_IN_CHIEF" })).toBeVisible();

  // Réservé à l'administrateur.
  await admin.goto("/admin/utilisateurs");
  await expect(admin.getByRole("heading", { name: "Accès refusé" })).toBeVisible();

  const boss = await from("10.9.0.3");
  boss.on("pageerror", (e) => errors.push(e.message));
  await login(boss, "admin@example.test");
  await expect(boss.getByRole("heading", { name: "Tableau de bord" })).toBeVisible();
  await boss.goto("/admin/parametres");
  await boss.getByLabel("Bandeau d'actualité (vide = masqué)").fill("Alerte de test");
  await boss.getByLabel("À propos").fill("## Qui sommes-nous\n\nTexte de test.");
  await boss.getByRole("button", { name: "Enregistrer" }).click();
  await expect(boss.getByText("Paramètres enregistrés.")).toBeVisible();
  await reader.goto("/a-propos");
  await expect(reader.getByRole("heading", { name: "Qui sommes-nous" })).toBeVisible();
  await expect(reader.getByText("Alerte de test")).toBeVisible();
  expect((await reader.request.get("/mentions-legales")).status()).toBe(404);

  await boss.goto("/admin/utilisateurs");
  await boss.getByLabel("Nom complet").fill("Nouveau Membre");
  await boss.getByLabel("Adresse e-mail").fill("nouveau@example.test");
  await boss.getByRole("button", { name: "Inviter" }).click();
  await expect(boss.getByText("Lien à transmettre")).toBeVisible();

  await boss.goto("/admin/publicites");
  await boss.getByLabel("Nom de l'annonceur").fill("Annonceur test");
  await boss.getByRole("button", { name: "Créer l'annonceur" }).click();
  await expect(boss.getByText("Annonceur créé.")).toBeVisible();
  await boss.getByLabel("Nom de la campagne").fill("Campagne test");
  await boss.getByLabel("Annonceur", { exact: true }).selectOption({ label: "Annonceur test" });
  await boss.getByLabel("Image publicitaire").selectOption({ label: "Photo du reportage" });
  await boss.getByLabel("Adresse de destination").fill("https://exemple.sn");
  await boss.getByLabel("Du", { exact: true }).first().fill("2020-01-01");
  await boss.locator('input[name="endsAt"]').fill("2099-01-01");
  await boss.getByLabel("Accueil — bannière principale").check();
  await boss.getByRole("button", { name: "Créer la campagne" }).click();
  await expect(boss.getByText("Campagne créée en brouillon.")).toBeVisible();
  await boss.getByRole("button", { name: "Activer" }).click();
  await expect(boss.getByText("· Active")).toBeVisible();
  await reader.goto("/");
  await expect(reader.getByRole("complementary", { name: "Publicité" })).toBeVisible();

  await boss.goto("/admin/journal");
  await expect(boss.getByRole("heading", { name: "Journal d'audit" })).toBeVisible();

  await boss.setViewportSize({ width: 375, height: 800 });
  for (const path of ["/admin/utilisateurs", "/admin/publicites", "/admin/parametres", "/admin/categories", "/admin/journal"]) {
    await boss.goto(path);
    expect(await boss.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
  }
  await reader.setViewportSize({ width: 1280, height: 900 });
  await reader.goto("/");
  await reader.screenshot({ path: "test-results/accueil-complet.png", fullPage: true });
  expect(errors).toEqual([]);
});
