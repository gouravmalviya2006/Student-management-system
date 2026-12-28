const form = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");

let students = JSON.parse(localStorage.getItem("students")) || [];

function displayStudents() {
  studentList.innerHTML = "";

  students.forEach((student, index) => {
    const li = document.createElement("li");

    li.innerHTML = `
      ${student.name} | Roll: ${student.roll} | ${student.course}
      <button onclick="deleteStudent(${index})">Delete</button>
    `;

    studentList.appendChild(li);
  });
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("name").value;
  const roll = document.getElementById("roll").value;
  const course = document.getElementById("course").value;

  students.push({ name, roll, course });

  localStorage.setItem("students", JSON.stringify(students));

  form.reset();
  displayStudents();
});

function deleteStudent(index) {
  students.splice(index, 1);
  localStorage.setItem("students", JSON.stringify(students));
  displayStudents();
}

displayStudents();
