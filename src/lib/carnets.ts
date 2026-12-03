import { carnetThemesDe } from "@/data/architecture";
import { CODE_LANGUE, type Langue } from "@/lib/langue";
import { insecables } from "@/lib/typo";

export { insecables };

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

// Même chose dans le texte riche d'un carnet (blocs du studio).
// Texte collé dans le studio : une ligne = un paragraphe, les lignes vides et les lignes de hashtags sont ignorées.
const texteBloc = (b: any) => (b.children || []).map((s: any) => s.text || "").join("").trim();
export function contenuInsecable(contenu: any[] | undefined) {
    return contenu
        ?.flatMap((b: any) => {
            if (b?._type !== "block" || b.children?.length !== 1 || !String(b.children[0].text || "").includes("\n")) return [b];
            return String(b.children[0].text)
                .split("\n")
                .map((ligne: string, i: number) => ({ ...b, _key: `${b._key}-${i}`, children: [{ ...b.children[0], _key: `${b.children[0]._key}-${i}`, text: ligne }] }));
        })
        .filter((b: any) => b?._type !== "block" || (texteBloc(b) !== "" && !/^(#[\p{L}\p{N}_]+\s*)+$/u.test(texteBloc(b))))
        .map((b: any) => (b?._type === "block" ? { ...b, children: b.children?.map((s: any) => ({ ...s, text: insecables(s.text) })) } : b));
}

// Description Google (~155 signes) : l'extrait, complété par les premières phrases du carnet.
export function descriptionCarnet(c: { extrait?: string; contenu?: any[] }) {
    const phrases = (c.contenu || [])
        .filter((b: any) => b?._type === "block")
        .map((b: any) => (b.children || []).map((s: any) => s.text).join("").trim())
        .filter(Boolean);
    let texte = (c.extrait || "").trim();
    for (const p of phrases) {
        if (texte.length >= 120) break;
        if (texte.includes(p)) continue;
        texte = texte ? `${texte} ${p}` : p;
    }
    return texte.length > 160 ? texte.slice(0, 157).replace(/\s+\S*$/, "") + "…" : texte;
}
