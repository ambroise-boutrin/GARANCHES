"use client";

import { useEffect } from "react";
import { stegaClean } from "@sanity/client/stega";
import Telephones from "@/components/Telephones";
import { useLangue, useTexte } from "@/components/Contenu";
import { PANNE } from "@/i18n/panne";

// Page de secours quand une page tombe en panne : le menu et le pied de page restent en place.
// « Réessayer » recharge la page : une panne venue du serveur ne se répare pas sans la redemander.
export default function Panne({ error }: { error: Error }) {
    const mots = PANNE[useLangue()];
    const email = stegaClean(useTexte("contact.email")).trim();
    useEffect(() => { console.error(error); }, [error]);
    return (
        <main className="bg-stone-50 pt-24 md:pt-32 pb-16">
            <div className="max-w-6xl mx-auto px-6">
                <h1 className="font-serif font-semibold uppercase text-4xl md:text-5xl leading-[1.1] text-stone-900 mb-4">{mots.titre}</h1>
                <p className="text-lg text-stone-800 leading-relaxed mb-8 max-w-md">{mots.texte}</p>
                <Telephones className="w-fit text-lg text-stone-900 mb-2" />
                <a href={`mailto:${email}`} className="inline-block py-2 mb-8 text-lg text-red-900 underline underline-offset-4 decoration-1">{email}</a>
                <button type="button" onClick={() => window.location.reload()} className="block w-full sm:w-auto text-center px-8 py-4 bg-stone-900 text-white text-base hover:bg-stone-700 transition-colors">
                    {mots.reessayer}
                </button>
            </div>
        </main>
    );
}
