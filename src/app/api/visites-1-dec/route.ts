import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Mise à jour ponctuelle du studio : limite d'une vingtaine de personnes remise, visites en anglais (route retirée après usage).
export const dynamic = 'force-dynamic';
const EMPREINTE = '6681b6d43297750d2e259cb61f3b1204bcb79168547cfab83a0dba320d57a5a1';
function autorise(code: string | null) {
    if (!code) return false;
    const a = createHash('sha256').update(code).digest();
    const b = Buffer.from(EMPREINTE, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
}

const DEDANS: [string, string][] = [
    ["privés à Garanches. Parlez-nous de votre groupe.", "privés à Garanches, jusqu'à une vingtaine de personnes."],
    ["dans le Beaujolais. Parlez-nous de votre groupe.", "dans le Beaujolais, jusqu'à une vingtaine de personnes."],
    ["nous accueillons des groupes pour partager", "nous accueillons de petits groupes, jusqu'à une vingtaine de personnes, pour partager"],
    ["pour les groupes. Dites-nous combien vous serez : nous vous répondons par email pour voir ensemble ce qui est possible.", "pour les petits groupes, jusqu'à une vingtaine de personnes."],
    ["du lundi au samedi de 9h à 18h. Une réservation", "du lundi au samedi de 9h à 18h, en français ou en anglais. Une réservation"],
    ["Monday to Saturday from 9 am to 6 pm. Booking", "Monday to Saturday from 9 am to 6 pm, in French or English. Booking"],
];
const EXACT: [string, string][] = [
    ["Selon votre groupe, écrivez-nous", "Jusqu'à une vingtaine"],
    ["Depends on your group, write to us", "Up to about twenty"],
];
const droite = (s: string) => s.replace(/[’]/g, "'").replace(/[  ]/g, ' ');
function corriger(v: any): any {
    if (typeof v === 'string') {
        const n = droite(v);
        for (const [a, b] of EXACT) if (n.trim() === a) return b;
        let out = n, change = false;
        for (const [a, b] of DEDANS) if (out.includes(a) && !out.includes(b)) { out = out.replace(a, b); change = true; }
        return change ? out : v;
    }
    if (Array.isArray(v)) return v.map(corriger);
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k.startsWith('_') ? x : corriger(x)]));
    return v;
}
// Ligne « Langues » ajoutée aux infos pratiques des visites, avant « Accès ».
const VISITES = ['rencontrons-garanches/deguster-au-domaine#', 'rencontrons-garanches/decouvrir-les-vignes#', 'rencontrons-garanches/experiences-privees#'];
function avecLangue(liste: any[] | undefined, label: string, value: string) {
    if (!Array.isArray(liste) || liste.some((l) => /Langue|Language/i.test(l?.label ?? ''))) return liste;
    const i = liste.findIndex((l) => /Accès|Access/i.test(l?.label ?? ''));
    const ligne = { _key: Math.random().toString(36).slice(2, 10), label, value };
    const copie = [...liste];
    copie.splice(i < 0 ? copie.length : i, 0, ligne);
    return copie;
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
        if (doc._type === 'bloc' && VISITES.some((c) => String(doc.cle ?? '').startsWith(c))) {
            const fr = avecLangue(set.pratique ?? doc.pratique, 'Langues', 'Visites en français ou en anglais');
            if (fr && JSON.stringify(fr) !== JSON.stringify(doc.pratique)) set.pratique = fr;
            const en = avecLangue(doc.pratiqueEn, 'Languages', 'Tours in French or English');
            if (en && JSON.stringify(en) !== JSON.stringify(doc.pratiqueEn)) set.pratiqueEn = en;
        }
        if (Object.keys(set).length) {
            changes.push({ _id: doc._id, champs: Object.fromEntries(Object.entries(set).map(([k, n]) => [k, JSON.stringify(n).slice(0, 500)])) });
            if (ecrire) await client.patch(doc._id).set(set).commit();
        }
    }
    return Response.json({ ok: true, ecrit: ecrire, changes });
}
