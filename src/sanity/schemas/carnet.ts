import { CARNET_THEMES } from '../../data/architecture';

export default {
    name: 'carnet',
    title: 'Carnet',
    type: 'document',
    fields: [
        {
            name: 'titre',
            title: 'Titre',
            type: 'string',
            validation: (Rule: any) => Rule.required(),
        },
        {
            name: 'slug',
            title: 'Adresse de la page',
            type: 'slug',
            options: { source: 'titre' },
            validation: (Rule: any) => Rule.required(),
        },
        {
            name: 'numero',
            title: 'Numéro du carnet',
            description: 'Affiché « Carnet n°040 ». Laisser vide pour un carnet sans numéro.',
            type: 'number',
        },
        {
            name: 'date',
            title: 'Date',
            description: 'Sert seulement à ranger les carnets (le plus récent en premier) ; elle n’est pas affichée sur le site.',
            type: 'date',
            validation: (Rule: any) => Rule.required(),
        },
        {
            name: 'theme',
            title: 'Thème',
            type: 'string',
            options: { list: CARNET_THEMES },
        },
        {
            name: 'image',
            title: 'Image principale',
            type: 'image',
            options: { hotspot: true },
        },
        {
            name: 'extrait',
            title: 'Extrait',
            type: 'text',
            rows: 3,
        },
        {
            name: 'contenu',
            title: 'Contenu',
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
