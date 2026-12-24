import type { Metadata } from "next";
import FadeIn from "@/components/FadeIn";
import RichText from "@/components/editorial/RichText";
import SousNav from "@/components/editorial/SousNav";
import { PageHero } from "@/components/editorial/EditorialPage";
import { carnetsCarteDe, carnetThemesDe, pagesDe } from "@/data/architecture";
import { surTitreCarnet } from "@/lib/carnets";
import ListeCarnets from "@/components/ListeCarnets";
import { getCarnets } from "@/sanity/lib/queries";
import { getContenuSite } from "@/sanity/lib/contenu";
import { texteDe } from "@/lib/contenu";
import { urlFor } from "@/sanity/lib/image";
import { partage } from "@/lib/site";
import { alternatives } from "@/lib/langue";
import { definirLangue } from "@/lib/langueServeur";
import { UI } from "@/i18n/ui";
import { ALTS_EN } from "@/i18n/en/divers";

type Props = { params: Promise<{ lang: string }> };

// Page rafraîchie toutes les minutes (le filtre par thème se fait dans le navigateur, sans recharger).
export const revalidate = 60;

export async function generateMetadata(props: Props): Promise<Metadata> {
    const params = await props.params;
    const langue = definirLangue(params.lang);
    const CARNETS_CARD = carnetsCarteDe(langue);
    // Tant qu'aucun carnet n'est publié, la page est presque vide : Google ne la montre pas encore.
    const carnets = await getCarnets();
    return {
        title: CARNETS_CARD.label,
        ...(carnets.length === 0 && { robots: { index: false, follow: true } }),
        description: CARNETS_CARD.description,
        alternates: alternatives("/carnets", langue),
        ...partage({ chemin: "/carnets", titre: `${CARNETS_CARD.label} | Domaine de Garanches`, description: CARNETS_CARD.description, image: CARNETS_CARD.image, alt: langue === "en" ? ALTS_EN[CARNETS_CARD.image] : "Le portail du domaine, marqué Garanches" }),
    };
}

export default async function CarnetsPage(props: Props) {
    const params = await props.params;
    const langue = definirLangue(params.lang);
    const ui = UI[langue];
    const CARNETS_CARD = carnetsCarteDe(langue);
    const [carnets, contenu] = await Promise.all([getCarnets(), getContenuSite()]);
    const infos = contenu.pages.carnets;

    return (
        <main className="min-h-screen bg-paper pb-20">
            {/* Même ouverture et même barre que les autres pages du Lieu. */}
            <PageHero image={CARNETS_CARD.image} label={infos?.titre ?? CARNETS_CARD.label} parent={{ path: "le-lieu", label: contenu.pages["le-lieu"]?.titre ?? pagesDe(langue)["le-lieu"].label }} photo={infos?.photo} />
            <SousNav path="le-lieu" current="/carnets" />

            <FadeIn direction="down" className="text-center px-6 pt-10 md:pt-24 mb-10 md:mb-16">
                <h2 className="text-2xl md:text-3xl font-serif text-wine-900 mb-6">{texteDe(contenu, "carnets.intro.titre")}</h2>
                <RichText text={texteDe(contenu, "carnets.intro.texte")} className="max-w-2xl mx-auto text-gray-700 leading-relaxed text-lg" />
            </FadeIn>

            {ui.carnetsEnFrancais && carnets.length > 0 && (
                <p lang={langue} className="text-center text-sm text-gray-700 px-6 -mt-8 mb-10">{ui.carnetsEnFrancais}</p>
            )}

            <ListeCarnets
                carnets={carnets.map((c: any) => ({
                    slug: c.slug,
                    titre: c.titre,
                    extrait: c.extrait,
                    theme: c.theme,
                    surTitre: surTitreCarnet(c, langue),
                    photo: c.image?.asset ? urlFor(c.image).width(900).url() : CARNETS_CARD.image,
                    lqip: c.image?.lqip,
                }))}
                themes={carnetThemesDe(langue)}
                libelleTous={ui.tous}
                libelleThemes={ui.themes}
                vide={ui.carnetsBientot}
            />
        </main>
    );
}
