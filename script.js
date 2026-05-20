const STORAGE_KEYS = {
  students: "students",
  courses: "courses",
  enrollments: "enrollments",
  assignments: "assignments"
};

const SEMESTERS = ["א", "ב", "קיץ"];
const YEAR_MIN = 2024;
const YEAR_MAX = 2030;

let students = loadData(STORAGE_KEYS.students);
let courses = loadData(STORAGE_KEYS.courses);
let enrollments = loadData(STORAGE_KEYS.enrollments);
let assignments = loadData(STORAGE_KEYS.assignments);
let selectedStudentId = "";
let selectedCourseId = "";
let messageTimer = null;

const elements = {
  messageArea: document.getElementById("messageArea"),
  studentsCount: document.getElementById("studentsCount"),
  coursesCount: document.getElementById("coursesCount"),
  enrollmentsCount: document.getElementById("enrollmentsCount"),
  assignmentsCount: document.getElementById("assignmentsCount"),
  overallAverage: document.getElementById("overallAverage"),
  studentForm: document.getElementById("studentForm"),
  courseForm: document.getElementById("courseForm"),
  enrollmentForm: document.getElementById("enrollmentForm"),
  assignmentForm: document.getElementById("assignmentForm"),
  studentFormTitle: document.getElementById("studentFormTitle"),
  courseFormTitle: document.getElementById("courseFormTitle"),
  enrollmentFormTitle: document.getElementById("enrollmentFormTitle"),
  assignmentTitle: document.getElementById("assignmentTitle"),
  studentSubmitButton: document.getElementById("studentSubmitButton"),
  courseSubmitButton: document.getElementById("courseSubmitButton"),
  enrollmentSubmitButton: document.getElementById("enrollmentSubmitButton"),
  assignmentSubmitButton: document.getElementById("assignmentSubmitButton"),
  cancelStudentEditButton: document.getElementById("cancelStudentEditButton"),
  cancelCourseEditButton: document.getElementById("cancelCourseEditButton"),
  cancelEnrollmentEditButton: document.getElementById("cancelEnrollmentEditButton"),
  cancelAssignmentEditButton: document.getElementById("cancelAssignmentEditButton"),
  studentId: document.getElementById("studentId"),
  courseId: document.getElementById("courseId"),
  enrollmentStudent: document.getElementById("enrollmentStudent"),
  enrollmentCourse: document.getElementById("enrollmentCourse"),
  assignmentCourse: document.getElementById("assignmentCourse"),
  assignmentNumber: document.getElementById("assignmentNumber"),
  studentsTableBody: document.getElementById("studentsTableBody"),
  coursesTableBody: document.getElementById("coursesTableBody"),
  enrollmentsTableBody: document.getElementById("enrollmentsTableBody"),
  assignmentsTableBody: document.getElementById("assignmentsTableBody"),
  studentSearch: document.getElementById("studentSearch"),
  courseSearch: document.getElementById("courseSearch"),
  enrollmentSearch: document.getElementById("enrollmentSearch"),
  enrollmentYearFilter: document.getElementById("enrollmentYearFilter"),
  enrollmentSemesterFilter: document.getElementById("enrollmentSemesterFilter"),
  studentDetailsContent: document.getElementById("studentDetailsContent"),
  courseDetailsContent: document.getElementById("courseDetailsContent"),
  addSampleDataButton: document.getElementById("addSampleDataButton"),
  exportDataButton: document.getElementById("exportDataButton"),
  importDataInput: document.getElementById("importDataInput"),
  resetDataButton: document.getElementById("resetDataButton")
};

function loadData(key) {
  const saved = localStorage.getItem(key);
  if (!saved) {
    return [];
  }

  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.students, JSON.stringify(students));
  localStorage.setItem(STORAGE_KEYS.courses, JSON.stringify(courses));
  localStorage.setItem(STORAGE_KEYS.enrollments, JSON.stringify(enrollments));
  localStorage.setItem(STORAGE_KEYS.assignments, JSON.stringify(assignments));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showMessage(text, type = "success") {
  window.clearTimeout(messageTimer);
  elements.messageArea.innerHTML = `<div class="message ${type}">${escapeHtml(text)}</div>`;
  messageTimer = window.setTimeout(() => {
    elements.messageArea.innerHTML = "";
  }, 4200);
}

function getValue(form, name) {
  return form.elements[name].value.trim();
}

function isBlank(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isDigitsOnly(value) {
  return /^\d+$/.test(String(value));
}

function getEnrollmentKey(enrollment) {
  return `${enrollment.studentId}|${enrollment.courseId}|${enrollment.year}|${enrollment.semester}`;
}

function getAssignmentKey(assignment) {
  return `${assignment.courseId}|${assignment.assignmentNumber}`;
}

function findStudent(studentId) {
  return students.find((student) => student.id === studentId);
}

function findCourse(courseId) {
  return courses.find((course) => course.id === courseId);
}

function calculateAverage(items) {
  if (items.length === 0) {
    return null;
  }

  const sum = items.reduce((total, item) => total + Number(item.grade), 0);
  return (sum / items.length).toFixed(1);
}

function renderAll() {
  renderStats();
  renderSelects();
  renderStudentsTable();
  renderCoursesTable();
  renderEnrollmentsTable();
  renderAssignmentsTable();
  renderStudentDetails();
  renderCourseDetails();
}

function renderStats() {
  elements.studentsCount.textContent = students.length;
  elements.coursesCount.textContent = courses.length;
  elements.enrollmentsCount.textContent = enrollments.length;
  elements.assignmentsCount.textContent = assignments.length;
  elements.overallAverage.textContent = calculateAverage(enrollments) ?? "-";
}

function renderSelects() {
  renderStudentSelect();
  renderCourseSelect();
  renderAssignmentCourseSelect();
}

function renderStudentSelect() {
  const currentValue = elements.enrollmentStudent.value;
  elements.enrollmentStudent.innerHTML = "";

  if (students.length === 0) {
    elements.enrollmentStudent.innerHTML = '<option value="">אין סטודנטים במערכת</option>';
    return;
  }

  elements.enrollmentStudent.innerHTML = '<option value="">בחר סטודנט</option>';
  students.forEach((student) => {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = `${student.firstName} ${student.lastName} - ${student.id}`;
    elements.enrollmentStudent.appendChild(option);
  });

  if (students.some((student) => student.id === currentValue)) {
    elements.enrollmentStudent.value = currentValue;
  }
}

function renderCourseSelect() {
  const currentValue = elements.enrollmentCourse.value;
  elements.enrollmentCourse.innerHTML = "";

  if (courses.length === 0) {
    elements.enrollmentCourse.innerHTML = '<option value="">אין קורסים במערכת</option>';
    return;
  }

  elements.enrollmentCourse.innerHTML = '<option value="">בחר קורס</option>';
  courses.forEach((course) => {
    const option = document.createElement("option");
    option.value = course.id;
    option.textContent = `${course.name} - ${course.id}`;
    elements.enrollmentCourse.appendChild(option);
  });

  if (courses.some((course) => course.id === currentValue)) {
    elements.enrollmentCourse.value = currentValue;
  }
}

function renderAssignmentCourseSelect() {
  const currentValue = elements.assignmentCourse.value;
  elements.assignmentCourse.innerHTML = "";

  if (courses.length === 0) {
    elements.assignmentCourse.innerHTML = '<option value="">אין קורסים במערכת</option>';
    return;
  }

  elements.assignmentCourse.innerHTML = '<option value="">בחר קורס</option>';
  courses.forEach((course) => {
    const option = document.createElement("option");
    option.value = course.id;
    option.textContent = `${course.name} - ${course.id}`;
    elements.assignmentCourse.appendChild(option);
  });

  if (courses.some((course) => course.id === currentValue)) {
    elements.assignmentCourse.value = currentValue;
  }
}

function renderStudentsTable() {
  const query = elements.studentSearch.value.trim().toLowerCase();
  const filteredStudents = students.filter((student) => {
    const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();
    return student.id.includes(query) || fullName.includes(query);
  });

  if (filteredStudents.length === 0) {
    elements.studentsTableBody.innerHTML = '<tr><td class="empty-row" colspan="5">אין סטודנטים להצגה</td></tr>';
    return;
  }

  elements.studentsTableBody.innerHTML = filteredStudents.map((student) => `
    <tr class="selectable-row ${student.id === selectedStudentId ? "selected-row" : ""}" data-action="select-student" data-id="${escapeHtml(student.id)}">
      <td>${escapeHtml(student.id)}</td>
      <td>${escapeHtml(student.firstName)}</td>
      <td>${escapeHtml(student.lastName)}</td>
      <td>${escapeHtml(student.phone)}</td>
      <td>
        <div class="row-actions">
          <button type="button" class="table-button" data-action="edit-student" data-id="${escapeHtml(student.id)}">עריכה</button>
          <button type="button" class="table-button danger" data-action="delete-student" data-id="${escapeHtml(student.id)}">מחיקה</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function renderCoursesTable() {
  const query = elements.courseSearch.value.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => {
    return course.id.includes(query) ||
      course.name.toLowerCase().includes(query) ||
      course.lecturer.toLowerCase().includes(query);
  });

  if (filteredCourses.length === 0) {
    elements.coursesTableBody.innerHTML = '<tr><td class="empty-row" colspan="5">אין קורסים להצגה</td></tr>';
    return;
  }

  elements.coursesTableBody.innerHTML = filteredCourses.map((course) => `
    <tr class="selectable-row ${course.id === selectedCourseId ? "selected-row" : ""}" data-action="select-course" data-id="${escapeHtml(course.id)}">
      <td>${escapeHtml(course.id)}</td>
      <td>${escapeHtml(course.name)}</td>
      <td>${escapeHtml(course.credits)}</td>
      <td>${escapeHtml(course.lecturer)}</td>
      <td>
        <div class="row-actions">
          <button type="button" class="table-button" data-action="edit-course" data-id="${escapeHtml(course.id)}">עריכה</button>
          <button type="button" class="table-button danger" data-action="delete-course" data-id="${escapeHtml(course.id)}">מחיקה</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function renderEnrollmentsTable() {
  const query = elements.enrollmentSearch.value.trim().toLowerCase();
  const yearFilter = elements.enrollmentYearFilter.value.trim();
  const semesterFilter = elements.enrollmentSemesterFilter.value;

  const filteredEnrollments = enrollments.filter((enrollment) => {
    const student = findStudent(enrollment.studentId);
    const course = findCourse(enrollment.courseId);
    const studentName = student ? `${student.firstName} ${student.lastName}`.toLowerCase() : "";
    const courseName = course ? course.name.toLowerCase() : "";
    const matchesSearch = studentName.includes(query) || courseName.includes(query);
    const matchesYear = !yearFilter || enrollment.year === yearFilter;
    const matchesSemester = !semesterFilter || enrollment.semester === semesterFilter;
    return matchesSearch && matchesYear && matchesSemester;
  });

  if (filteredEnrollments.length === 0) {
    elements.enrollmentsTableBody.innerHTML = '<tr><td class="empty-row" colspan="8">אין רישומים להצגה</td></tr>';
    return;
  }

  elements.enrollmentsTableBody.innerHTML = filteredEnrollments.map((enrollment) => {
    const student = findStudent(enrollment.studentId);
    const course = findCourse(enrollment.courseId);
    const studentName = student ? `${student.firstName} ${student.lastName}` : "סטודנט לא נמצא";
    const courseName = course ? course.name : "קורס לא נמצא";
    const key = escapeHtml(getEnrollmentKey(enrollment));

    return `
      <tr>
        <td>${escapeHtml(enrollment.studentId)}</td>
        <td>${escapeHtml(studentName)}</td>
        <td>${escapeHtml(enrollment.courseId)}</td>
        <td>${escapeHtml(courseName)}</td>
        <td>${escapeHtml(enrollment.year)}</td>
        <td>${escapeHtml(enrollment.semester)}</td>
        <td>${escapeHtml(enrollment.grade)}</td>
        <td>
          <div class="row-actions">
            <button type="button" class="table-button" data-action="edit-enrollment" data-key="${key}">עריכה</button>
            <button type="button" class="table-button danger" data-action="delete-enrollment" data-key="${key}">מחיקה</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderAssignmentsTable() {
  if (assignments.length === 0) {
    elements.assignmentsTableBody.innerHTML = '<tr><td class="empty-row" colspan="7">אין מטלות להצגה</td></tr>';
    return;
  }

  elements.assignmentsTableBody.innerHTML = assignments.map((assignment) => {
    const course = findCourse(assignment.courseId);
    const courseName = course ? course.name : "קורס לא נמצא";
    const key = escapeHtml(getAssignmentKey(assignment));

    return `
      <tr>
        <td>${escapeHtml(assignment.courseId)}</td>
        <td>${escapeHtml(courseName)}</td>
        <td>${escapeHtml(assignment.assignmentNumber)}</td>
        <td>${escapeHtml(assignment.assignmentName)}</td>
        <td>${escapeHtml(assignment.dueDate)}</td>
        <td>${escapeHtml(assignment.gradeWeight)}%</td>
        <td>
          <div class="row-actions">
            <button type="button" class="table-button" data-action="edit-assignment" data-key="${key}">עריכה</button>
            <button type="button" class="table-button danger" data-action="delete-assignment" data-key="${key}">מחיקה</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderStudentDetails() {
  const student = findStudent(selectedStudentId);

  if (!student) {
    selectedStudentId = "";
    elements.studentDetailsContent.className = "muted-text";
    elements.studentDetailsContent.innerHTML = "לחץ על סטודנט בטבלה כדי לראות את הקורסים והציונים שלו.";
    return;
  }

  const studentEnrollments = enrollments.filter((enrollment) => enrollment.studentId === student.id);
  const average = calculateAverage(studentEnrollments) ?? "-";
  const coursesList = studentEnrollments.length === 0
    ? '<li>הסטודנט עדיין לא רשום לקורסים.</li>'
    : studentEnrollments.map((enrollment) => {
      const course = findCourse(enrollment.courseId);
      const courseName = course ? course.name : "קורס לא נמצא";
      return `<li>${escapeHtml(courseName)} | שנה ${escapeHtml(enrollment.year)} | סמסטר ${escapeHtml(enrollment.semester)} | ציון ${escapeHtml(enrollment.grade)}</li>`;
    }).join("");

  elements.studentDetailsContent.className = "";
  elements.studentDetailsContent.innerHTML = `
    <p><strong>${escapeHtml(student.firstName)} ${escapeHtml(student.lastName)}</strong></p>
    <p>תעודת זהות: ${escapeHtml(student.id)} | טלפון: ${escapeHtml(student.phone)}</p>
    <p>ממוצע ציונים אישי: <strong>${escapeHtml(average)}</strong></p>
    <ul class="details-list">${coursesList}</ul>
  `;
}

function renderCourseDetails() {
  const course = findCourse(selectedCourseId);

  if (!course) {
    selectedCourseId = "";
    elements.courseDetailsContent.className = "muted-text";
    elements.courseDetailsContent.innerHTML = "לחץ על קורס בטבלה כדי לראות את הסטודנטים הרשומים אליו.";
    return;
  }

  const courseEnrollments = enrollments.filter((enrollment) => enrollment.courseId === course.id);
  const courseAssignments = assignments.filter((assignment) => assignment.courseId === course.id);
  const average = calculateAverage(courseEnrollments) ?? "-";
  const studentsList = courseEnrollments.length === 0
    ? '<li>אין עדיין סטודנטים רשומים לקורס.</li>'
    : courseEnrollments.map((enrollment) => {
      const student = findStudent(enrollment.studentId);
      const studentName = student ? `${student.firstName} ${student.lastName}` : "סטודנט לא נמצא";
      return `<li>${escapeHtml(studentName)} | ת.ז ${escapeHtml(enrollment.studentId)} | ציון ${escapeHtml(enrollment.grade)}</li>`;
    }).join("");
  const assignmentsList = courseAssignments.length === 0
    ? '<li>אין עדיין מטלות לקורס.</li>'
    : courseAssignments.map((assignment) =>
      `<li>מטלה ${escapeHtml(assignment.assignmentNumber)} | ${escapeHtml(assignment.assignmentName)} | הגשה: ${escapeHtml(assignment.dueDate)} | ${escapeHtml(assignment.gradeWeight)}%</li>`
    ).join("");

  elements.courseDetailsContent.className = "";
  elements.courseDetailsContent.innerHTML = `
    <p><strong>${escapeHtml(course.name)}</strong></p>
    <p>מספר קורס: ${escapeHtml(course.id)} | מרצה: ${escapeHtml(course.lecturer)} | נקודות זכות: ${escapeHtml(course.credits)}</p>
    <p>ממוצע ציונים בקורס: <strong>${escapeHtml(average)}</strong></p>
    <ul class="details-list">${studentsList}</ul>
    <p><strong>מטלות בקורס</strong></p>
    <ul class="details-list">${assignmentsList}</ul>
  `;
}

function validateStudent(student, isEdit) {
  if (!student.id || !student.firstName || !student.lastName || !student.phone) {
    return "יש למלא את כל שדות הסטודנט.";
  }

  if (!isDigitsOnly(student.id)) {
    return "תעודת זהות חייבת להכיל ספרות בלבד.";
  }

  if (!isDigitsOnly(student.phone)) {
    return "מספר טלפון חייב להכיל ספרות בלבד.";
  }

  if (!isEdit && students.some((item) => item.id === student.id)) {
    return "קיים כבר סטודנט עם תעודת הזהות הזו.";
  }

  return "";
}

function validateCourse(course, isEdit) {
  if (!course.id || !course.name || !course.credits || !course.lecturer) {
    return "יש למלא את כל שדות הקורס.";
  }

  if (!isDigitsOnly(course.id)) {
    return "מספר קורס חייב להכיל ספרות בלבד.";
  }

  if (Number(course.credits) <= 0) {
    return "נקודות זכות חייבות להיות מספר חיובי.";
  }

  if (!isEdit && courses.some((item) => item.id === course.id)) {
    return "קיים כבר קורס עם מספר הקורס הזה.";
  }

  return "";
}

function validateEnrollment(enrollment, originalKey = "") {
  if (students.length === 0 || courses.length === 0) {
    return "כדי לבצע רישום חייבים להיות במערכת לפחות סטודנט אחד וקורס אחד.";
  }

  if (!enrollment.studentId || !enrollment.courseId || !enrollment.year || !enrollment.semester || !enrollment.grade) {
    return "יש למלא את כל שדות הרישום.";
  }

  const year = Number(enrollment.year);
  if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) {
    return `שנה חייבת להיות מספר בין ${YEAR_MIN} ל-${YEAR_MAX}.`;
  }

  if (!SEMESTERS.includes(enrollment.semester)) {
    return "יש לבחור סמסטר מתוך האפשרויות: א, ב או קיץ.";
  }

  const grade = Number(enrollment.grade);
  if (Number.isNaN(grade) || grade < 0 || grade > 100) {
    return "ציון חייב להיות מספר בין 0 ל-100.";
  }

  const newKey = getEnrollmentKey(enrollment);
  const duplicate = enrollments.some((item) => getEnrollmentKey(item) === newKey && getEnrollmentKey(item) !== originalKey);
  if (duplicate) {
    return "הרישום הזה כבר קיים לאותו סטודנט, קורס, שנה וסמסטר.";
  }

  return "";
}

function validateAssignment(assignment, originalKey = "") {
  if (courses.length === 0) {
    return "כדי להוסיף מטלה חייב להיות לפחות קורס אחד במערכת.";
  }

  if (!assignment.courseId || !assignment.assignmentNumber || !assignment.assignmentName || !assignment.dueDate || !assignment.gradeWeight) {
    return "יש למלא את כל שדות המטלה.";
  }

  if (!isDigitsOnly(assignment.assignmentNumber)) {
    return "מספר מטלה חייב להכיל ספרות בלבד.";
  }

  const weight = Number(assignment.gradeWeight);
  if (Number.isNaN(weight) || weight < 0 || weight > 100) {
    return "אחוז מהציון חייב להיות מספר בין 0 ל-100.";
  }

  const newKey = getAssignmentKey(assignment);
  const duplicate = assignments.some((item) => getAssignmentKey(item) === newKey && getAssignmentKey(item) !== originalKey);
  if (duplicate) {
    return "כבר קיימת מטלה עם אותו מספר באותו קורס.";
  }

  return "";
}

function handleStudentSubmit(event) {
  event.preventDefault();

  const editId = getValue(elements.studentForm, "studentEditId");
  const student = {
    id: getValue(elements.studentForm, "studentId"),
    firstName: getValue(elements.studentForm, "firstName"),
    lastName: getValue(elements.studentForm, "lastName"),
    phone: getValue(elements.studentForm, "phone")
  };

  const error = validateStudent(student, Boolean(editId));
  if (error) {
    showMessage(error, "error");
    return;
  }

  if (editId) {
    students = students.map((item) => item.id === editId ? { ...item, firstName: student.firstName, lastName: student.lastName, phone: student.phone } : item);
    showMessage("פרטי הסטודנט עודכנו בהצלחה.");
    resetStudentForm();
  } else {
    students.push(student);
    showMessage("הסטודנט נוסף בהצלחה.");
    elements.studentForm.reset();
  }

  saveData();
  renderAll();
}

function handleCourseSubmit(event) {
  event.preventDefault();

  const editId = getValue(elements.courseForm, "courseEditId");
  const course = {
    id: getValue(elements.courseForm, "courseId"),
    name: getValue(elements.courseForm, "courseName"),
    credits: getValue(elements.courseForm, "credits"),
    lecturer: getValue(elements.courseForm, "lecturer")
  };

  const error = validateCourse(course, Boolean(editId));
  if (error) {
    showMessage(error, "error");
    return;
  }

  if (editId) {
    courses = courses.map((item) => item.id === editId ? { ...item, name: course.name, credits: course.credits, lecturer: course.lecturer } : item);
    showMessage("פרטי הקורס עודכנו בהצלחה.");
    resetCourseForm();
  } else {
    courses.push(course);
    showMessage("הקורס נוסף בהצלחה.");
    elements.courseForm.reset();
  }

  saveData();
  renderAll();
}

function handleEnrollmentSubmit(event) {
  event.preventDefault();

  const editKey = getValue(elements.enrollmentForm, "enrollmentEditKey");
  const enrollment = {
    studentId: getValue(elements.enrollmentForm, "enrollmentStudent"),
    courseId: getValue(elements.enrollmentForm, "enrollmentCourse"),
    year: getValue(elements.enrollmentForm, "year"),
    semester: getValue(elements.enrollmentForm, "semester"),
    grade: getValue(elements.enrollmentForm, "grade")
  };

  const error = validateEnrollment(enrollment, editKey);
  if (error) {
    showMessage(error, "error");
    return;
  }

  if (editKey) {
    enrollments = enrollments.map((item) => getEnrollmentKey(item) === editKey ? enrollment : item);
    showMessage("הרישום עודכן בהצלחה.");
    resetEnrollmentForm();
  } else {
    enrollments.push(enrollment);
    showMessage("הרישום נוסף בהצלחה.");
    elements.enrollmentForm.reset();
  }

  saveData();
  renderAll();
}

function handleAssignmentSubmit(event) {
  event.preventDefault();

  const editKey = getValue(elements.assignmentForm, "assignmentEditKey");
  const assignment = {
    courseId: getValue(elements.assignmentForm, "assignmentCourse"),
    assignmentNumber: getValue(elements.assignmentForm, "assignmentNumber"),
    assignmentName: getValue(elements.assignmentForm, "assignmentName"),
    dueDate: getValue(elements.assignmentForm, "dueDate"),
    gradeWeight: getValue(elements.assignmentForm, "gradeWeight")
  };

  const error = validateAssignment(assignment, editKey);
  if (error) {
    showMessage(error, "error");
    return;
  }

  if (editKey) {
    assignments = assignments.map((item) => getAssignmentKey(item) === editKey ? assignment : item);
    showMessage("המטלה עודכנה בהצלחה.");
    resetAssignmentForm();
  } else {
    assignments.push(assignment);
    showMessage("המטלה נוספה בהצלחה.");
    elements.assignmentForm.reset();
  }

  saveData();
  renderAll();
}

function startStudentEdit(studentId) {
  const student = findStudent(studentId);
  if (!student) {
    return;
  }

  elements.studentForm.elements.studentEditId.value = student.id;
  elements.studentForm.elements.studentId.value = student.id;
  elements.studentForm.elements.firstName.value = student.firstName;
  elements.studentForm.elements.lastName.value = student.lastName;
  elements.studentForm.elements.phone.value = student.phone;
  elements.studentId.disabled = true;
  elements.studentFormTitle.textContent = "עריכת סטודנט";
  elements.studentSubmitButton.textContent = "שמור שינויים";
  elements.cancelStudentEditButton.hidden = false;
  elements.studentForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

function startCourseEdit(courseId) {
  const course = findCourse(courseId);
  if (!course) {
    return;
  }

  elements.courseForm.elements.courseEditId.value = course.id;
  elements.courseForm.elements.courseId.value = course.id;
  elements.courseForm.elements.courseName.value = course.name;
  elements.courseForm.elements.credits.value = course.credits;
  elements.courseForm.elements.lecturer.value = course.lecturer;
  elements.courseId.disabled = true;
  elements.courseFormTitle.textContent = "עריכת קורס";
  elements.courseSubmitButton.textContent = "שמור שינויים";
  elements.cancelCourseEditButton.hidden = false;
  elements.courseForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

function startEnrollmentEdit(key) {
  const enrollment = enrollments.find((item) => getEnrollmentKey(item) === key);
  if (!enrollment) {
    return;
  }

  elements.enrollmentForm.elements.enrollmentEditKey.value = key;
  elements.enrollmentForm.elements.enrollmentStudent.value = enrollment.studentId;
  elements.enrollmentForm.elements.enrollmentCourse.value = enrollment.courseId;
  elements.enrollmentForm.elements.year.value = enrollment.year;
  elements.enrollmentForm.elements.semester.value = enrollment.semester;
  elements.enrollmentForm.elements.grade.value = enrollment.grade;
  elements.enrollmentStudent.disabled = true;
  elements.enrollmentCourse.disabled = true;
  elements.enrollmentFormTitle.textContent = "עריכת רישום לקורס";
  elements.enrollmentSubmitButton.textContent = "שמור שינויים";
  elements.cancelEnrollmentEditButton.hidden = false;
  elements.enrollmentForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

function startAssignmentEdit(key) {
  const assignment = assignments.find((item) => getAssignmentKey(item) === key);
  if (!assignment) {
    return;
  }

  elements.assignmentForm.elements.assignmentEditKey.value = key;
  elements.assignmentForm.elements.assignmentCourse.value = assignment.courseId;
  elements.assignmentForm.elements.assignmentNumber.value = assignment.assignmentNumber;
  elements.assignmentForm.elements.assignmentName.value = assignment.assignmentName;
  elements.assignmentForm.elements.dueDate.value = assignment.dueDate;
  elements.assignmentForm.elements.gradeWeight.value = assignment.gradeWeight;
  elements.assignmentCourse.disabled = true;
  elements.assignmentNumber.disabled = true;
  elements.assignmentTitle.textContent = "עריכת מטלה בקורס";
  elements.assignmentSubmitButton.textContent = "שמור שינויים";
  elements.cancelAssignmentEditButton.hidden = false;
  elements.assignmentForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

function resetStudentForm() {
  elements.studentForm.reset();
  elements.studentForm.elements.studentEditId.value = "";
  elements.studentId.disabled = false;
  elements.studentFormTitle.textContent = "הוספת סטודנט";
  elements.studentSubmitButton.textContent = "הוסף סטודנט";
  elements.cancelStudentEditButton.hidden = true;
}

function resetCourseForm() {
  elements.courseForm.reset();
  elements.courseForm.elements.courseEditId.value = "";
  elements.courseId.disabled = false;
  elements.courseFormTitle.textContent = "הוספת קורס";
  elements.courseSubmitButton.textContent = "הוסף קורס";
  elements.cancelCourseEditButton.hidden = true;
}

function resetEnrollmentForm() {
  elements.enrollmentForm.reset();
  elements.enrollmentForm.elements.enrollmentEditKey.value = "";
  elements.enrollmentStudent.disabled = false;
  elements.enrollmentCourse.disabled = false;
  elements.enrollmentFormTitle.textContent = "רישום סטודנט לקורס";
  elements.enrollmentSubmitButton.textContent = "רשום סטודנט לקורס";
  elements.cancelEnrollmentEditButton.hidden = true;
}

function resetAssignmentForm() {
  elements.assignmentForm.reset();
  elements.assignmentForm.elements.assignmentEditKey.value = "";
  elements.assignmentCourse.disabled = false;
  elements.assignmentNumber.disabled = false;
  elements.assignmentTitle.textContent = "ניהול מטלות בקורס";
  elements.assignmentSubmitButton.textContent = "הוסף מטלה";
  elements.cancelAssignmentEditButton.hidden = true;
}

function deleteStudent(studentId) {
  if (!confirm("האם למחוק את הסטודנט ואת כל הרישומים שלו לקורסים?")) {
    return;
  }

  students = students.filter((student) => student.id !== studentId);
  enrollments = enrollments.filter((enrollment) => enrollment.studentId !== studentId);
  if (selectedStudentId === studentId) {
    selectedStudentId = "";
  }
  resetStudentForm();
  saveData();
  renderAll();
  showMessage("הסטודנט והרישומים שלו נמחקו.");
}

function deleteCourse(courseId) {
  if (!confirm("האם למחוק את הקורס, כל הרישומים אליו וכל המטלות שלו?")) {
    return;
  }

  courses = courses.filter((course) => course.id !== courseId);
  enrollments = enrollments.filter((enrollment) => enrollment.courseId !== courseId);
  assignments = assignments.filter((assignment) => assignment.courseId !== courseId);
  if (selectedCourseId === courseId) {
    selectedCourseId = "";
  }
  resetCourseForm();
  resetAssignmentForm();
  saveData();
  renderAll();
  showMessage("הקורס, הרישומים והמטלות שלו נמחקו.");
}

function deleteEnrollment(key) {
  if (!confirm("האם למחוק את הרישום של הסטודנט לקורס?")) {
    return;
  }

  enrollments = enrollments.filter((enrollment) => getEnrollmentKey(enrollment) !== key);
  resetEnrollmentForm();
  saveData();
  renderAll();
  showMessage("הרישום נמחק בהצלחה.");
}

function deleteAssignment(key) {
  if (!confirm("האם למחוק את המטלה מהקורס?")) {
    return;
  }

  assignments = assignments.filter((assignment) => getAssignmentKey(assignment) !== key);
  resetAssignmentForm();
  saveData();
  renderAll();
  showMessage("המטלה נמחקה בהצלחה.");
}

function addSampleData() {
  const sampleStudents = [
    { id: "123456789", firstName: "נועה", lastName: "כהן", phone: "0501234567" },
    { id: "234567890", firstName: "דניאל", lastName: "לוי", phone: "0522345678" },
    { id: "345678901", firstName: "מאיה", lastName: "ישראלי", phone: "0543456789" },
    { id: "456789012", firstName: "אורי", lastName: "מזרחי", phone: "0534567890" },
    { id: "567890123", firstName: "תמר", lastName: "ברק", phone: "0585678901" }
  ];

  const sampleCourses = [
    { id: "1010", name: "ניהול ועיצוב בסיסי נתונים", credits: "3" , lecturer: "ד״ר רונית אביב" },
    { id: "1020", name: "מבוא למערכות מידע", credits: "3", lecturer: "פרופ׳ אמיר שחר" },
    { id: "1030", name: "סטטיסטיקה", credits: "4", lecturer: "ד״ר יעל ברק" },
    { id: "1040", name: "פיתוח Web", credits: "3", lecturer: "מר עידו גל" },
    { id: "1050", name: "ניהול פרויקטים", credits: "2", lecturer: "גב׳ מיכל רם" }
  ];

  const sampleEnrollments = [
    { studentId: "123456789", courseId: "1010", year: "2026", semester: "א", grade: "94" },
    { studentId: "123456789", courseId: "1040", year: "2026", semester: "ב", grade: "88" },
    { studentId: "234567890", courseId: "1010", year: "2026", semester: "א", grade: "81" },
    { studentId: "234567890", courseId: "1030", year: "2026", semester: "א", grade: "76" },
    { studentId: "345678901", courseId: "1020", year: "2026", semester: "ב", grade: "91" },
    { studentId: "345678901", courseId: "1050", year: "2026", semester: "קיץ", grade: "87" },
    { studentId: "456789012", courseId: "1040", year: "2026", semester: "ב", grade: "96" },
    { studentId: "567890123", courseId: "1010", year: "2026", semester: "א", grade: "89" }
  ];

  const sampleAssignments = [
    { courseId: "1010", assignmentNumber: "1", assignmentName: "תרגיל ERD", dueDate: "2026-04-15", gradeWeight: "15" },
    { courseId: "1010", assignmentNumber: "2", assignmentName: "נרמול טבלאות", dueDate: "2026-05-10", gradeWeight: "20" },
    { courseId: "1020", assignmentNumber: "1", assignmentName: "ניתוח מערכת מידע", dueDate: "2026-04-22", gradeWeight: "10" },
    { courseId: "1030", assignmentNumber: "1", assignmentName: "תרגול הסתברות", dueDate: "2026-04-30", gradeWeight: "12" },
    { courseId: "1040", assignmentNumber: "1", assignmentName: "בניית דף אינטרנט", dueDate: "2026-05-18", gradeWeight: "25" },
    { courseId: "1050", assignmentNumber: "1", assignmentName: "תכנון פרויקט", dueDate: "2026-06-02", gradeWeight: "20" }
  ];

  sampleStudents.forEach((student) => {
    if (!students.some((item) => item.id === student.id)) {
      students.push(student);
    }
  });

  sampleCourses.forEach((course) => {
    if (!courses.some((item) => item.id === course.id)) {
      courses.push(course);
    }
  });

  sampleEnrollments.forEach((enrollment) => {
    if (!enrollments.some((item) => getEnrollmentKey(item) === getEnrollmentKey(enrollment))) {
      enrollments.push(enrollment);
    }
  });

  sampleAssignments.forEach((assignment) => {
    if (!assignments.some((item) => getAssignmentKey(item) === getAssignmentKey(assignment))) {
      assignments.push(assignment);
    }
  });

  saveData();
  renderAll();
  showMessage("נתוני הדוגמה נוספו בהצלחה.", "info");
}

function resetData() {
  if (!confirm("האם לאפס את כל הנתונים במערכת?")) {
    return;
  }

  students = [];
  courses = [];
  enrollments = [];
  assignments = [];
  selectedStudentId = "";
  selectedCourseId = "";
  localStorage.removeItem(STORAGE_KEYS.students);
  localStorage.removeItem(STORAGE_KEYS.courses);
  localStorage.removeItem(STORAGE_KEYS.enrollments);
  localStorage.removeItem(STORAGE_KEYS.assignments);
  resetStudentForm();
  resetCourseForm();
  resetEnrollmentForm();
  resetAssignmentForm();
  renderAll();
  showMessage("כל הנתונים אופסו.");
}

function exportData() {
  const data = {
    students,
    courses,
    enrollments,
    assignments,
    exportedAt: new Date().toISOString()
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "students-courses-data.json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showMessage("קובץ JSON נוצר להורדה.", "info");
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      const error = validateImportedData(data);
      if (error) {
        showMessage(error, "error");
        return;
      }

      students = data.students.map(normalizeStudent);
      courses = data.courses.map(normalizeCourse);
      enrollments = data.enrollments.map(normalizeEnrollment);
      assignments = data.assignments.map(normalizeAssignment);
      selectedStudentId = "";
      selectedCourseId = "";
      saveData();
      resetStudentForm();
      resetCourseForm();
      resetEnrollmentForm();
      resetAssignmentForm();
      renderAll();
      showMessage("הנתונים יובאו בהצלחה מקובץ JSON.");
    } catch {
      showMessage("הקובץ שנבחר אינו JSON תקין.", "error");
    } finally {
      elements.importDataInput.value = "";
    }
  };

  reader.readAsText(file);
}

function validateImportedData(data) {
  if (!data || !Array.isArray(data.students) || !Array.isArray(data.courses) || !Array.isArray(data.enrollments) || !Array.isArray(data.assignments)) {
    return "מבנה הקובץ אינו תקין. נדרשים students, courses, enrollments ו-assignments.";
  }

  const studentIds = new Set();
  for (const student of data.students) {
    const error = validateImportedStudent(student, studentIds);
    if (error) {
      return error;
    }
    studentIds.add(String(student.id));
  }

  const courseIds = new Set();
  for (const course of data.courses) {
    const error = validateImportedCourse(course, courseIds);
    if (error) {
      return error;
    }
    courseIds.add(String(course.id));
  }

  const enrollmentKeys = new Set();
  for (const enrollment of data.enrollments) {
    const error = validateImportedEnrollment(enrollment, studentIds, courseIds, enrollmentKeys);
    if (error) {
      return error;
    }
    enrollmentKeys.add(getEnrollmentKey(enrollment));
  }

  const assignmentKeys = new Set();
  for (const assignment of data.assignments) {
    const error = validateImportedAssignment(assignment, courseIds, assignmentKeys);
    if (error) {
      return error;
    }
    assignmentKeys.add(getAssignmentKey(normalizeAssignment(assignment)));
  }

  return "";
}

function validateImportedStudent(student, studentIds) {
  if (!student || isBlank(student.id) || isBlank(student.firstName) || isBlank(student.lastName) || isBlank(student.phone)) {
    return "בקובץ יש סטודנט עם שדות חסרים.";
  }

  if (!isDigitsOnly(student.id) || !isDigitsOnly(student.phone)) {
    return "בקובץ יש סטודנט עם תעודת זהות או טלפון שאינם ספרות בלבד.";
  }

  if (studentIds.has(String(student.id))) {
    return "בקובץ יש כפילות בתעודות זהות של סטודנטים.";
  }

  return "";
}

function validateImportedCourse(course, courseIds) {
  if (!course || isBlank(course.id) || isBlank(course.name) || isBlank(course.credits) || isBlank(course.lecturer)) {
    return "בקובץ יש קורס עם שדות חסרים.";
  }

  if (!isDigitsOnly(course.id) || Number(course.credits) <= 0) {
    return "בקובץ יש קורס עם מספר קורס לא תקין או נקודות זכות לא תקינות.";
  }

  if (courseIds.has(String(course.id))) {
    return "בקובץ יש כפילות במספרי קורסים.";
  }

  return "";
}

function validateImportedEnrollment(enrollment, studentIds, courseIds, enrollmentKeys) {
  if (!enrollment || isBlank(enrollment.studentId) || isBlank(enrollment.courseId) || isBlank(enrollment.year) || isBlank(enrollment.semester) || isBlank(enrollment.grade)) {
    return "בקובץ יש רישום לקורס עם שדות חסרים.";
  }

  if (!studentIds.has(String(enrollment.studentId)) || !courseIds.has(String(enrollment.courseId))) {
    return "בקובץ יש רישום שמפנה לסטודנט או קורס שאינם קיימים.";
  }

  const error = validateEnrollmentFields(enrollment);
  if (error) {
    return error;
  }

  if (enrollmentKeys.has(getEnrollmentKey(enrollment))) {
    return "בקובץ יש כפילות ברישומים לקורסים.";
  }

  return "";
}

function validateImportedAssignment(assignment, courseIds, assignmentKeys) {
  if (!assignment || isBlank(assignment.courseId) || isBlank(assignment.assignmentNumber) || isBlank(assignment.assignmentName) || isBlank(assignment.dueDate) || isBlank(assignment.gradeWeight)) {
    return "בקובץ יש מטלה עם שדות חסרים.";
  }

  if (!courseIds.has(String(assignment.courseId))) {
    return "בקובץ יש מטלה שמפנה לקורס שאינו קיים.";
  }

  if (!isDigitsOnly(assignment.assignmentNumber)) {
    return "בקובץ יש מספר מטלה שאינו ספרות בלבד.";
  }

  const weight = Number(assignment.gradeWeight);
  if (Number.isNaN(weight) || weight < 0 || weight > 100) {
    return "בקובץ יש אחוז מטלה שאינו בין 0 ל-100.";
  }

  const key = getAssignmentKey(normalizeAssignment(assignment));
  if (assignmentKeys.has(key)) {
    return "בקובץ יש כפילות במטלות של אותו קורס.";
  }

  return "";
}

function validateEnrollmentFields(enrollment) {
  const year = Number(enrollment.year);
  const grade = Number(enrollment.grade);

  if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) {
    return `בקובץ יש שנת רישום שאינה בין ${YEAR_MIN} ל-${YEAR_MAX}.`;
  }

  if (!SEMESTERS.includes(enrollment.semester)) {
    return "בקובץ יש סמסטר לא תקין.";
  }

  if (Number.isNaN(grade) || grade < 0 || grade > 100) {
    return "בקובץ יש ציון שאינו בין 0 ל-100.";
  }

  return "";
}

function normalizeStudent(student) {
  return {
    id: String(student.id).trim(),
    firstName: String(student.firstName).trim(),
    lastName: String(student.lastName).trim(),
    phone: String(student.phone).trim()
  };
}

function normalizeCourse(course) {
  return {
    id: String(course.id).trim(),
    name: String(course.name).trim(),
    credits: String(course.credits).trim(),
    lecturer: String(course.lecturer).trim()
  };
}

function normalizeEnrollment(enrollment) {
  return {
    studentId: String(enrollment.studentId).trim(),
    courseId: String(enrollment.courseId).trim(),
    year: String(enrollment.year).trim(),
    semester: String(enrollment.semester).trim(),
    grade: String(enrollment.grade).trim()
  };
}

function normalizeAssignment(assignment) {
  return {
    courseId: String(assignment.courseId).trim(),
    assignmentNumber: String(assignment.assignmentNumber).trim(),
    assignmentName: String(assignment.assignmentName).trim(),
    dueDate: String(assignment.dueDate).trim(),
    gradeWeight: String(assignment.gradeWeight).trim()
  };
}

function handleTableClick(event) {
  const button = event.target.closest("button[data-action]");
  if (button) {
    event.stopPropagation();
    handleAction(button.dataset);
    return;
  }

  const row = event.target.closest("tr[data-action]");
  if (!row) {
    return;
  }

  handleAction(row.dataset);
}

function handleAction(dataset) {
  const action = dataset.action;

  if (action === "select-student") {
    selectedStudentId = dataset.id;
    renderStudentsTable();
    renderStudentDetails();
  }

  if (action === "select-course") {
    selectedCourseId = dataset.id;
    renderCoursesTable();
    renderCourseDetails();
  }

  if (action === "edit-student") {
    startStudentEdit(dataset.id);
  }

  if (action === "edit-course") {
    startCourseEdit(dataset.id);
  }

  if (action === "edit-enrollment") {
    startEnrollmentEdit(dataset.key);
  }

  if (action === "edit-assignment") {
    startAssignmentEdit(dataset.key);
  }

  if (action === "delete-student") {
    deleteStudent(dataset.id);
  }

  if (action === "delete-course") {
    deleteCourse(dataset.id);
  }

  if (action === "delete-enrollment") {
    deleteEnrollment(dataset.key);
  }

  if (action === "delete-assignment") {
    deleteAssignment(dataset.key);
  }
}

elements.studentForm.addEventListener("submit", handleStudentSubmit);
elements.courseForm.addEventListener("submit", handleCourseSubmit);
elements.enrollmentForm.addEventListener("submit", handleEnrollmentSubmit);
elements.assignmentForm.addEventListener("submit", handleAssignmentSubmit);
elements.cancelStudentEditButton.addEventListener("click", resetStudentForm);
elements.cancelCourseEditButton.addEventListener("click", resetCourseForm);
elements.cancelEnrollmentEditButton.addEventListener("click", resetEnrollmentForm);
elements.cancelAssignmentEditButton.addEventListener("click", resetAssignmentForm);
elements.studentSearch.addEventListener("input", renderStudentsTable);
elements.courseSearch.addEventListener("input", renderCoursesTable);
elements.enrollmentSearch.addEventListener("input", renderEnrollmentsTable);
elements.enrollmentYearFilter.addEventListener("input", renderEnrollmentsTable);
elements.enrollmentSemesterFilter.addEventListener("change", renderEnrollmentsTable);
elements.addSampleDataButton.addEventListener("click", addSampleData);
elements.exportDataButton.addEventListener("click", exportData);
elements.importDataInput.addEventListener("change", importData);
elements.resetDataButton.addEventListener("click", resetData);
document.addEventListener("click", handleTableClick);

renderAll();
