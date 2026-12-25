-- Les lecteurs commentent avec leur nom seul. Les adresses déjà enregistrées sont conservées.
ALTER TABLE "comments" ALTER COLUMN "authorEmail" DROP NOT NULL;
