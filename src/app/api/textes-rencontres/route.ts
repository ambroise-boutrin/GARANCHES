import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';
import { PAGES } from '@/data/architecture';
import { PAGES_EN } from '@/i18n/en/architecture';

// Mise à jour ponctuelle du studio : textes « Comment ça se passe ? » (Événements, tables d'hôtes) et degrés par millésime (route retirée après usage).
export const dynamic = 'force-dynamic';
const EMPREINTE = 'f5ef8f88afee9d264a9ef1287482aa264d68b5c8c7d86c60459a2ebbf372ee8e';
function autorise(code: string | null) {
    if (!code) return false;
    const a = createHash('sha256').update(code).digest();
    const b = Buffer.from(EMPREINTE, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
}
const BLOCS = ['rencontrons-garanches/evenements', 'rencontrons-garanches/les-rencontres'];
const DEGRES: Record<string, string> = { '2024': '12 %', '2025': '13 %' };

export async function POST(request: Request) {
    if (!autorise(request.headers.get('x-code-import'))) return new Response('Non autorisé', { status: 401 });
    const token = process.env.SANITY_API_WRITE_TOKEN;
    if (!token) return Response.json({ erreur: 'SANITY_API_WRITE_TOKEN absent' }, { status: 503 });
    const ecrire = new URL(request.url).searchParams.get('ecrire') === '1';
    const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: 'raw' });
    const changes: any[] = [];

    for (const path of BLOCS) {
        const bloc = PAGES[path].blocs.find((b) => b.id === 'comment-ca-se-passe')!;
        const en = PAGES_EN[path].blocs!['comment-ca-se-passe'];
        const cle = `${path}#comment-ca-se-passe`;
        const set = { texte: bloc.body, texteEn: en.body, bouton: bloc.booking!.label, boutonEn: en.bouton };
        const docs = await client.fetch<any[]>('*[_type == "bloc" && cle == $cle]', { cle });
        if (!docs.length) {
            changes.push({ cle, cree: true, set });
            if (ecrire) await client.createIfNotExists({ _id: `bloc-${cle.replace(/[^a-zA-Z0-9-]+/g, '-')}`, _type: 'bloc', cle, ...set });
        }
        for (const doc of docs) {
            changes.push({ _id: doc._id, cle, avant: { texte: doc.texte, texteEn: doc.texteEn, bouton: doc.bouton, boutonEn: doc.boutonEn, pratique: doc.pratique }, set });
            if (ecrire) await client.patch(doc._id).set(set).commit();
        }
    }

    const vins = await client.fetch<any[]>('*[_type == "wine"]{ _id, name, millesime, alcohol }');
    for (const v of vins) {
        const degre = DEGRES[String(v.millesime ?? '').trim()];
        changes.push({ _id: v._id, name: v.name, millesime: v.millesime, avant: v.alcohol, apres: degre ?? v.alcohol });
        if (ecrire && degre && degre !== v.alcohol) await client.patch(v._id).set({ alcohol: degre }).commit();
    }
    return Response.json({ ok: true, ecrit: ecrire, changes });
}
