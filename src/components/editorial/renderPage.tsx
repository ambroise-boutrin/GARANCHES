import type { JSX } from "react";
import { serialiserJsonLd } from '@/lib/jsonLd';
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import EditorialPage from "./EditorialPage";
import Team from "./Team";
import WinesList from "@/components/WinesList";
import { pagesDe } from "@/data/architecture";
import { SEO } from "@/data/seo";
import { SEO_EN } from "@/i18n/en/seo";
import { ALTS_EN } from "@/i18n/en/divers";
import { CODE_LANGUE, alternatives, lienLangue } from "@/lib/langue";
import { langueCourante } from "@/lib/langueServeur";
import { cuveeHref } from "@/lib/wineSlug";
import { getBlocs } from "@/sanity/lib/queries";
import { getContenuSite } from "@/sanity/lib/contenu";
import { stegaClean } from "@sanity/client/stega";
import { getGammes } from "@/lib/wines";
import { SITE_NAME, absolu, filAriane, partage } from "@/lib/site";
import { altPhoto } from "@/data/alts";
import { pagesSansTexte } from "@/lib/pagesVides";

// Titre et description pour Google : ceux saisis dans le studio (Pages › Google), sinon ceux de src/data/seo.ts.
export async function pageMetadata(path: string): Promise<Metadata> {
    const langue = langueCourante();
    const page = pagesDe(langue)[path];
    if (!page) return {};
    const infos = (await getContenuSite()).pages[path];
    const label = stegaClean(infos?.titre) ?? page.label;
    const seo = (langue === "en" ? SEO_EN : SEO)[path] ?? { title: label, description: page.description };
    const title = stegaClean(infos?.seoTitre) || seo.title;
    const description = stegaClean(infos?.seoDescription) || seo.description;
    const image = infos?.photo?.src ?? page.image;
    const vide = (await pagesSansTexte()).has(path);
    return {
        title,
        description,
        // Page encore sans texte : hors de Google jusqu'à ce qu'un texte soit saisi.
        ...(vide && { robots: { index: false, follow: true } }),
        alternates: alternatives(`/${path}`, langue),
        ...partage({
            chemin: `/${path}`,
            titre: `${label} | ${SITE_NAME}`,
            description,
            image,
            alt: langue === "en" ? ALTS_EN[page.image] ?? label : altPhoto(page.image, label),
        }),
    };
}

async function Cuvees() {
    const wines = await getGammes();
    const langue = langueCourante();
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "ItemList",
        inLanguage: CODE_LANGUE[langue],
        itemListElement: wines.map((wine, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
                // « Thing » et non « Product » : Google exige un prix ou des avis pour un produit, et le site n'en montre pas.
                "@type": "Thing",
                additionalType: "https://www.wikidata.org/wiki/Q282",
                name: wine.name,
                url: absolu(lienLangue(cuveeHref(wine), langue)),
                description: String(wine.millesimes[0]?.description || "").split(/\n\s*\n/)[0],
                image: absolu(wine.image || "/images/bouteilles/brouilly.jpg"),
            },
        })),
    };

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiserJsonLd(jsonLd) }} />
            <WinesList wines={wines} />
        </>
    );
}

// Personnes présentées sur la page (blocs dont le titre est un nom, comme Jean Buy sur L'histoire) :
// données pour Google et les assistants IA, avec leur portrait quand il y en a un.
// Chaque personne a sa propre adresse (ancre du bloc, par exemple /le-lieu/histoire#emmanuel-bender).
function personnes(page: { path: string; blocs: { id?: string; title?: string; body?: string; image?: string; nom?: boolean }[] }, langue: "fr" | "en") {
    const adressePage = absolu(lienLangue(`/${page.path}`, langue));
    return page.blocs
        .filter((b) => b.nom && b.title)
        .map((b) => {
            const dates = b.title!.match(/\((\d{4})\s*[–-]\s*(\d{4})\)/);
            // Le sous-titre en gras (« L'apôtre de la reconstitution ») devient une phrase à part.
            const paragraphes = String(b.body || "").split(/\n\s*\n/).map((t) => t.replace(/\*\*/g, "").trim()).filter(Boolean);
            const [accroche, ...suite] = paragraphes;
            const description = [accroche && !/[.!?»]$/.test(accroche) ? `${accroche}.` : accroche, ...suite.slice(0, 2)].filter(Boolean).join(" ");
            const url = b.id ? `${adressePage}#${b.id}` : adressePage;
            return {
                "@context": "https://schema.org",
                "@type": "Person",
                ...(b.id && { "@id": url }),
                name: b.title!.replace(/\s*\(.*\)\s*$/, ""),
                url,
                ...(dates && { birthDate: dates[1], deathDate: dates[2] }),
                description,
                ...(b.id && PERSONNES[b.id]?.[langue]),
                ...(b.id && PERSONNES[b.id]?.commun),
                ...(b.image && { image: absolu(b.image) }),
                mainEntityOfPage: { "@type": "WebPage", "@id": url },
                subjectOf: { "@type": "WebPage", url: adressePage, inLanguage: CODE_LANGUE[langue] },
            };
        });
}

// Faits vérifiables ajoutés aux personnes de L'histoire (textes du domaine, Sénat, Assemblée nationale, Wikipédia).
const ODENAS = { "@type": "Place", name: "Odenas", address: { "@type": "PostalAddress", addressLocality: "Odenas", postalCode: "69460", addressCountry: "FR" } };
const PERSONNES: Record<string, { commun?: Record<string, unknown>; fr: Record<string, unknown>; en: Record<string, unknown> }> = {
    "jean-buy": {
        commun: { homeLocation: ODENAS },
        fr: { jobTitle: "Premier maire d'Odenas (1790)" },
        en: { jobTitle: "First mayor of Odenas (1790)" },
    },
    "emmanuel-bender": {
        commun: { homeLocation: ODENAS, knows: { "@type": "Person", name: "Victor Pulliat" } },
        fr: {
            jobTitle: "Juge de paix à Lyon",
            memberOf: { "@type": "Organization", name: "Société régionale de viticulture de Lyon" },
            knowsAbout: ["Viticulture", "Phylloxéra", "Reconstitution du vignoble du Beaujolais"],
        },
        en: {
            jobTitle: "Justice of the peace in Lyon",
            memberOf: { "@type": "Organization", name: "Société régionale de viticulture de Lyon" },
            knowsAbout: ["Viticulture", "Phylloxera", "Replanting of the Beaujolais vineyards"],
        },
    },
    "emile-bender": {
        commun: {
            homeLocation: ODENAS,
            sameAs: [
                "https://fr.wikipedia.org/wiki/%C3%89mile_Bender",
                "https://en.wikipedia.org/wiki/%C3%89mile_Bender",
                "https://www.senat.fr/senateur-3eme-republique/bender_emile1125r3.html",
            ],
        },
        fr: { jobTitle: "Député puis sénateur du Rhône", knowsAbout: ["Appellations d'origine", "Loi Capus-Bender (1927)"] },
        en: { jobTitle: "Member of parliament then senator for the Rhône", knowsAbout: ["Appellations of origin", "Capus-Bender law (1927)"] },
    },
};

// Contenu propre à certaines pages, affiché après leurs blocs de texte.
const EXTRAS: Record<string, () => JSX.Element | Promise<JSX.Element>> = {
    "les-vins/cuvees": Cuvees,
    "le-lieu/ceux-qui-le-font-vivre": Team,
};

export async function renderPage(path: string) {
    const langue = langueCourante();
    const PAGES = pagesDe(langue);
    const page = PAGES[path];
    if (!page) notFound();

    const [overrides, contenu] = await Promise.all([getBlocs(langue), getContenuSite()]);
    const Extra = EXTRAS[path];
    // Fil d'Ariane pour Google : Accueil › Le Lieu › L'histoire.
    const parent = path.includes("/") ? PAGES[path.split("/")[0]] : undefined;
    const ariane = filAriane([
        ...(parent ? [{ nom: stegaClean(contenu.pages[parent.path]?.titre) ?? parent.label, chemin: `/${parent.path}` }] : []),
        { nom: stegaClean(contenu.pages[path]?.titre) ?? page.label, chemin: `/${path}` },
    ]);
    const gens = personnes(page, langue);

    return (
        <EditorialPage page={page} overrides={overrides}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiserJsonLd(ariane) }} />
            {gens.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiserJsonLd(gens) }} />}
            {Extra && <Extra />}
        </EditorialPage>
    );
}
