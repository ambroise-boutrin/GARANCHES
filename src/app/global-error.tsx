"use client";

import { useEffect } from "react";
import SecoursAutonome, { STYLE_SECOURS } from "@/components/SecoursAutonome";
import { PANNE } from "@/i18n/panne";

// Dernier recours, si même le menu tombe en panne : une page autonome.
export default function PanneGenerale({ error }: { error: Error }) {
    const langue = typeof window !== "undefined" && /^\/en(\/|$)/.test(window.location.pathname) ? "en" : "fr";
    useEffect(() => { console.error(error); }, [error]);
    return (
        <html lang={langue} style={{ background: "#fafaf9" }}>
            <body style={STYLE_SECOURS}>
                <title>{`${PANNE[langue].titre} | Domaine de Garanches`}</title>
                <SecoursAutonome langue={langue} />
            </body>
        </html>
    );
}
