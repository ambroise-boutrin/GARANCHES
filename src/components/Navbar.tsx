"use client";

import Link from "@/components/Lien";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { GENERIC_PATHS, type Porte } from "@/data/architecture";
import { usePortes, useTelephones, useTexte, useUi } from "@/components/Contenu";
import ChoixLangue from "@/components/ChoixLangue";
import { sansLangue } from "@/lib/langue";
import { estPrincipal, telHref } from "@/data/contacts";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    // Chemin sans /en : les menus comparent les pages de la même façon dans les deux langues.
    const pathname = sansLangue(usePathname() || "/");
    const ui = useUi();
    const isHome = pathname === "/";
    // Menu déroulant refermé après un clic, jusqu'à ce que la souris quitte l'onglet.
    const [menuFerme, setMenuFerme] = useState<string | null>(null);

    // Logique de couleur :
    // - Home : Blanc au début (sur fond sombre) -> Blanc au scroll (sur fond sombre)
    // - Autres : Noir au début (sur fond blanc) -> Blanc au scroll (sur fond sombre)
    // - Mobile Open : Toujours blanc (car l'overlay est sombre)
    // Les pages de l'arborescence ouvrent sur une grande photo sombre, comme l'accueil.
    // Les fiches vin et les Carnets aussi.
    const hasDarkHero = isHome || GENERIC_PATHS.includes(pathname.slice(1)) || pathname.startsWith("/les-vins/cuvees/") || pathname === "/carnets";
    const useDarkText = !hasDarkHero && !scrolled && !isOpen;

    useEffect(() => {
        if (isOpen) {
            document.body.classList.add("overflow-hidden");
        } else {
            document.body.classList.remove("overflow-hidden");
        }
    }, [isOpen]);

    // Détecter le scroll pour changer le fond de la navbar
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        // État juste dès l'arrivée : une page ouverte sur une ancre (/contact#formulaire) est déjà
        // descendue avant que ce code tourne, la barre doit alors être tout de suite opaque.
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [pathname]);

    // Fermer le menu mobile quand on change de page
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    // Les trois portes, puis Contact (les Carnets sont dans le sous-menu Le Lieu).
    const portes = usePortes();
    const commander = useTexte("menu.commander");
    const adresse = useTexte("pied.adresse").replace(/\n/g, ", ").replace(/, France$/, "");
    const telephones = useTelephones();
    const navLinks: { name: string; href: string; children: Porte["children"] }[] = [
        ...portes.map((porte) => ({ name: porte.label, href: porte.path, children: porte.children })),
        { name: ui.contact, href: "/contact", children: [] },
    ];
    // Menu mobile : porte dont on affiche les pages (null = liste des portes).
    const [openPorte, setOpenPorte] = useState<string | null>(null);
    const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
    const openPorteLink = navLinks.find((link) => link.href === openPorte && link.children.length > 0);
    // Le menu se rouvre toujours sur la liste des portes.
    useEffect(() => {
        if (!isOpen) setOpenPorte(null);
    }, [isOpen]);

    return (
        <nav
            className={`fixed w-full z-[100] py-3 md:transition-all md:duration-700 ${scrolled ? "md:bg-stone-900 md:py-3" : "md:bg-gradient-to-b md:from-black/50 md:to-transparent md:py-6"} ${isOpen ? "!h-screen !bg-stone-900" : ""
                }`}
        >
            {/* Sur téléphone, la barre ne change jamais de taille : on fond deux calques (dégradé, puis fond plein)
                et on déplace/réduit le contenu avec transform. Rien ne se recalcule, donc pas de saccade sur iPhone. */}
            <div aria-hidden className={`barre-t md:hidden pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+1.5rem)] bg-gradient-to-b from-black/50 to-transparent ${scrolled || isOpen ? "opacity-0" : "opacity-100"}`} />
            <div aria-hidden className={`barre-t md:hidden pointer-events-none absolute inset-0 bg-stone-900 ${scrolled || isOpen ? "opacity-100" : "opacity-0"}`} />
            <div className={`barre-t relative z-[101] max-w-7xl mx-auto px-6 flex justify-between items-center gap-4 ${scrolled ? "" : "max-md:translate-y-3"}`}>


                <Link href="/" className={`barre-t relative z-[101] flex items-center gap-3 group max-md:origin-left ${scrolled ? "max-md:scale-[0.84]" : ""}`}>
                    <div className={`relative w-[84px] h-11 md:transition-all md:duration-500 ${scrolled ? "md:w-[68px] md:h-9" : ""}`}>
                        <Image
                            src="/images/logo-maison.png"
                            alt={ui.logo}
                            fill
                            // Si useDarkText est vrai, on inverse les couleurs (White -> Black) pour qu'il soit visible sur fond blanc
                            className={`barre-t object-contain md:transition-all md:duration-300 ${useDarkText ? "invert" : ""}`}
                            sizes="84px"
                            priority
                            unoptimized
                        />
                    </div>
                    <span className={`barre-t font-serif tracking-widest uppercase font-bold max-md:text-[16px] md:text-base md:transition-all md:duration-300 ${scrolled ? "md:text-sm" : ""} ${useDarkText ? "text-stone-900" : "text-white"}`}>
                        Garanches
                    </span>
                </Link>


                <div className="hidden lg:flex items-center gap-7">
                    {navLinks.map((link) => (
                        <div key={link.href} className="relative group/menu" onMouseLeave={() => setMenuFerme(null)}>
                            <Link
                                href={link.href}
                                onClick={(e) => { e.currentTarget.blur(); setMenuFerme(link.href); }}
                                className={`text-xs uppercase tracking-[0.15em] font-medium transition-colors duration-300 relative group py-2 ${useDarkText ? "text-stone-900" : "text-white"}
                                    }`}
                            >
                                {link.name}
                                <span className={`absolute -bottom-0 left-0 w-0 h-px transition-all duration-300 group-hover:w-full ${isActive(link.href) ? "w-full" : ""} ${useDarkText ? "bg-stone-900" : "bg-white"}`}></span>
                            </Link>
                            {link.children.length > 0 && (
                                <div className={`absolute -left-5 top-full pt-4 opacity-0 invisible transition-opacity duration-200 ${menuFerme === link.href ? "" : "group-hover/menu:opacity-100 group-hover/menu:visible group-focus-within/menu:opacity-100 group-focus-within/menu:visible"}`}>
                                    <ul className="min-w-[230px] bg-stone-950/95 backdrop-blur-sm py-3">
                                        {link.children.map((child) => {
                                            const active = pathname === child.href;
                                            return (
                                                <li key={child.href}>
                                                    <Link
                                                        href={child.href}
                                                        onClick={(e) => { e.currentTarget.blur(); setMenuFerme(link.href); }}
                                                        className={`block px-5 py-2.5 text-[11px] uppercase tracking-[0.15em] transition-colors ${active ? "text-white" : "text-white/80 hover:text-white"}`}
                                                    >
                                                        {child.label}
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ))}


                    <div className={`flex items-center gap-3 pl-7 border-l ${useDarkText ? "border-stone-300" : "border-white/30"}`}>
                        <Link
                            href="/acheter"
                            // Couleur conditionnelle :
                            // - DarkMode (Page blanche sans scroll) : Texte Noir / Bord Noir
                            // - Scrolled ou Home : Texte Blanc / Bord Blanc (ou style "scrolled" spécifique si besoin)
                            className={`px-6 py-2 border text-xs uppercase tracking-widest font-bold transition-all duration-300 ${useDarkText
                                ? "border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white"
                                : "border-white text-white hover:bg-white hover:text-stone-900"
                                } ${scrolled ? "bg-transparent border-white text-white hover:!bg-white hover:!text-stone-900 hover:!border-white" : ""}`}
                        >
                            {commander}
                        </Link>
                        <ChoixLangue className={`px-2 py-2 text-xs tracking-widest font-bold transition-colors duration-300 ${useDarkText && !scrolled ? "text-stone-900 hover:text-wine-900" : "text-white hover:text-white/70"}`} />
                    </div>
                </div>


                <div className="lg:hidden flex items-center gap-5 z-[101]">



                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label={isOpen ? ui.fermerMenu : ui.ouvrirMenu}
                        aria-expanded={isOpen}
                        className={`barre-t relative h-10 flex items-center gap-3 group ${useDarkText && !isOpen ? "text-stone-900" : "text-white"}`}
                    >
                        {/* Le mot à côté de l'icône, pour qu'on sache que c'est le menu. */}
                        <span className="text-[12px] uppercase tracking-widest font-bold">{isOpen ? ui.fermer : ui.menu}</span>
                        <span className="w-6 h-10 flex flex-col justify-center items-end gap-1.5">
                        <span className={`h-0.5 rounded-full transition-all duration-300 ${useDarkText && !isOpen ? "bg-stone-900" : "bg-white"} ${isOpen ? "w-6 rotate-45 translate-y-2 bg-white" : "w-6"}`} />
                        <span className={`h-0.5 rounded-full transition-all duration-300 ${useDarkText && !isOpen ? "bg-stone-900" : "bg-white"} ${isOpen ? "opacity-0" : "w-4 group-hover:w-6"}`} />
                        <span className={`h-0.5 rounded-full transition-all duration-300 ${useDarkText && !isOpen ? "bg-stone-900" : "bg-white"} ${isOpen ? "w-6 -rotate-45 -translate-y-2 bg-white" : "w-6"}`} />
                        </span>
                    </button>
                </div>
            </div>


            {isOpen && (
                    <div
                        className="fixed top-0 inset-x-0 h-[100dvh] bg-stone-900 z-[100] flex flex-col pt-24 overflow-hidden"
                    >
                        {/* Deux écrans : la liste des portes, puis les pages de la porte choisie. */}
                            {openPorteLink ? (
                                <div
                                    key={openPorteLink.href}
                                    className="flex-1 overflow-y-auto px-6 pb-[calc(env(safe-area-inset-bottom)+6rem)]"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setOpenPorte(null)}
                                        className="flex items-center gap-2 py-3 text-xs uppercase tracking-widest text-white/60"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                                        {ui.menu}
                                    </button>
                                    <Link
                                        href={openPorteLink.href}
                                        onClick={() => setIsOpen(false)}
                                        className="block mt-2 mb-6"
                                    >
                                        <span className="block font-serif text-3xl text-white uppercase tracking-[0.04em]">{openPorteLink.name}</span>
                                        <span className="mt-2 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-white">
                                            {ui.voirLaPage}
                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                        </span>
                                    </Link>
                                    <ul className="border-t border-white/10">
                                        {openPorteLink.children.map((child) => (
                                            <li key={child.href} className="border-b border-white/10">
                                                <Link
                                                    href={child.href}
                                                    onClick={() => setIsOpen(false)}
                                                    className="flex items-center justify-between gap-4 py-4"
                                                >
                                                    <span>
                                                        <span className={`block font-serif text-xl uppercase tracking-[0.04em] ${pathname === child.href ? "text-white underline underline-offset-8 decoration-1" : "text-white/80"}`}>{child.label}</span>
                                                        {child.motsCles && <span className="block mt-1 text-xs text-white/50">{child.motsCles}</span>}
                                                    </span>
                                                    <svg className="w-4 h-4 shrink-0 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ) : (
                                <div
                                    key="portes"
                                    className="flex-1 flex flex-col overflow-y-auto px-6 pb-[calc(env(safe-area-inset-bottom)+6rem)]"
                                >
                                    <ul className="border-t border-white/10">
                                        {navLinks.map((link) => {
                                            const actif = isActive(link.href);
                                            const contenu = (
                                                <>
                                                    <span className={`font-serif text-2xl uppercase tracking-[0.04em] ${actif ? "text-white underline underline-offset-8 decoration-1" : "text-white"}`}>{link.name}</span>
                                                    <svg className="w-5 h-5 shrink-0 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                                </>
                                            );
                                            return (
                                                <li key={link.href} className="border-b border-white/10">
                                                    {link.children.length > 0 ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setOpenPorte(link.href)}
                                                            aria-label={ui.pagesDe(link.name)}
                                                            className="w-full flex items-center justify-between gap-4 py-4 text-left"
                                                        >
                                                            {contenu}
                                                        </button>
                                                    ) : (
                                                        <Link
                                                            href={link.href}
                                                            onClick={() => setIsOpen(false)}
                                                            className="flex items-center justify-between gap-4 py-4"
                                                        >
                                                            {contenu}
                                                        </Link>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                    {/* Sur téléphone, l'autre langue est ici (la barre du haut est déjà pleine). */}
                                    <ChoixLangue long className="self-start mt-6 py-2 text-sm text-white underline underline-offset-4 decoration-1" />
                                    <div className="mt-auto pt-10 space-y-6">
                                        <Link
                                            href="/acheter"
                                            onClick={() => setIsOpen(false)}
                                            className="block w-full py-4 text-center bg-white text-stone-900 uppercase tracking-widest text-xs font-bold"
                                        >
                                            {commander}
                                        </Link>
                                        <div className="text-center text-sm text-white/80 leading-relaxed">
                                            <p>{adresse}</p>
                                            {/* Deux colonnes pour que le bas du menu reste visible au-dessus de la barre de Safari. */}
                                            <div className="mt-2 grid grid-cols-2 gap-x-3 text-white">
                                                {telephones.map((t) => (
                                                    <a key={t.nom + t.numero} href={telHref(t.numero)} className={`py-2 ${estPrincipal(t.nom) ? "font-bold" : ""}`}>{t.nom}<br /><span className="whitespace-nowrap underline underline-offset-4 decoration-1">{t.numero}</span></a>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                    </div>
                )}
        </nav >
    );
}
