import { CARNET_THEMES } from '../../data/architecture';

export default {
    name: 'carnet',
    title: 'Carnet',
    type: 'document',
    // Nouveau carnet : le numéro suivant et la date du jour sont déjà remplis.
    initialValue: async ({ getClient }: any) => {
        const dernier = await getClient({ apiVersion: '2024-01-01' }).fetch('*[_type == "carnet" && defined(numero)] | order(numero desc)[0].numero');
        return { numero: typeof dernier === 'number' ? dernier + 1 : undefined, date: new Date().toISOString().slice(0, 10) };
    },
    fields: [
        {
            name: 'titre',
            title: 'Titre',
            description: 'Le titre du carnet, sans « Carnet n°… » (le numéro s’affiche tout seul au-dessus).',
            type: 'string',
            validation: (Rule: any) => Rule.required(),
        },
        {
            name: 'slug',
            title: 'Adresse de la page',
            type: 'slug',
            description: 'Cliquer sur « Generate » après avoir écrit le titre.',
            options: { source: 'titre', maxLength: 80 },
            validation: (Rule: any) => Rule.required(),
        },
        {
            name: 'numero',
            title: 'Numéro du carnet',
            description: 'Rempli tout seul avec le numéro suivant. Affiché « Carnet n°041 ». Laisser vide pour un carnet sans numéro.',
            type: 'number',
            validation: (Rule: any) => Rule.integer().min(1).custom(async (numero: number | undefined, { document, getClient }: any) => {
                if (!numero) return true;
                const id = String(document._id).replace(/^drafts\./, '');
                const deja = await getClient({ apiVersion: '2024-01-01' }).fetch('*[_type == "carnet" && numero == $numero && !(_id in [$id, "drafts." + $id])][0].titre', { numero, id });
                return deja ? `Le numéro ${numero} est déjà pris par « ${deja} ».` : true;
            }),
        },
        {
            name: 'date',
            title: 'Date',
            description: 'Remplie toute seule avec la date du jour. Sert seulement à ranger les carnets (le plus récent en premier) ; elle n’est pas affichée sur le site.',
            type: 'date',
            validation: (Rule: any) => Rule.required(),
        },
        {
            name: 'theme',
            title: 'Thème',
            description: 'Sert au filtre par thème sur la page des Carnets.',
            type: 'string',
            options: { list: CARNET_THEMES },
            validation: (Rule: any) => Rule.required().warning('Sans thème, le carnet n’apparaît que dans « Tous ».'),
        },
        {
            name: 'image',
            title: 'Image principale',
            description: 'Montrée en vignette dans la liste, en haut du carnet et quand on le partage. Une photo du domaine, des vignes ou de la cave, au moins 1200 px de large.',
            type: 'image',
            options: { hotspot: true },
            validation: (Rule: any) => Rule.required().warning('Sans image, la photo par défaut des Carnets est utilisée.'),
        },
        {
            name: 'extrait',
            title: 'Extrait',
            description: 'Une ou deux phrases d’accroche (souvent la question du début). Affichées sous le titre dans la liste et reprises par Google.',
            type: 'text',
            rows: 3,
            validation: (Rule: any) => Rule.max(220).warning('Plus court se lit mieux : une ou deux phrases.'),
        },
        {
            name: 'contenu',
            title: 'Contenu',
            description: 'Coller le texte ici. Chaque retour à la ligne (Entrée) fait un paragraphe aéré. Pas besoin des hashtags ni de la phrase de fin : elle va dans « Signature de fin ».',
            type: 'array',
            of: [
                { type: 'block' },
                {
                    type: 'image',
                    options: { hotspot: true },
                    fields: [{ name: 'legende', title: 'Légende', type: 'string' }],
                },
            ],
        },
        {
            name: 'signature',
            title: 'Signature de fin',
            description: 'Exemple : « Garanches. Une histoire de terre, de temps et de transmission. »',
            type: 'string',
        },
    ],
    orderings: [
        { title: 'Numéro, du plus récent', name: 'numeroDesc', by: [{ field: 'numero', direction: 'desc' }] },
        { title: 'Date, du plus récent', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] },
    ],
    preview: {
        select: { title: 'titre', numero: 'numero', date: 'date', media: 'image' },
        prepare: ({ title, numero, date, media }: any) => ({ title, subtitle: numero ? `Carnet n°${String(numero).padStart(3, '0')}` : date, media }),
    },
};
