// Titres et descriptions pour Google, page par page.
// Le titre est complété par « | Domaine de Garanches » (voir layout.tsx) : viser 60 caractères au total.
// La description apparaît sous le titre dans les résultats : viser 140 à 160 caractères.
export const SEO: Record<string, { title: string; description: string }> = {
    "le-lieu": {
        title: "Domaine viticole à Odenas, Mont Brouilly",
        description: "Garanches, domaine viticole à Odenas au pied du Mont Brouilly, dans le Beaujolais : un lieu façonné par le temps, le granit et les générations.",
    },
    "le-lieu/le-domaine": {
        title: "Le domaine et ses vignes au Mont Brouilly",
        description: "Les vignes de Garanches au pied du Mont Brouilly : granit bleu à rose, parcelles et vieilles vignes de près de 150 ans, à Odenas dans le Beaujolais.",
    },
    "le-lieu/histoire": {
        title: "Emmanuel Bender, Émile Bender et Jean Buy",
        description: "Emmanuel Bender (1840–1900), apôtre de la reconstitution du Beaujolais après le phylloxéra, Émile Bender et la loi Capus-Bender, Jean Buy, maire d'Odenas.",
    },
    "le-lieu/traces": {
        title: "Archives et plants anciens du domaine",
        description: "Plants anciens, documents, photographies et archives : ce que le temps a laissé au domaine de Garanches, à Odenas.",
    },
    "le-lieu/ceux-qui-le-font-vivre": {
        title: "Les vignerons du domaine",
        description: "Les personnes, les gestes et la transmission qui font vivre le domaine de Garanches, au pied du Mont Brouilly.",
    },
    "les-vins": {
        title: "Vins de Brouilly et Bourgogne blanc",
        description: "Les vins du domaine de Garanches à Odenas : Brouilly, Beaujolais-Villages blanc, Bourgogne blanc. Des vins précis, vivants, en petites quantités.",
    },
    "les-vins/notre-facon-de-faire": {
        title: "Viticulture HVE et vinification",
        description: "Vignerons indépendants certifiés HVE : rangs enherbés, sols travaillés, vendanges à la main, assemblages et élevage au domaine de Garanches.",
    },
    "les-vins/cuvees": {
        title: "Brouilly, Beaujolais-Villages et Bourgogne blancs",
        description: "Les cuvées du domaine de Garanches : Brouilly, Beaujolais-Villages blanc et Bourgogne blanc. Commande auprès du domaine, expédition partout en France.",
    },
    "les-vins/terroirs": {
        title: "Terroirs granitiques du Mont Brouilly",
        description: "Parcelles, sols et granit du Mont Brouilly : les terroirs du domaine de Garanches, à Odenas dans le Beaujolais.",
    },
    "rencontrons-garanches": {
        title: "Dégustation et visites dans le Beaujolais",
        description: "Dégustation au domaine, visite des vignes, table d'hôtes et moments privés à Odenas, au pied du Mont Brouilly. Rencontrons-nous à Garanches.",
    },
    "rencontrons-garanches/les-rencontres": {
        title: "Table d'hôtes au domaine, Beaujolais",
        description: "Une table d'hôtes au domaine de Garanches : un repas, nos vins et des conversations, à Odenas au pied du Mont Brouilly.",
    },
    "rencontrons-garanches/deguster-au-domaine": {
        title: "Dégustation de Brouilly au domaine, Odenas",
        description: "Poussez la porte de la cave : dégustation des vins du domaine de Garanches à Odenas, du lundi au samedi de 9h à 18h. Brouilly et Bourgogne blanc.",
    },
    "rencontrons-garanches/decouvrir-les-vignes": {
        title: "Visite des vignes au Mont Brouilly",
        description: "Enfilez vos bottes : une promenade dans les vignes de Garanches au pied du Mont Brouilly, puis une dégustation de nos vins au domaine.",
    },
    "rencontrons-garanches/experiences-privees": {
        title: "Groupes et événements privés au domaine",
        description: "Famille, amis, associations, équipes : des moments privés au domaine de Garanches, dans le Beaujolais, jusqu'à une vingtaine de personnes.",
    },
    "rencontrons-garanches/evenements": {
        title: "Événements au domaine",
        description: "Réunir une équipe, célébrer une réussite, fêter un anniversaire : vos événements au domaine de Garanches à Odenas, autour d'un repas et des vins du domaine.",
    },
    "acheter": {
        title: "Commander nos vins de Brouilly",
        description: "Commandez les vins du domaine de Garanches par le formulaire ou par téléphone : expédition depuis notre cave à Odenas partout en France, ou retrait au domaine.",
    },
};

// Pages des vins (Les cuvées › un vin) : titre Google complet et première phrase de la description.
// Sans entrée ici, le titre et la description sont tirés du nom, du sous-titre et du texte du vin.
// Les vins blancs nomment le cépage et le Mont Brouilly : on les cherche aussi en « vin blanc de Brouilly ».
export const SEO_CUVEES: Record<string, { title: string; intro: string }> = {
    "bourgogne-blanc": {
        title: "Bourgogne blanc Chardonnay, Beaujolais | Domaine de Garanches",
        intro: "Bourgogne blanc : vin blanc de Chardonnay du domaine de Garanches, à Odenas au pied du Mont Brouilly.",
    },
    "beaujolais-villages-blanc": {
        title: "Beaujolais-Villages blanc, Chardonnay | Domaine de Garanches",
        intro: "Beaujolais-Villages blanc : vin blanc de Chardonnay du domaine de Garanches, à Odenas au pied du Mont Brouilly.",
    },
};
