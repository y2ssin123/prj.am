// ربط عناصر HTML
let siteNumber = document.getElementById("site_number");
let siteName = document.getElementById("site_name");
let siteAddress = document.getElementById("site_address");
let sitePhone = document.getElementById("site_phone");
let submit = document.getElementById("submit");
let search = document.getElementById("search");
let deleteAllDiv = document.getElementById("DeleteAll");

let mood = "create"; // وضع الإضافة أو التعديل
let tmpIndex; // موقع العنصر في حالة التعديل

// تحميل البيانات من localStorage أو إنشاء مصفوفة جديدة
let dataSites = localStorage.getItem("sites") ? JSON.parse(localStorage.getItem("sites")) : [];

// دالة إظهار البيانات في الجدول
function showData() {
  let table = "";
  for (let i = 0; i < dataSites.length; i++) {
    table += `
      <tr>
        <td>${i + 1}</td>
        <td>${dataSites[i].siteNumber}</td>
        <td>${dataSites[i].siteName}</td>
        <td>${dataSites[i].siteAddress}</td>
        <td>${dataSites[i].sitePhone}</td>
        <td><button onclick="updateData(${i})">Update</button></td>
        <td><button onclick="deleteData(${i})">Delete</button></td>
      </tr>
    `;
  }
  document.getElementById("tbody").innerHTML = table;

  // عرض زر حذف الكل إذا كانت هناك بيانات
  if (dataSites.length > 0) {
    deleteAllDiv.innerHTML = `<button onclick="deleteAll()">Delete All (${dataSites.length})</button>`;
  } else {
    deleteAllDiv.innerHTML = "";
  }
}

// دالة مسح الحقول بعد الإضافة أو التعديل
function clearData() {
  siteNumber.value = "";
  siteName.value = "";
  siteAddress.value = "";
  sitePhone.value = "";
}

// حدث الضغط على زر Create أو Update
submit.onclick = function () {
  // تحقق من تعبئة جميع الحقول
  if (
    siteNumber.value.trim() === "" ||
    siteName.value.trim() === "" ||
    siteAddress.value.trim() === "" ||
    sitePhone.value.trim() === ""
  ) {
    alert("⚠️ Please fill in all the fields before submitting.");
    return;
  }

  // إعداد كائن الموقع الجديد
  let newSite = {
    siteNumber: siteNumber.value.trim(),
    siteName: siteName.value.trim(),
    siteAddress: siteAddress.value.trim(),
    sitePhone: sitePhone.value.trim(),
  };

  // إنشاء أو تحديث حسب mood
  if (mood === "create") {
    dataSites.push(newSite);
  } else {
    dataSites[tmpIndex] = newSite;
    mood = "create";
    submit.innerText = "Create";
  }

  // حفظ البيانات في localStorage وعرضها مجدداً
  localStorage.setItem("sites", JSON.stringify(dataSites));
  clearData();
  showData();
};

// دالة حذف عنصر معين
function deleteData(i) {
  dataSites.splice(i, 1);
  localStorage.setItem("sites", JSON.stringify(dataSites));
  showData();
}

// دالة حذف جميع البيانات
function deleteAll() {
  localStorage.removeItem("sites");
  dataSites = [];
  showData();
}

// دالة تعبئة الحقول لتعديل بيانات موجودة
function updateData(i) {
  siteNumber.value = dataSites[i].siteNumber;
  siteName.value = dataSites[i].siteName;
  siteAddress.value = dataSites[i].siteAddress;
  sitePhone.value = dataSites[i].sitePhone;

  submit.innerText = "Update";
  mood = "update";
  tmpIndex = i;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// دالة البحث المباشر داخل الجدول
search.oninput = function () {
  let value = search.value.toLowerCase();
  let filteredTable = "";
  let found = false;

  for (let i = 0; i < dataSites.length; i++) {
    let item = dataSites[i];
    if (
      item.siteNumber.toLowerCase().includes(value) ||
      item.siteName.toLowerCase().includes(value) ||
      item.siteAddress.toLowerCase().includes(value) ||
      item.sitePhone.toLowerCase().includes(value)
    ) {
      found = true;
      filteredTable += `
        <tr>
          <td>${i + 1}</td>
          <td>${item.siteNumber}</td>
          <td>${item.siteName}</td>
          <td>${item.siteAddress}</td>
          <td>${item.sitePhone}</td>
          <td><button onclick="updateData(${i})">Update</button></td>
          <td><button onclick="deleteData(${i})">Delete</button></td>
        </tr>
      `;
    }
  }

  document.getElementById("tbody").innerHTML = filteredTable;

  let noResults = document.getElementById("noResults");
  if (!found && value !== "") {
    noResults.innerText = "Aucun résultat trouvé";
  } else {
    noResults.innerText = "";
  }
};

// عند تحميل الصفحة، عرض البيانات الموجودة
showData();
