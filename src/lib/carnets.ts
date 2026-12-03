import { carnetThemesDe } from "@/data/architecture";
import { CODE_LANGUE, type Langue } from "@/lib/langue";

export function formatDate(date?: string, langue: Langue = "fr") {
    return date ? new Date(date).toLocaleDateString(CODE_LANGUE[langue], { day: "numeric", month: "long", year: "numeric" }) : "";
}

export function themeLabel(theme?: string, langue: Langue = "fr") {
    return carnetThemesDe(langue).find((t) => t.value === theme)?.title;
}

// « Carnet n°040 » ; sans numéro, on retombe sur la date (carnets ajoutés plus tard dans le studio).
export function numeroCarnet(numero?: number | null) {
    return typeof numero === "number" ? `Carnet n°${String(numero).padStart(3, "0")}` : "";
}

export function surTitreCarnet(c: { numero?: number | null; theme?: string; date?: string }, langue: Langue = "fr") {
    const premier = numeroCarnet(c.numero) || formatDate(c.date, langue);
    return [premier, themeLabel(c.theme, langue)].filter(Boolean).join(" · ");
}

// Typographie française : espace insécable avant ? ! : ; » et après «, pour qu'un « ? » ne parte jamais seul à la ligne.
export function insecables<T>(texte: T): T {
    if (typeof texte !== "string") return texte;
    return texte.replace(/ ([?!:;»])/g, " $1").replace(/« /g, "« ") as T;
}

// Même chose dans le texte riche d'un carnet (blocs du studio).
export function contenuInsecable(contenu: any[] | undefined) {
    return contenu?.map((b) => (b?._type === "block" ? { ...b, children: b.children?.map((s: any) => ({ ...s, text: insecables(s.text) })) } : b));
}
