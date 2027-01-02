# Routier économe : consignes pour Claude Code

Réponds et commente en français.

## Avant de commencer

Ne lire que ce que la demande touche ; aucun document ni `app.js` en entier.

1. `node outils/plan.mjs` : chaque fichier et son rôle, chaque section d'`app.js` (5 Ko).
2. `node outils/plan.mjs <mot>` (« station », « graphique »…) : les fonctions, le style, et ce que `docs/BRIEF.md` (ce que l'appli fait) et `docs/IDEES.md` (ouvert, écarté : ne pas reproposer) en disent, avec les chantiers de `docs/HISTORIQUE.md`. Lire ensuite les lignes utiles.
3. `node outils/plan.mjs =fonction` : son code ; `@fonction` : ses usages.
4. Avant de toucher à l'interface : « Principes tenus », en tête de `docs/IDEES.md`.

## Règles absolues

- **Dépôt public** : aucun lieu, trajet, coordonnée ni nom de profil personnel de l'auteur (ni dans le code, ni dans les tests, ni dans la doc, ni dans les messages de commit). Les mesures personnelles vivent dans un dépôt privé séparé ; on n'en reprend ici que des résultats en termes neutres (« long trajet par l'A10 »).
- **Fusion** : ne jamais demander s'il faut fusionner ni le proposer. Travailler sur la branche de la session ; fusionner dans `main` (et accepter la demande de fusion) seulement sur l'ordre explicite de l'auteur (« feu vert », « fusionne »).
- **Aucune clé** dans le dépôt ni dans la page (TomTom : chaque utilisateur colle la sienne, ou la reçoit par lien privé `#cle=…`).
- **Serveur Valhalla public** : un départ de requête par seconde au plus, une à la fois, jamais deux outils réels en même temps. Préférer le rejeu du cache à une recherche réelle.
- **La carte et le graphique restent visibles**, et l'appli exploite un maximum de pistes : ne pas en retirer pour aller plus vite.
- Garder l'attribution « © contributeurs OpenStreetMap ».
- **Après un envoi (push)** : finir le message par le numéro de version et la branche, par exemple « Version 3.151.0, envoyée sur `claude/…` ».

## Technique

- HTML, CSS et JavaScript simples : ni framework, ni dépendance, ni compilation. Publiable telle quelle sur GitHub Pages.
- `app.js` : une section par sujet (`// ---------- Titre ----------`) et une phrase au-dessus de chaque fonction : `outils/plan.mjs` s'en sert.
- Tests : `node --test`. Le modèle de coût, le moteur de recherche et le classement doivent rester testés.
- Appli installable : `sw.js` reste sans cache (on veut toujours la dernière version).
- Conso, usure et péage s'affichent par 100 km, les indemnités km en €/km ; le calcul reste en €/km.

## Interface

- Sobre, moderne, **une seule page**, mobile d'abord, boutons d'au moins 44 px (38 pour les lignes de la feuille de route, essayé et accepté par l'auteur), clair et sombre.
- **Deux écrans, pas un de plus** : **1031 × 689** (pliant ouvert en paysage, la référence) et **412 × 915** (téléphone classique, 21/9 ; l'encombrement se juge là). Le pliant fermé n'existe pas : aucun essai, aucune capture.
- Couleurs, tailles, arrondis : **seulement par les jetons de `:root`** (`styles.css`). Une couleur, un rôle : bleu = la marque et le recommandé, vert = les euros gagnés.
- Pas d'émoji : des pictogrammes SVG dessinés. Textes courts, factuels, impersonnels, sans tutoiement ni vouvoiement (« −65 € pour +1 h 19 »).
- Rien à tirer ou glisser pour voir l'essentiel.

## Pour chaque tâche, un skill

| Tâche | Skill |
|---|---|
| Publier une version (numéro, note, contrôles) | `nouvelle-version` |
| Savoir ce que rapporte un changement de la recherche | `banc-recherche` |
| Mettre à jour les tarifs (février, mai) | `maj-annuelle` |
| Essayer l'appli dans le navigateur, captures | `essai-appli` (dépôt privé) |

À la fin d'un chantier : `docs/IDEES.md` à jour (ouvert, écarté), et une entrée en tête de `docs/HISTORIQUE.md`, cinq lignes au plus. Passé 50 Ko, ses plus vieux chantiers vont dans `docs/archives/`.
