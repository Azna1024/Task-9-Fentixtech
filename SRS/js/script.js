// 2.DATA STORE = { id, name, email, phone, course }
let students = [];

// A counter to give each student a unique ID (used for edit/delete)
let idCounter = 1;


// ── 2. GET DOM ELEMENTS ────────────────────────────────────
const form        = document.getElementById('registrationForm');
const nameInput   = document.getElementById('fullName');
const emailInput  = document.getElementById('email');
const phoneInput  = document.getElementById('phone');
const courseInput = document.getElementById('course');
const editIdInput = document.getElementById('editId');

const nameError   = document.getElementById('nameError');
const emailError  = document.getElementById('emailError');
const phoneError  = document.getElementById('phoneError');
const courseError = document.getElementById('courseError');

const tableBody    = document.getElementById('tableBody');
const tableSection = document.getElementById('tableSection');
const studentCount = document.getElementById('studentCount');
const submitBtn    = document.getElementById('submitBtn');
const submitText   = document.getElementById('submitText');
const cancelBtn    = document.getElementById('cancelBtn');
const toastMsg     = document.getElementById('toastMsg');


// ── 3. VALIDATION HELPERS ──────────────────────────────────

function validateName() {
  const value = nameInput.value.trim();

  if (value === '') {
    showError(nameInput, nameError, 'Full Name is required.');
    return false;
  }
  if (value.length < 3) {
    showError(nameInput, nameError, 'Name must be at least 3 characters.');
    return false;
  }

  clearError(nameInput, nameError);
  return true;
}

function validateEmail() {
  const value = emailInput.value.trim();
  // A simple but solid email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (value === '') {
    showError(emailInput, emailError, 'Email Address is required.');
    return false;
  }
  if (!emailRegex.test(value)) {
    showError(emailInput, emailError, 'Enter a valid email (e.g. user@gmail.com).');
    return false;
  }

  clearError(emailInput, emailError);
  return true;
}

function validatePhone() {
  const value = phoneInput.value.trim();
  const phoneRegex = /^\d{10}$/;

  if (value === '') {
    showError(phoneInput, phoneError, 'Phone Number is required.');
    return false;
  }
  if (!phoneRegex.test(value)) {
    showError(phoneInput, phoneError, 'Phone must be exactly 10 digits.');
    return false;
  }

  clearError(phoneInput, phoneError);
  return true;
}

function validateCourse() {
  const value = courseInput.value;

  if (value === '') {
    showError(courseInput, courseError, 'Please select a Course.');
    return false;
  }

  clearError(courseInput, courseError);
  return true;
}

// ── 4. ERROR / SUCCESS UI HELPERS ──────────────────────────

/**
 * Marks a field as invalid and shows an error message below it.
 * @param {HTMLElement} inputEl  - The input/select element
 * @param {HTMLElement} errorEl  - The <span> that shows the error text
 * @param {string}      message  - The error message to display
 */
function showError(inputEl, errorEl, message) {
  inputEl.classList.add('invalid');
  errorEl.textContent = message;
}

/**
 * Clears error state from a field.
 */
function clearError(inputEl, errorEl) {
  inputEl.classList.remove('invalid');
  errorEl.textContent = '';
}

/**
 * Shows a temporary toast notification at the bottom-right.
 * @param {string}  message   - Text to show
 * @param {boolean} isError   - Red style if true, green if false
 */
function showToast(message, isError = false) {
  toastMsg.textContent = message;
  toastMsg.className = 'toast-msg' + (isError ? ' error' : '');

  // Small delay to trigger CSS transition
  setTimeout(() => toastMsg.classList.add('show'), 10);

  // Auto-hide after 3 seconds
  setTimeout(() => toastMsg.classList.remove('show'), 3000);
}

// ── 5. REAL-TIME VALIDATION (on blur) ──────────────────────

nameInput.addEventListener('blur', validateName);
emailInput.addEventListener('blur', validateEmail);
phoneInput.addEventListener('blur', validatePhone);
courseInput.addEventListener('blur', validateCourse);

// Clear error as user types (so they see the error disappear while fixing)
nameInput.addEventListener('input', () => clearError(nameInput, nameError));
emailInput.addEventListener('input', () => clearError(emailInput, emailError));
phoneInput.addEventListener('input', () => clearError(phoneInput, phoneError));
courseInput.addEventListener('change', () => clearError(courseInput, courseError));


// ── 6. FORM SUBMIT HANDLER ─────────────────────────────────
form.addEventListener('submit', function (event) {
  // Always prevent the default browser form submission (page reload)
  event.preventDefault();

  // Run all validations and collect results
  const isNameValid   = validateName();
  const isEmailValid  = validateEmail();
  const isPhoneValid  = validatePhone();
  const isCourseValid = validateCourse();

  // If ANY validation failed, stop here — don't submit
  if (!isNameValid || !isEmailValid || !isPhoneValid || !isCourseValid) {
    showToast('Please fix the errors above.', true);
    return;
  }

  // ── Collect form data ──
  const studentData = {
    name:   nameInput.value.trim(),
    email:  emailInput.value.trim(),
    phone:  phoneInput.value.trim(),
    course: courseInput.value,
  };

  // ── Check if we are EDITING or ADDING ──
  const editId = editIdInput.value;

  if (editId !== '') {
    // EDIT MODE: update the existing student
    updateStudent(parseInt(editId), studentData);
  } else {
    // ADD MODE: create a new student
    addStudent(studentData);
  }

  // Clear the form after success
  resetForm();
});


// ── 7. ADD STUDENT ─────────────────────────────────────────
function addStudent(data) {
  const newStudent = {
    id: idCounter++,  // assign unique ID then increment counter
    ...data            // spread name, email, phone, course
  };

  students.push(newStudent);   // save to array
  renderTable();               // refresh the table
  showToast('✅ Student registered successfully!');
}

// ── 8. RENDER TABLE ────────────────────────────────────────

function renderTable() {
  // Show/hide the table section based on whether there are students
  if (students.length === 0) {
    tableSection.style.display = 'none';
    return;
  }

  tableSection.style.display = 'block';
  studentCount.textContent = students.length + (students.length === 1 ? ' student' : ' students');

  // Clear existing rows
  tableBody.innerHTML = '';

  // Loop through students array and create a row for each
  students.forEach(function (student, index) {
    const row = document.createElement('tr');
    row.classList.add('row-animate');        // CSS animation
    row.setAttribute('data-id', student.id); // store ID on the row

    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHTML(student.name)}</td>
      <td>${escapeHTML(student.email)}</td>
      <td>${escapeHTML(student.phone)}</td>
      <td><span class="course-badge">${escapeHTML(student.course)}</span></td>
      <td>
        <button class="btn-edit"   onclick="startEdit(${student.id})">Edit</button>
        <button class="btn-delete" onclick="deleteStudent(${student.id})">Delete</button>
      </td>
    `;

    tableBody.appendChild(row);
  });
}


// ── 9. DELETE STUDENT ──────────────────────────────────────
/**
 * Removes a student from the array by their ID and refreshes the table.
 * @param {number} id - The student's unique ID
 */
function deleteStudent(id) {
  // Filter out the student with the matching ID
  students = students.filter(function (s) { return s.id !== id; });
  renderTable();
  showToast('🗑️ Student record deleted.');

  // If we were editing that student, cancel the edit mode
  if (editIdInput.value == id) {
    cancelEdit();
  }
}
// ── 10. EDIT STUDENT ───────────────────────────────────────
/**
 * @param {number} id - The student's unique ID
 */
function startEdit(id) {
  // Find the student in the array
  const student = students.find(function (s) { return s.id === id; });
  if (!student) return;

  // Fill form fields with the student's current data
  nameInput.value   = student.name;
  emailInput.value  = student.email;
  phoneInput.value  = student.phone;
  courseInput.value = student.course;

  // Mark form as "edit mode"
  editIdInput.value = student.id;

  // Update button labels to indicate edit mode
  submitText.textContent = 'Update Student';
  cancelBtn.style.display = 'inline-block';

  // Scroll up to the form smoothly
  form.scrollIntoView({ behavior: 'smooth' });

  showToast('✏️ Editing student record...');
}

function updateStudent(id, data) {
  // Find the student and update their fields
  const student = students.find(function (s) { return s.id === id; });
  if (!student) return;

  student.name   = data.name;
  student.email  = data.email;
  student.phone  = data.phone;
  student.course = data.course;

  renderTable();
  showToast('✅ Student record updated!');
}

function cancelEdit() {
  resetForm();
  showToast('Edit cancelled.');
}

// ── 11. RESET FORM ─────────────────────────────────────────

function resetForm() {
  // Clear all inputs
  nameInput.value   = '';
  emailInput.value  = '';
  phoneInput.value  = '';
  courseInput.value = '';
  editIdInput.value = '';

  // Clear all error messages and invalid styles
  clearError(nameInput, nameError);
  clearError(emailInput, emailError);
  clearError(phoneInput, phoneError);
  clearError(courseInput, courseError);

  // Reset button labels
  submitText.textContent    = 'Register Student';
  cancelBtn.style.display   = 'none';
}

// ── 12. SECURITY HELPER ────────────────────────────────────

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
