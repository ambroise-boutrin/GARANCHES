import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Mise à jour ponctuelle de la politique de confidentialité dans le studio (route retirée après usage).
export const dynamic = 'force-dynamic';
const EMPREINTE = '5c25a295591609acdaf019414a04cdc36653710a6a28cacedbf0e3bfe6ff36ff';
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
    const legal = await client.fetch('*[_type == "pageLegale" && page == "politique-confidentialite"]');
    
    
    
    return Response.json({ legal });
}
