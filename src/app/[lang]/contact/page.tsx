import PageContact, { metadataContact, type ParamsLangue } from "./PageContact";

// Préparée à l'avance et remise à jour chaque minute : la page des demandes s'ouvre tout de suite.
// Les liens déjà remplis (?sujet=… ou ?vin=…) passent par demande/page.tsx (aiguillage dans src/middleware.ts).
export const revalidate = 60;
export const generateMetadata = metadataContact;

export default async function ContactPage(props: ParamsLangue) {
    return <PageContact lang={(await props.params).lang} />;
}
