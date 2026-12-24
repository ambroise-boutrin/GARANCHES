import { notFound } from "next/navigation";
import { definirLangue } from "@/lib/langueServeur";

// Adresse qui ne correspond à aucune page : la page « introuvable » du site, dans la langue de l'adresse.
// (Sans cela, Next afficherait sa page d'erreur brute pour les adresses sous /contact/…, /cgv/…, etc.)
export default async function Introuvable(props: { params: Promise<{ lang: string }> }) {
    const params = await props.params;
    definirLangue(params.lang);
    notFound();
}
