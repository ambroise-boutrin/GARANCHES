// npm test                 : construit le site avec un faux Sanity, puis lance tous les tests.
// npm test -- --sans-build : réutilise la dernière construction faite par ce script.
const { spawnSync } = require("node:child_process");
const { readdirSync } = require("node:fs");
const { join } = require("node:path");
const { construire, demarrer } = require("./outils/site.cjs");

try { require.resolve("playwright"); } catch {
    console.error("Playwright (le navigateur des tests) est absent. Installez-le hors du projet : npm i -g playwright && npx playwright install chromium");
    process.exit(1);
}

(async () => {
    if (!process.argv.includes("--sans-build")) construire();
    const serveur = await demarrer();
    const fichiers = readdirSync(__dirname).filter((f) => f.endsWith(".test.cjs")).map((f) => join(__dirname, f));
    const { status } = spawnSync(process.execPath, ["--test", "--test-concurrency=1", ...fichiers], { stdio: "inherit" });
    serveur.kill();
    process.exit(status ?? 1);
})().catch((e) => { console.error(e.message); process.exit(1); });
