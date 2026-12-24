# Standards du site

Validés par Ambroise le 23 décembre 2026. Une modification ne se garde que si ces cibles restent atteintes.
Mesures de vitesse : `npm test` d'abord (construit le site avec un faux Sanity), puis un téléphone et une 4G lente simulés, milieu de trois essais.

## Qualité

| | Standard | Vérification | Cible |
|---|---|---|---|
| 1 | Parcours essentiels testés : âge, menu et langue, vin vers demande, formulaire, anciennes adresses | `npm test` (aucun vrai envoi, aucune vraie base) | 5 sur 5 |
| 2 | Pannes gérées : page de secours en français et en anglais, avec les contacts | `npm test` | Oui |
| 3 | Accessibilité | Outil axe, règles WCAG 2.1 A et AA, pages clés | 0 défaut |
| 4 | Code cohérent | `npx tsc --noEmit` ; recherche de doublons (jscpd) | 0 erreur ; 0,65 % de doublons au plus |
| 5 | Pas de fichiers inutiles | Recherche des usages ; suppression avec l'accord d'Ambroise | 0 |

## Sécurité

| | Standard | Vérification | Cible |
|---|---|---|---|
| 6 | Aucun secret dans le code (le dépôt est public) | Recherche dans le code et l'historique | 0 |
| 7 | Dépendances sans faille grave atteignable depuis le site | `npm audit --omit=dev`, puis tri | 0 |
| 8 | Entrées et accès contrôlés par le serveur, sur les trois adresses de `src/app/api` | `npm test` | 3 sur 3 |
| 9 | Protections du navigateur (en-têtes de `next.config.mjs`) | `npm test` | 6 ou plus |
| 10 | Données personnelles limitées | Liste des cookies et des envois | 2 cookies nécessaires, aucun traceur |

## Performance

| | Standard | Vérification | Cible |
|---|---|---|---|
| 11 | Affichage du contenu principal (LCP), site en ligne | Accueil, Contact, Les cuvées, Les Carnets | 1 s au plus |
| 12 | Réponse de la page Contact | Même outil | Moins de 0,6 s |
| 13 | Programme (JavaScript) envoyé au téléphone | Même outil, accueil | 230 Ko au plus |
| 14 | Page qui ne saute pas (CLS) | Même outil | 0,012 au plus sur le site de test |
| 15 | Vidéo d'accueil, sans différence visible | Taille des fichiers | 3,5 Mo sur téléphone, 7 Mo sur ordinateur |
