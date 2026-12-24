import { serialiserJsonLd } from '@/lib/jsonLd';
import type { Metadata } from "next";
import ContactContent from "./ContactContent";
import { FAQS } from "@/data/faq";
import { getContenuSite } from "@/sanity/lib/contenu";
import { stegaClean } from "@sanity/client/stega";
import { WINERY_ID, filAriane, partage } from "@/lib/site";
import { alternatives } from "@/lib/langue";
import { definirLangue } from "@/lib/langueServeur";
import { SEO_AUTRES_EN } from "@/i18n/en/seo";
import { FAQS_EN } from "@/i18n/en/divers";

export type ParamsLangue = { params: Promise<{ lang: string }> };

// Titre et description pour Google : studio (Pages › Contact › Google), sinon ceux-ci.
export async function metadataContact(props: ParamsLangue): Promise<Metadata> {
    const params = await props.params;
    const langue = definirLangue(params.lang);
    const en = langue === "en";
    const infos = (await getContenuSite()).pages.contact;
    const seoDescription = stegaClean(infos?.seoDescription);
    const description = seoDescription || (en ? SEO_AUTRES_EN.contact.description : "Domaine de Garanches, 345 chemin de Garanches, 69460 Odenas, au pied du Mont Brouilly. Ouvert du lundi au samedi de 9h à 18h. Tél. 06 61 73 56 67.");
    return {
        title: stegaClean(infos?.seoTitre) || (en ? SEO_AUTRES_EN.contact.title : "Contact et accès au domaine, Odenas"),
        description,
        alternates: alternatives("/contact", langue),
        ...partage({
            chemin: "/contact",
            titre: en ? SEO_AUTRES_EN.contact.partageTitre : "Contact et accès | Domaine de Garanches",
            description: seoDescription || (en ? SEO_AUTRES_EN.contact.partageDescription : "345 chemin de Garanches, 69460 Odenas, au pied du Mont Brouilly. Ouvert du lundi au samedi de 9h à 18h."),
        }),
    };
}

// La page Contact, commune à ses deux versions : préparée à l'avance (page.tsx) et déjà remplie (demande/page.tsx).
export default async function PageContact({ lang, sujet, vin }: { lang: string; sujet?: string; vin?: string }) {
    const langue = definirLangue(lang);
    const faq = (await getContenuSite()).faq ?? (langue === "en" ? FAQS_EN : FAQS).map((f) => ({ question: f.question, reponse: f.answer }));
    const jsonLd = [
        {
            "@context": "https://schema.org",
            "@type": "ContactPage",
            about: { "@id": WINERY_ID },
        },
        {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({
                "@type": "Question",
                name: stegaClean(f.question),
                acceptedAnswer: { "@type": "Answer", text: stegaClean(f.reponse) },
            })),
        },
        filAriane([{ nom: "Contact", chemin: "/contact" }], langue),
    ];
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serialiserJsonLd(jsonLd) }} />
            <ContactContent sujet={sujet} vin={vin} />
        </>
    );
}
