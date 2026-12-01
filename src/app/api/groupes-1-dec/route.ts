import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Mise à jour ponctuelle des textes du studio (limite de groupe retirée, 1er décembre), route retirée après usage.
export const dynamic = 'force-dynamic';
const EMPREINTE = '6681b6d43297750d2e259cb61f3b1204bcb79168547cfab83a0dba320d57a5a1';
function autorise(code: string | null) {
    if (!code) return false;
    const a = createHash('sha256').update(code).digest();
    const b = Buffer.from(EMPREINTE, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
}

// Remplacements dans n'importe quel texte (une phrase entière), puis valeurs exactes.
const DEDANS: [string, string][] = [
    ["privés à Garanches, jusqu'à une vingtaine de personnes.", "privés à Garanches. Parlez-nous de votre groupe."],
    ["dans le Beaujolais, jusqu'à une vingtaine de personnes.", "dans le Beaujolais. Parlez-nous de votre groupe."],
    ["nous accueillons de petits groupes, jusqu'à une vingtaine de personnes, pour partager", "nous accueillons des groupes pour partager"],
    ["pour les petits groupes, jusqu'à une vingtaine de personnes.", "pour les groupes. Dites-nous combien vous serez : nous vous répondons par email pour voir ensemble ce qui est possible."],
    ["private moments at Garanches, for up to about twenty people.", "private moments at Garanches. Tell us about your group."],
    ["in the Beaujolais, for up to about twenty people.", "in the Beaujolais. Tell us about your group."],
    ["we welcome small groups of up to about twenty people to share", "we welcome groups to share"],
    ["for small groups of up to about twenty people.", "for groups. Tell us how many you will be: we reply by email to see together what is possible."],
];
const EXACT: [string, string][] = [
    ["Jusqu'à une vingtaine", "Selon votre groupe, écrivez-nous"],
    ["Up to about twenty", "Depends on your group, write to us"],
];

const droite = (s: string) => s.replace(/[’]/g, "'").replace(/[  ]/g, ' ');

function corriger(v: any): any {
    if (typeof v === 'string') {
        const n = droite(v);
        for (const [a, b] of EXACT) if (n.trim() === a) return b;
        let out = n, change = false;
        for (const [a, b] of DEDANS) if (out.includes(a)) { out = out.replace(a, b); change = true; }
        return change ? out : v;
    }
    if (Array.isArray(v)) return v.map(corriger);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k.startsWith('_') ? x : corriger(x)]));
    return v;
}

export async function POST(request: Request) {
    if (!autorise(request.headers.get('x-code-import'))) return new Response('Non autorisé', { status: 401 });
    const token = process.env.SANITY_API_WRITE_TOKEN;
    if (!token) return Response.json({ erreur: 'SANITY_API_WRITE_TOKEN absent' }, { status: 503 });
    const ecrire = new URL(request.url).searchParams.get('ecrire') === '1';
    const client = createClient({ projectId, dataset, apiVersion, token, useCdn: false, perspective: 'raw' });
    const docs = await client.fetch<any[]>('*[!(_type match "sanity.*") && !(_type in ["wine", "carnet"])]');
    const changes: any[] = [];
    for (const doc of docs) {
        const set: Record<string, any> = {};
        for (const [k, v] of Object.entries(doc)) {
            if (k.startsWith('_')) continue;
            const n = corriger(v);
            if (JSON.stringify(n) !== JSON.stringify(v)) set[k] = n;
        }
        if (Object.keys(set).length) {
            changes.push({ _id: doc._id, _type: doc._type, cle: doc.cle ?? doc.slug?.current ?? doc.path, champs: Object.fromEntries(Object.entries(set).map(([k, n]) => [k, { avant: JSON.stringify(doc[k]).slice(0, 400), apres: JSON.stringify(n).slice(0, 400) }])) });
            if (ecrire) await client.patch(doc._id).set(set).commit();
        }
    }
    const restants = docs.filter((d) => /vingtaine|about twenty/i.test(JSON.stringify(corriger(d)))).map((d) => d._id);
    return Response.json({ ok: true, ecrit: ecrire, total: docs.length, changes, restants });
}
