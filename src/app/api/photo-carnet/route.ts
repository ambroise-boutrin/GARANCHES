import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Remplacement ponctuel d'une photo de carnet dans le studio (route retirée après usage).
export const dynamic = 'force-dynamic';
const EMPREINTE = '48b3d4254a6c03481d95dfeea3503c7aee15fedd581db8167efce8f533cb5576';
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
    const { id, photo } = await request.json();
    const r = await fetch(new URL(request.url).origin + photo);
    if (!r.ok) return Response.json({ erreur: 'photo introuvable' }, { status: 500 });
    const asset = await client.assets.upload('image', Buffer.from(await r.arrayBuffer()), { filename: photo.split('/').pop() });
    await client.patch(id).set({ image: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } } }).commit();
    return Response.json({ ok: true });
}
