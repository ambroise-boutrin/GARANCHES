// Adresse officielle du site (même règle que src/lib/site.ts).
const SITE_URL_PAR_DEFAUT = 'https://www.domainedegaranches.com';
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || SITE_URL_PAR_DEFAUT).replace(/\/+$/, '');
const SITE_HOST = new URL(SITE_URL).host;

// L'adresse garanches.vercel.app renvoie vers le vrai domaine (une seule adresse pour Google).
const versDomaine = SITE_HOST === 'garanches.vercel.app' ? [] : [
    { source: '/:path*', has: [{ type: 'host', value: 'garanches.vercel.app' }], destination: `${SITE_URL}/:path*`, permanent: true },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // Ne pas annoncer aux visiteurs (et aux robots malveillants) la technologie du site.
    poweredByHeader: false,
    // Titre et adresse officielle toujours en tête de page, pour tous les robots (Google compris) :
    // sans ce réglage, Next.js 15 les envoie plus tard sur les pages préparées à la demande.
    htmlLimitedBots: /.*/,
    // Photos et vidéos gardées 7 jours par le navigateur (sur Vercel, les photos optimisées reprennent cet en-tête).
    async headers() {
        return [
            // Protections de base envoyées avec chaque page :
            // - le site ne peut être affiché dans un cadre que par lui-même (aperçu du studio Sanity), pas par un autre site ;
            // - le navigateur ne devine pas le type des fichiers ;
            // - les autres sites ne voient que l'adresse du domaine d'où vient le visiteur ;
            // - caméra, micro et localisation désactivés (le site n'en a pas besoin).
            {
                source: '/:path*',
                headers: [
                    { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
                    { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
                ],
            },
            { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }] },
        ];
    },
    // Anciennes adresses, redirigées vers la nouvelle arborescence pour garder le référencement.
    async redirects() {
        return [
            ...versDomaine,
            // Ancien site (Jimdo, relevé le 11/11/2026) : chaque ancienne adresse mène à la page qui la remplace,
            // pour que Google transfère le référencement acquis.
            { source: '/blog/:path*', destination: '/carnets', permanent: true },
            { source: '/:annee(\\d{4})/:path*', destination: '/carnets', permanent: true },
            { source: '/about/:path*', destination: '/mentions-legales', permanent: true },
            { source: '/boutique/:path*', destination: '/acheter', permanent: true },
            { source: '/j/privacy', destination: '/politique-confidentialite', permanent: true },
            { source: '/j/:page(shop/terms|legal-guarantee|withdrawal)', destination: '/cgv', permanent: true },
            { source: '/j/shop/:path*', destination: '/les-vins/cuvees', permanent: true },
            { source: '/:page(sitemap|login)', destination: '/', permanent: true },
            { source: '/nos-vins', destination: '/les-vins/cuvees', permanent: true },
            { source: '/notre-histoire', destination: '/le-lieu/histoire', permanent: true },
            { source: '/visite', destination: '/rencontrons-garanches/deguster-au-domaine', permanent: true },
            // Pas de boutique en ligne pour l'instant : l'ancien panier renvoie vers les cuvées.
            { source: '/panier', destination: '/les-vins/cuvees', permanent: false },
            // Vins arrêtés : leurs anciennes fiches renvoient vers les cuvées.
            { source: '/les-vins/cuvees/:id(rose|petillant|cote-de-brouilly)', destination: '/les-vins/cuvees', permanent: true },
            // Page « À table » retirée (pas d'accords mets-vins) : renvoie vers Les vins.
            { source: '/a-table', destination: '/les-vins', permanent: true },
            { source: '/les-vins/a-table', destination: '/les-vins', permanent: true },
            { source: '/en/a-table', destination: '/en/les-vins', permanent: true },
            { source: '/en/les-vins/a-table', destination: '/en/les-vins', permanent: true },
            // Adresses courtes : /deguster-au-domaine, /brouilly… mènent à la bonne page au lieu d'une erreur.
            { source: '/:page(le-domaine|histoire|traces|ceux-qui-le-font-vivre)', destination: '/le-lieu/:page', permanent: true },
            { source: '/:page(notre-facon-de-faire|cuvees|terroirs)', destination: '/les-vins/:page', permanent: true },
            { source: '/:page(les-rencontres|deguster-au-domaine|decouvrir-les-vignes|experiences-privees|evenements)', destination: '/rencontrons-garanches/:page', permanent: true },
            { source: '/:vin(brouilly|brouilly-2024|brouilly-2025|beaujolais-villages-blanc|bourgogne-blanc|bourgogne-blanc-2025)', destination: '/les-vins/cuvees/:vin', permanent: true },
            { source: '/:page(domaine|lieu)', destination: '/le-lieu', permanent: true },
            { source: '/vins', destination: '/les-vins/cuvees', permanent: true },
            { source: '/:page(degustation|deguster|visites|rencontres)', destination: '/rencontrons-garanches', permanent: true },
            { source: '/:page(boutique|commander|shop)', destination: '/acheter', permanent: false },
            { source: '/:page(rose|petillant|cote-de-brouilly)', destination: '/les-vins/cuvees', permanent: true },
        ];
    },
    images: {
        // WebP seulement : l'AVIF met plusieurs secondes à se fabriquer à la première visite et n'est pas plus léger ici.
        formats: ['image/webp'],
        // Les photos restent 7 jours dans le téléphone : revenir sur une page ne les recharge pas.
        // (Pour changer une photo, lui donner un nouveau nom de fichier.)
        minimumCacheTTL: 604800,
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'cdn.sanity.io',
                // Seulement les photos du studio de Garanches, pas celles des autres sites qui utilisent Sanity.
                pathname: `/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/**`,
            }
        ],
    },
};

export default nextConfig;
