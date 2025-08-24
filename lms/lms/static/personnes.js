let matricule = document.getElementById("matricule");
let nom = document.getElementById("nom");
let email = document.getElementById("email");
let cin = document.getElementById("cin");
let telephone = document.getElementById("telephone");
let submit = document.getElementById("submit");

let mood = "create";
let tmp;

let dataPersonnes = localStorage.personnes ? JSON.parse(localStorage.personnes) : [];

submit.onclick = function () {
  // التحقق من الحقول الفارغة
  if (
    matricule.value.trim() === "" ||
    nom.value.trim() === "" ||
    email.value.trim() === "" ||
    cin.value.trim() === "" ||
    telephone.value.trim() === ""
  ) {
    alert("⚠️ Please fill in all the fields before submitting.");
    return;
  }

  let newPersonne = {
    matricule: matricule.value.trim(),
    nom: nom.value.trim(),
    email: email.value.trim(),
    cin: cin.value.trim(),
    telephone: telephone.value.trim(),
  };

  if (mood === "create") {
    dataPersonnes.push(newPersonne);
  } else {
    dataPersonnes[tmp] = newPersonne;
    mood = "create";
    submit.innerText = "Créer";
  }

  localStorage.setItem("personnes", JSON.stringify(dataPersonnes));
  clearInputs();
  showData();
};

function clearInputs() {
  matricule.value = "";
  nom.value = "";
  email.value = "";
  cin.value = "";
  telephone.value = "";
}

function showData() {
  let table = "";
  for (let i = 0; i < dataPersonnes.length; i++) {
    table += `
      <tr>
        <td>${dataPersonnes[i].matricule}</td>
        <td>${dataPersonnes[i].nom}</td>
        <td>${dataPersonnes[i].email}</td>
        <td>${dataPersonnes[i].cin}</td>
        <td>${dataPersonnes[i].telephone}</td>
        <td><button onclick="updatePersonne(${i})">Modifier</button></td>
        <td><button onclick="deletePersonne(${i})">Supprimer</button></td>
      </tr>
    `;
  }

  document.getElementById("tbody").innerHTML = table;

  let deleteAllDiv = document.getElementById("DeleteAll");
  if (dataPersonnes.length > 0) {
    deleteAllDiv.innerHTML = `<button onclick="deleteAll()">Supprimer Tout (${dataPersonnes.length})</button>`;
  } else {
    deleteAllDiv.innerHTML = "";
  }
}

showData();

function deletePersonne(i) {
  dataPersonnes.splice(i, 1);
  localStorage.setItem("personnes", JSON.stringify(dataPersonnes));
  showData();
}

function deleteAll() {
  localStorage.removeItem("personnes");
  dataPersonnes = [];
  showData();
}

function updatePersonne(i) {
  let p = dataPersonnes[i];
  matricule.value = p.matricule;
  nom.value = p.nom;
  email.value = p.email;
  cin.value = p.cin;
  telephone.value = p.telephone;

  submit.innerText = "Modifier";
  mood = "update";
  tmp = i;
  scroll({ top: 0, behavior: "smooth" });
}

let search = document.getElementById("search");
search.addEventListener("input", function () {
  let value = this.value.toLowerCase();
  let filtered = dataPersonnes.filter(p =>
    p.matricule.toLowerCase().includes(value) ||
    p.nom.toLowerCase().includes(value) ||
    p.email.toLowerCase().includes(value) ||
    p.cin.toLowerCase().includes(value) ||
    p.telephone.toLowerCase().includes(value)
  );

  let table = "";
  for (let i = 0; i < filtered.length; i++) {
    table += `
      <tr>
        <td>${filtered[i].matricule}</td>
        <td>${filtered[i].nom}</td>
        <td>${filtered[i].email}</td>
        <td>${filtered[i].cin}</td>
        <td>${filtered[i].telephone}</td>
        <td><button onclick="updatePersonne(${i})">Modifier</button></td>
        <td><button onclick="deletePersonne(${i})">Supprimer</button></td>
      </tr>
    `;
  }

  document.getElementById("tbody").innerHTML = table;
  document.getElementById("noResults").innerText = filtered.length === 0 ? "Aucun résultat trouvé" : "";
});
