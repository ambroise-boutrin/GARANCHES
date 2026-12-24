// npm run mesures            : vitesse du site de test (lancer npm test avant, qui le construit).
// npm run mesures -- <adresse> : vitesse d'un site en ligne. Une fois suffit : la protection anti-robots finit par bloquer.
// Téléphone simulé (iPhone 13), 4G lente (1,6 Mbit/s, 150 ms), processeur ralenti 4 fois, 3 essais, valeur du milieu.
// Lecture seule : âge déjà confirmé (rien n'est compté) et toute requête autre que GET est bloquée.
const { chromium, devices } = require("playwright");
const { BASE, demarrer } = require("./outils/site.cjs");

const PAGES = ["/", "/contact", "/les-vins/cuvees", "/carnets"];
const milieu = (valeurs) => [...valeurs].sort((a, b) => a - b)[1];

async function essai(navigateur, adresse) {
    const { defaultBrowserType, ...telephone } = devices["iPhone 13"];
    const contexte = await navigateur.newContext({ ...telephone, locale: "fr-FR" });
    await contexte.addCookies([{ name: "age-confirmed", value: "true", url: adresse }]);
    const page = await contexte.newPage();
    await page.route("**", (r) => (r.request().method() === "GET" ? r.continue() : r.abort()));
    const cdp = await contexte.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200e3, uploadThroughput: 93.75e3 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const types = {}, poids = {};
    cdp.on("Network.responseReceived", (e) => { types[e.requestId] = e.type; });
    cdp.on("Network.dataReceived", (e) => { poids[types[e.requestId]] = (poids[types[e.requestId]] || 0) + e.encodedDataLength / 1024; });
    await page.addInitScript(() => {
        window.mesure = { affichage: 0, saut: 0 };
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.mesure.affichage = e.startTime; })).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.mesure.saut += e.value; })).observe({ type: "layout-shift", buffered: true });
    });
    const reponse = await page.goto(adresse, { waitUntil: "load", timeout: 30000 });
    if (!reponse.ok()) throw new Error(`${adresse} : réponse ${reponse.status()}`);
    await page.waitForTimeout(1500);
    const m = await page.evaluate(() => ({ ...window.mesure, reponse: performance.getEntriesByType("navigation")[0].responseStart }));
    await contexte.close();
    return { "réponse (ms)": m.reponse, "affichage LCP (ms)": m.affichage, "saut CLS (x1000)": m.saut * 1000, "JavaScript compressé (Ko)": poids.Script || 0, "images (Ko)": poids.Image || 0 };
}

(async () => {
    const enLigne = process.argv[2];
    const serveur = enLigne ? null : await demarrer();
    const navigateur = await chromium.launch();
    try {
        const tableau = {};
        for (const chemin of PAGES) {
            const essais = [];
            for (let i = 0; i < 3; i++) essais.push(await essai(navigateur, (enLigne || BASE).replace(/\/$/, "") + chemin));
            tableau[chemin] = Object.fromEntries(Object.keys(essais[0]).map((k) => [k, Math.round(milieu(essais.map((e) => e[k])))]));
        }
        console.table(tableau);
    } finally {
        await navigateur.close();
        serveur?.kill();
    }
})().then(() => process.exit(0), (e) => { console.error(e.message); process.exit(1); });
