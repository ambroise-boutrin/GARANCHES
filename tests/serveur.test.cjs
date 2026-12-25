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

test("compteur d'âge : seulement depuis le site, et seulement une tranche connue", async () => {
    const envoyer = (corps, origine) => brut("/api/tranche-age", { method: "POST", headers: { "content-type": "application/json", ...(origine && { origin: origine }) }, body: corps });
    assert.equal((await envoyer('{"tranche":"25-34"}', BASE)).status, 204);
    assert.equal((await envoyer('{"tranche":"1980-02-01"}', BASE)).status, 400);
    assert.equal((await envoyer("pas du json", BASE)).status, 400);
    assert.equal((await envoyer('{"tranche":"25-34"}', "https://example.org")).status, 403);
    assert.equal((await envoyer('{"tranche":"25-34"}')).status, 403);
});

test("liens du studio : une adresse web passe, un lien piégé perd son lien", async () => {
    const page = await (await brut("/carnets/carnet-de-test", { headers: { "accept-language": "fr" } })).text();
    assert.match(page, /<a href="https:\/\/example\.org\/page">Lien https<\/a>/);
    assert.match(page, />Lien javascript</);
    assert.doesNotMatch(page, /href="javascript:/);
});

test("photos : le site ne redimensionne que ses photos et celles de son studio", async () => {
    const image = (url) => brut(`/_next/image?url=${encodeURIComponent(url)}&w=640&q=75`);
    assert.equal((await image("/images/logo-maison.png")).status, 200);
    assert.equal((await image("https://cdn.sanity.io/images/autre123/production/a-10x10.jpg")).status, 400);
    assert.equal((await image("https://example.org/a.jpg")).status, 400);
    // Le studio du site est accepté : l'image de test n'existe pas, mais l'adresse n'est pas refusée.
    assert.doesNotMatch(await (await image("https://cdn.sanity.io/images/faux1234/production/a-10x10.jpg?w=2000")).text(), /not allowed/);
});

test("protections du navigateur : présentes sur les pages, le studio et les images", async () => {
    for (const chemin of ["/", "/en/contact", "/studio", "/images/logo-maison.png"]) {
        const { headers } = await brut(chemin, { headers: { "accept-language": "fr" } });
        assert.equal(headers.get("x-frame-options"), "SAMEORIGIN", chemin);
        assert.match(headers.get("content-security-policy"), /frame-ancestors 'self'/, chemin);
        assert.equal(headers.get("x-content-type-options"), "nosniff", chemin);
        assert.equal(headers.get("referrer-policy"), "strict-origin-when-cross-origin", chemin);
        assert.ok(headers.get("permissions-policy"), chemin);
        assert.equal(headers.get("x-powered-by"), null, chemin);
    }
});

test("Google : titre et adresse officielle en tête de page, même sur les pages préparées à la demande", async () => {
    for (const chemin of ["/contact?sujet=Commande+%26+Exp%C3%A9dition&vin=Brouilly+2024", "/en/contact?vin=Brouilly+2024", "/contact", "/les-vins/cuvees/brouilly"]) {
        const page = await (await brut(chemin, { headers: { "accept-language": "fr", "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" } })).text();
        const tete = page.slice(0, page.indexOf("</head>"));
        assert.match(tete, /<title>[^<]+<\/title>/, chemin);
        assert.match(tete, /<link rel="canonical"/, chemin);
    }
});

test("vidéo d'accueil : les deux versions existent et restent légères", async () => {
    const page = await (await brut("/", { headers: { "accept-language": "fr" } })).text();
    const videos = [...page.matchAll(/<source[^>]*src="([^"]+\.mp4)"/g)].map((m) => m[1]);
    assert.equal(videos.length, 2);
    for (const video of videos) {
        const r = await brut(video, { method: "HEAD" });
        assert.equal(r.status, 200, video);
        const mo = Number(r.headers.get("content-length")) / 1e6;
        assert.ok(mo <= (video.endsWith("-mobile.mp4") ? 3.5 : 7), `${video} : ${mo} Mo`);
    }
});
