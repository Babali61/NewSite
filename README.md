# NewSite

Builder **open source** et **gratuit** pour créer un site web **sans code** : thème configurable + blocs assemblables (drag-and-drop).

> Public principal : personnes **non-développeuses**. Les commandes ci-dessous sont destinées aux contributeurs / mainteneurs du projet.

## Pour les non-devs (parcours prévu)

1. Ouvrir l’app dans le navigateur (lien web).
2. Choisir un modèle (ex. portfolio).
3. Modifier textes, images et couleurs.
4. Ajouter / réordonner des blocs.
5. Voir le résultat sur une URL preview.
6. Publier → obtenir une **URL publique gratuite**.

Pas de terminal, pas de Git, pas de compte technique (GitHub, Netlify, etc.) côté utilisateur final.

## Stack (contributeurs)

| Couche | Choix |
| --- | --- |
| Éditeur | Vite + React + SCSS |
| Drag-and-drop | [@dnd-kit](https://dndkit.com) |
| API | Node |
| Données | SQLite local (`node:sqlite`) — Postgres free tier prévu en prod |
| Licence | MIT |

## Structure du monorepo

```
apps/
  editor/     # App Vite React — parcours non-dev
  api/        # API Node (enregistrement et publication SQLite)
packages/
  theme/      # Tokens SCSS + variables CSS
  blocks/     # Composants blocs + schémas de props
  document/   # Types PageDocument + validation
  render/     # Rendu de page (éditeur + site public)
```

## Démarrer en local (devs)

Prérequis : **Node.js 22+** (l’API utilise `node:sqlite`).

```bash
npm install
npm run dev          # éditeur → http://localhost:5173
npm run dev:api      # API SQLite → http://localhost:3001
```

## Scripts utiles

| Commande | Rôle |
| --- | --- |
| `npm run dev` / `dev:editor` | Lancer l’éditeur |
| `npm run dev:api` | Lancer l’API SQLite |
| `npm run build` | Build de production de l’éditeur |

## Statut

L’éditeur local est en place. Le brouillon reste dans le navigateur (`localStorage`).

- Trois modèles : portfolio, présentation, page vide.
- Vingt-et-un blocs, rangés en dossiers : Structure, Textes, Médias, Listes, Action, Preuve. On les ajoute en les glissant ou en cliquant.
- Plusieurs pages par site. Le menu ouvre la page dont le lien porte le même nom. L’accueil est à la racine, les autres pages à `/s/:slug/:page`.
- Textes modifiables sur la page et dans le panneau de propriétés.
- Trois couleurs de page : principale, texte, fond.
- Apparence de chaque bloc : disposition (empilé, 1/2, 1/3, 2/3), largeur, alignement, fond, marge interne, coins. Images, galerie et vidéos ont en plus une taille et un format (paysage, carré, portrait).
- Mise en page de la page : largeur (étroite, normale, large, pleine) et espacement (serré, normal, aéré).
- **Voir le site** ouvre l’aperçu local (`/preview`).
- **Publier** enregistre le document dans SQLite et donne une adresse `/s/:slug`. L’API doit tourner (`npm run dev:api`).

Pas encore de compte, de lien magique, ni d’hébergement public. Postgres et une URL gratuite réelle restent à faire.
