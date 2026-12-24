// Un navigateur de téléphone qui ne peut parler qu'au site de test : tout autre service est bloqué,
// et les envois du formulaire (Web3Forms) sont interceptés.
const { chromium, devices } = require("playwright");
const { BASE } = require("./site.cjs");

let navigateur;
async function visiteur({ age = true, langue = "fr-FR", envoi = "ok", init } = {}) {
    navigateur ??= await chromium.launch();
    const { defaultBrowserType, ...telephone } = devices["iPhone 13"];
    const contexte = await navigateur.newContext({ ...telephone, locale: langue, baseURL: BASE });
    if (age) await contexte.addCookies([{ name: "age-confirmed", value: "true", url: BASE }]);
    if (init) await contexte.addInitScript(init);
    const envois = [], tranches = [], erreurs = [];
    await contexte.route("**", (route) => {
        const requete = route.request();
        const url = new URL(requete.url());
        if (url.hostname === "api.web3forms.com") {
            envois.push(requete.postDataJSON());
            if (envoi === "muet") return; // le service ne répond jamais
            return route.fulfill({ status: envoi === "ok" ? 200 : 500, json: { success: envoi === "ok" } });
        }
        if (url.origin !== BASE) return route.abort();
        if (url.pathname === "/api/tranche-age") tranches.push(requete.postDataJSON());
        return route.continue();
    });
    const page = await contexte.newPage();
    page.on("pageerror", (e) => erreurs.push(e.message));
    return { page, contexte, envois, tranches, erreurs, fermer: () => contexte.close() };
}
const fermerNavigateur = () => navigateur?.close();

module.exports = { BASE, visiteur, fermerNavigateur };
