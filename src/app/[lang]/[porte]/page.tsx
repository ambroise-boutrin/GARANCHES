// Pages préparées à l'avance et remises à jour chaque minute : la navigation est instantanée
// et les textes modifiés dans Sanity apparaissent en moins d'une minute.
import { PAGES } from "@/data/architecture";
import { pageMetadata, renderPage } from "@/components/editorial/renderPage";
import { definirLangue } from "@/lib/langueServeur";

export const revalidate = 60;

type Props = { params: Promise<{ lang: string; porte: string }> };

export function generateStaticParams() {
    return Object.keys(PAGES).filter((path) => !path.includes("/")).map((porte) => ({ porte }));
}

export async function generateMetadata(props: Props) {
    const params = await props.params;
    definirLangue(params.lang);
    return pageMetadata(params.porte);
}

export default async function PortePage(props: Props) {
    const params = await props.params;
    definirLangue(params.lang);
    return renderPage(params.porte);
}
