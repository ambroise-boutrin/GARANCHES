import { createHash, timingSafeEqual } from 'crypto';
import { createClient } from '@sanity/client';
import { apiVersion, dataset, projectId } from '@/sanity/env';

// Mise à jour ponctuelle des textes du studio (corrections du test clients du 1er décembre), route retirée après usage.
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
    ["Les prix de nos produits sont indiqués en Euros toutes taxes comprises (TTC), hors participation aux frais de traitement et d'expédition.",
        "Nos prix ne sont pas affichés sur le site : ils vous sont communiqués sur demande, par email ou par téléphone, en Euros toutes taxes comprises (TTC). Les frais de traitement et d'expédition éventuels vous sont indiqués avant la confirmation de la commande."],
    ["Le Domaine de Garanches se réserve le droit de modifier ses prix à tout moment, mais les produits seront facturés sur la base des tarifs en vigueur au moment de la validation de la commande.",
        "Les produits sont facturés aux tarifs en vigueur au moment où le Domaine de Garanches confirme la commande."],
    ["Toute commande vaut acceptation des prix et descriptions des produits disponibles à la vente.",
        "Vous nous adressez votre demande de commande par le formulaire du site, par email, par téléphone ou au domaine. Nous vous répondons avec les prix, la disponibilité des vins et les frais éventuels, puis nous confirmons la commande avec vous. La commande n'est ferme qu'à cette confirmation."],
    ["Le paiement est exigible immédiatement à la commande. Les règlements peuvent s'effectuer par carte bancaire, chèque ou virement selon les modalités convenues.",
        "Le paiement intervient après la confirmation, avant l'expédition ou au retrait au domaine, par carte bancaire, chèque ou virement."],
    ["Commander les vins de Garanches au domaine ou les trouver chez les cavistes et restaurants.",
        "Commander les vins de Garanches directement au domaine, en retrait ou en livraison."],
    ["Order the wines of Garanches from the estate, or find them at wine shops and restaurants.",
        "Order the wines of Garanches directly from the estate, for collection or delivery."],
    ["partout en France, ou nous la préparons pour un retrait au domaine.",
        "partout en France, ou nous la préparons pour un retrait au domaine. Pour l'étranger, écrivez-nous."],
    ["partout en France, ou vous pouvez venir les chercher au domaine.",
        "partout en France, ou vous pouvez venir les chercher au domaine. Pour l'étranger, écrivez-nous."],
    ["Ils partent directement de notre cave à Odenas, partout en France.",
        "Ils partent directement de notre cave à Odenas, partout en France ; pour l'étranger, écrivez-nous."],
    ["Ce registre, tenu il y a plus d'un siècle, témoigne du soin apporté au suivi des vins de Garanches.",
        "Ce registre témoigne d'un soin ancien, porté à la vie de Garanches."],
];
const EXACT: [string, string][] = [
    ["Acheter / Trouver Garanches", "Commander"],
    ["Trouver Garanches", "Commander nos vins"],
    ["Buy / Find Garanches", "Order"],
    ["Find Garanches", "Order our wines"],
    ["Nos cuvées : Brouilly, Bourgogne blanc", "Brouilly, Beaujolais-Villages et Bourgogne blancs"],
];

const droite = (s: string) => s.replace(/[’]/g, "'").replace(/[  ]/g, ' ');

function corriger(v: any): any {
    if (typeof v === 'string') {
        const n = droite(v);
        for (const [a, b] of EXACT) if (n.trim() === a) return b;
        if (n.includes('étranger')) return v;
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
    return Response.json({ ok: true, ecrit: ecrire, total: docs.length, changes });
}
