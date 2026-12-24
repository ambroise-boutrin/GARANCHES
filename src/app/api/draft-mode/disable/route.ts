import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

// Page où revenir : seulement une page de ce site, jamais une autre adresse.
function pageDuSite(retour: string, base: string): URL {
    const accueil = new URL("/", base);
    try {
        const cible = new URL(retour, base);
        // « //autre-site » deviendrait une adresse extérieure : une seule barre au début.
        if (cible.origin === accueil.origin) return new URL(cible.pathname.replace(/^\/+/, "/") + cible.search + cible.hash, base);
    } catch { }
    return accueil;
}

// Quitte l'aperçu des brouillons et revient sur la page en cours.
export async function GET(request: NextRequest) {
    (await draftMode()).disable();
    return NextResponse.redirect(pageDuSite(request.nextUrl.searchParams.get("retour") || "/", request.url));
}
