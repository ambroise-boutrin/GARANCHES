import { serialiserJsonLd } from '@/lib/jsonLd';
import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/Lien";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { getCarnet, getCarnets } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import { SITE_NAME, WINERY_ID, absolu, filAriane, partage } from "@/lib/site";
import { contenuInsecable, descriptionCarnet, insecables, numeroCarnet, surTitreCarnet, themeLabel } from "@/lib/carnets";
import { flou } from "@/data/flous";
import { CODE_LANGUE, alternatives, lienLangue } from "@/lib/langue";
import { lienSur } from "@/lib/lienSur";
import { definirLangue } from "@/lib/langueServeur";
import { UI } from "@/i18n/ui";
import PageCards from "@/components/editorial/PageCards";

export const revalidate = 60;

type Props = { params: Promise<{ lang: string; slug: string }> };

// Carnets préparés à l'avance ; un carnet publié ensuite l'est à sa première visite.
export async function generateStaticParams() {
    return (await getCarnets()).map((c: any) => ({ slug: c.slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
    const params = await props.params;
    const langue = definirLangue(params.lang);
    const carnet = await getCarnet(params.slug);
    if (!carnet) return {};
    return {
        title: [numeroCarnet(carnet.numero), carnet.titre].filter(Boolean).join(" · "),
        description: descriptionCarnet(carnet),
        alternates: alternatives(`/carnets/${params.slug}`, langue),
        ...partage({
            chemin: `/carnets/${params.slug}`,
            titre: `${carnet.titre} | ${SITE_NAME}`,
            description: descriptionCarnet(carnet),
            image: carnet.image?.asset ? urlFor(carnet.image).width(1200).height(630).url() : undefined,
            type: "article",
        }),
    };
}

const components: PortableTextComponents = {
    types: {
        image: ({ value }) =>
            value?.asset ? (
                <figure className="my-10">
                    <Image
                        src={urlFor(value).width(1400).url()}
                        alt={value.legende || ""}
                        width={1400}
                        height={900}
                        sizes="(max-width: 768px) 100vw, 720px"
                        className="w-full h-auto"
                    />
                    {value.legende && <figcaption className="text-sm text-gray-700 mt-2 text-center">{value.legende}</figcaption>}
                </figure>
            ) : null,
    },
    marks: {
        link: ({ value, children }) => {
            const href = lienSur(value?.href);
            return href ? <a href={href}>{children}</a> : <>{children}</>;
        },
    },
};

export default async function CarnetPage(props: Props) {
    const params = await props.params;
    const langue = definirLangue(params.lang);
    const ui = UI[langue];
    const [carnet, tous] = await Promise.all([getCarnet(params.slug), getCarnets()]);
    if (!carnet) notFound();
    // Liste du plus récent au plus ancien : le « suivant » est le carnet publié après celui-ci.
    const rang = tous.findIndex((c: any) => c.slug === params.slug);
    const precedent = rang >= 0 ? tous[rang + 1] : undefined;
    const suivant = rang > 0 ? tous[rang - 1] : undefined;
    const photo = carnet.image?.asset ? urlFor(carnet.image).width(1400).url() : undefined;

    return (
        <main className="min-h-screen bg-paper pt-28 md:pt-36">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: serialiserJsonLd([
                        {
                            "@context": "https://schema.org",
                            "@type": "BlogPosting",
                            headline: [numeroCarnet(carnet.numero), carnet.titre].filter(Boolean).join(" · "),
                            description: descriptionCarnet(carnet),
                            ...(themeLabel(carnet.theme) && { articleSection: themeLabel(carnet.theme) }),
                            isPartOf: { "@type": "Blog", name: "Les Carnets de Garanches", url: absolu(lienLangue("/carnets", langue)) },
                            // Les Carnets sont écrits en français, même sur la version anglaise.
                            inLanguage: CODE_LANGUE.fr,
                            url: absolu(lienLangue(`/carnets/${params.slug}`, langue)),
                            mainEntityOfPage: absolu(lienLangue(`/carnets/${params.slug}`, langue)),
                            // Pas de datePublished : la date du studio ne sert qu'à ranger les carnets (dates LinkedIn inconnues).
                            ...(carnet.image?.asset && { image: urlFor(carnet.image).width(1200).url() }),
                            // Les Carnets sont écrits par Isabelle Stagnara, associée gérante du domaine.
                            author: { "@type": "Person", name: "Isabelle Stagnara", jobTitle: "Associée gérante", worksFor: { "@id": WINERY_ID } },
                            publisher: { "@id": WINERY_ID },
                        },
                        filAriane([
                            { nom: ui.carnetsTitre, chemin: "/carnets" },
                            { nom: carnet.titre, chemin: `/carnets/${params.slug}` },
                        ]),
                    ]),
                }}
            />
            <article className="max-w-2xl mx-auto px-5 md:px-6">
                <Link href="/carnets" className="text-red-900 text-base underline underline-offset-4 decoration-1 hover:text-wine-900 transition-colors">
                    {ui.carnetsTitre}
                </Link>
                <p className="text-sm text-red-900 font-bold mt-8 mb-3">{surTitreCarnet(carnet, langue)}</p>
                <h1 lang="fr" className="text-2xl md:text-4xl font-serif text-wine-900 mb-8 md:mb-10 leading-tight">{insecables(carnet.titre)}</h1>
                {ui.carnetsEnFrancais && <p className="-mt-4 mb-8 text-sm text-gray-700">{ui.carnetsEnFrancais}</p>}
                {photo && (
                    // La photo garde ses proportions, ne s'agrandit jamais au-delà de sa taille réelle (pas de photo floue) et ne dépasse pas 560 px de haut.
                    <div className="mb-10 md:mb-12 mx-auto" style={{ maxWidth: Math.min(carnet.largeur ? Math.max(carnet.largeur, 320) : 9999, Math.round(560 * (carnet.ratio || 4 / 3))) }}>
                        <div className="relative w-full bg-stone-100" style={{ aspectRatio: carnet.ratio || 4 / 3 }}>
                            <Image src={photo} alt="" fill priority sizes="(max-width: 768px) 100vw, 672px" className="object-cover" {...flou(photo, carnet.image?.lqip)} />
                        </div>
                    </div>
                )}
                {/* Une phrase par paragraphe, comme Isabelle les écrit : un texte aéré qui se lit bien sur téléphone. */}
                <div lang="fr" className="text-gray-800 text-[17px] md:text-lg leading-relaxed space-y-4">
                    {carnet.contenu && <PortableText value={contenuInsecable(carnet.contenu)!} components={components} />}
                </div>
                {carnet.signature && (
                    <p lang="fr" className="mt-10 pt-6 border-t border-stone-300 font-serif text-xl text-wine-900">{insecables(carnet.signature)}</p>
                )}

                {(precedent || suivant) && (
                    <nav aria-label={ui.carnetsTitre} className="mt-14 grid grid-cols-2 gap-6 border-t border-stone-300 pt-6">
                        <div>
                            {precedent && (
                                <Link href={`/carnets/${precedent.slug}`} className="group block">
                                    <span className="block text-sm text-gray-700 mb-1">{[ui.carnetPrecedent, numeroCarnet(precedent.numero).replace("Carnet ", "")].filter(Boolean).join(" · ")}</span>
                                    <span lang="fr" className="block font-serif text-lg leading-snug text-wine-900 group-hover:text-red-900 transition-colors line-clamp-3">{insecables(precedent.titre)}</span>
                                </Link>
                            )}
                        </div>
                        <div className="text-right">
                            {suivant && (
                                <Link href={`/carnets/${suivant.slug}`} className="group block">
                                    <span className="block text-sm text-gray-700 mb-1">{[ui.carnetSuivant, numeroCarnet(suivant.numero).replace("Carnet ", "")].filter(Boolean).join(" · ")}</span>
                                    <span lang="fr" className="block font-serif text-lg leading-snug text-wine-900 group-hover:text-red-900 transition-colors line-clamp-3">{insecables(suivant.titre)}</span>
                                </Link>
                            )}
                        </div>
                    </nav>
                )}
                <p className="mt-10 text-center">
                    <Link href="/carnets" className="text-red-900 text-base underline underline-offset-4 decoration-1 hover:text-wine-900 transition-colors">{ui.tousLesCarnets}</Link>
                </p>
            </article>

            {/* Un Carnet renvoie vers les autres univers. */}
            <div className="bg-stone-100 mt-16 md:mt-20">
                <PageCards paths={["le-lieu", "les-vins", "rencontrons-garanches"]} />
            </div>
        </main>
    );
}
