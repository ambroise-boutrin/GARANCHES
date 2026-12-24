import { stegaClean } from '@sanity/client/stega';
import { preparerCliquable, sanityFetch } from './fetch';

// Photo Sanity : la référence, le point d'intérêt choisi dans le studio et un aperçu flou.
const PHOTO = `{ ..., "lqip": asset->metadata.lqip }`;

// Vin épuisé automatiquement quand le stock saisi tombe à 0.
// Prix saisi en euros dans le studio, gardé en centimes dans le site (comme la liste statique et le futur paiement).
export async function getWines() {
    const wines = await sanityFetch<any[]>(`*[_type == "wine" && afficher != false] | order(coalesce(ordre, 100) asc, name asc) {
    _id,
    "id": _id,
    "slug": slug.current,
    name,
    millesime,
    subtitle,
    "price": select(defined(prix) => round(prix * 100), defined(price) => price, null),
    "enVente": enVente != false && (!defined(stock) || stock > 0),
    stock,
    description,
    "image": image.asset->url,
    tags,
    alcohol,
    volume,
    allergens,
    parcelle,
    vinification,
    subtitleEn,
    descriptionEn,
    tagsEn,
    parcelleEn,
    vinificationEn
  }`);
    // Les adresses et liens ne doivent pas porter les marques invisibles de l'aperçu.
    const cliquable = await preparerCliquable();
    return wines.map((w) => ({
        ...w,
        id: stegaClean(w.id),
        slug: stegaClean(w.slug),
        image: stegaClean(w.image),
        cliquerImage: cliquable(w._id, 'wine', 'image'),
    }));
}

export async function getPageContent(page: string) {
    let content: any[] = [];
    try {
        content = await sanityFetch<any[]>(
            `*[_type == "pageContent" && page == $page]{ ..., "videoUrl": video.asset->url }`,
            { page }
        );
    } catch (error) {
        console.error('Sanity: contenu de page indisponible', error);
    }

    // Une entrée par section, pour un accès direct : content.hero, content.philosophy…
    return content.reduce((acc: any, item: any) => {
        acc[stegaClean(item.section)] = {
            title: item.title,
            content: item.content,
            image: item.image,
            videoUrl: stegaClean(item.videoUrl),
        };
        return acc;
    }, {});
}

export type PhotoSanity = { asset?: { _ref: string }; hotspot?: { x: number; y: number }; lqip?: string };
export type BlocOverride = { cliquerImage?: string; titre?: string; texte?: string; image?: PhotoSanity; bouton?: string; pratique?: { label: string; value: string }[] };

// Blocs de texte modifiés dans le studio, indexés par clé « chemin#bloc ».
// En cas d'erreur Sanity, le site affiche les textes par défaut.
// En anglais, ce sont les champs « en anglais » du studio qui remplacent les textes (la photo reste commune).
export async function getBlocs(langue: 'fr' | 'en' = 'fr'): Promise<Record<string, BlocOverride>> {
    try {
        const champs = langue === 'en'
            ? `"titre": titreEn, "texte": texteEn, "bouton": boutonEn, "pratique": pratiqueEn`
            : `titre, texte, bouton, pratique`;
        const blocs = await sanityFetch<any[]>(`*[_type == "bloc" && defined(cle)]{ _id, cle, ${champs}, "image": image${PHOTO} }`);
        const cliquable = await preparerCliquable();
        return Object.fromEntries(blocs.map((b) => [stegaClean(b.cle), { ...b, cliquerImage: cliquable(b._id, 'bloc', 'image') }]));
    } catch (error) {
        console.error('Sanity: blocs indisponibles', error);
        return {};
    }
}

const CARNET_FIELDS = `titre, "slug": slug.current, numero, date, theme, "image": image${PHOTO}, "ratio": image.asset->metadata.dimensions.aspectRatio, "largeur": image.asset->metadata.dimensions.width, extrait`;

const nettoyerCarnet = (c: any) => c && { ...c, slug: stegaClean(c.slug), date: stegaClean(c.date), theme: stegaClean(c.theme), numero: stegaClean(c.numero) };

export async function getCarnets(limit?: number) {
    try {
        const carnets = (await sanityFetch<any[]>(
            `*[_type == "carnet" && defined(slug.current)] | order(date desc, numero desc) { ${CARNET_FIELDS} }`
        )).map(nettoyerCarnet);
        // Les carnets numérotés se rangent toujours par numéro (n°041 publié après n°042 se place quand même sous lui) ;
        // les carnets sans numéro gardent la place que leur donne leur date.
        const numerotes = carnets.filter((c) => typeof c.numero === 'number').sort((a, b) => b.numero - a.numero);
        const ranges = carnets.map((c) => (typeof c.numero === 'number' ? numerotes.shift() : c));
        return limit ? ranges.slice(0, limit) : ranges;
    } catch (error) {
        console.error('Sanity: carnets indisponibles', error);
        return [];
    }
}

export async function getCarnet(slug: string) {
    try {
        return nettoyerCarnet(await sanityFetch(
            `*[_type == "carnet" && slug.current == $slug][0]{ ${CARNET_FIELDS}, contenu, signature }`,
            { slug }
        ));
    } catch (error) {
        console.error('Sanity: carnet indisponible', error);
        return null;
    }
}
