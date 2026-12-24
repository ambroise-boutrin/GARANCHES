import Head from "next/head";
import SecoursAutonome, { STYLE_SECOURS } from "@/components/SecoursAutonome";
import { PANNE } from "@/i18n/panne";

// Panne pendant la toute première préparation d'une page : Next.js envoie cette page fixe (sinon « 500 Internal Server Error »).
// La même pour toutes les adresses, donc dans les deux langues. Seule page du dossier « pages » : Next.js la cherche ici.
// Aucun programme envoyé : il redemanderait la page tout seul, en pleine panne, et gênerait « Réessayer ».
// (« amp » est là pour le contrôle des types, qui ne connaît pas le premier réglage.)
export const config = { unstable_runtimeJS: false, amp: false };

export default function Panne500() {
    return (
        <div style={{ ...STYLE_SECOURS, minHeight: "100vh" }}>
            <Head><title>{`${PANNE.fr.titre} | Domaine de Garanches`}</title></Head>
            <style>{"body{margin:0}main+main{padding-top:0!important}"}</style>
            <SecoursAutonome langue="fr" />
            <SecoursAutonome langue="en" />
        </div>
    );
}
