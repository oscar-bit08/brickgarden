# 🌱 BrickGarden

Application web qui exploite un inventaire de briques au format JSON : elle affiche les pièces
disponibles (références, couleurs, quantités) et calcule automatiquement quelles fleurs peuvent
être construites avec le stock.

Réalisation professionnelle n°1 — BTS SIO option SLAM (épreuve E6), BTS blanc 12/2026.

**Accès unique aux productions : ce dépôt GitHub** (code source, historique de commits, README, jeu d'essai, captures).

## Flux de l'application

```
[data/inventaire.json] ---> [Parseur et moteur de filtrage JS (script.js)] ---> [Rendu DOM : HTML5 / CSS3]
```

## Structure du projet

```
BrickGarden/
├── index.html            → structure de la page
├── style.css             → mise en page responsive et briques dessinées en "3D" (CSS)
├── script.js             → lecture du JSON, vérification, filtres, calcul des fleurs
├── data/
│   ├── inventaire.json   → stock de pièces (id, nom, couleur, hex, quantite)
│   └── fleurs.json       → recettes des fleurs (pièces nécessaires)
├── jeu-essai/            → inventaires de test (complet, vide)
└── docs/captures/        → captures d'écran du jeu d'essai
```

## Format des données

Une pièce dans `data/inventaire.json` :

```json
{ "id": "B001", "nom": "Brique 2x2", "couleur": "Rouge", "hex": "#d32f2f", "quantite": 10 }
```

Une fleur dans `data/fleurs.json` :

```json
{ "nom": "Tulipe rouge", "emoji": "🌷", "pieces": [ { "id": "B001", "quantite": 3 } ] }
```

Une fleur est **réalisable** si, pour chaque pièce de sa recette, la quantité en stock
est supérieure ou égale à la quantité demandée. Dans chaque recette, chaque pièce est marquée
**disponible** (vert) ou **manquant** (rouge).

## Cas limites gérés

- **Stock nul** : une pièce à 0 est grisée, les fleurs qui en ont besoin sont « impossibles ».
- **Stock vide** (aucune pièce ou toutes à 0) : message d'alerte, aucune erreur dans la console.
- **Référence manquante** : une pièce sans `id`, avec une quantité invalide, ou une recette qui
  utilise une référence absente de l'inventaire est signalée dans le bandeau de vérification.

## Récupérer et lancer le projet en local

```
git clone https://github.com/oscar-bit08/brickgarden.git
cd brickgarden
```

Le navigateur bloque la lecture des fichiers JSON si on ouvre `index.html` en double-cliquant
dessus. Il faut un petit serveur local :

- **VS Code** : extension *Live Server*, clic droit sur `index.html` → *Open with Live Server*
- **ou** dans un terminal, dans le dossier du projet : `python -m http.server 8000`
  puis ouvrir http://localhost:8000

## Jeu d'essai et recette

Pour jouer un test, remplacer le contenu de `data/inventaire.json` par celui du fichier indiqué,
recharger la page, puis remettre le fichier d'origine (`git checkout data/inventaire.json`).

| N° | Scénario | Inventaire utilisé | Résultat attendu | Résultat obtenu |
|----|----------|--------------------|------------------|-----------------|
| 1 | Stock complet | `jeu-essai/inventaire-complet.json` | 6 fleurs réalisables sur 6, message vert | ✅ conforme |
| 2 | Stock partiel | `data/inventaire.json` (d'origine) | 4 fleurs réalisables sur 6 ; Rose et Lavande impossibles avec pièces manquantes indiquées | ✅ conforme |
| 3 | Stock vide | `jeu-essai/inventaire-vide.json` | Message d'alerte « stock vide », 0 fleur réalisable, aucune erreur console | ✅ conforme |
| 4 | Filtre couleur « Vert » | `data/inventaire.json` | 2 pièces affichées | ✅ conforme |
| 5 | Filtre fleurs « réalisables » / « impossibles » | `data/inventaire.json` | 4 fleurs / 2 fleurs | ✅ conforme |
| 6 | Quantité négative dans le JSON | `data/inventaire.json` modifié | Message rouge listant l'erreur | ✅ conforme |
| 7 | Affichage mobile (375 px) | `data/inventaire.json` | Cartes empilées, texte lisible | ✅ conforme |

Captures d'écran : dossier [docs/captures](docs/captures).

## Versionnement

Commits atomiques : un commit par fonctionnalité ou correction
(structure, données, affichage, filtres, cas limites, documentation).
