"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "@/components/Lien";
import { flou } from "@/data/flous";
import { insecables } from "@/lib/typo";

export type CarteCarnet = { slug: string; titre: string; extrait?: string; theme?: string; surTitre: string; photo: string; lqip?: string };
type Props = { carnets: CarteCarnet[]; themes: { title: string; value: string }[]; libelleTous: string; libelleThemes: string; vide: string };

// Filtre par thème instantané : tout est déjà dans la page, on n'affiche que les carnets du thème choisi.
// L'adresse garde ?theme=… pour pouvoir partager un thème, sans recharger la page.
export default function ListeCarnets({ carnets, themes, libelleTous, libelleThemes, vide }: Props) {
    const [theme, setTheme] = useState("");
    useEffect(() => {
        const t = new URLSearchParams(window.location.search).get("theme") || "";
        if (t) setTheme(t);
    }, []);
    const choisir = (t: string) => {
        setTheme(t);
        const url = new URL(window.location.href);
        if (t) url.searchParams.set("theme", t); else url.searchParams.delete("theme");
        window.history.replaceState(null, "", url.toString());
    };
    const visible = theme ? carnets.filter((c) => c.theme === theme) : carnets;

    return (
        <>
            <nav aria-label={libelleThemes} className="flex md:flex-wrap md:justify-center gap-2 md:gap-3 px-5 md:px-6 mb-8 md:mb-16 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
                {[{ title: libelleTous, value: "" }, ...themes].map((t) => (
                    <button
                        key={t.value}
                        type="button"
                        onClick={() => choisir(t.value)}
                        aria-pressed={theme === t.value}
                        className={`shrink-0 px-4 py-2 text-sm border transition-colors ${
                            theme === t.value ? "bg-wine-900 text-white border-wine-900" : "border-stone-300 text-gray-800 hover:border-wine-900"
                        }`}
                    >
                        {t.title}
                    </button>
                ))}
            </nav>

            <div className="max-w-6xl mx-auto px-5 md:px-6">
                {visible.length === 0 ? (
                    <p className="text-center text-gray-600">{vide}</p>
                ) : (
                    // Téléphone : une liste compacte (petite photo à gauche) pour parcourir vite les carnets.
                    // Ordinateur : une grille de cartes.
                    <ul className="divide-y divide-stone-200 border-y border-stone-200 md:border-0 md:divide-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-x-10 md:gap-y-14">
                        {visible.map((c) => (
                            <li key={c.slug}>
                                <Link href={`/carnets/${c.slug}`} className="group flex md:block gap-4 py-5 md:py-0">
                                    <div className="relative w-24 h-24 shrink-0 md:w-full md:h-auto md:aspect-[4/3] overflow-hidden bg-stone-100 md:mb-5">
                                        <Image src={c.photo} alt="" fill sizes="(max-width: 768px) 96px, (max-width: 1024px) 50vw, 33vw" className="object-cover" {...flou(c.photo, c.lqip)} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm text-red-900 font-bold mb-1 md:mb-2">{c.surTitre}</p>
                                        <h3 lang="fr" className="text-lg md:text-2xl leading-snug font-serif text-wine-900 mb-1 md:mb-3 group-hover:text-red-900 transition-colors">{insecables(c.titre)}</h3>
                                        {c.extrait && <p lang="fr" className="hidden sm:block text-sm text-gray-800 leading-relaxed line-clamp-2 md:line-clamp-3">{insecables(c.extrait)}</p>}
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
