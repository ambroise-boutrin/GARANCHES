// Pages préparées à l'avance et remises à jour chaque minute : la navigation est instantanée
// et les textes modifiés dans Sanity apparaissent en moins d'une minute.
import { PAGES } from "@/data/architecture";
import { pageMetadata, renderPage } from "@/components/editorial/renderPage";
import { definirLangue } from "@/lib/langueServeur";

export const revalidate = 60;

type Props = { params: Promise<{ lang: string; porte: string; page: string }> };

export function generateStaticParams() {
    return Object.keys(PAGES)
        .filter((path) => path.split("/").length === 2)
        .map((path) => {
            const [porte, page] = path.split("/");
            return { porte, page };
        });
}

export async function generateMetadata(props: Props) {
    const params = await props.params;
    definirLangue(params.lang);
    return pageMetadata(`${params.porte}/${params.page}`);
}

export default async function SousPage(props: Props) {
    const params = await props.params;
    definirLangue(params.lang);
    return renderPage(`${params.porte}/${params.page}`);
}
