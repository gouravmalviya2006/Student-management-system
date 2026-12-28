const STORAGE_KEY = "studentManagementRecords";
const form = document.getElementById("studentForm");
const fields = ["name", "email", "phone", "course", "gender", "year"];
const table = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");

let students = loadStudents();

function loadStudents() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}

function getFormData() {
  return Object.fromEntries(fields.map(id => [id, document.getElementById(id).value.trim()]));
}

function resetForm() {
  form.reset();
  document.getElementById("studentId").value = "";
  document.getElementById("formTitle").textContent = "Add Student";
  document.getElementById("saveButton").textContent = "Add Student";
  showMessage("");
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = getFormData();
  if (!data.name || !data.email || !data.phone || !data.course || !data.gender) {
    showMessage("Please complete all required fields.", true);
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    showMessage("Please enter a valid email address.", true);
    return;
  }
  if (!/^\d{10}$/.test(data.phone)) {
    showMessage("Phone number must contain exactly 10 digits.", true);
    return;
  }

  const id = document.getElementById("studentId").value;
  const duplicateEmail = students.some(s => s.email.toLowerCase() === data.email.toLowerCase() && s.id !== id);
  if (duplicateEmail) {
    showMessage("A student with this email already exists.", true);
    return;
  }

  if (id) {
    students = students.map(s => s.id === id ? {...s, ...data} : s);
    showMessage("Student record updated successfully.");
  } else {
    students.push({id: String(Date.now()), ...data});
    showMessage("Student added successfully.");
  }
  saveStudents();
  renderStudents();
  resetForm();
});

document.getElementById("resetButton").addEventListener("click", resetForm);
searchInput.addEventListener("input", renderStudents);

function editStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student) return;
  fields.forEach(field => document.getElementById(field).value = student[field] || "");
  document.getElementById("studentId").value = student.id;
  document.getElementById("formTitle").textContent = "Edit Student";
  document.getElementById("saveButton").textContent = "Update Student";
  showMessage("Update the details and press Update Student.");
  window.scrollTo({top: 0, behavior: "smooth"});
}

function deleteStudent(id) {
  const student = students.find(s => s.id === id);
  if (!student || !confirm(`Delete ${student.name}'s record?`)) return;
  students = students.filter(s => s.id !== id);
  saveStudents();
  renderStudents();
  showMessage("Student deleted.");
}

function renderStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = students.filter(s =>
    [s.name, s.email, s.course, s.phone].some(value => (value || "").toLowerCase().includes(query))
  );
  table.innerHTML = "";
  document.getElementById("emptyState").style.display = filtered.length ? "none" : "block";

  filtered.forEach(student => {
    const tr = document.createElement("tr");
    [student.name, student.email, student.phone, student.course, student.gender, student.year || "—"].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });
    const actions = document.createElement("td");
    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.addEventListener("click", () => editStudent(student.id));
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.className = "delete";
    del.addEventListener("click", () => deleteStudent(student.id));
    actions.append(edit, del);
    tr.appendChild(actions);
    table.appendChild(tr);
  });

  document.getElementById("totalStudents").textContent = students.length;
  document.getElementById("maleStudents").textContent = students.filter(s => s.gender === "Male").length;
  document.getElementById("femaleStudents").textContent = students.filter(s => s.gender === "Female").length;
}

renderStudents();
