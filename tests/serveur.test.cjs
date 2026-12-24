// Adresses techniques et réglages du serveur : ce que le site accepte, refuse et envoie.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { BASE } = require("./outils/site.cjs");

const brut = (chemin, options) => fetch(BASE + chemin, { redirect: "manual", ...options });

test("quitter l'aperçu : le retour reste toujours sur le site", async () => {
    const retour = async (valeur) => {
        const r = await brut(`/api/draft-mode/disable?retour=${encodeURIComponent(valeur)}`);
        return new URL(r.headers.get("location"), BASE).href;
    };
    for (const piege of ["//example.org", "/\\example.org", "/\t/example.org", "https://example.org", `${BASE}//example.org`, "javascript:alert(1)", "http://["]) {
        assert.equal(new URL(await retour(piege)).origin, BASE, JSON.stringify(piege));
    }
    assert.equal(await retour("/en/contact?a=1#b"), `${BASE}/en/contact?a=1#b`);
    assert.equal(new URL((await brut("/api/draft-mode/disable")).headers.get("location"), BASE).href, `${BASE}/`);
});

test("entrer dans l'aperçu : impossible sans le secret du studio", async () => {
    const r = await brut("/api/draft-mode/enable?sanity-preview-secret=faux&sanity-preview-pathname=/");
    assert.ok(r.status >= 400, String(r.status));
    assert.equal(r.headers.get("set-cookie"), null);
});

// Le mode visuel du studio, côté site : on se donne le cookie d'aperçu de la construction de test.
test("aperçu du studio : brouillons visibles et contenus cliquables, seulement dans l'aperçu", async () => {
    const { preview } = require("../.next/prerender-manifest.json");
    const lire = async (chemin, cookie) => (await brut(chemin, { headers: { "accept-language": "fr", ...(cookie && { cookie }) } })).text();
    const cookie = `__prerender_bypass=${preview.previewModeId}`;
    const [public_, apercu] = [await lire("/"), await lire("/", cookie)];
    assert.match(public_, /Phrase venue du studio/);
    assert.doesNotMatch(public_, /Phrase en brouillon|data-sanity="/);
    assert.match(apercu, /Phrase en brouillon/);
    assert.match(apercu, /data-sanity="[^"]*wine-brouilly/);
    // Le passage par l'aperçu ne change pas ce que voient les visiteurs.
    assert.doesNotMatch(await lire("/"), /Phrase en brouillon|data-sanity="/);
});

test("vitesse : contact, vins et carnets sont préparés à l'avance", async () => {
    for (const chemin of ["/contact", "/en/contact", "/les-vins/cuvees/brouilly", "/carnets/carnet-de-test", "/en/carnets/carnet-de-test"]) {
        const r = await brut(chemin, { headers: { "accept-language": "fr" } });
        assert.equal(r.status, 200, chemin);
        assert.match(r.headers.get("x-nextjs-cache") || "aucune copie", /HIT|STALE/, chemin);
    }
});

test("contact : un lien avec un sujet arrive déjà rempli, en français et en anglais", async () => {
    for (const debut of ["", "/en"]) {
        const page = await (await brut(`${debut}/contact?sujet=Commande+%26+Exp%C3%A9dition&vin=Brouilly+2024`, { headers: { "accept-language": "fr" } })).text();
        assert.match(page, /<option value="Commande &amp; Expédition" selected=""/);
        assert.match(page, /<textarea[^>]*>[^<]*Brouilly 2024/);
        // La version préparée pour ces liens n'a pas d'adresse à elle.
        const r = await brut(`${debut}/contact/demande`, { headers: { "accept-language": "fr" } });
        assert.equal(r.status, 404);
    }
});

test("accueil : la grande photo n'est demandée qu'une fois, en version allégée", async () => {
    const page = await (await brut("/", { headers: { "accept-language": "fr" } })).text();
    assert.match(page, /<video/);
    assert.doesNotMatch(page, /<video[^>]*\sposter=/);
});
