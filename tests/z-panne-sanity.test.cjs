// Sanity (le studio) en panne : les visiteurs gardent la dernière bonne version des pages.
// Fichier lancé en dernier (« z- ») car il coupe Sanity pour tout le site de test.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { BASE, sanity } = require("./outils/site.cjs");
const { visiteur, fermerNavigateur } = require("./outils/navigateur.cjs");

after(() => { sanity("ok"); return fermerNavigateur(); });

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
    assert.notEqual((await lire("/carnets/jamais-ouvert")).statut, 404);
    sanity("ok");
    assert.equal((await lire("/carnets/jamais-ouvert-non-plus")).statut, 404);
});

test("panne de Sanity : « Réessayer » redemande la page, qui s'affiche une fois la panne finie", async () => {
    const v = await visiteur();
    sanity("panne");
    await v.page.goto("/carnets/ouvert-pendant-la-panne");
    await v.page.getByRole("heading", { name: "Un problème est survenu" }).waitFor();
    sanity("ok");
    await v.page.getByRole("button", { name: "Réessayer" }).click();
    // Ce carnet n'existe pas : la vraie réponse du site est la page introuvable.
    await v.page.getByRole("heading", { name: /introuvable/i }).waitFor({ timeout: 5000 });
    await v.fermer();
});
