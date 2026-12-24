// Faux Sanity pour les tests, chargé avant Next (NODE_OPTIONS=--require). Rien ne part vers le vrai studio :
// toute adresse *.sanity.io reçoit une réponse écrite ici.
// Fichier FAUX_SANITY_ETAT : « panne » => Sanity répond en erreur ; sinon il répond normalement.
const { readFileSync } = require("node:fs");

const vraiFetch = globalThis.fetch;

const vin = (slug, name, millesime, tags, subtitle) => ({
    _id: `wine-${slug}`, id: `wine-${slug}`, slug, name, millesime, subtitle, price: 9999, enVente: true, stock: 12,
    description: `Texte du studio pour ${name} ${millesime}.`, image: null, tags, alcohol: "13 %", volume: "75cl",
});
const VINS = [
    vin("brouilly", "Brouilly", "2023", ["Gamay"], "Cru du Beaujolais — Rouge — Lieu-dit Garanches"),
    vin("brouilly-2024", "Brouilly", "2024", ["Gamay"], "Cru du Beaujolais — Rouge — Lieu-dit Garanches"),
    vin("bourgogne-blanc", "Bourgogne blanc", "2024", ["Chardonnay"], "Bourgogne — Blanc"),
];
const lien = (href) => ({
    _type: "block", _key: `b${href.length}`, style: "normal", markDefs: [{ _key: "l", _type: "link", href }],
    children: [{ _type: "span", _key: "s", text: `Lien ${href.split(":")[0]}`, marks: ["l"] }],
});
const CARNETS = [
    { titre: "Carnet de test", slug: "carnet-de-test", numero: 2, date: "2026-12-02", theme: "Le lieu", extrait: "Extrait du studio.", contenu: [lien("https://example.org/page"), lien("javascript:alert(1)")] },
    { titre: "Premier carnet", slug: "premier-carnet", numero: 1, date: "2026-12-01", theme: "Le lieu", extrait: "Premier extrait.", contenu: [] },
];

function reponse(requete, params, brouillons) {
    if (requete.includes('"zones":')) {
        const francais = !requete.includes("texteEn");
        return { zones: francais ? [{ _id: "zone-accueil", entrees: [{ _key: "a", cle: "accueil.phrase", texte: brouillons ? "Phrase en brouillon." : "Phrase venue du studio." }] }] : [], pages: [], telephones: null, faq: null };
    }
    if (requete.includes('_type == "wine"')) return VINS;
    if (requete.includes('_type == "carnet"')) return requete.includes("$slug") ? CARNETS.find((c) => c.slug === params.slug) ?? null : CARNETS;
    if (requete.includes('_type == "bloc"') || requete.includes('_type == "pageContent"')) return [];
    if (requete.includes('"private":')) return { private: null, public: null }; // secret du mode visuel : aucun n'est valable ici
    return null;
}

function etat() {
    try { return readFileSync(process.env.FAUX_SANITY_ETAT, "utf8").trim(); } catch { return "ok"; }
}

globalThis.fetch = async function fauxFetch(entree, options) {
    const url = new URL(typeof entree === "string" || entree instanceof URL ? entree : entree.url);
    if (!/(^|\.)sanity\.io$/.test(url.hostname)) return vraiFetch(entree, options);
    if (etat() === "panne") return Response.json({ error: "panne simulée" }, { status: 503 });
    let requete = url.searchParams.get("query") || "";
    const params = Object.fromEntries([...url.searchParams].filter(([k]) => k.startsWith("$")).map(([k, v]) => [k.slice(1), JSON.parse(v)]));
    if (!requete && options?.body) {
        const corps = JSON.parse(options.body);
        requete = corps.query || "";
        Object.assign(params, corps.params);
    }
    return Response.json({ ms: 1, query: requete, result: reponse(requete, params, /drafts/i.test(url.searchParams.get("perspective") || "")) });
};
