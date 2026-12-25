// Données de référence uniquement (03 §21) : aucune donnée de démonstration, aucun compte.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { poolOptions } from "../src/lib/db/options";

const db = new PrismaClient({ adapter: new PrismaPg(poolOptions(process.env.DATABASE_URL)) });

const categories = [
  ["Politique", "politique"], ["Économie", "economie"], ["Société", "societe"],
  ["International", "international"], ["Culture", "culture"], ["Sport", "sport"],
  ["Technologie", "technologie"], ["Santé", "sante"], ["Environnement", "environnement"],
] as const;

const placements = [
  ["HOME_HERO", "Accueil — bannière principale"],
  ["HOME_BETWEEN_ARTICLES", "Accueil — entre les blocs d'articles"],
  ["ARTICLE_TOP", "Article — haut de page"],
  ["ARTICLE_SIDEBAR", "Article — barre latérale"],
  ["ARTICLE_BOTTOM", "Article — bas de page"],
  ["FOOTER_BANNER", "Bannière de pied de page"],
] as const;

async function main() {
  for (const [position, [name, slug]] of categories.entries()) {
    await db.category.upsert({ where: { slug }, update: {}, create: { name, slug, position } });
  }
  for (const [code, name] of placements) {
    await db.adPlacement.upsert({ where: { code }, update: {}, create: { code, name } });
  }
}

main().finally(() => db.$disconnect());
