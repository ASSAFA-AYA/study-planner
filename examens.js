(() => {
  "use strict";

  const STORAGE_KEY = "examens";
  const MATIERES_KEY = "matieres";
  const form = document.getElementById("form-examen");
  const idInput = document.getElementById("exam-id");
  const nameInput = document.getElementById("nom-examen");
  const subjectSelect = document.getElementById("matiere-examen");
  const dateInput = document.getElementById("date-examen");
  const timeInput = document.getElementById("heure-examen");
  const notesInput = document.getElementById("notes-examen");
  const list = document.getElementById("liste-examens");
  const message = document.getElementById("form-message");
  const searchInput = document.getElementById("search-exam");
  const filterSelect = document.getElementById("filter-exam");
  const cancelButton = document.getElementById("cancel-edit");

  function readStorage(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(value) ? value : [];
    } catch (error) {
      return [];
    }
  }

  function getExamens() { return readStorage(STORAGE_KEY); }
  function saveExamens(examens) { localStorage.setItem(STORAGE_KEY, JSON.stringify(examens)); }
  function getMatieres() { return readStorage(MATIERES_KEY); }
  function todayString() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);
  }

  function loadMatieres(selectedId = "") {
    const matieres = getMatieres();
    subjectSelect.replaceChildren(new Option("Choisir une matière", ""));
    matieres.forEach((matiere) => {
      const option = new Option(matiere.nom, String(matiere.id));
      subjectSelect.add(option);
    });
    subjectSelect.value = selectedId ? String(selectedId) : "";
    document.getElementById("matiere-hint").textContent = matieres.length
      ? "Sélectionnez une matière déjà enregistrée dans Study Planner."
      : "Ajoutez d'abord vos matières depuis la page Matières.";
  }

  function getStatus(date) {
    if (date < todayString()) return "past";
    if (date === todayString()) return "today";
    return "upcoming";
  }

  function formatDate(dateString) {
    if (!dateString) return "Date non définie";
    return new Date(`${dateString}T00:00:00`).toLocaleDateString("fr-FR", {
      day: "2-digit", month: "long", year: "numeric"
    });
  }

  function makeExamCard(exam) {
    const status = getStatus(exam.date);
    const date = new Date(`${exam.date}T00:00:00`);
    const card = document.createElement("article");
    card.className = `exam-item ${status === "today" ? "is-today" : status === "past" ? "is-past" : ""}`;

    const tile = document.createElement("div");
    tile.className = "date-tile";
    const day = document.createElement("strong");
    day.textContent = date.toLocaleDateString("fr-FR", { day: "2-digit" });
    const month = document.createElement("span");
    month.textContent = date.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "");
    tile.append(day, month);

    const info = document.createElement("div");
    info.className = "exam-info";
    const title = document.createElement("h3");
    title.textContent = exam.nom;
    const meta = document.createElement("div");
    meta.className = "exam-meta";
    const subject = document.createElement("span");
    subject.textContent = `▦ ${exam.matiereNom || "Matière"}`;
    const dateText = document.createElement("span");
    dateText.textContent = `▣ ${formatDate(exam.date)}`;
    meta.append(subject, dateText);
    if (exam.heure) {
      const time = document.createElement("span");
      time.textContent = `◷ ${exam.heure}`;
      meta.append(time);
    }
    const statusLabel = document.createElement("span");
    statusLabel.className = "exam-status";
    statusLabel.textContent = status === "today" ? "Aujourd'hui" : status === "past" ? "Terminé" : "À venir";
    info.append(title, meta, statusLabel);
    if (exam.notes) {
      const notes = document.createElement("p");
      notes.className = "exam-notes";
      notes.textContent = exam.notes;
      info.append(notes);
    }

    const actions = document.createElement("div");
    actions.className = "item-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "btn-edit";
    edit.textContent = "Modifier";
    edit.addEventListener("click", () => editExam(exam.id));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn-delete";
    remove.textContent = "Supprimer";
    remove.addEventListener("click", () => deleteExam(exam.id));
    actions.append(edit, remove);

    card.append(tile, info, actions);
    return card;
  }

  function render() {
    const examens = getExamens();
    const today = todayString();
    const upcoming = examens.filter((exam) => exam.date > today).length;
    const todayCount = examens.filter((exam) => exam.date === today).length;
    const past = examens.filter((exam) => exam.date < today).length;
    document.getElementById("count-upcoming").textContent = upcoming;
    document.getElementById("count-today").textContent = todayCount;
    document.getElementById("count-past").textContent = past;
    document.getElementById("total-exams").textContent = `${examens.length} ${examens.length === 1 ? "examen" : "examens"}`;

    const query = searchInput.value.trim().toLocaleLowerCase("fr");
    const filter = filterSelect.value;
    const filtered = examens.filter((exam) => {
      const status = getStatus(exam.date);
      const matchesFilter = filter === "all" || status === filter;
      const haystack = `${exam.nom} ${exam.matiereNom || ""} ${exam.notes || ""}`.toLocaleLowerCase("fr");
      return matchesFilter && haystack.includes(query);
    }).sort((a, b) => `${a.date} ${a.heure || ""}`.localeCompare(`${b.date} ${b.heure || ""}`));

    list.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const heading = document.createElement("strong");
      heading.textContent = examens.length ? "Aucun résultat" : "Aucun examen pour le moment";
      const description = document.createElement("p");
      description.textContent = examens.length
        ? "Essayez une autre recherche ou modifiez le filtre sélectionné."
        : "Ajoutez votre premier examen avec le formulaire ci-dessus pour commencer votre planning.";
      empty.append(heading, description);
      list.append(empty);
      return;
    }
    filtered.forEach((exam) => list.append(makeExamCard(exam)));
  }

  function resetForm() {
    form.reset();
    idInput.value = "";
    document.getElementById("form-title").textContent = "Ajouter un examen";
    document.getElementById("submit-examen").textContent = "+ Ajouter l'examen";
    cancelButton.hidden = true;
    loadMatieres();
  }

  function editExam(id) {
    const exam = getExamens().find((item) => String(item.id) === String(id));
    if (!exam) return;
    idInput.value = exam.id;
    nameInput.value = exam.nom;
    loadMatieres(exam.matiereId);
    dateInput.value = exam.date;
    timeInput.value = exam.heure || "";
    notesInput.value = exam.notes || "";
    document.getElementById("form-title").textContent = "Modifier un examen";
    document.getElementById("submit-examen").textContent = "Enregistrer les modifications";
    cancelButton.hidden = false;
    showMessage("Modifiez les informations puis enregistrez.");
    form.scrollIntoView({ behavior: "smooth", block: "center" });
    nameInput.focus({ preventScroll: true });
  }

  function deleteExam(id) {
    const exam = getExamens().find((item) => String(item.id) === String(id));
    if (!exam || !window.confirm(`Voulez-vous vraiment supprimer « ${exam.nom} » ?`)) return;
    saveExamens(getExamens().filter((item) => String(item.id) !== String(id)));
    if (String(idInput.value) === String(id)) resetForm();
    showMessage("Examen supprimé.");
    render();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const nom = nameInput.value.trim();
    const matiereId = subjectSelect.value;
    const date = dateInput.value;
    const matiere = getMatieres().find((item) => String(item.id) === String(matiereId));
    if (!nom || !matiereId || !date || !matiere) {
      showMessage("Veuillez remplir le nom, choisir une matière et sélectionner une date.", true);
      return;
    }

    const examens = getExamens();
    const existingId = idInput.value;
    const examData = {
      id: existingId || Date.now(),
      nom,
      matiereId,
      matiereNom: matiere.nom,
      date,
      heure: timeInput.value,
      notes: notesInput.value.trim()
    };
    if (existingId) {
      const index = examens.findIndex((item) => String(item.id) === String(existingId));
      if (index !== -1) examens[index] = examData;
    } else {
      examens.push(examData);
    }
    saveExamens(examens);
    resetForm();
    showMessage(existingId ? "Les modifications ont été enregistrées." : "Examen ajouté avec succès.");
    render();
  });

  cancelButton.addEventListener("click", () => { resetForm(); showMessage(""); });
  searchInput.addEventListener("input", render);
  filterSelect.addEventListener("change", render);
  window.addEventListener("storage", (event) => {
    if (event.key === MATIERES_KEY) loadMatieres(subjectSelect.value);
    if (event.key === STORAGE_KEY || event.key === MATIERES_KEY) render();
  });

  loadMatieres();
  render();
})();
