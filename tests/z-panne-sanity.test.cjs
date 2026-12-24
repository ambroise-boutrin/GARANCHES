// Sanity (le studio) en panne : les visiteurs gardent la dernière bonne version des pages.
// Fichier lancé en dernier (« z- ») car il coupe Sanity pour tout le site de test.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { BASE, RACINE, demarrer, sanity } = require("./outils/site.cjs");
const { visiteur, fermerNavigateur } = require("./outils/navigateur.cjs");

after(() => { sanity("ok"); return fermerNavigateur(); });

// Adresses neuves à chaque lancement : le site garde ses réponses d'une fois sur l'autre.
const jamaisVu = `jamais-vu-${Date.now()}`;

const lire = async (chemin, entetes) => {
    const r = await fetch(BASE + chemin, { headers: { "accept-language": "fr", ...entetes } });
    return { statut: r.status, texte: await r.text() };
};
// Demande au site de refaire la page tout de suite, au lieu d'attendre la minute habituelle.
const refaire = (chemin) => lire(chemin, { "x-prerender-revalidate": require("../.next/prerender-manifest.json").preview.previewModeId });

// (Pages anglaises : leur adresse va droit à la page ; les françaises passent d'abord par l'aiguillage des langues.)
test("panne de Sanity : l'accueil, les vins et les carnets gardent le contenu du studio", async () => {
    // Page -> texte venu du studio, texte qui n'existe que dans le contenu de secours du code.
    const pages = {
        "/en": ["Bourgogne blanc", "/les-vins/cuvees/beaujolais-villages-blanc"],
        "/en/les-vins/cuvees": ["Bourgogne blanc", "/les-vins/cuvees/beaujolais-villages-blanc"],
        "/en/carnets": ["Carnet de test", 'content="noindex'],
    };
    for (const etat of ["ok", "panne"]) {
        sanity(etat);
        for (const chemin of Object.keys(pages)) await refaire(chemin);
        for (const [chemin, [studio, secours]] of Object.entries(pages)) {
            const page = await lire(chemin);
            assert.equal(page.statut, 200, `${chemin} (${etat})`);
            assert.ok(page.texte.includes(studio), `${chemin} a perdu le contenu du studio (${etat})`);
            assert.ok(!page.texte.includes(secours), `${chemin} montre le contenu de secours (${etat})`);
        }
    }
});

test("panne de Sanity : le formulaire de contact reste ouvert", async () => {
    sanity("panne");
    for (const chemin of ["/contact", "/contact?sujet=Commande+%26+Exp%C3%A9dition&vin=Brouilly+2024"]) {
        const page = await lire(chemin);
        assert.equal(page.statut, 200, chemin);
        assert.ok(page.texte.includes('id="f-message"'), chemin);
    }
});

test("panne de Sanity : un carnet jamais ouvert n'est pas déclaré introuvable à Google", async () => {
    sanity("panne");
    assert.notEqual((await lire(`/carnets/a-${jamaisVu}`)).statut, 404);
    sanity("ok");
    assert.equal((await lire(`/carnets/b-${jamaisVu}`)).statut, 404);
});

// Deux pages de secours possibles : dans le site (menu gardé), ou la page fixe quand Next prépare la page pour la première fois.
for (const [chemin, titre, bouton, fin] of [
    [`/carnets/${jamaisVu}`, "Un problème est survenu", "Réessayer", /introuvable/i],
    [`/en/carnets/en-${jamaisVu}`, "Something went wrong", "Try again", /not found/i],
]) {
    test(`panne de Sanity : page de secours, puis « ${bouton} » redemande la page (${chemin.startsWith("/en") ? "anglais" : "français"})`, async () => {
        const v = await visiteur();
        sanity("panne");
        await v.page.goto(chemin);
        await v.page.getByRole("heading", { name: titre }).waitFor({ timeout: 5000 });
        await v.page.locator("a[href='tel:+33661735667']:visible").first().waitFor();
        sanity("ok");
        await v.page.getByText(bouton, { exact: true }).click();
        // Ce carnet n'existe pas : la vraie réponse du site est la page introuvable.
        await v.page.getByRole("heading", { name: fin }).waitFor({ timeout: 5000 });
        await v.fermer();
    });
}

test("panne de Sanity au démarrage, sans aucune réponse en réserve : le formulaire déjà rempli s'ouvre quand même", async () => {
    // Réponses de Sanity gardées par la construction de test : on les retire pour ne pas dépendre d'elles.
    rmSync(join(RACINE, ".next/cache/fetch-cache"), { recursive: true, force: true });
    const port = String(Number(new URL(BASE).port) + 1);
    const serveur = await demarrer({ port, etat: join(tmpdir(), `faux-sanity-${port}.txt`), depart: "panne" });
    try {
        for (const [chemin, vin] of [["/contact?sujet=Commande+%26+Exp%C3%A9dition&vin=Brouilly+2024", /bouteilles de Brouilly 2024/], ["/en/contact?vin=Brouilly+2024", /Brouilly 2024/]]) {
            const r = await fetch(`http://localhost:${port}${chemin}`, { headers: { "accept-language": "fr" } });
            const page = await r.text();
            assert.equal(r.status, 200, chemin);
            assert.match(page, /id="f-message"/, chemin);
            assert.match(page, vin, chemin);
        }
    } finally {
        serveur.kill();
    }
});
