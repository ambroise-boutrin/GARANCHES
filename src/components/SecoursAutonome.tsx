import { PANNE } from "@/i18n/panne";
import { TELEPHONES, numeroInternational, telHref } from "@/data/contacts";
import type { Langue } from "@/lib/langue";

export const STYLE_SECOURS = { margin: 0, background: "#fafaf9", color: "#1c1917", fontFamily: "system-ui, sans-serif", fontSize: 18, lineHeight: 1.6 };
const LIEN = { color: "#7f1d1d", display: "inline-block", padding: "8px 0" };
const EMAIL = "contact@domainedegaranches.com";

// Message de panne et contacts, sans feuille de style, sans contenu du studio et sans programme :
// « Réessayer » est un simple lien vers la page en cours.
export default function SecoursAutonome({ langue }: { langue: Langue }) {
    const mots = PANNE[langue];
    return (
        <main lang={langue} style={{ maxWidth: 520, margin: "0 auto", padding: "64px 24px" }}>
            <p style={{ margin: 0 }}>Domaine de Garanches</p>
            <h1 style={{ fontFamily: "Georgia, serif", fontSize: 32, lineHeight: 1.15, textTransform: "uppercase" }}>{mots.titre}</h1>
            <p>{mots.texte}</p>
            {TELEPHONES.map((t) => (
                <div key={t.numero}>{t.nom} : <a href={telHref(t.numero)} style={{ ...LIEN, whiteSpace: "nowrap" }}>{langue === "en" ? numeroInternational(t.numero) : t.numero}</a></div>
            ))}
            <a href={`mailto:${EMAIL}`} style={LIEN}>{EMAIL}</a>
            <div>
                <a href="" style={{ display: "inline-block", marginTop: 24, padding: "16px 32px", background: "#1c1917", color: "#fff", textDecoration: "none" }}>{mots.reessayer}</a>
            </div>
        </main>
    );
}
