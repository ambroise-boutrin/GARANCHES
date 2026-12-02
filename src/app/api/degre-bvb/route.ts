import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Mise à jour ponctuelle du studio : Beaujolais-Villages blanc 2025 à 12 % (lu sur l'étiquette) (route retirée après usage).
export const dynamic = 'force-dynamic';
const EMPREINTE = 'f5ef8f88afee9d264a9ef1287482aa264d68b5c8c7d86c60459a2ebbf372ee8e';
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
    const docs = await client.fetch<any[]>('*[_type == "wine" && name match "Beaujolais-Villages*"]{ _id, name, millesime, alcohol }');
    for (const d of docs) await client.patch(d._id).set({ alcohol: '12 %' }).commit();
    return Response.json({ ok: true, docs });
}
