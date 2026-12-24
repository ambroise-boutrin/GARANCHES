import PageContact, { metadataContact, type ParamsLangue } from "../PageContact";

// La page Contact ouverte avec un sujet ou un vin (?sujet=…&vin=…) : le formulaire arrive déjà rempli.
// Sans adresse à elle : le visiteur reste sur /contact (aiguillage dans src/middleware.ts).
export const generateMetadata = metadataContact;

type Props = ParamsLangue & { searchParams: Promise<{ sujet?: string; vin?: string }> };

export default async function ContactRempli(props: Props) {
    const { sujet, vin } = await props.searchParams;
    return <PageContact lang={(await props.params).lang} sujet={sujet} vin={vin} />;
}
