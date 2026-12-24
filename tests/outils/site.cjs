// Prépare et ouvre le site de test. Jamais de vraie clé, jamais de vrai service.
const { spawn, spawnSync } = require("node:child_process");
const { join } = require("node:path");
const { tmpdir } = require("node:os");
const { writeFileSync } = require("node:fs");

const RACINE = join(__dirname, "../..");
const PORT = process.env.PORT_TEST || "3210";
const BASE = `http://localhost:${PORT}`;
const ETAT = join(tmpdir(), `faux-sanity-${PORT}.txt`);
const NEXT = join(RACINE, "node_modules/next/dist/bin/next");

const env = {
    ...process.env,
    // Valeurs de test : elles passent avant un éventuel fichier .env.local.
    NEXT_PUBLIC_SANITY_PROJECT_ID: "faux1234",
    NEXT_PUBLIC_SANITY_DATASET: "production",
    NEXT_PUBLIC_WEB3FORMS_KEY: "cle-de-test",
    SANITY_API_READ_TOKEN: "jeton-de-test",
    SANITY_API_WRITE_TOKEN: "",
    NEXT_TELEMETRY_DISABLED: "1",
    NODE_OPTIONS: `--require ${JSON.stringify(join(__dirname, "faux-sanity.cjs"))}`,
    FAUX_SANITY_ETAT: ETAT,
};

const sanity = (etat) => writeFileSync(ETAT, etat);

function construire() {
    sanity("ok");
    const r = spawnSync(process.execPath, [NEXT, "build"], { cwd: RACINE, env, stdio: "inherit" });
    if (r.status !== 0) throw new Error("La construction du site a échoué.");
}

// Sans réglage : le site de test habituel. Sinon, un second site sur un autre port, avec son propre état de Sanity.
async function demarrer({ port = PORT, etat = ETAT, depart = "ok" } = {}) {
    writeFileSync(etat, depart);
    const base = `http://localhost:${port}`;
    const serveur = spawn(process.execPath, [NEXT, "start", "-p", port], { cwd: RACINE, env: { ...env, FAUX_SANITY_ETAT: etat }, stdio: ["ignore", "ignore", "inherit"] });
    for (let i = 0; i < 60; i++) {
        if (serveur.exitCode !== null) throw new Error("Le site de test s'est arrêté au démarrage.");
        try { if ((await fetch(`${base}/robots.txt`)).ok) return serveur; } catch { }
        await new Promise((r) => setTimeout(r, 250));
    }
    serveur.kill();
    throw new Error("Le site de test ne répond pas.");
}

module.exports = { BASE, RACINE, construire, demarrer, sanity };
