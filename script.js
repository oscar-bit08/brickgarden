// =========================================================
// BRICKGARDEN - script.js
// Rôle de ce fichier :
//   1. Charger les fichiers JSON (inventaire des pièces + recettes des fleurs)
//   2. Vérifier que les données du JSON sont correctes
//   3. Afficher l'inventaire (avec un filtre par couleur)
//   4. Calculer et afficher les fleurs réalisables avec le stock
// =========================================================


// ---------------------------------------------------------
// VARIABLES GLOBALES
// Elles sont accessibles depuis toutes les fonctions du fichier.
// ---------------------------------------------------------

// Tableau qui contiendra toutes les pièces (lu depuis data/inventaire.json)
let inventaire = [];

// Tableau qui contiendra toutes les fleurs (lu depuis data/fleurs.json)
let fleurs = [];


// ---------------------------------------------------------
// 1. CHARGEMENT DES DONNÉES JSON
// ---------------------------------------------------------

// "async" veut dire que la fonction peut attendre (avec "await")
// que les fichiers soient téléchargés avant de continuer.
async function chargerDonnees() {
  // "try" : on essaie d'exécuter le code.
  // Si une erreur arrive, on passe directement dans le "catch" plus bas.
  try {
    // On demande le fichier inventaire.json au serveur.
    // "fetch" télécharge un fichier (comme le navigateur télécharge une page).
    // Elle ne renvoie pas le contenu tout de suite, mais une réponse "à venir" (une Promise).
    // "await" met la fonction en pause jusqu'à l'arrivée de cette réponse, puis continue
    // avec le résultat. Le reste de la page ne se fige pas. (await ne marche que dans une fonction "async")
    const reponseInventaire = await fetch("data/inventaire.json");
    // On transforme le texte reçu en objet JavaScript
    const donneesInventaire = await reponseInventaire.json();
    // Le fichier contient { "pieces": [...] }, on garde seulement le tableau
    // "|| []" : si la clé "pieces" est absente du JSON, on utilise un tableau vide
    // (ça évite une erreur dans la console)
    inventaire = donneesInventaire.pieces || [];

    // Même chose pour le fichier des fleurs
    const reponseFleurs = await fetch("data/fleurs.json");
    const donneesFleurs = await reponseFleurs.json();
    fleurs = donneesFleurs.fleurs || [];

    // Les données sont chargées : on peut tout afficher
    verifierInventaire();
    remplirFiltreCouleurs();
    afficherInventaire();
    afficherFleurs();
  } catch (erreur) {
    // Si on arrive ici, le chargement a échoué.
    // Cas le plus fréquent : la page a été ouverte en double-cliquant sur
    // index.html (adresse "file://"). Le navigateur bloque alors fetch().
    // Il faut passer par un petit serveur (par exemple Live Server).
    const zone = document.getElementById("verification");
    zone.innerHTML =
      '<p class="message-erreur">❌ Impossible de charger les fichiers JSON. ' +
      "Ouvre le site avec un serveur (extension Live Server de VS Code).</p>";
    // On affiche aussi l'erreur technique dans la console (F12)
    console.error(erreur);
  }
}


// ---------------------------------------------------------
// 2. VÉRIFICATION DES DONNÉES DE L'INVENTAIRE
// On contrôle que chaque pièce possède bien tous ses champs.
// ---------------------------------------------------------

function verifierInventaire() {
  // Liste des problèmes trouvés (vide au départ)
  let erreurs = [];

  // On parcourt toutes les pièces une par une
  for (let i = 0; i < inventaire.length; i++) {
    const piece = inventaire[i];

    // Chaque pièce doit avoir un identifiant
    if (!piece.id) {
      erreurs.push("La pièce n°" + (i + 1) + " n'a pas d'identifiant (id).");
    }

    // Chaque pièce doit avoir une couleur
    if (!piece.couleur) {
      erreurs.push("La pièce " + piece.id + " n'a pas de couleur.");
    }

    // La quantité doit être un nombre positif ou égal à zéro
    if (typeof piece.quantite !== "number" || piece.quantite < 0) {
      erreurs.push("La pièce " + piece.id + " a une quantité invalide.");
    }
  }

  // On vérifie aussi que chaque fleur utilise des pièces qui existent
  for (let i = 0; i < fleurs.length; i++) {
    const fleur = fleurs[i];
    for (let j = 0; j < fleur.pieces.length; j++) {
      const idDemande = fleur.pieces[j].id;
      if (trouverPiece(idDemande) === null) {
        erreurs.push("La fleur " + fleur.nom + " utilise une pièce inconnue : " + idDemande);
      }
    }
  }

  // On calcule le nombre total de pièces en stock (pour détecter un stock vide)
  let total = 0;
  for (let i = 0; i < inventaire.length; i++) {
    if (typeof inventaire[i].quantite === "number") {
      total = total + inventaire[i].quantite;
    }
  }

  // On affiche le résultat de la vérification dans la page
  const zone = document.getElementById("verification");

  if (total === 0) {
    // CAS LIMITE : stock vide (aucune pièce, ou toutes les quantités à 0)
    // On affiche un message d'alerte clair, sans provoquer d'erreur dans la console
    zone.innerHTML = '<p class="message-erreur">⚠️ Alerte : le stock est vide. ' +
      "Aucune fleur ne peut être construite.</p>";
  } else if (erreurs.length === 0) {
    // Aucune erreur : message vert
    zone.innerHTML = '<p class="message-ok">✅ Fichier JSON vérifié : ' +
      inventaire.length + " pièces valides, aucune erreur trouvée.</p>";
  } else {
    // Des erreurs : on les affiche toutes dans une liste rouge
    let html = '<div class="message-erreur"><p>⚠️ Problèmes trouvés dans le JSON :</p><ul>';
    for (let i = 0; i < erreurs.length; i++) {
      html += "<li>" + erreurs[i] + "</li>";
    }
    html += "</ul></div>";
    zone.innerHTML = html;
  }
}


// ---------------------------------------------------------
// FONCTION OUTIL : retrouver une pièce grâce à son identifiant
// Renvoie la pièce trouvée, ou null si elle n'existe pas.
// ---------------------------------------------------------

function trouverPiece(id) {
  for (let i = 0; i < inventaire.length; i++) {
    if (inventaire[i].id === id) {
      return inventaire[i];   // Trouvée : on la renvoie tout de suite
    }
  }
  return null;                // Parcours terminé sans la trouver
}


// ---------------------------------------------------------
// 3. AFFICHAGE DE L'INVENTAIRE
// ---------------------------------------------------------

// Ajoute chaque couleur (une seule fois) dans la liste déroulante du filtre
function remplirFiltreCouleurs() {
  const select = document.getElementById("filtre-couleur");

  // Tableau des couleurs déjà ajoutées, pour éviter les doublons
  let couleursDejaAjoutees = [];

  for (let i = 0; i < inventaire.length; i++) {
    const couleur = inventaire[i].couleur;

    // "includes" vérifie si la couleur est déjà dans le tableau
    if (!couleursDejaAjoutees.includes(couleur)) {
      couleursDejaAjoutees.push(couleur);

      // On crée une nouvelle option <option> pour le select
      const option = document.createElement("option");
      option.value = couleur;
      option.textContent = couleur;
      // "appendChild" accroche l'option (créée en mémoire, donc invisible) à la fin
      // de la liste déroulante : c'est à ce moment qu'elle apparaît dans la page
      select.appendChild(option);
    }
  }
}

// Affiche les cartes des pièces (en tenant compte du filtre de couleur)
function afficherInventaire() {
  // On lit la couleur choisie dans le filtre
  const couleurChoisie = document.getElementById("filtre-couleur").value;

  // On récupère la zone où mettre les cartes
  const zone = document.getElementById("liste-inventaire");

  // On construit tout le HTML dans une variable texte
  let html = "";

  // Compteur du nombre total de pièces (pour les statistiques)
  let totalPieces = 0;

  for (let i = 0; i < inventaire.length; i++) {
    const piece = inventaire[i];

    // On ajoute la quantité au total (quel que soit le filtre)
    totalPieces = totalPieces + piece.quantite;

    // Si un filtre est actif et que la couleur ne correspond pas, on passe à la pièce suivante
    if (couleurChoisie !== "toutes" && piece.couleur !== couleurChoisie) {
      continue;
    }

    // Si la quantité vaut 0, on ajoute la classe "rupture" pour griser la carte
    let classeRupture = "";
    if (piece.quantite === 0) {
      classeRupture = " rupture";
    }

    // Construction de la carte : brique dessinée en CSS + informations
    html += '<div class="carte' + classeRupture + '">';
    html += '  <div class="scene">';
    // La couleur de la brique vient directement du JSON (champ "hex")
    html += '    <div class="brique" style="background-color:' + piece.hex + '">';
    html += '      <div class="plot plot-gauche"></div>';
    html += '      <div class="plot plot-droite"></div>';
    html += "    </div>";
    html += "  </div>";
    html += "  <h3>" + piece.nom + "</h3>";
    html += "  <p>Couleur : " + piece.couleur + "</p>";
    html += "  <p>Référence : " + piece.id + "</p>";
    html += "  <p><strong>Stock : " + piece.quantite + "</strong></p>";
    html += "</div>";
  }

  // Si aucune pièce n'est affichée (inventaire vide ou filtre sans résultat), on prévient l'utilisateur
  if (html === "") {
    html = "<p>Aucune pièce à afficher.</p>";
  }

  // On place le HTML construit dans la page
  zone.innerHTML = html;

  // Mise à jour des statistiques en haut de la page
  document.getElementById("nb-references").textContent = inventaire.length;
  document.getElementById("nb-pieces").textContent = totalPieces;
}


// ---------------------------------------------------------
// 4. CALCUL ET AFFICHAGE DES FLEURS RÉALISABLES
// ---------------------------------------------------------

// Pour une fleur donnée, renvoie la liste des pièces qui manquent.
// Si la liste est vide, la fleur est réalisable.
function calculerPiecesManquantes(fleur) {
  let manquantes = [];

  // On regarde chaque pièce demandée par la recette de la fleur
  for (let i = 0; i < fleur.pieces.length; i++) {
    const besoin = fleur.pieces[i];           // ex : { id: "B001", quantite: 3 }
    const piece = trouverPiece(besoin.id);    // la pièce correspondante dans le stock

    // Quantité disponible (0 si la pièce n'existe pas dans l'inventaire)
    let enStock = 0;
    if (piece !== null) {
      enStock = piece.quantite;
    }

    // S'il n'y a pas assez de pièces, on note combien il en manque
    if (enStock < besoin.quantite) {
      manquantes.push({
        id: besoin.id,
        manque: besoin.quantite - enStock
      });
    }
  }

  return manquantes;
}

// Affiche les cartes des fleurs (en tenant compte du filtre)
function afficherFleurs() {
  // Valeur du filtre : "toutes", "realisables" ou "impossibles"
  const filtre = document.getElementById("filtre-fleurs").value;
  const zone = document.getElementById("liste-fleurs");

  let html = "";
  let nombreRealisables = 0;

  for (let i = 0; i < fleurs.length; i++) {
    const fleur = fleurs[i];

    // On calcule ce qui manque pour cette fleur
    const manquantes = calculerPiecesManquantes(fleur);

    // La fleur est réalisable s'il ne manque aucune pièce
    const estRealisable = manquantes.length === 0;

    if (estRealisable) {
      nombreRealisables++;
    }

    // Application du filtre choisi par l'utilisateur
    if (filtre === "realisables" && !estRealisable) {
      continue;   // On cache les fleurs impossibles
    }
    if (filtre === "impossibles" && estRealisable) {
      continue;   // On cache les fleurs réalisables
    }

    // Bordure verte ou rouge selon le résultat
    let classe = "impossible";
    if (estRealisable) {
      classe = "realisable";
    }

    html += '<div class="carte ' + classe + '">';
    html += '  <div class="emoji">' + fleur.emoji + "</div>";
    html += "  <h3>" + fleur.nom + "</h3>";

    // Message selon que la fleur est réalisable ou non
    if (estRealisable) {
      html += '<p class="etiquette-ok">✅ Réalisable</p>';
    } else {
      html += '<p class="etiquette-non">❌ Pièces manquantes</p>';
    }

    // Liste des pièces nécessaires pour la recette, avec l'état de chacune :
    // "disponible" (assez de stock) ou "manquant" (pas assez de stock)
    html += "<ul>";
    for (let j = 0; j < fleur.pieces.length; j++) {
      const besoin = fleur.pieces[j];
      const piece = trouverPiece(besoin.id);

      // Nom lisible de la pièce, et stock disponible
      let nomPiece = besoin.id + " (référence inconnue)";   // cas limite : référence manquante
      let enStock = 0;
      if (piece !== null) {
        nomPiece = piece.nom + " " + piece.couleur;
        enStock = piece.quantite;
      }

      if (enStock >= besoin.quantite) {
        // Assez de stock : ligne verte
        html += '<li class="etat-ok">✅ ' + besoin.quantite + " × " + nomPiece + " : disponible</li>";
      } else {
        // Pas assez de stock : ligne rouge avec le nombre de pièces manquantes
        html += '<li class="etat-non">❌ ' + besoin.quantite + " × " + nomPiece +
          " : manquant (il en manque " + (besoin.quantite - enStock) + ")</li>";
      }
    }
    html += "</ul>";

    html += "</div>";
  }

  // Si le filtre ne laisse aucune fleur, on affiche un petit message
  if (html === "") {
    html = "<p>Aucune fleur ne correspond à ce filtre.</p>";
  }

  zone.innerHTML = html;

  // Statistique : "4 / 6" par exemple
  document.getElementById("nb-fleurs").textContent = nombreRealisables + " / " + fleurs.length;
}


// ---------------------------------------------------------
// ÉCOUTEURS D'ÉVÉNEMENTS
// Quand l'utilisateur change un filtre, on réaffiche la liste concernée.
// ---------------------------------------------------------

document.getElementById("filtre-couleur").addEventListener("change", afficherInventaire);
document.getElementById("filtre-fleurs").addEventListener("change", afficherFleurs);


// ---------------------------------------------------------
// DÉMARRAGE : on lance le chargement des données dès l'ouverture de la page
// ---------------------------------------------------------
chargerDonnees();
