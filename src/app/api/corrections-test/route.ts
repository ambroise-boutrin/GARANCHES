import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Corrections ponctuelles dans le studio après le test clients du 9 décembre (route retirée après usage) :
// cépage Chardonnay du Beaujolais-Villages blanc, mots-clés « à table » de la tuile Les cuvées sur l'accueil.
export const dynamic = 'force-dynamic';
const EMPREINTE = '0a8d8291299f39b11e039fe0307337a985ba90e5f6bfff8aa7cfd4f7cc45cb2a';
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
    const compte: Record<string, unknown> = {};

    const vins: any[] = await client.fetch('*[_type == "wine" && (slug.current == "beaujolais-villages-blanc" || name match "Beaujolais-Villages blanc*")]{_id, name, slug, tags}');
    for (const v of vins) {
        const tags: string[] = v.tags ?? [];
        if (!tags.some((t) => t.trim().toLowerCase() === 'chardonnay')) {
            await client.patch(v._id).set({ tags: [...tags, 'Chardonnay'] }).commit();
        }
        compte[v._id] = { avant: tags };
    }

    const zones: any[] = await client.fetch('*[_type == "zone" && zone == "accueil"]{_id, entrees[cle == "accueil.porte.les-vins.2.mots"]{_key, texte, texteEn}}');
    for (const z of zones) {
        for (const e of z.entrees ?? []) {
            const patch: Record<string, string> = {};
            if (typeof e.texte === 'string' && /table/i.test(e.texte)) patch[`entrees[_key=="${e._key}"].texte`] = 'Terroirs • assemblages • millésimes';
            if (typeof e.texteEn === 'string' && /table/i.test(e.texteEn)) patch[`entrees[_key=="${e._key}"].texteEn`] = 'Terroirs • blends • vintages';
            if (Object.keys(patch).length) await client.patch(z._id).set(patch).commit();
            compte[z._id] = { avant: e, modifie: Object.keys(patch).length };
        }
    }
    return Response.json({ ok: true, compte });
}
