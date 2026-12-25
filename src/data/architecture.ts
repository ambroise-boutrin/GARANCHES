import type { Langue } from "../lib/langue";
import { CARNETS_CARD_EN, CARNETS_INTRO_EN, CARNETS_MENU_EN, CARNET_THEMES_EN, HOME_PORTES_EN, MOTS_CLES_EN, PAGES_EN, SIGNATURE_EN } from "../i18n/en/architecture";

// Arborescence du site, d'après le document maître « Architecture site Garanches ».
// Chaque bloc peut être remplacé depuis le studio Sanity (document « Bloc de texte »),
// avec la clé `${page.path}#${bloc.id}`. Sans contenu Sanity, les textes ci-dessous s'affichent.

export type Bloc = {
    id: string;
    title?: string;
    // Paragraphes séparés par une ligne vide ; **gras** accepté.
    body?: string;
    image?: string;
    alt?: string;
    // Archive ou diplôme : image montrée en entier plutôt que recadrée.
    document?: boolean;
    /** Photo en largeur : cadre moins haut, surtout sur téléphone. */
    paysage?: boolean;
    /** Photo de personnes : pas d'effet de défilement, pour ne pas couper la personne. */
    personne?: boolean;
    // Photo sans effet de glissade : le sujet (maison, mont, objet) doit rester entier dans le cadre.
    fixe?: boolean;
    /** Titre qui est un nom de personne : écrit en casse normale, pas en majuscules. */
    nom?: boolean;
    /** Document en hauteur (page d'archive) : cadre vertical pour qu'il reste lisible. */
    portrait?: boolean;
    /** Document que l'on peut ouvrir en grand pour le lire. */
    agrandir?: boolean;
    cta?: { label: string; href: string };
    // Sujet pré-rempli dans le formulaire de contact pour le bouton « Réserver ».
    booking?: { label: string; sujet: string };
    // Informations pratiques (durée, personnes, tarifs, accès) pour rassurer avant d'agir.
    pratique?: { label: string; value: string }[];
};

export type Page = {
    path: string;
    label: string;
    description: string;
    image: string;
    // Libellé du bouton quand la page est présentée en carte.
    cta: string;
    blocs: Bloc[];
    // Pages proposées en suite de lecture (chemins internes).
    children?: string[];
};

export type Porte = { path: string; label: string; children: { label: string; href: string; motsCles?: string }[] };

const PAGE_LIST: Page[] = [
    // ─────────────── LE LIEU ───────────────
    {
        path: "le-lieu",
        label: "Le Lieu",
        description: "Entrer dans l'univers de Garanches, à Odenas, au pied du Mont Brouilly.",
        image: "/images/garanches/maison-domaine.jpg",
        cta: "Entrer",
        blocs: [
            {
                id: "introduction",
                title: "Là où tout commence.",
                body: `À Odenas, au pied du Mont Brouilly, Garanches est un lieu façonné par le temps, le granit et les générations qui l'ont fait vivre.
Ses vignes, ses parcelles et ses paysages portent cette histoire.
Une terre vit par ceux qui la travaillent, la regardent évoluer et la transmettent.
Et aujourd'hui, par celles et ceux qui viennent la découvrir, goûter ses vins et partager un moment à Garanches.`,
                image: "/images/garanches/maison-cour.jpg", paysage: true, fixe: true,
                alt: "La maison de Garanches, côté cour",
            },
        ],
        children: ["le-lieu/le-domaine", "le-lieu/histoire", "le-lieu/traces", "le-lieu/ceux-qui-le-font-vivre", "carnets"],
    },
    {
        path: "le-lieu/le-domaine",
        label: "Le domaine",
        description: "Odenas, le Mont Brouilly, le granit et les vignes de Garanches.",
        image: "/images/smugmug/domaine-drone-maison.jpg",
        cta: "Découvrir le domaine",
        blocs: [
            {
                id: "les-vignes",
                title: "Mont Brouilly.",
                body: `Ici, le granit se décline du bleu au rose, et les générations de vignes se côtoient : certaines ont près de 150 ans, d'autres n'ont que quelques années.

Chaque parcelle, chaque âge de vigne, chaque exposition apporte sa propre lecture du lieu.

Nous les regardons vivre au fil des saisons, avec ce qu'elles portent du passé et ce qu'elles promettent pour demain.`,
                image: "/images/garanches/mont-brouilly-vignes.jpg", paysage: true, fixe: true,
                alt: "Le Mont Brouilly et ses coteaux de vignes, dans le Beaujolais",
                cta: { label: "Découvrir les vignes", href: "/rencontrons-garanches/decouvrir-les-vignes" },
            },
        ],
        children: ["le-lieu/histoire", "les-vins/terroirs"],
    },
    {
        path: "le-lieu/histoire",
        label: "L'histoire",
        description: "Histoire du domaine de Garanches, personnages clés et archives.",
        image: "/images/garanches/cuvage.jpg",
        cta: "Entrer dans l'histoire",
        blocs: [
            {
                id: "introduction",
                title: "Une histoire qui continue.",
                body: `Garanches porte une histoire qui dépasse largement celle d'une propriété.

Des hommes et des femmes y ont travaillé, réfléchi, transmis et parfois dû inventer pour que la vigne puisse continuer.

Certaines de leurs histoires ont même dépassé Garanches et rejoint celle du vignoble français.

Aujourd'hui, nous en gardons les traces et nous continuons à les faire vivre.`,
            },
            {
                id: "personnages-cles",
                title: "Celles et ceux qui ont marqué Garanches.",
                body: `L'histoire de Garanches s'écrit aussi à travers des personnalités dont le parcours a compté bien au-delà du domaine.

Jean Buy, Emmanuel Bender, Émile Bender et d'autres ont laissé leur empreinte dans l'histoire de la vigne, du vin et de son organisation.

Nous avons choisi de raconter leurs histoires simplement, à partir des traces qu'ils nous ont laissées.

Parce qu'un lieu se comprend aussi à travers celles et ceux qui l'ont façonné.`,
            },
            {
                id: "jean-buy",
                title: "Jean Buy", nom: true,
                body: `**Aux origines de Garanches**

Premier de la lignée familiale à s'installer à Garanches, Jean Buy prend part à la vie politique du Beaujolais à la veille de la Révolution française, dans un territoire de polyculture où la vigne côtoie les autres activités agricoles.

Engagé dans la collecte des doléances de 1789, au-delà de la seule paroisse d'Odenas, il devient le premier maire de la commune en 1790.

Son parcours s'inscrit dans une époque de profondes transformations politiques, économiques et agricoles, qui façonneront progressivement le Beaujolais viticole que nous connaissons aujourd'hui.`,
                image: "/images/garanches/jean-buy-marqueterie-1790.jpg",
                alt: "Marqueterie datée de 1790 représentant Jean Buy, seule image connue de lui",
                document: true,
                agrandir: true,
            },
            {
                id: "emmanuel-bender",
                title: "Emmanuel Bender (1840–1900)", nom: true,
                body: `**L'apôtre de la reconstitution**

Juge de paix à Lyon et président de la Société régionale de viticulture de Lyon, Emmanuel Bender a consacré sa vie à la vigne, au moment où le phylloxéra la détruisait.

Avec son ami Victor Pulliat, il fut l'un des premiers à reconstituer le vignoble du Beaujolais et du Mâconnais. Voyages, conférences, expériences : il emmenait de véritables caravanes de vignerons dans le Midi, déjà reconstitué, pour qu'ils voient de leurs yeux que la vigne pouvait renaître.

Il publia avec Pulliat de nombreuses brochures sur la vigne et présida le Congrès viticole de Lyon en 1894.

À sa mort, en 1900, Victor Vermorel lui rend hommage : « les vignerons beaujolais, dont il fut le guide éclairé, autorisé, qui venaient à son vignoble d'Odenas pour y voir appliquer les bonnes méthodes, y recueillir des renseignements précieux, lui devront une éternelle reconnaissance. »`,
                image: "/images/garanches/emmanuel-bender-hommage-vermorel.jpg",
                alt: "Hommage de Victor Vermorel à Emmanuel Bender (1840-1900), avec son portrait",
                document: true,
                portrait: true,
                agrandir: true,
            },
            {
                id: "emile-bender",
                title: "Émile Bender (1871–1953)", nom: true,
                body: `**Aux fondements des appellations d'origine**

Député puis sénateur du Rhône, Émile Bender fut l'un des artisans de la construction de la législation viticole française.

Aux côtés d'autres parlementaires, notamment Joseph Capus, il contribua à faire évoluer la notion d'appellation d'origine, en associant le nom d'un vin à son territoire, à ses cépages et aux usages de production.

Son travail législatif, notamment à travers la loi Capus-Bender du 22 juillet 1927, participa à poser les fondements du futur système des appellations d'origine contrôlées.`,
                image: "/images/garanches/emile-bender-portrait-clair.jpg",
                alt: "Portrait photographique d'Émile Bender",
                document: true,
                portrait: true,
            },
        ],
        children: ["le-lieu/traces", "le-lieu/ceux-qui-le-font-vivre"],
    },
    {
        path: "le-lieu/traces",
        label: "Traces",
        description: "Plants anciens, documents, photographies et archives de Garanches.",
        image: "/images/garanches/musee-parcelle-bender.jpg",
        cta: "Voir les traces",
        blocs: [
            {
                id: "introduction",
                title: "Ce que le temps nous a laissé.",
                body: `Documents, photographies, textes, objets et archives racontent une autre façon d'entrer dans l'histoire de Garanches.

Certaines traces sont précises. D'autres ouvrent des questions.

Nous les conservons parce qu'elles donnent à voir le domaine autrement : à travers ceux qui l'ont connu, travaillé et pensé avant nous.

Ici, l'histoire se découvre au fil des traces.`,
                image: "/images/garanches/loquet-porte.jpg", fixe: true,
                alt: "Un vieux loquet sur une porte du domaine",
                cta: { label: "Voir les Carnets", href: "/carnets" },
            },
            {
                id: "memoire-du-vin",
                title: "La mémoire du vin",
                body: `Ce registre, tenu il y a plus d'un siècle, témoigne du soin apporté à Garanches.

Derrière ces lignes manuscrites se dessine une exigence déjà présente : observer, consigner, comprendre.

Une rigueur transmise à travers le temps, qui continue d'inspirer notre travail aujourd'hui.`,
                image: "/images/garanches/registre-municipalite-odenas-1790.jpg",
                alt: "Couverture du registre de la nouvelle municipalité d'Odenas, 1790-1791, sous Jean Buy, maire",
                document: true, portrait: true, agrandir: true,
                cta: { label: "Découvrir Jean Buy", href: "/le-lieu/histoire#jean-buy" },
            },
            {
                id: "le-musee",
                title: "Le Musée, une parcelle témoin de l'histoire viticole",
                body: `Cette parcelle conserve la mémoire des travaux de recherche menés par Emmanuel Bender à la fin du XIXᵉ siècle pour lutter contre le phylloxéra et reconstruire le vignoble.

Un témoignage vivant de l'histoire de Garanches.`,
                cta: { label: "Découvrir Emmanuel Bender", href: "/le-lieu/histoire#emmanuel-bender" },
            },
            {
                id: "diplome-bruxelles",
                title: "Diplôme d'honneur, Bruxelles 1910",
                body: `Décerné à Émile Bender, à Odenas, lors de l'Exposition universelle de Bruxelles de 1910.`,
                image: "/images/garanches/diplome-encadre.jpg", document: true, agrandir: true,
                alt: "Diplôme d'honneur de l'Exposition universelle de Bruxelles 1910, décerné à Émile Bender, à Odenas",
                cta: { label: "Découvrir Émile Bender", href: "/le-lieu/histoire#emile-bender" },
            },
            { id: "documents", title: "Médaille de bronze, Mâcon 1988", body: `Le 21 mai 1988, au 34ᵉ Concours des grands vins de France à Mâcon, le Brouilly de Garanches reçoit une médaille de bronze.`, image: "/images/garanches/concours-macon-1968.jpg", alt: "Diplôme du concours des grands vins de France, Mâcon 1988, médaille de bronze pour le Brouilly", document: true, agrandir: true },
        ],
        children: ["le-lieu/histoire", "carnets"],
    },
    {
        path: "le-lieu/ceux-qui-le-font-vivre",
        label: "Ceux qui le font vivre",
        description: "Les personnes, les gestes et la transmission qui font vivre Garanches.",
        image: "/images/garanches/michel-stagnara.jpg",
        cta: "Découvrir",
        blocs: [
            {
                id: "introduction",
                title: "Ceux qui le font vivre",
                body: `Garanches est avant tout une aventure humaine.

Des générations s'y sont succédé, chacune apportant son regard, ses convictions et son énergie.

Aujourd'hui, des visages, des gestes et des sensibilités différentes font vivre ce lieu et écrivent la suite de son histoire.`,
            },
        ],
        children: ["le-lieu/histoire", "rencontrons-garanches"],
    },

    // ─────────────── LES VINS ───────────────
    {
        path: "les-vins",
        label: "Les Vins",
        description: "Les vins du domaine de Garanches : notre façon de faire, nos cuvées, nos terroirs.",
        image: "/images/garanches/vendanges-raisins.jpg",
        cta: "Découvrir les vins",
        blocs: [
            {
                id: "introduction",
                title: "Des vins qui viennent d'un lieu.",
                body: `À Garanches, chaque vin commence par une attention portée à la terre, aux vignes et aux saisons.
Parfois une parcelle.
Parfois plusieurs.
Nous assemblons, élevons et faisons évoluer nos vins avec une même exigence : trouver l'expression juste de chaque cuvée.
Des vins précis, vivants, en petites quantités.
Des vins qui racontent Garanches, chacun à leur manière.`,
                image: "/images/garanches/raisins-main.jpg",
                alt: "Une poignée de raisins tout juste cueillis dans les vignes de Garanches",
            },
        ],
        children: [
            "les-vins/notre-facon-de-faire",
            "les-vins/cuvees",
            "le-lieu/histoire",
            "les-vins/terroirs",
            "rencontrons-garanches/les-rencontres",
        ],
    },
    {
        path: "les-vins/notre-facon-de-faire",
        label: "Notre façon de faire",
        description: "Terre, vignes, saisons, millésimes, élevage et assemblages à Garanches.",
        image: "/images/garanches/grappe-vigne.jpg",
        cta: "Découvrir notre façon de faire",
        blocs: [
            {
                id: "introduction",
                title: "Nous cultivons nos choix",
                body: `À Garanches, chaque parcelle et chaque millésime guident notre manière de faire le vin.

Les raisins sont vendangés à la main. Nos Brouilly sont vinifiés en grappes entières, avec une extraction douce pour préserver le fruit et la finesse des tanins.

Nos blancs et nos rouges sont élevés en fûts de chêne déjà utilisés, pour accompagner leur évolution sans masquer leur caractère.

Notre recherche : des vins précis, élégants et équilibrés, fidèles à leur origine.`,
                image: "/images/smugmug/vignes-geste.jpg", paysage: true, personne: true, alt: "Aurélie Crozet montre un cep dans les vignes de Garanches" },
            {
                id: "terre-vignes-saisons",
                title: "À Garanches, nous cultivons nos convictions",
                body: `Les saisons donnent le rythme. Nos gestes racontent nos choix.

### Hiver — Préparons demain

Dans les rangs, chaque cep demande un regard, un choix, un geste. La prochaine récolte commence ici.

### Printemps — Cultivons la terre

La vigne s'éveille. Romain et Gandhi, notre jument percheronne, retrouvent les sols granitiques. Tout repart !

### Été — Veillons au grain

On relève, on cisaille, on observe. Chaque parcelle avance à son rythme et réclame notre attention.

### Automne — Récoltons le fruit de l'année

Les raisins sont mûrs. Les vendanges se font à la main, puis les grappes rejoignent le cuvage.

### Au cuvage — Laissons parler le fruit

Gamays en grappes entières, Chardonnays pressés directement, extractions douces et élevages mesurés : chaque vin exprime son origine.

De la terre au vin, nos choix donnent à Garanches son caractère.`,
                image: "/images/garanches/vignes-parc.jpg", paysage: true,
                alt: "Les vignes de Garanches en automne, devant les grands arbres du parc",
            },
            {
                id: "millesime-et-temps",
                title: "Chaque millésime raconte une année",
                body: `Quatre années, quatre expressions de Garanches.

### 2023 — La générosité du fruit

Un printemps clément, suivi d'un été chaud. Des raisins parfaitement sains et une vendange généreuse donnent naissance à des vins gourmands, riches en fruit.

### 2024 — La fraîcheur et la finesse

Une année fraîche, marquée par les gelées printanières. De petites baies aux arômes de framboise donnent des vins précis, structurés, taillés pour la garde.

### 2025 — La concentration

Un hiver doux, puis une chaleur persistante jusqu'aux vendanges. Les rendements sont faibles, mais les raisins, concentrés par la canicule, offrent des jus riches et intenses.

### 2026 — L'épreuve de la nature

Comme en 2025, la chaleur marque la saison. Mais la grêle frappe durement Garanches, détruisant près de 95 % du vignoble.

Une année qui rappelle combien le travail du vigneron reste lié aux forces de la nature.`,
                image: "/images/garanches/cep-automne.jpg", fixe: true,
                alt: "Un cep de vigne aux feuilles rouges, à l'automne",
            },
        ],
        children: ["les-vins/cuvees", "les-vins/terroirs"],
    },
    {
        path: "les-vins/cuvees",
        label: "Les cuvées",
        description: "Les cuvées du domaine de Garanches : Brouilly, Beaujolais-Villages blanc et Bourgogne blanc.",
        image: "/images/garanches/raisins-vendange.jpg",
        cta: "Voir les cuvées",
        blocs: [
            {
                id: "introduction",
                title: "Les cuvées",
                body: `Le Brouilly, le Beaujolais-Villages blanc et le Bourgogne blanc du domaine, présentés millésime par millésime.`,
                image: "/images/smugmug/gamme-trois-vins.jpg", document: true,
                alt: "Les trois vins du domaine de Garanches : Beaujolais-Villages blanc, Brouilly et Bourgogne blanc",
            },
        ],
        children: ["les-vins/terroirs", "acheter"],
    },
    {
        path: "les-vins/terroirs",
        label: "Les terroirs",
        description: "Parcelles, sols et granit : les terroirs de Garanches.",
        image: "/images/garanches/mont-brouilly-coteaux.jpg",
        cta: "Découvrir les terroirs",
        blocs: [
            {
                id: "introduction",
                title: "Le terroir — Une terre, plusieurs expressions",
                body: `À Garanches, chaque sol apporte sa signature au vin.

Le granit donne légèreté, finesse et élégance.

L'argile apporte structure et profondeur.

Les sols limoneux offrent rondeur et texture soyeuse, tout en préservant la fraîcheur et la vivacité de nos blancs.

Avec 45 ans d'âge moyen, nos vignes puisent dans cette diversité toute la richesse de leur expression.

Des terroirs différents, une même recherche d'équilibre.`,
                image: "/images/garanches/parcelles-ciel.jpg",
                alt: "Les parcelles de vigne autour de Garanches, vues du ciel",
            },
        ],
        children: ["le-lieu/le-domaine", "rencontrons-garanches/decouvrir-les-vignes"],
    },

    // ─────────────── RENCONTRONS GARANCHES ───────────────
    {
        path: "rencontrons-garanches",
        label: "Rencontrons Garanches",
        description: "Entrez, goûtez, échangez : table d'hôtes, dégustations, visites et expériences privées à Garanches.",
        image: "/images/garanches/maison-jardin.jpg",
        cta: "Découvrir les Rencontres",
        blocs: [
            {
                id: "introduction",
                title: "Entrez, goûtez, échangez. Rencontrons-nous à Garanches.",
                body: `Il y a mille façons de découvrir un domaine.
Une promenade dans les vignes.
Un verre partagé.
Une dégustation.
Une conversation.
Que l'on connaisse déjà le vin ou que l'on ait simplement envie de découvrir, nous aimons ouvrir Garanches et prendre le temps de vous accueillir.
Parce qu'ici, les vins se découvrent aussi avec le lieu et avec ceux qui le font vivre.`,
                image: "/images/garanches/isabelle-terrasse.jpg", personne: true,
                alt: "Isabelle Stagnara sur la terrasse de Garanches",
            },
        ],
        children: [
            "rencontrons-garanches/les-rencontres",
            "rencontrons-garanches/deguster-au-domaine",
            "rencontrons-garanches/decouvrir-les-vignes",
            "rencontrons-garanches/experiences-privees",
            "rencontrons-garanches/evenements",
        ],
    },
    {
        path: "rencontrons-garanches/les-rencontres",
        label: "Les tables d'hôtes",
        description: "Table d'hôtes, vins, repas et conversations au domaine de Garanches.",
        image: "/images/smugmug/table-hotes.jpg",
        cta: "Découvrir les tables d'hôtes",
        blocs: [
            {
                id: "introduction",
                title: "Ensemble, passons à table !",
                body: `Autour de la table, une bouteille s'ouvre, les verres se remplissent, les conversations commencent.
Un plat rencontre un vin.
Un vin raconte une histoire.
Une histoire en appelle une autre...
Partageons nos impressions, nos questions, nos découvertes, et laissons la conversation nous emmener.`,
            },
            {
                id: "esprit",
                title: "La table d'hôtes de Garanches",
                body: `**On arrive parfois inconnus, on repart souvent amis !**

Seul, à deux ou entre amis, prenez place autour de notre table, aux côtés de convives venus d'ici et d'ailleurs.

Romain imagine un repas gourmand pour révéler les saveurs de nos vins.

On goûte, on échange, on rit, les conversations s'animent... et les affinités se créent !

À la fin du repas, les adresses s'échangent, les retrouvailles s'organisent... parfois même autour d'une prochaine table à Garanches.

**Un moment à savourer, où le vin nous rassemble et la rencontre fait le reste.**`,
            },
            {
                id: "comment-ca-se-passe",
                title: "Comment ça se passe ?",
                body: `Nos tables d'hôtes se déroulent en mars, juin, octobre et décembre, sur réservation. Les dates sont annoncées sur notre site un à deux mois à l'avance.

À partir de huit personnes, nous pouvons également convenir ensemble d'une date de votre choix.

Nous vous accueillons vers 11 h pour une visite des vignes et du cuvage.

Vers 13 h, nous passons à table pour un déjeuner accompagné d'une dégustation des vins du domaine.`,
                pratique: [
                    { label: "Durée", value: "4 heures" },
                    { label: "Personnes", value: "De 8 à 14 personnes" },
                    { label: "Tarif", value: "50 € par personne, 4 vins compris" },
                    { label: "Accès", value: "345 chemin de Garanches, Odenas" },
                ],
                booking: { label: "Réservons notre table", sujet: "Les tables d'hôtes" },
            },
        ],
        children: ["rencontrons-garanches/deguster-au-domaine", "rencontrons-garanches/experiences-privees"],
    },
    {
        path: "rencontrons-garanches/deguster-au-domaine",
        label: "Déguster au domaine",
        description: "Visite de la cave et dégustation au domaine de Garanches, à Odenas.",
        image: "/images/smugmug/cave-foudres.jpg",
        cta: "Déguster au domaine",
        blocs: [
            {
                id: "introduction",
                title: "Chut… les vins travaillent.",
                body: `**Poussons la porte.**

Entrons dans la cave.

Découvrons les vinifications, les élevages et les choix qui façonnent nos cuvées.

Échangeons autour du vin, de ses gestes et de son évolution.

Puis goûtons quelques cuvées au cœur de leur histoire.

**Du chai au verre, partageons le chemin du vin.**`,
                image: "/images/smugmug/chai-pressoir.jpg", paysage: true, fixe: true,
                alt: "Le pressoir du chai de Garanches",
            },
            {
                id: "comment-ca-se-passe",
                title: "Comment ça se passe ?",
                // Informations pratiques reprises de l'ancienne page « Visite ».
                body: `Le domaine est ouvert du lundi au samedi, de 9h à 18h. Il est fermé le dimanche et les jours fériés.

Nous recevons avec plaisir les visiteurs individuels comme les groupes, **uniquement sur réservation**, par téléphone ou avec le bouton ci-dessous :
**Isabelle : 06 61 73 56 67**
**Aurélie : 06 58 83 46 80**

345 chemin de Garanches, 69460 Odenas.`,
                pratique: [
                    { label: "Visite de la cave", value: "1 heure, 20 € par personne" },
                    { label: "Vigne et cave", value: "2 heures, 35 € par personne" },
                    { label: "Personnes", value: "2 personnes minimum" },
                    { label: "Langues", value: "Visites en français ou en anglais" },
                    { label: "Stationnement", value: "Parking facile au domaine" },
                    { label: "Accès", value: "345 chemin de Garanches, Odenas" },
                ],
                booking: { label: "Réserver", sujet: "Déguster au domaine" },
            },
        ],
        children: ["rencontrons-garanches/decouvrir-les-vignes", "rencontrons-garanches/les-rencontres"],
    },
    {
        path: "rencontrons-garanches/decouvrir-les-vignes",
        label: "Découvrir les vignes",
        description: "Une promenade dans les parcelles de Garanches, puis une dégustation de nos vins.",
        image: "/images/garanches/vignes-cadole.jpg",
        cta: "Découvrir les vignes",
        blocs: [
            {
                id: "introduction",
                title: "Enfilez vos bottes et devenez vigneron le temps d'une visite !",
                body: `Une promenade dans nos parcelles pour découvrir la vigne au fil des saisons, comprendre nos gestes et regarder le terroir autrement.

Puis une dégustation de nos vins, pour retrouver dans le verre ce que nous venons de découvrir dans les vignes.

**Du sol au verre, entrez dans l'univers de Garanches.**`,
                image: "/images/garanches/rangs-vigne.jpg",
                alt: "Les rangs de vigne de Garanches, bordés d'un chemin d'herbe",
            },
            {
                id: "comment-ca-se-passe",
                title: "Comment ça se passe ?",
                pratique: [
                    { label: "Visite de la vigne", value: "1 heure, 20 € par personne" },
                    { label: "Vigne et cave", value: "2 heures, 35 € par personne" },
                    { label: "Personnes", value: "2 personnes minimum" },
                    { label: "Langues", value: "Visites en français ou en anglais" },
                    { label: "Stationnement", value: "Parking facile au domaine" },
                    { label: "Accès", value: "345 chemin de Garanches, Odenas" },
                ],
                booking: { label: "Réserver", sujet: "Découvrir les vignes" },
                image: "/images/garanches/verre-dans-les-vignes.jpg", paysage: true, fixe: true,
                alt: "Un verre de Brouilly servi au milieu des vignes de Garanches",
            },
        ],
        children: ["rencontrons-garanches/deguster-au-domaine", "les-vins/terroirs"],
    },
    {
        path: "rencontrons-garanches/experiences-privees",
        label: "Expériences privées",
        description: "Famille, amis, associations, équipes : des moments privés à Garanches, jusqu'à une vingtaine de personnes.",
        image: "/images/smugmug/salle-reception.jpg",
        cta: "Imaginer une expérience",
        blocs: [
            {
                id: "introduction",
                title: "Retrouvons-nous autrement !",
                body: `À Garanches, nous accueillons de petits groupes, jusqu'à une vingtaine de personnes, pour partager un moment qui nous ressemble.

Une réunion d'association, un rendez-vous d'équipe, une rencontre entre amis…

Autour d'une table, dans les vignes ou au cœur du domaine, nous imaginons ensemble un moment simple, convivial et vivant.

**Un lieu pour se retrouver, échanger et prendre le temps.**`,
                image: "/images/smugmug/cour-visite.jpg", paysage: true, personne: true,
                alt: "Un groupe accueilli dans la cour du domaine de Garanches",
            },
            {
                id: "comment-ca-se-passe",
                title: "Et si nous prenions le temps de nous retrouver ?",
                body: `À Garanches, nous imaginons des moments privés pour les petits groupes, jusqu'à une vingtaine de personnes.

Un repas, quelques bouteilles, une promenade dans les vignes, une découverte de la cave…

Nous choisissons ensemble ce qui donnera à ce moment sa couleur.

**Un lieu à partager, un moment à garder.**`,
                pratique: [
                    { label: "Durée", value: "À imaginer ensemble" },
                    { label: "Personnes", value: "Jusqu'à une vingtaine" },
                    { label: "Tarifs", value: "Sur demande" },
                    { label: "Langues", value: "Visites en français ou en anglais" },
                    { label: "Accès", value: "345 chemin de Garanches, Odenas" },
                ],
                booking: { label: "Nous contacter", sujet: "Expérience privée" },
            },
        ],
        children: ["rencontrons-garanches/les-rencontres", "rencontrons-garanches/decouvrir-les-vignes"],
    },

    {
        path: "rencontrons-garanches/evenements",
        label: "Événements",
        description: "Repas et rencontres au domaine de Garanches, au fil de l'année.",
        image: "/images/garanches/maison-parc-pierre.jpg",
        cta: "Découvrir les événements",
        blocs: [
            {
                id: "introduction",
                title: "Vos événements à Garanches",
                body: `**Il y a des moments qui méritent un lieu à part.**

Réunir une équipe, célébrer une réussite, fêter un anniversaire ou simplement partager le plaisir d'être ensemble...

À Garanches, chaque occasion prend une dimension particulière.

Autour d'un repas imaginé par Romain et des vins du domaine, nous créons avec vous un moment qui vous ressemble.

On se retrouve, on échange, on célèbre... et l'on repart avec des souvenirs qui restent.

**À Garanches, les moments partagés deviennent des souvenirs mémorables.**`,
                image: "/images/smugmug/table-bouteilles.jpg", paysage: true, fixe: true,
                alt: "Un Beaujolais-Villages blanc et un Brouilly du domaine de Garanches sur la table",
            },
            {
                id: "comment-ca-se-passe",
                title: "Comment ça se passe ?",
                body: `Tout commence par un échange.

Vous nous parlez de votre projet, de vos envies, du nombre de convives et de l'esprit que vous souhaitez donner à cette rencontre.

Ensemble, nous imaginons le déroulement de votre événement, les découvertes, le menu et les vins qui l'accompagneront.

Nous bâtissons ensemble, sur mesure, votre projet à Garanches.`,
                pratique: [
                    { label: "Dates", value: "À préciser" },
                    { label: "Personnes", value: "Jusqu'à une vingtaine" },
                    { label: "Tarifs", value: "Sur devis" },
                    { label: "Accès", value: "345 chemin de Garanches, Odenas" },
                ],
                booking: { label: "Parlons de votre projet", sujet: "Événements" },
            },
        ],
        children: ["rencontrons-garanches/les-rencontres", "carnets"],
    },

    // ─────────────── TRANSVERSAL ───────────────
    {
        path: "acheter",
        label: "Commander",
        description: "Commander les vins de Garanches directement au domaine, en retrait ou en livraison.",
        image: "/images/garanches/feuilles-automne.jpg",
        cta: "Commander nos vins",
        blocs: [
            // Entrée des professionnels en premier : courte, elle ne retarde pas la commande des particuliers juste en dessous.
            {
                id: "professionnels",
                title: "Professionnels",
                body: `Restaurateurs, cavistes, entreprises : écrivez-nous pour recevoir nos tarifs et organiser une dégustation.`,
                booking: { label: "Nous contacter", sujet: "Partenariat Professionnel" },
            },
            {
                id: "commander",
                title: "Commander",
                // Mode d'emploi en trois étapes : pas de paiement en ligne, la commande passe par le formulaire ou le téléphone.
                body: `**1. Choisissez vos vins** parmi nos cuvées.

**2. Envoyez-nous votre commande** avec le bouton ci-dessous, ou appelez-nous. Nous vous répondons sous 24 heures.
**Isabelle : 06 61 73 56 67**
**Aurélie : 06 58 83 46 80**

**3. Retrait ou livraison** : nous vous confirmons la commande, puis nous l'expédions depuis notre cave à Odenas, partout en France, ou nous la préparons pour un retrait au domaine. Pour l'étranger, écrivez-nous.

Il n'y a pas de paiement en ligne. Pour une grande quantité, demandez-nous un tarif.`,
                image: "/images/bouteilles/brouilly.jpg", document: true,
                alt: "Une bouteille de Brouilly du domaine de Garanches",
                booking: { label: "Passer commande", sujet: "Commande & Expédition" },
            },
        ],
        children: ["rencontrons-garanches/deguster-au-domaine"],
    },
];

export const PAGES: Record<string, Page> = Object.fromEntries(PAGE_LIST.map((p) => [p.path, p]));

// Les Carnets ont leur propre route (articles publiés dans Sanity).
// Vidéo en fond du haut de l'accueil (fichier dans public/videos). Une vidéo envoyée dans le studio la remplace.
export const HERO_VIDEO: string | null = "/videos/garanches-accueil-legere.mp4";

export const CARNETS_CARD = {
    path: "carnets",
    label: "Les Carnets de Garanches",
    description: "Des histoires de vignes, de vins, de rencontres et de ceux qui font vivre Garanches.",
    image: "/images/smugmug/portail-garanches.jpg",
    cta: "Voir les Carnets",
};

export const CARNETS_INTRO = {
    title: "Entrer dans le carnet.",
    body: `Garanches se raconte aussi au fil des jours.
Une vigne, une saison, un vin, une rencontre, une histoire.
Les Carnets sont notre façon de garder une trace de ces moments et de vous les faire vivre.

Des histoires de vignes, de vins, de rencontres et de ceux qui font vivre Garanches.
Un regard sur ce qui se passe ici, au fil des saisons.`,
};

export const CARNET_THEMES = [
    { title: "La vigne", value: "vigne" },
    { title: "Les vins", value: "vins" },
    { title: "Le lieu", value: "lieu" },
    { title: "L'histoire", value: "histoire" },
    { title: "Les rencontres", value: "rencontres" },
];

export function card(path: string) {
    if (path === "carnets") return CARNETS_CARD;
    const p = PAGES[path];
    return { path, label: p.label, description: p.description, image: p.image, cta: p.cta };
}

// Les trois portes du menu et leurs sous-menus, dans l'ordre du document maître.
// Chaque sous-menu ne montre que les pages de son univers (les Carnets sont rangés sous Le Lieu).
const SOUS_MENUS: Record<string, { path: string; motsCles: string; label?: string }[]> = {
    "le-lieu": [
        { path: "le-lieu/le-domaine", motsCles: "Odenas • paysage • granit" },
        { path: "le-lieu/histoire", motsCles: "Bender • Jean Buy • archives" },
        { path: "le-lieu/traces", motsCles: "Plants anciens • documents" },
        { path: "le-lieu/ceux-qui-le-font-vivre", motsCles: "Personnes • gestes • transmission" },
        { path: "carnets", label: "Les Carnets", motsCles: "Récits • archives • saisons" },
    ],
    "les-vins": [
        { path: "les-vins/notre-facon-de-faire", motsCles: "Terre • saisons • millésimes" },
        { path: "les-vins/cuvees", motsCles: "Parcelles • assemblages" },
        { path: "les-vins/terroirs", motsCles: "Sols • granit • parcelles" },
    ],
    "rencontrons-garanches": [
        { path: "rencontrons-garanches/les-rencontres", motsCles: "Table d'hôtes • conversations" },
        { path: "rencontrons-garanches/deguster-au-domaine", motsCles: "La cave • les vins" },
        { path: "rencontrons-garanches/decouvrir-les-vignes", motsCles: "Parcours • saisons" },
        { path: "rencontrons-garanches/experiences-privees", motsCles: "Famille • amis • groupes" },
        { path: "rencontrons-garanches/evenements", motsCles: "Repas • rencontres" },
    ],
};

export const PORTES: Porte[] = Object.entries(SOUS_MENUS).map(([path, items]) => ({
    path: `/${path}`,
    label: PAGES[path].label,
    children: items.map((item) => ({ label: item.label ?? card(item.path).label, href: `/${item.path}`, motsCles: item.motsCles })),
}));


// Clés proposées dans le studio pour remplacer un bloc.
export const BLOC_KEYS = PAGE_LIST.flatMap((p) =>
    p.blocs.map((b) => ({ title: `${p.label} › ${b.title || b.id}`, value: `${p.path}#${b.id}` }))
);

// Tous les blocs avec leur page et leur contenu prévu dans le code (import dans le studio, mode visuel).
export const BLOCS_DU_SITE = PAGE_LIST.flatMap((p) => p.blocs.map((b) => ({ page: p, bloc: b, cle: `${p.path}#${b.id}` })));

// Pages dont on peut changer la photo du haut dans le studio (« Photos du haut des pages »).
export const BANDEAU_PAGES = [
    ...PAGE_LIST.map((p) => ({ title: p.path.includes("/") ? `${PAGES[p.path.split("/")[0]]?.label} › ${p.label}` : p.label, value: p.path, image: p.image })),
    { title: `Le Lieu › ${CARNETS_CARD.label}`, value: "carnets", image: CARNETS_CARD.image },
];

// Pages sans grande photo modifiable, mais dont on peut changer les textes pour Google.
export const PAGES_GOOGLE_SEULEMENT = [
    { title: "Accueil", value: "accueil" },
    { title: "Contact", value: "contact" },
];

// Pages dont le chemin est servi par la route générique /[porte]/[page].
export const GENERIC_PATHS = PAGE_LIST.map((p) => p.path);

// Accueil, d'après le schéma « Architecture générale du site ».
export const SIGNATURE = "Un lieu. Des vins. Une histoire à vivre.";

export const HOME_PORTES = [
    {
        path: "le-lieu",
        image: "/images/garanches/maison-domaine.jpg",
        entrees: [
            { label: "Le domaine", motsCles: "Odenas • paysage • granit • vignes", href: "/le-lieu/le-domaine" },
            { label: "L'histoire", motsCles: "Bender • Jean Buy • archives • traces", href: "/le-lieu/histoire" },
        ],
    },
    {
        path: "les-vins",
        image: "/images/garanches/vendanges-raisins.jpg",
        entrees: [
            { label: "Notre façon de faire", motsCles: "Terre • saisons • millésimes • temps", href: "/les-vins/notre-facon-de-faire" },
            { label: "Les cuvées", motsCles: "Terroirs • assemblages • millésimes", href: "/les-vins/cuvees" },
        ],
    },
    {
        path: "rencontrons-garanches",
        image: "/images/garanches/maison-jardin.jpg",
        entrees: [
            { label: "Les Rencontres", motsCles: "Table d'hôtes • vins • conversations", href: "/rencontrons-garanches/les-rencontres" },
            { label: "Expériences", motsCles: "Dégustations • vignes • privé • événements", href: "/rencontrons-garanches" },
        ],
    },
].map((porte) => ({ ...porte, page: PAGES[porte.path] }));


// ─────────────── VERSION ANGLAISE ───────────────
// Mêmes pages, mêmes photos, textes de src/i18n/en/architecture.ts.

function enAnglais(p: Page): Page {
    const en = PAGES_EN[p.path];
    if (!en) return p;
    return {
        ...p,
        label: en.label,
        description: en.description,
        cta: en.cta,
        blocs: p.blocs.map((b) => {
            const t = en.blocs?.[b.id];
            if (!t) return b;
            return {
                ...b,
                title: t.title ?? b.title,
                body: t.body ?? b.body,
                alt: t.alt ?? b.alt,
                ...(b.cta && { cta: { ...b.cta, label: t.bouton ?? b.cta.label } }),
                ...(b.booking && { booking: { ...b.booking, label: t.bouton ?? b.booking.label } }),
                pratique: t.pratique ?? b.pratique,
            };
        }),
    };
}

const PAGES_EN_COMPLETES: Record<string, Page> = Object.fromEntries(PAGE_LIST.map((p) => [p.path, enAnglais(p)]));

export function pagesDe(langue: Langue): Record<string, Page> {
    return langue === "en" ? PAGES_EN_COMPLETES : PAGES;
}

export function carnetsCarteDe(langue: Langue) {
    return langue === "en" ? { ...CARNETS_CARD, ...CARNETS_CARD_EN } : CARNETS_CARD;
}

export function carnetsIntroDe(langue: Langue) {
    return langue === "en" ? CARNETS_INTRO_EN : CARNETS_INTRO;
}

export function carnetThemesDe(langue: Langue) {
    return langue === "en" ? CARNET_THEMES.map((t) => ({ ...t, title: CARNET_THEMES_EN[t.value] ?? t.title })) : CARNET_THEMES;
}

export function carteDe(path: string, langue: Langue) {
    if (path === "carnets") return carnetsCarteDe(langue);
    const p = pagesDe(langue)[path];
    return { path, label: p.label, description: p.description, image: p.image, cta: p.cta };
}

const PORTES_EN: Porte[] = Object.entries(SOUS_MENUS).map(([path, items]) => ({
    path: `/${path}`,
    label: PAGES_EN_COMPLETES[path].label,
    children: items.map((item) => ({
        label: item.path === "carnets" ? CARNETS_MENU_EN : carteDe(item.path, "en").label,
        href: `/${item.path}`,
        motsCles: MOTS_CLES_EN[item.path] ?? item.motsCles,
    })),
}));

export function portesDe(langue: Langue): Porte[] {
    return langue === "en" ? PORTES_EN : PORTES;
}

export function signatureDe(langue: Langue) {
    return langue === "en" ? SIGNATURE_EN : SIGNATURE;
}

export function homePortesDe(langue: Langue) {
    if (langue === "fr") return HOME_PORTES;
    return HOME_PORTES.map((porte) => ({
        ...porte,
        page: PAGES_EN_COMPLETES[porte.path],
        entrees: porte.entrees.map((e, i) => ({ ...e, ...HOME_PORTES_EN[porte.path]?.[i] })),
    }));
}
