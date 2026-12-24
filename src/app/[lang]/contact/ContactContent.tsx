"use client";

import { useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import FadeIn from "@/components/FadeIn";
import FAQ from "@/components/FAQ";
import OpeningStatus from "@/components/OpeningStatus";
import Telephones from "@/components/Telephones";
import { Lignes, usePhoto, useTexte, useUi } from "@/components/Contenu";
import { stegaClean } from "@sanity/client/stega";
import Link from "@/components/Lien";

// Clé publique Web3Forms (faite pour être visible dans la page). Les messages arrivent sur la boîte liée à la clé.
const CLE_ENVOI = process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "4fe54d16-d938-410a-934f-1dcdb35b13f6";

const InteractiveMap = dynamic(() => import("@/components/InteractiveMap"), {
    loading: () => <div className="w-full h-[500px] bg-stone-100 animate-pulse" />,
    ssr: false
});

// Valeurs reçues dans l'adresse (?sujet=…) : toujours en français. Le visiteur voit leur traduction (src/i18n/ui.ts).
const SUJETS = [
    "Les tables d'hôtes",
    "Déguster au domaine",
    "Découvrir les vignes",
    "Expérience privée",
    "Événements",
    "Commande & Expédition",
    "Partenariat Professionnel",
    "Autre demande",
];

export default function ContactContent({ sujet, vin }: { sujet?: string; vin?: string }) {
    const t = useTexte;
    const ui = useUi();
    const EMAIL = stegaClean(t("contact.email")).trim();
    const titre = t("contact.titre");
    const intro = t("contact.intro");
    const coordonnees = t("contact.coordonnees");
    const adresse = t("contact.adresse");
    const horaires = t("contact.horaires");
    const fermeture = t("contact.fermeture");
    const photo = usePhoto("contact.photo");
    const formulaire = t("contact.formulaire");
    const venirTitre = t("contact.venir.titre");
    const venirTexte = t("contact.venir.texte");
    const boutonVin = t("cuvees.bouton");
    const delai = t("contact.delai");
    const allerFormulaire = t("contact.aller-formulaire");
    const [subject, setSubject] = useState(sujet && SUJETS.includes(sujet) ? sujet : SUJETS[SUJETS.length - 1]);
    const [copie, setCopie] = useState(false);
    // Nombre de personnes et date tapés : pour prévenir tout de suite (plus d'une vingtaine, dimanche).
    const [nbPersonnes, setNbPersonnes] = useState(0);
    const [dateChoisie, setDateChoisie] = useState("");
    const copierAdresse = async () => {
        try {
            await navigator.clipboard.writeText(EMAIL);
            setCopie(true);
            setTimeout(() => setCopie(false), 2500);
        } catch { }
    };

    // Envoi direct par Web3Forms (clé publique dans NEXT_PUBLIC_WEB3FORMS_KEY, messages reçus sur la boîte
    // liée à la clé). Sans clé, le message s'ouvre, pré-rempli, dans la messagerie du visiteur.
    const [etat, setEtat] = useState<"pret" | "envoi" | "envoye" | "erreur">("pret");
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const details = [
            data.get("nom"),
            data.get("societe") && `${ui.mailSociete} ${data.get("societe")}`,
            data.get("telephone") && `${ui.mailTel} ${data.get("telephone")}`,
            data.get("date") && `${ui.mailDate} ${data.get("date")}`,
            data.get("personnes") && `${ui.mailPersonnes} ${data.get("personnes")}`,
        ].filter(Boolean);
        const body = `${data.get("message") || ""}\n\n${details.join("\n")}`;
        // Objet du message : le sujet tel que le visiteur l'a lu (en anglais sur la version anglaise).
        const objet = ui.sujets[subject] ?? subject;
        if (!CLE_ENVOI) {
            window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(body)}`;
            return;
        }
        if (data.get("botcheck")) return;
        setEtat("envoi");
        // Réseau faible : sans réponse au bout de 20 secondes, on arrête d'attendre et on le dit au visiteur.
        const attente = new AbortController();
        const minuterie = setTimeout(() => attente.abort(), 20000);
        try {
            const reponse = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                signal: attente.signal,
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({
                    access_key: CLE_ENVOI,
                    subject: `Site Garanches : ${objet}`,
                    from_name: `${data.get("nom") || ""} (site Garanches)`,
                    replyto: data.get("email"),
                    Nom: data.get("nom"),
                    Email: data.get("email"),
                    Téléphone: data.get("telephone") || "",
                    Société: data.get("societe") || "",
                    Sujet: objet,
                    "Date souhaitée": data.get("date") || "",
                    Personnes: data.get("personnes") || "",
                    Message: data.get("message") || "",
                }),
            });
            const resultat = await reponse.json().catch(() => ({}));
            setEtat(reponse.ok && resultat.success !== false ? "envoye" : "erreur");
        } catch {
            setEtat("erreur");
        } finally {
            clearTimeout(minuterie);
        }
    };

    const isBooking = SUJETS.slice(0, 5).includes(subject);
    // Date et nombre de personnes : réservations, et professionnels (agences, groupes).
    const avecDate = isBooking || subject === "Partenariat Professionnel";
    // Nombre de personnes : seulement pour les visites, repas et événements (sans objet pour un professionnel).
    const avecPersonnes = isBooking;
    // Expérience privée et événement : sur devis, on ne « réserve » pas encore (titre « Envoyez-nous un message »).
    const surDevis = subject === "Expérience privée" || subject === "Événements";
    const dimanche = dateChoisie !== "" && new Date(`${dateChoisie}T12:00:00`).getDay() === 0;
    // Pas de date passée : demain au plus tôt (date locale du visiteur).
    const demain = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
    const champ = "w-full bg-white border border-gray-100 p-4 rounded-md focus:outline-none focus:ring-2 focus:ring-wine-100 focus:border-wine-300 transition-all";
    const etiquette = "block text-sm text-gray-700 mb-2 font-bold ml-2";
    // Arrivée depuis le bouton « Demander des bouteilles » d'une cuvée.
    const vinDemande = vin?.slice(0, 80);
    const messageInitial = vinDemande
        ? ui.messageVin(vinDemande)
        : sujet === "Commande & Expédition"
            ? ui.messageCommande
            : undefined;

    return (
        <main className="min-h-screen bg-paper pt-32 pb-20">
            <FadeIn direction="down" className="text-center px-6 mb-16">
                <h1 className="text-4xl md:text-5xl font-serif text-wine-900 mb-6 font-medium">{titre}</h1>
                <p className="max-w-xl mx-auto text-gray-800 text-lg">
                    {intro}
                </p>
                <a href="#formulaire" className="inline-block mt-6 text-base text-red-900 underline underline-offset-4 decoration-1">{allerFormulaire}</a>
            </FadeIn>

            <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-start">
                <FadeIn direction="right" delay={0.2} className="min-w-0">
                    <div className="bg-white p-6 md:p-10 border border-gray-100 relative overflow-hidden group">
                        <h2 className="text-3xl font-serif text-wine-900 mb-10 relative z-10">{coordonnees}</h2>

                        <div className="space-y-10 relative z-10">
                            <div className="flex gap-4">
                                <div className="w-6 shrink-0 pt-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-wine-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <span className="text-red-900 text-sm font-bold block mb-1">{ui.adresse}</span>
                                    <p className="text-gray-700 leading-relaxed font-medium">
                                        <Lignes texte={adresse} />
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-6 shrink-0 pt-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-wine-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                </div>
                                <div>
                                    <span className="text-red-900 text-sm font-bold block mb-1">{ui.telephone}</span>
                                    <Telephones className="w-fit text-gray-800 leading-relaxed" lien="font-medium text-gray-900 hover:text-wine-700 transition-colors" />
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <div className="w-6 shrink-0 pt-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-wine-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <span className="text-red-900 text-sm font-bold block mb-1">{ui.horaires}</span>
                                    <p className="text-gray-700 leading-relaxed">
                                        <Lignes texte={horaires} /><br />
                                        <span className="text-sm text-gray-700">{fermeture}</span>
                                    </p>
                                </div>
                            </div>

                            <div className="mt-8 h-48 w-full relative overflow-hidden group-hover:shadow-lg transition-all" data-sanity={photo.cliquer}>
                                <Image
                                    src={photo.src}
                                    fill
                                    sizes="(min-width: 768px) 45vw, 100vw"
                                    style={{ objectPosition: photo.position }}
                                    alt={ui.altContact}
                                    className="object-cover opacity-90"
                                />
                            </div>
                        </div>
                    </div>
                </FadeIn>

                <FadeIn direction="left" delay={0.4} className="min-w-0">
                    <div id="formulaire" className="scroll-mt-36 bg-stone-50 p-6 md:p-10 border border-stone-200">
                        <h2 className="text-2xl md:text-3xl font-serif text-wine-900 mb-8">{surDevis ? formulaire : isBooking ? ui.reserver : vinDemande ? boutonVin : formulaire}</h2>

                        {etat === "envoye" ? (
                            <div className="py-10 text-center" role="status">
                                <p className="text-2xl font-serif text-wine-900 mb-4">{ui.envoiReussiTitre}</p>
                                <p className="text-gray-700 mb-8">{ui.envoiReussiTexte}</p>
                                <button type="button" onClick={() => setEtat("pret")} className="min-h-11 px-6 border border-stone-300 text-gray-800 hover:border-wine-700 transition-colors">
                                    {ui.envoiNouveau}
                                </button>
                            </div>
                        ) : (
                        <form key={`${sujet}-${vin}`} className="space-y-6" onSubmit={handleSubmit}>
                            <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="f-nom" className={etiquette}>{ui.nom}</label>
                                    <input id="f-nom" type="text" name="nom" required autoComplete="name" className={champ} placeholder={ui.votreNom} />
                                </div>
                                <div>
                                    <label htmlFor="f-email" className={etiquette}>{ui.email}</label>
                                    <input id="f-email" type="email" name="email" required autoComplete="email" className={champ} placeholder={ui.votreEmail} />
                                </div>
                                <div>
                                    <label htmlFor="f-telephone" className={etiquette}>{ui.telephoneFacultatif}</label>
                                    <input id="f-telephone" type="tel" name="telephone" autoComplete="tel" className={champ} />
                                </div>
                                <div>
                                    <label htmlFor="f-societe" className={etiquette}>{ui.societe}</label>
                                    <input id="f-societe" type="text" name="societe" autoComplete="organization" className={champ} />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="f-sujet" className={etiquette}>{ui.sujet}</label>
                                <div className="relative">
                                    <select id="f-sujet" value={subject} onChange={(e) => setSubject(e.target.value)} className={`${champ} text-gray-700 appearance-none cursor-pointer`}>
                                        {SUJETS.map((s) => (
                                            <option key={s} value={s}>{ui.sujets[s] ?? s}</option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                                        <svg className="h-4 w-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            {avecDate && (
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label htmlFor="f-date" className={etiquette}>{ui.dateSouhaitee}</label>
                                        <input id="f-date" type="date" name="date" min={demain} onChange={(e) => {
                                            setDateChoisie(e.target.value);
                                            // Le dimanche (domaine fermé) ne peut pas être envoyé.
                                            const estDimanche = e.target.value !== "" && new Date(`${e.target.value}T12:00:00`).getDay() === 0;
                                            e.target.setCustomValidity(estDimanche ? ui.fermeDimanche : "");
                                        }} className={`block min-w-0 ${champ}`} />
                                    </div>
                                    {avecPersonnes && (
                                        <div>
                                            <label htmlFor="f-personnes" className={etiquette}>{ui.personnes}</label>
                                            <input id="f-personnes" type="number" name="personnes" min={1} inputMode="numeric" onChange={(e) => setNbPersonnes(Number(e.target.value) || 0)} className={champ} />
                                        </div>
                                    )}
                                </div>
                            )}
                            {avecDate && dimanche && <p className="-mt-3 ml-2 text-sm text-red-900" role="status">{ui.fermeDimanche}</p>}
                            {avecPersonnes && nbPersonnes > 20 && <p className="-mt-3 ml-2 text-sm text-red-900" role="status">{ui.auDela20}</p>}

                            <div>
                                <label htmlFor="f-message" className={etiquette}>{ui.message}</label>
                                <textarea id="f-message" name="message" rows={vinDemande ? 8 : 5} defaultValue={messageInitial} className="w-full bg-white border border-gray-100 p-4 rounded-md focus:outline-none focus:ring-2 focus:ring-wine-100 focus:border-wine-300 transition-all resize-none" placeholder={ui.commentAider}></textarea>
                            </div>

                            <button type="submit" disabled={etat === "envoi"} className="w-full bg-wine-900 text-white py-4 text-base font-medium hover:bg-wine-800 transition-colors disabled:opacity-70">
                                {etat === "envoi" ? ui.envoiEnCours : isBooking ? ui.envoyerDemande : ui.envoyerMessage}
                            </button>

                            {etat === "erreur" && (
                                <p className="text-sm text-red-900 text-center mt-4" role="alert">
                                    {ui.envoiErreur} <a href={`mailto:${EMAIL}`} className="whitespace-nowrap underline underline-offset-4 decoration-1">{EMAIL}</a>.
                                </p>
                            )}
                            <p className="text-sm text-gray-700 text-center mt-4">
                                {CLE_ENVOI ? ui.envoiDirect : <>{ui.messagerieOuvre} <span className="whitespace-nowrap">{EMAIL}</span>.</>} {delai}
                            </p>
                            <div className="text-sm text-gray-700 text-center">
                                {CLE_ENVOI ? ui.prefereEmail : ui.pasDeMessagerie}{" "}
                                <a href={`mailto:${EMAIL}`} className="block whitespace-nowrap underline underline-offset-4 decoration-1 text-red-900">{EMAIL}</a>
                                <button type="button" onClick={copierAdresse} className="block mx-auto mt-2 min-h-11 px-4 border border-stone-300 text-gray-800 hover:border-wine-700 transition-colors" aria-live="polite">
                                    {copie ? ui.adresseCopiee : ui.copierAdresse}
                                </button>
                            </div>
                            <p className="text-xs text-gray-600 text-center mt-6">
                                {ui.mentionDonnees}{" "}
                                <Link href="/politique-confidentialite" className="underline underline-offset-2">{ui.voirConfidentialite}</Link>.
                            </p>
                        </form>
                        )}
                    </div>
                </FadeIn>
            </div>

            <section className="max-w-6xl mx-auto px-6 mt-24 grid md:grid-cols-2 gap-12 items-center">
                <FadeIn direction="right">
                    <h2 className="text-3xl md:text-4xl font-serif text-wine-900 mb-6">{venirTitre}</h2>
                    <p className="text-gray-700 leading-relaxed text-lg mb-6">
                        {venirTexte}
                    </p>
                    <OpeningStatus />
                </FadeIn>
                <FadeIn direction="left" delay={0.2}>
                    <InteractiveMap />
                </FadeIn>
            </section>

            <FAQ />
        </main >
    );
}
