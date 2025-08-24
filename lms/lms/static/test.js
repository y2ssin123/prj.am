// ربط العناصر من HTML
let serie = document.getElementById('serie');
let type = document.getElementById('type');
let marque = document.getElementById('marque');
let modele = document.getElementById('modele');
let date_achat = document.getElementById('date_achat');
let inventaire = document.getElementById('inventaire');
let garantie = document.getElementById('garantie');
let anciennete = document.getElementById('anciennete');
let submit = document.getElementById('submit');
let search = document.getElementById('search');

let mood = "create";
let tmpIndex;

// حساب القدم (ancienneté) مع +10 سنوات
function calculerAnciennete(dateStr) {
  if (!dateStr) return "";

  let dateAchat = new Date(dateStr);
  let today = new Date();

  let years = today.getFullYear() - dateAchat.getFullYear();
  let months = today.getMonth() - dateAchat.getMonth();
  let days = today.getDate() - dateAchat.getDate();

  if (months < 0 || (months === 0 && days < 0)) {
    years--;
  }

  years += 10; // إضافة 10 سنوات

  return years + " ans";
}

// تحديث Ancienneté عند تغيير التاريخ
date_achat.addEventListener('change', function() {
  anciennete.value = calculerAnciennete(this.value);
});

// البيانات المحلية (محاكاة عرض فقط، لا تخزن في قاعدة البيانات)
let dataPro = [];

// عند الضغط على زر Create أو Update
submit.onclick = function(e) {
  e.preventDefault(); // منع الإرسال الحقيقي للـ form

  anciennete.value = calculerAnciennete(date_achat.value);

  if (
    serie.value.trim() === '' ||
    type.value.trim() === '' ||
    marque.value.trim() === '' ||
    modele.value.trim() === '' ||
    date_achat.value.trim() === '' ||
    inventaire.value.trim() === '' ||
    garantie.value.trim() === ''
  ) {
    alert("⚠️ Please fill in all the fields before submitting.");
    return;
  }

  let newPro = {
    serie: serie.value,
    type: type.value,
    marque: marque.value,
    modele: modele.value,
    date_achat: date_achat.value,
    inventaire: inventaire.value,
    garantie: garantie.value,
    anciennete: anciennete.value
  };

  if (mood === "create") {
    dataPro.push(newPro);
  } else {
    dataPro[tmpIndex] = newPro;
    mood = "create";
    submit.innerText = "Create";
  }

  clearData();
  showData();
};

// إفراغ الحقول
function clearData() {
  serie.value = '';
  type.value = '';
  marque.value = '';
  modele.value = '';
  date_achat.value = '';
  inventaire.value = '';
  garantie.value = '';
  anciennete.value = '';
}

// عرض البيانات في الجدول
function showData() {
  let table = '';
  for (let i = 0; i < dataPro.length; i++) {
    table += `
      <tr>
        <td>${i + 1}</td>
        <td>${dataPro[i].serie}</td>
        <td>${dataPro[i].type}</td>
        <td>${dataPro[i].marque}</td>
        <td>${dataPro[i].modele}</td>
        <td>${dataPro[i].date_achat}</td>
        <td>${dataPro[i].inventaire}</td>
        <td>${dataPro[i].garantie}</td>
        <td>${dataPro[i].anciennete}</td>
        <td><button onclick="updateData(${i})">Update</button></td>
        <td><button onclick="deleteData(${i})">Delete</button></td>
      </tr>
    `;
  }
  document.getElementById('tbody').innerHTML = table;

  let btnDelete = document.getElementById('DeleteAll');
  if (dataPro.length > 0) {
    btnDelete.innerHTML = `<button onclick="DeleteAll()">Delete All (${dataPro.length})</button>`;
  } else {
    btnDelete.innerHTML = "";
  }
}

// حذف عنصر
function deleteData(index) {
  dataPro.splice(index, 1);
  showData();
}

// تعديل عنصر (عرض فقط)
function updateData(index) {
  let product = dataPro[index];
  serie.value = product.serie;
  type.value = product.type;
  marque.value = product.marque;
  modele.value = product.modele;
  date_achat.value = product.date_achat;
  inventaire.value = product.inventaire;
  garantie.value = product.garantie;
  anciennete.value = product.anciennete;

  mood = "update";
  tmpIndex = index;
  submit.innerText = "Update";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// حذف الكل
function DeleteAll() {
  dataPro.splice(0);
  showData();
}

// البحث
search.oninput = function() {
  let value = search.value.toLowerCase();
  let table = '';
  let found = false;

  for (let i = 0; i < dataPro.length; i++) {
    let item = dataPro[i];
    if (
      item.serie.toLowerCase().includes(value) ||
      item.type.toLowerCase().includes(value) ||
      item.marque.toLowerCase().includes(value) ||
      item.modele.toLowerCase().includes(value) ||
      item.date_achat.toLowerCase().includes(value) ||
      item.inventaire.toLowerCase().includes(value) ||
      item.garantie.toLowerCase().includes(value) ||
      item.anciennete.toLowerCase().includes(value)
    ) {
      found = true;
      table += `
        <tr>
          <td>${i + 1}</td>
          <td>${item.serie}</td>
          <td>${item.type}</td>
          <td>${item.marque}</td>
          <td>${item.modele}</td>
          <td>${item.date_achat}</td>
          <td>${item.inventaire}</td>
          <td>${item.garantie}</td>
          <td>${item.anciennete}</td>
          <td><button onclick="updateData(${i})">Update</button></td>
          <td><button onclick="deleteData(${i})">Delete</button></td>
        </tr>
      `;
    }
  }

  document.getElementById('tbody').innerHTML = table;

  let noResults = document.getElementById('noResults');
  noResults.innerText = (!found && value !== '') ? 'Aucun résultat trouvé' : '';
};

// عرض البيانات عند تحميل الصفحة
showData();
