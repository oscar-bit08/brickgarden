# BrickGarden - Guide du code

Ce document explique **à quoi sert le projet**, **comment il est organisé** et **où trouver dans le code**
la fonction qui réalise chaque fonctionnalité. Les numéros de ligne correspondent à la version actuelle
des fichiers (si tu ajoutes du code au-dessus, ils se décalent : cherche alors le nom de la fonction).

---

## 1. But du projet

BrickGarden est une page web qui permet de **visualiser un inventaire de briques** (stocké dans un fichier JSON)
et de savoir **quelles fleurs en briques on peut construire** avec le stock disponible.

Le site répond à quatre questions :

1. Quelles pièces ai-je en stock, et en quelle quantité ?
2. Mon fichier JSON est-il correct (pas de champ manquant, pas de quantité négative) ?
3. Quelles fleurs puis-je construire avec ce stock ?
4. Pour une fleur impossible, quelles pièces me manquent, et combien ?

Contraintes du sujet (BTS SIO SLAM, épreuve E6, Réalisation 1) :

- HTML / CSS / JavaScript « pur », sans framework ni bibliothèque.
- Les données viennent de fichiers **JSON**, pas d'une base de données.
- Code volontairement simple (boucles `for`, concaténation de texte) et très commenté.

---

## 2. Arborescence

```
BrickGarden/
├── index.html                  Structure de la page (zones vides remplies par le JS)
├── style.css                   Apparence : thème vert, cartes, briques dessinées en CSS
├── script.js                   Toute la logique (chargement, vérification, affichage, calcul)
├── data/
│   ├── inventaire.json         Les pièces en stock (8 références)
│   └── fleurs.json             Les recettes des fleurs (6 fleurs)
├── jeu-essai/
│   ├── inventaire-complet.json Toutes les quantités à 20  -> toutes les fleurs réalisables
│   └── inventaire-vide.json    Aucune pièce               -> test du cas « stock vide »
├── docs/
│   ├── captures/               Captures d'écran des tests (stock complet, partiel, vide, mobile)
│   └── guide-du-code.md        Ce fichier
└── README.md                   Présentation, lancement, jeu d'essai (tableau des 7 tests)
```

---

## 3. Fonctionnement général

```
Ouverture de la page
        │
        ▼
chargerDonnees()  ── fetch(inventaire.json) + fetch(fleurs.json)
        │
        ├─ échec  ──► message rouge « Impossible de charger les fichiers JSON »
        │
        ▼ succès
verifierInventaire()       ► message vert / alerte stock vide / liste d'erreurs
remplirFiltreCouleurs()    ► remplit la liste déroulante des couleurs
afficherInventaire()       ► cartes des pièces + 2 statistiques
afficherFleurs()           ► cartes des fleurs + 1 statistique
        │
        ▼
L'utilisateur change un filtre ──► afficherInventaire() ou afficherFleurs() est rappelée
```

Idée centrale : **le JavaScript ne dessine rien lui-même**. Il construit du texte HTML dans une variable
(`html += ...`), puis le place dans une zone vide de `index.html` avec `zone.innerHTML = html`.

---

## 4. Où trouver chaque fonctionnalité

### 4.1 Dans `script.js`

| Fonctionnalité | Fonction | Lignes |
|---|---|---|
| Variables qui contiennent les données chargées | `inventaire`, `fleurs` (variables globales) | 17 et 20 |
| Lecture des deux fichiers JSON avec `fetch` | `chargerDonnees()` | 29-68 |
| Message d'erreur si le chargement échoue (ex : `file://`) | bloc `catch` de `chargerDonnees()` | 56-67 |
| Vérification : id manquant | `verifierInventaire()` | 84-87 |
| Vérification : couleur manquante | `verifierInventaire()` | 89-92 |
| Vérification : quantité négative ou non numérique | `verifierInventaire()` | 94-97 |
| Vérification : une fleur utilise une pièce inconnue | `verifierInventaire()` | 100-109 |
| Calcul du total de pièces (détection du stock vide) | `verifierInventaire()` | 111-117 |
| Alerte « le stock est vide » | `verifierInventaire()`, branche `total === 0` | 122-126 |
| Message vert « Fichier JSON vérifié » | `verifierInventaire()`, branche sans erreur | 127-130 |
| Liste rouge des problèmes trouvés | `verifierInventaire()`, dernière branche | 131-139 |
| Retrouver une pièce à partir de son id | `trouverPiece(id)` | 148-155 |
| Remplir le filtre de couleurs (sans doublon) | `remplirFiltreCouleurs()` | 163-185 |
| Afficher les cartes des pièces | `afficherInventaire()` | 188-245 |
| Appliquer le filtre de couleur | `afficherInventaire()` | 190 et 207-210 |
| Griser une pièce en rupture (quantité 0) | `afficherInventaire()` | 212-216 |
| Message « Aucune pièce à afficher. » | `afficherInventaire()` | 234-237 |
| Statistiques « références » et « pièces au total » | `afficherInventaire()` | 242-244 |
| Calculer les pièces manquantes d'une fleur | `calculerPiecesManquantes(fleur)` | 254-278 |
| Afficher les cartes des fleurs | `afficherFleurs()` | 281-365 |
| Décider si une fleur est réalisable | `afficherFleurs()` | 293-300 |
| Appliquer le filtre « réalisables / impossibles » | `afficherFleurs()` | 302-308 |
| Ligne « ✅ disponible » ou « ❌ manquant (il en manque N) » | `afficherFleurs()` | 327-351 |
| Cas d'une référence inconnue : « (référence inconnue) » | `afficherFleurs()` | 335 |
| Message « Aucune fleur ne correspond à ce filtre. » | `afficherFleurs()` | 356-359 |
| Statistique « fleurs réalisables » (ex : 4 / 6) | `afficherFleurs()` | 363-364 |
| Réaction aux changements de filtre | `addEventListener("change", ...)` | 373-374 |
| Démarrage du programme | appel `chargerDonnees()` | 380 |

### 4.2 Dans `index.html`

| Élément | Identifiant | Ligne | Rempli par |
|---|---|---|---|
| Statistique : nombre de références | `nb-references` | 30 | `afficherInventaire()` |
| Statistique : nombre total de pièces | `nb-pieces` | 34 | `afficherInventaire()` |
| Statistique : fleurs réalisables | `nb-fleurs` | 38 | `afficherFleurs()` |
| Zone des messages de vérification | `verification` | 45 | `verifierInventaire()` et `chargerDonnees()` |
| Filtre par couleur | `filtre-couleur` | 53 | `remplirFiltreCouleurs()` |
| Cartes des pièces | `liste-inventaire` | 59 | `afficherInventaire()` |
| Filtre des fleurs (toutes / réalisables / impossibles) | `filtre-fleurs` | 68 | valeurs écrites en dur dans le HTML |
| Cartes des fleurs | `liste-fleurs` | 75 | `afficherFleurs()` |

Le script est chargé **en fin de page** (ligne 86) pour que tous ces éléments existent déjà quand `script.js` démarre.

### 4.3 Dans `style.css`

| Ce que tu veux modifier | Sélecteur | Ligne |
|---|---|---|
| Couleur de fond, police de la page | `body` | 7 |
| Titre vert en haut | `header`, `header h1` | 15 et 22 |
| Bandeau de statistiques (3 chiffres) | `.stats`, `.stat` | 46 et 52 |
| Message vert / message rouge de vérification | `.message-ok`, `.message-erreur` | 73 et 79 |
| Grille responsive des cartes | `.grille` | 86 |
| Aspect d'une carte | `.carte` | 93 |
| Perspective de la brique | `.scene` | 116 |
| Brique (rectangle penché, ombre = épaisseur) | `.brique` | 125 |
| Plots dessus la brique | `.plot`, `.plot-gauche`, `.plot-droite` | 136, 147, 151 |
| Pièce grisée (rupture) | `.rupture` | 156 |
| Emoji de la fleur | `.emoji` | 161 |
| Bordure verte / rouge d'une fleur | `.realisable`, `.impossible` | 166 et 171 |
| Étiquettes « Réalisable » / « Pièces manquantes » | `.etiquette-ok`, `.etiquette-non` | 176 et 181 |
| Lignes de recette vertes / rouges | `.etat-ok`, `.etat-non` | 187 et 191 |
| Pied de page | `footer` | 203 |

La responsivité vient de `grid-template-columns: repeat(auto-fill, minmax(200px, 1fr))` (ligne 89) :
le navigateur place autant de colonnes de 200 px minimum que la largeur le permet, sans règle séparée pour mobile.

---

## 5. Format des données

### 5.1 `data/inventaire.json`

```json
{
  "pieces": [
    { "id": "B001", "nom": "Brique 2x2", "couleur": "Rouge", "hex": "#d32f2f", "quantite": 10 }
  ]
}
```

| Champ | Rôle | Utilisé par |
|---|---|---|
| `id` | Référence unique de la pièce (B = brique, P = plaque, T = tige) | toutes les fonctions (`trouverPiece`) |
| `nom` | Nom affiché sur la carte | `afficherInventaire()` |
| `couleur` | Texte de la couleur, utilisé pour le filtre | `remplirFiltreCouleurs()`, `afficherInventaire()` |
| `hex` | Code couleur CSS pour dessiner la brique | `afficherInventaire()` (ligne 222) |
| `quantite` | Nombre de pièces en stock | calculs de stock et de fleurs |

### 5.2 `data/fleurs.json`

```json
{
  "fleurs": [
    {
      "nom": "Tulipe rouge",
      "emoji": "🌷",
      "pieces": [ { "id": "B001", "quantite": 3 }, { "id": "T001", "quantite": 1 } ]
    }
  ]
}
```

Chaque fleur est une **recette** : la liste des `id` de pièces et la quantité nécessaire de chacune.
C'est la clé `id` qui relie `fleurs.json` à `inventaire.json`.

### 5.3 État actuel des fleurs avec le stock fourni

| Fleur | Résultat | Pourquoi |
|---|---|---|
| Tulipe rouge, Tournesol, Marguerite, Plante verte en pot | ✅ réalisables | stock suffisant |
| Rose | ❌ | il manque 2 briques roses (B003 : 2 en stock, 4 nécessaires) |
| Lavande en pot | ❌ | il manque 2 briques violettes (B005 : 4 en stock, 6 nécessaires) |

Résultat affiché : **4 / 6** fleurs réalisables, 52 pièces au total, 8 références.

---

## 6. Cas limites gérés

| Situation | Comportement | Où c'est géré |
|---|---|---|
| Stock vide (`{"pieces": []}` ou toutes quantités à 0) | Alerte rouge, aucune erreur dans la console | `verifierInventaire()` 122-126 |
| Clé `pieces` absente du JSON | Remplacée par un tableau vide (`\|\| []`) | `chargerDonnees()` 44 et 49 |
| Quantité négative ou texte | Message « quantité invalide » | `verifierInventaire()` 95-97 |
| Champ `id` ou `couleur` manquant | Message d'erreur dans la liste rouge | `verifierInventaire()` 85-92 |
| Fleur qui référence une pièce inexistante | Erreur dans la liste + « (référence inconnue) » | `verifierInventaire()` 101-109 et `afficherFleurs()` 335 |
| Filtre sans résultat | Message « Aucune ... à afficher » | `afficherInventaire()` 235 et `afficherFleurs()` 357 |
| Page ouverte en double-clic (`file://`) | Message expliquant d'utiliser un serveur | `chargerDonnees()` 56-67 |

---

## 7. Recettes pour modifier le projet

**Ajouter une nouvelle pièce** : ajouter une ligne dans `data/inventaire.json` avec un `id` unique.
Rien à changer dans le code : la carte, le filtre de couleur et les statistiques se mettent à jour seuls.

**Ajouter une nouvelle fleur** : ajouter un bloc dans `data/fleurs.json` avec les `id` des pièces utilisées.
Elle apparaît automatiquement, et son état (réalisable ou non) est calculé.

**Changer une règle de vérification** : modifier `verifierInventaire()` (script.js, lignes 76-140).
Pour une nouvelle règle, ajouter un `if` qui fait `erreurs.push("message")`.

**Changer l'aspect d'une carte de pièce** : modifier le texte construit dans `afficherInventaire()`
(lignes 218-231) et les styles `.carte`, `.brique`, `.plot` dans `style.css`.

**Tester un autre inventaire** : remplacer temporairement le chemin dans `chargerDonnees()` (ligne 38)
par `jeu-essai/inventaire-complet.json` ou `jeu-essai/inventaire-vide.json`, puis recharger la page.
Remets `data/inventaire.json` ensuite.

---

## 8. Lancer le site en local

`fetch()` est bloqué quand la page est ouverte en double-cliquant sur `index.html` (adresse `file://`).
Il faut un petit serveur local, par exemple dans le dossier `BrickGarden` :

```powershell
python -m http.server 8000
```

puis ouvrir <http://localhost:8000>. L'extension *Live Server* de VS Code fait la même chose.

---

## 9. Choix de conception (utile à l'oral)

- **Pas de framework** : le sujet demande du HTML/CSS/JS de base, et le code reste lisible par un débutant.
- **`for` classique plutôt que `map`/`filter`** : plus long, mais chaque étape se lit comme une phrase.
- **Une seule source de vérité** : tout le contenu affiché vient des JSON. Le code ne contient aucun nom de pièce ni de fleur.
- **Vérification avant affichage** : `verifierInventaire()` est appelée avant les fonctions d'affichage, ce qui permet
  de signaler un fichier incorrect sans faire planter la page.
- **Briques en CSS** : aucune image. Une `div` colorée avec `perspective`, `rotateX` et `box-shadow` suffit à donner un effet 3D.
- **Ce qui n'est pas fait (volontairement)** : pas de modification de l'inventaire depuis la page, pas de sauvegarde,
  pas de base de données. Ce sont des évolutions possibles, pas des oublis.
