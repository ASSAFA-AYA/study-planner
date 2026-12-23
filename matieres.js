const form = document.getElementById("form-matiere");
const nomInput = document.getElementById("nom-matiere");
const coefInput = document.getElementById("coef-matiere");
const liste = document.getElementById("liste-matieres");

// Clé commune dans localStorage (à partager avec Hind et Meriem)
const STORAGE_KEY = "matieres";

// Récupérer les matières depuis localStorage
function getMatieres() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

// Sauvegarder les matières dans localStorage
function saveMatieres(matieres) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(matieres));
}

// Afficher la liste des matières
function afficherMatieres() {
  const matieres = getMatieres();
  liste.innerHTML = "";

  if (matieres.length === 0) {
    liste.innerHTML = '<li class="empty-msg">Aucune matière ajoutée pour le moment.</li>';
    return;
  }

  matieres.forEach((matiere) => {
    const li = document.createElement("li");
    const coefText = matiere.coefficient ? ` (Coef : ${matiere.coefficient})` : "";

    li.innerHTML = `
      <span><strong>${matiere.nom}</strong>${coefText}</span>
      <button type="button" class="btn-delete" onclick="supprimerMatiere(${matiere.id})">Supprimer</button>
    `;
    liste.appendChild(li);
  });
}

// Ajouter une nouvelle matière
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const nom = nomInput.value.trim();
  const coefficient = coefInput.value.trim();

  if (!nom) return;

  const matieres = getMatieres();
  const nouvelleMatiere = {
    id: Date.now(),
    nom: nom,
    coefficient: coefficient || null
  };

  matieres.push(nouvelleMatiere);
  saveMatieres(matieres);

  form.reset();
  afficherMatieres();
});

// Supprimer une matière
function supprimerMatiere(id) {
  const matieres = getMatieres().filter((m) => m.id !== id);
  saveMatieres(matieres);
  afficherMatieres();
}

// Charger les matières au démarrage de la page
afficherMatieres();