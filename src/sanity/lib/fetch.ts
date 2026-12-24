import { draftMode, headers } from 'next/headers';
import type { QueryParams } from '@sanity/client';
import { createDataAttribute } from '@sanity/visual-editing/create-data-attribute';
import { client } from './client';
import { dataset, projectId, readToken, studioUrl } from '../env';

// Aperçu du studio actif ? (faux hors requête, par exemple pendant la construction du site)
export async function apercu(): Promise<boolean> {
    try {
        return (await draftMode()).isEnabled;
    } catch {
        return false;
    }
}

// Lecture Sanity pour le site.
// - Visiteur : contenu publié, remis à jour au plus toutes les 60 secondes.
// - Mode visuel du studio : brouillons compris, sans cache, avec les marques qui rendent les textes cliquables.
export async function sanityFetch<T = any>(query: string, params: QueryParams = {}): Promise<T> {
    if ((await apercu()) && readToken) {
        return client.fetch<T>(query, params, {
            token: readToken,
            perspective: 'previewDrafts',
            stega: true,
            useCdn: false,
            cache: 'no-store',
        });
    }
    return client.fetch<T>(query, params, { perspective: 'published', next: { revalidate: 60 } });
}

// Sanity ne répond pas : quel contenu montrer ?
// - Pages déjà en ligne : on laisse remonter l'erreur. Next garde alors la dernière bonne version de la page,
//   au lieu de la remplacer par les textes de secours du code (ou par une page vide que Google retirerait).
// - Construction du site et aperçu du studio : le contenu de secours, pour ne jamais bloquer une mise en ligne.
export async function secoursSiPanne<T>(quoi: string, erreur: unknown, secours: T): Promise<T> {
    console.error(`Sanity : ${quoi} indisponible`, erreur);
    if (process.env.NEXT_PHASE === 'phase-production-build' || (await apercu())) return secours;
    throw erreur;
}

// Page fabriquée à chaque visite, comme le formulaire déjà rempli (/contact?vin=…) ? Next n'en garde aucune version.
// À n'appeler qu'en cas de panne : pendant la préparation d'une page gardée, la lecture des en-têtes est refusée.
export async function pageFaiteALaVisite(): Promise<boolean> {
    try {
        await headers();
        return true;
    } catch {
        return false;
    }
}

// Attribut qui rend un élément (une photo surtout) cliquable dans le mode visuel du studio.
// Rien hors aperçu : le site public reste inchangé.
export async function preparerCliquable() {
    const actif = await apercu();
    return (id: string | undefined, type: string, path: string): string | undefined => {
        if (!id || !actif) return undefined;
        return createDataAttribute({ projectId, dataset, baseUrl: studioUrl, id, type, path }).toString();
    };
}
