import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Lien";
import FadeIn from "@/components/FadeIn";
import RichText from "@/components/editorial/RichText";
import SousNav from "@/components/editorial/SousNav";
import { PageHero } from "@/components/editorial/EditorialPage";
import { carnetsCarteDe, carnetThemesDe, pagesDe } from "@/data/architecture";
import { insecables, surTitreCarnet } from "@/lib/carnets";
import { flou } from "@/data/flous";
import { getCarnets } from "@/sanity/lib/queries";
import { getContenuSite } from "@/sanity/lib/contenu";
import { texteDe } from "@/lib/contenu";
import { urlFor } from "@/sanity/lib/image";
import { partage } from "@/lib/site";
import { alternatives } from "@/lib/langue";
import { definirLangue } from "@/lib/langueServeur";
import { UI } from "@/i18n/ui";
import { ALTS_EN } from "@/i18n/en/divers";

type Props = { params: { lang: string }; searchParams: { theme?: string } };

export async function generateMetadata({ params }: Omit<Props, "searchParams">): Promise<Metadata> {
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

export default async function CarnetsPage({ params, searchParams }: Props) {
    const langue = definirLangue(params.lang);
    const ui = UI[langue];
    const CARNETS_CARD = carnetsCarteDe(langue);
    const [carnets, contenu] = await Promise.all([getCarnets(), getContenuSite()]);
    const infos = contenu.pages.carnets;
    const theme = searchParams.theme;
    const visible = theme ? carnets.filter((c: any) => c.theme === theme) : carnets;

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

            <nav aria-label={ui.themes} className="flex md:flex-wrap md:justify-center gap-2 md:gap-3 px-5 md:px-6 mb-8 md:mb-16 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
                {[{ title: ui.tous, value: "" }, ...carnetThemesDe(langue)].map((t) => (
                    <Link
                        key={t.value}
                        href={t.value ? `/carnets?theme=${t.value}` : "/carnets"}
                        className={`shrink-0 px-4 py-2 text-sm border transition-colors ${
                            (theme || "") === t.value ? "bg-wine-900 text-white border-wine-900" : "border-stone-300 text-gray-800 hover:border-wine-900"
                        }`}
                    >
                        {t.title}
                    </Link>
                ))}
            </nav>

            <div className="max-w-6xl mx-auto px-5 md:px-6">
                {visible.length === 0 ? (
                    <p className="text-center text-gray-600">{ui.carnetsBientot}</p>
                ) : (
                    // Téléphone : une liste compacte (petite photo à gauche) pour parcourir vite les carnets.
                    // Ordinateur : une grille de cartes.
                    <ul className="divide-y divide-stone-200 border-y border-stone-200 md:border-0 md:divide-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-x-10 md:gap-y-14">
                        {visible.map((c: any) => {
                            const src = c.image?.asset ? urlFor(c.image).width(900).url() : CARNETS_CARD.image;
                            return (
                                <li key={c.slug}>
                                    <Link href={`/carnets/${c.slug}`} className="group flex md:block gap-4 py-5 md:py-0">
                                        <div className="relative w-24 h-24 shrink-0 md:w-full md:h-auto md:aspect-[4/3] overflow-hidden bg-stone-100 md:mb-5">
                                            <Image
                                                src={src}
                                                alt=""
                                                fill
                                                sizes="(max-width: 768px) 96px, (max-width: 1024px) 50vw, 33vw"
                                                className="object-cover"
                                                {...flou(src, c.image?.lqip)}
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm text-red-900 font-bold mb-1 md:mb-2">{surTitreCarnet(c, langue)}</p>
                                            <h3 lang="fr" className="text-lg md:text-2xl leading-snug font-serif text-wine-900 mb-1 md:mb-3 group-hover:text-red-900 transition-colors">{insecables(c.titre)}</h3>
                                            {c.extrait && <p lang="fr" className="hidden sm:block text-sm text-gray-800 leading-relaxed line-clamp-2 md:line-clamp-3">{insecables(c.extrait)}</p>}
                                        </div>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </main>
    );
}
