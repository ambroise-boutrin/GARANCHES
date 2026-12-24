"use client";

import { useEffect } from "react";
import { PANNE } from "@/i18n/panne";
import { TELEPHONES, numeroInternational, telHref } from "@/data/contacts";

// Dernier recours, si même le menu tombe en panne : une page autonome (ni feuille de style, ni contenu du studio).
export default function PanneGenerale({ error }: { error: Error }) {
    const langue = typeof window !== "undefined" && /^\/en(\/|$)/.test(window.location.pathname) ? "en" : "fr";
    const mots = PANNE[langue];
    const email = "contact@domainedegaranches.com";
    const lien = { color: "#7f1d1d", display: "inline-block", padding: "8px 0" };
    useEffect(() => { console.error(error); }, [error]);
    return (
        <html lang={langue} style={{ background: "#fafaf9" }}>
            <body style={{ margin: 0, background: "#fafaf9", color: "#1c1917", fontFamily: "system-ui, sans-serif", fontSize: 18, lineHeight: 1.6 }}>
                <title>{`${mots.titre} | Domaine de Garanches`}</title>
                <main style={{ maxWidth: 520, margin: "0 auto", padding: "64px 24px" }}>
                    <p style={{ margin: 0 }}>Domaine de Garanches</p>
                    <h1 style={{ fontFamily: "Georgia, serif", fontSize: 32, lineHeight: 1.15, textTransform: "uppercase" }}>{mots.titre}</h1>
                    <p>{mots.texte}</p>
                    {TELEPHONES.map((t) => (
                        <div key={t.numero}>{t.nom} : <a href={telHref(t.numero)} style={{ ...lien, whiteSpace: "nowrap" }}>{langue === "en" ? numeroInternational(t.numero) : t.numero}</a></div>
                    ))}
                    <a href={`mailto:${email}`} style={lien}>{email}</a>
                    <button type="button" onClick={() => window.location.reload()} style={{ display: "block", marginTop: 24, padding: "16px 32px", border: 0, background: "#1c1917", color: "#fff", font: "inherit", cursor: "pointer" }}>
                        {mots.reessayer}
                    </button>
                </main>
            </body>
        </html>
    );
}
