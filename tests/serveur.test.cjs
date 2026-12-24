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
