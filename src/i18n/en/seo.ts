// Titres et descriptions pour Google, version anglaise (mêmes règles que src/data/seo.ts).
export const SEO_EN: Record<string, { title: string; description: string }> = {
    "le-lieu": {
        title: "Wine estate in Odenas, Mont Brouilly",
        description: "Garanches, a family wine estate in Odenas at the foot of Mont Brouilly, in the Beaujolais: a place shaped by time, granite and generations.",
    },
    "le-lieu/le-domaine": {
        title: "The estate and its vines on Mont Brouilly",
        description: "The Garanches vineyard at the foot of Mont Brouilly: blue to pink granite, plots and old vines nearly 150 years old, in Odenas, Beaujolais.",
    },
    "le-lieu/histoire": {
        title: "Emmanuel Bender, Émile Bender and Jean Buy",
        description: "Emmanuel Bender (1840–1900), who led the replanting of the Beaujolais after phylloxera; Émile Bender and the Capus-Bender law; Jean Buy, mayor of Odenas.",
    },
    "le-lieu/traces": {
        title: "Archives and old vines of the estate",
        description: "Old vines, documents, photographs and archives: what time has left at the Garanches estate, in Odenas, Beaujolais.",
    },
    "le-lieu/ceux-qui-le-font-vivre": {
        title: "The winegrowers of the estate",
        description: "The people, the craft and the passing on of knowledge that keep the Garanches estate alive, at the foot of Mont Brouilly.",
    },
    "les-vins": {
        title: "Brouilly and Bourgogne blanc wines",
        description: "The wines of the Garanches estate in Odenas: Brouilly, Beaujolais-Villages blanc, Bourgogne blanc. Precise, lively wines in small quantities.",
    },
    "les-vins/notre-facon-de-faire": {
        title: "HVE winegrowing and winemaking",
        description: "Independent, HVE-certified winegrowers: grassed rows, worked soils, hand harvesting, blending and ageing at the Garanches estate.",
    },
    "les-vins/cuvees": {
        title: "Brouilly, Beaujolais-Villages and Bourgogne whites",
        description: "The cuvées of the Garanches estate: Brouilly lieu-dit Garanches, Beaujolais-Villages blanc, Bourgogne blanc. Order from the estate, shipped across France.",
    },
    "les-vins/terroirs": {
        title: "The granite terroirs of Mont Brouilly",
        description: "Plots, soils and Mont Brouilly granite: the terroirs of the Garanches estate, in Odenas, Beaujolais.",
    },
    "rencontrons-garanches": {
        title: "Wine tastings and visits in the Beaujolais",
        description: "Tastings at the estate, vineyard walks, shared tables and private moments in Odenas, at the foot of Mont Brouilly. Let's meet at Garanches.",
    },
    "rencontrons-garanches/les-rencontres": {
        title: "Shared tables at a Beaujolais estate",
        description: "A shared table at the Garanches estate: a meal, our wines and good conversation, in Odenas at the foot of Mont Brouilly.",
    },
    "rencontrons-garanches/deguster-au-domaine": {
        title: "Brouilly wine tasting at the estate, Odenas",
        description: "Push open the cellar door: taste the wines of the Garanches estate in Odenas, Monday to Saturday, 9 am to 6 pm. Brouilly and Bourgogne blanc.",
    },
    "rencontrons-garanches/decouvrir-les-vignes": {
        title: "Vineyard walk on Mont Brouilly",
        description: "Put on your boots: a walk through the Garanches vineyard at the foot of Mont Brouilly, followed by a tasting of our wines at the estate.",
    },
    "rencontrons-garanches/experiences-privees": {
        title: "Private groups and events at the estate",
        description: "Family, friends, clubs, teams: private moments at the Garanches estate in the Beaujolais, for up to about twenty people.",
    },
    "rencontrons-garanches/evenements": {
        title: "Events at the estate",
        description: "Bringing a team together, celebrating a success, marking a birthday: your events at the Garanches estate in Odenas, with a meal and the estate's wines.",
    },
    acheter: {
        title: "Order our Brouilly wines",
        description: "Order the wines of the Garanches estate with the form or by phone: shipped from our cellar in Odenas anywhere in France, or collect at the estate.",
    },
};

// Pages qui ont leur propre route.
export const SEO_AUTRES_EN = {
    accueil: {
        title: "Domaine de Garanches, Brouilly and Bourgogne blanc in Odenas",
        description: "Family wine estate in Odenas, at the foot of Mont Brouilly: Brouilly, Beaujolais-Villages blanc and Bourgogne blanc. Tastings and vineyard walks at the estate.",
        partageTitre: "Domaine de Garanches, Beaujolais wines from Odenas",
        partageDescription: "A family story since 1788 at the foot of Mont Brouilly. Discover our wines and come and visit us at the estate.",
        partageAlt: "The Garanches estate surrounded by vines, seen from the sky",
    },
    contact: {
        title: "Contact and directions, Odenas",
        description: "Domaine de Garanches, 345 chemin de Garanches, 69460 Odenas, France, at the foot of Mont Brouilly. Open Monday to Saturday, 9 am-6 pm. Tel. +33 6 61 73 56 67.",
        partageTitre: "Contact and directions | Domaine de Garanches",
        partageDescription: "345 chemin de Garanches, 69460 Odenas, France, at the foot of Mont Brouilly. Open Monday to Saturday, 9 am to 6 pm.",
    },
    carnets: {
        partageAlt: "The estate gate, marked Garanches",
    },
    introuvable: "Page not found",
};

// Wine pages: full Google title and first sentence of the description (see src/data/seo.ts).
export const SEO_CUVEES_EN: Record<string, { title: string; intro: string }> = {
    "bourgogne-blanc": {
        title: "Bourgogne blanc Chardonnay, Beaujolais | Domaine de Garanches",
        intro: "Bourgogne blanc: a Chardonnay white wine from Domaine de Garanches, in Odenas at the foot of Mont Brouilly.",
    },
    "beaujolais-villages-blanc": {
        title: "Beaujolais-Villages white, Chardonnay | Domaine de Garanches",
        intro: "Beaujolais-Villages blanc: a Chardonnay white wine from Domaine de Garanches, in Odenas at the foot of Mont Brouilly.",
    },
};
