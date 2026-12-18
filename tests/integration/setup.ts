// refuse les bases qui ne sont pas de test
const url = process.env.DATABASE_URL ?? "";
const dbName = url.split("?")[0].split("/").pop() ?? "";

if (!dbName.endsWith("_test")) {
  throw new Error(
    `Tests d'intégration refusés : la base '${dbName || "?"}' n'est pas une base de test (nom attendu : *_test).\n` +
      `Exemple : DATABASE_URL=postgresql://temkilab:temkilab_dev@localhost:5432/temkilab_test npm run test:integration`,
  );
}
