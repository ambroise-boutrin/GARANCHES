import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Lecture et mise à jour ponctuelles du studio : des pages légales et des infos de visite (route retirée après usage).
export const dynamic = 'force-dynamic';
const EMPREINTE = 'ffdeb22f8ffa510250d77a3275ebb4961acb68e32ee39cccfe37664f832bf197';
function autorise(code: string | null) {
    if (!code) return false;
    const a = createHash('sha256').update(code).digest();
    const b = Buffer.from(EMPREINTE, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
    if (!autorise(request.headers.get('x-code-import'))) return new Response('Non autorisé', { status: 401 });
    const token = process.env.SANITY_API_WRITE_TOKEN;
    if (!token) return Response.json({ erreur: 'SANITY_API_WRITE_TOKEN absent' }, { status: 503 });
    const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: 'raw' });
    const corps = await request.json().catch(() => null);
    if (corps?.patches?.length) {
        const faits: string[] = [];
        for (const p of corps.patches) {
            await client.patch(p.id).set(p.set).commit();
            faits.push(p.id);
        }
        return Response.json({ ok: true, faits });
    }
    const legal = await client.fetch('*[_type == "pageLegale"]');
    const blocs = await client.fetch('*[_type == "bloc" && (cle match "acheter*" || cle match "rencontrons-garanches/deguster-au-domaine*" || cle match "rencontrons-garanches/decouvrir-les-vignes*")]');
    const faq = await client.fetch('*[_type == "faq"]');
    const textes = await client.fetch('*[_type == "textes" || _type == "uiTextes"][0...3]');
    return Response.json({ legal, blocs, faq, textes });
}
