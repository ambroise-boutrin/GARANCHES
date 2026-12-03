import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Import ponctuel des Carnets de Garanches dans le studio (route retirée après usage).
export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const EMPREINTE = '48b3d4254a6c03481d95dfeea3503c7aee15fedd581db8167efce8f533cb5576';
function autorise(code: string | null) {
    if (!code) return false;
    const a = createHash('sha256').update(code).digest();
    const b = Buffer.from(EMPREINTE, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
}

const bloc = (texte: string, i: number) => ({
    _type: 'block', _key: `p${i}`, style: 'normal', markDefs: [],
    children: [{ _type: 'span', _key: `s${i}`, text: texte, marks: [] }],
});

export async function POST(request: Request) {
    if (!autorise(request.headers.get('x-code-import'))) return new Response('Non autorisé', { status: 401 });
    const token = process.env.SANITY_API_WRITE_TOKEN;
    if (!token) return Response.json({ erreur: 'SANITY_API_WRITE_TOKEN absent' }, { status: 503 });
    const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: 'raw' });
    const corps = await request.json().catch(() => null);
    if (!corps?.carnets) {
        const existants = await client.fetch('*[_type == "carnet"]{ _id, titre, numero }');
        return Response.json({ existants });
    }
    const origine = new URL(request.url).origin;
    const faits: string[] = [];
    for (const c of corps.carnets) {
        const _id = `carnet-${c.slug}`;
        let image;
        if (c.photo) {
            const r = await fetch(origine + c.photo);
            if (!r.ok) return Response.json({ erreur: `photo introuvable ${c.photo}`, faits }, { status: 500 });
            const asset = await client.assets.upload('image', Buffer.from(await r.arrayBuffer()), { filename: c.photo.split('/').pop() });
            image = { _type: 'image', asset: { _type: 'reference', _ref: asset._id } };
        }
        await client.createOrReplace({
            _id, _type: 'carnet',
            titre: c.titre,
            slug: { _type: 'slug', current: c.slug },
            ...(c.numero ? { numero: c.numero } : {}),
            date: c.date, theme: c.theme, extrait: c.extrait,
            ...(image ? { image } : {}),
            contenu: c.paragraphes.map(bloc),
            ...(c.signature ? { signature: c.signature } : {}),
        });
        faits.push(_id);
    }
    return Response.json({ ok: true, faits });
}
