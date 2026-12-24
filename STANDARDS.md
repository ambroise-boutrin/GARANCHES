# Standards du site

Validés par Ambroise le 23 décembre 2026. Une modification ne se garde que si ces cibles restent atteintes.
Vitesse : `npm test` (construit le site avec un faux Sanity), puis `npm run mesures`. Après une mise en ligne : `npm run mesures -- https://www.domainedegaranches.com`, une seule fois.

## Qualité

| | Standard | Vérification | Cible |
|---|---|---|---|
| 1 | Parcours essentiels testés : âge, menu et langue, vin vers demande, formulaire, anciennes adresses | `npm test` (aucun vrai envoi, aucune vraie base) | 5 sur 5 |
| 2 | Pannes gérées : page de secours en français et en anglais, avec les contacts | `npm test` | Oui |
| 3 | Accessibilité | Outil axe-core, règles WCAG 2.1 A et AA : accueil (français, anglais, fenêtre d'âge), Les cuvées, Événements | 0 défaut |
| 4 | Code cohérent | `npx tsc --noEmit` ; `npx jscpd@4 src --min-tokens 60` | 0 erreur ; 0,65 % de doublons au plus |
| 5 | Pas de fichiers inutiles | Recherche du nom de chaque fichier de `public` et `src` ; suppression avec l'accord d'Ambroise | 0 |

## Sécurité

| | Standard | Vérification | Cible |
|---|---|---|---|
| 6 | Aucun secret dans le code (le dépôt est public) | Recherche de clés et de jetons dans le code et l'historique (`git log -p`) | 0 |
| 7 | Dépendances sans faille grave atteignable depuis le site | `npm audit --omit=dev`, puis tri | 0 |
| 8 | Entrées et accès contrôlés par le serveur, sur les trois adresses de `src/app/api` | `npm test` | 3 sur 3 |
| 9 | Protections du navigateur (en-têtes de `next.config.mjs`) | `npm test` pour les 5 du projet ; en ligne, `curl -I` pour la sixième (HTTPS obligatoire), ajoutée par Vercel | 6 ou plus |
| 10 | Données personnelles limitées | Cookies visibles dans le navigateur (`age-confirmed`, `langue`) et envois des formulaires | 2 cookies nécessaires, aucun traceur |

## Performance

| | Standard | Vérification | Cible |
|---|---|---|---|
| 11 | Affichage du contenu principal (LCP), site en ligne | `npm run mesures -- <adresse>` | 1 s au plus sur les quatre pages |
| 12 | Réponse de la page Contact, site en ligne | `npm run mesures -- <adresse>` | Moins de 0,6 s |
| 13 | Programme (JavaScript compressé) envoyé au téléphone | `npm run mesures`, accueil | 230 Ko au plus |
| 14 | Page qui ne saute pas (CLS) | `npm run mesures` | 0,012 au plus (12 dans le tableau) |
| 15 | Vidéo d'accueil, sans différence visible | Taille des fichiers de `public/videos`, puis l'œil d'Ambroise | 3,5 Mo sur téléphone, 7 Mo sur ordinateur |
