import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Mise à jour ponctuelle du studio : Événements sur devis, jusqu'à une vingtaine (route retirée après usage).
export const dynamic = 'force-dynamic';
const EMPREINTE = '29b0e794b31587054b7dee8570515d1f36465d780cb89899c7c7903b362bd355';
function autorise(code: string | null) {
    if (!code) return false;
    const a = createHash('sha256').update(code).digest();
    const b = Buffer.from(EMPREINTE, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
}
const VALEURS: Record<string, string> = {
    Personnes: "Jusqu'à une vingtaine",
    Tarifs: 'Sur devis',
    Guests: 'Up to about twenty',
    Rates: 'Quote on request',
};
function corriger(liste: any[] | undefined) {
    if (!Array.isArray(liste)) return liste;
    return liste.map((l) => (VALEURS[l?.label?.trim()] ? { ...l, value: VALEURS[l.label.trim()] } : l));
}

export async function POST(request: Request) {
    if (!autorise(request.headers.get('x-code-import'))) return new Response('Non autorisé', { status: 401 });
    const token = process.env.SANITY_API_WRITE_TOKEN;
    if (!token) return Response.json({ erreur: 'SANITY_API_WRITE_TOKEN absent' }, { status: 503 });
    const ecrire = new URL(request.url).searchParams.get('ecrire') === '1';
    const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: 'raw' });
    const docs = await client.fetch<any[]>('*[_type == "bloc" && cle match "rencontrons-garanches/evenements*"]');
    const changes: any[] = [];
    for (const doc of docs) {
        const set: Record<string, any> = {};
        for (const k of ['pratique', 'pratiqueEn']) {
            const n = corriger(doc[k]);
            if (n && JSON.stringify(n) !== JSON.stringify(doc[k])) set[k] = n;
        }
        changes.push({ _id: doc._id, cle: doc.cle, texte: doc.texte, texteEn: doc.texteEn, avant: { pratique: doc.pratique, pratiqueEn: doc.pratiqueEn }, set });
        if (ecrire && Object.keys(set).length) await client.patch(doc._id).set(set).commit();
    }
    return Response.json({ ok: true, ecrit: ecrire, changes });
}
