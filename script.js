const STORAGE_KEY = "sms_production_v2";
const THEME_KEY = "sms_theme_v1";

const DEPARTMENTS = ["CSE", "ECE", "IT", "MECH", "EEE", "CIVIL"];
const GENDERS = ["Male", "Female", "Other"];
const SECTIONS = ["A", "B", "C"];
const FEE_STATUSES = ["Paid", "Partial", "Pending"];
const STUDENT_STATUSES = ["Active", "On Leave", "Graduated", "Suspended"];

const SEED = [
  {
    id: 1, rollNo: "2024CSE001", name: "Aarav Sharma", dob: "2005-04-12", gender: "Male",
    department: "CSE", year: 2, semester: 4, section: "A",
    email: "aarav.sharma@example.com", phone: "9876543210", address: "Bengaluru, KA",
    guardianName: "Rajesh Sharma", guardianPhone: "9876500001",
    marks: 91.5, attendance: 94, feeStatus: "Paid", status: "Active",
    enrollmentDate: "2024-08-01", createdAt: "2024-08-01", updatedAt: "2026-12-01",
  },
  {
    id: 2, rollNo: "2023ECE014", name: "Diya Patel", dob: "2004-09-21", gender: "Female",
    department: "ECE", year: 3, semester: 6, section: "B",
    email: "diya.patel@example.com", phone: "9812345670", address: "Chennai, TN",
    guardianName: "Mahesh Patel", guardianPhone: "9812300002",
    marks: 87.25, attendance: 88, feeStatus: "Paid", status: "Active",
    enrollmentDate: "2023-08-01", createdAt: "2023-08-01", updatedAt: "2026-12-01",
  },
  {
    id: 3, rollNo: "2025CSE042", name: "Rohan Verma", dob: "2006-01-15", gender: "Male",
    department: "CSE", year: 1, semester: 2, section: "A",
    email: "rohan.verma@example.com", phone: "9900112233", address: "Hyderabad, TS",
    guardianName: "Suresh Verma", guardianPhone: "9900100003",
    marks: 78, attendance: 71, feeStatus: "Pending", status: "Active",
    enrollmentDate: "2025-08-01", createdAt: "2025-08-01", updatedAt: "2026-12-01",
  },
  {
    id: 4, rollNo: "2022MECH008", name: "Isha Nair", dob: "2003-11-03", gender: "Female",
    department: "MECH", year: 4, semester: 8, section: "C",
    email: "isha.nair@example.com", phone: "9765432109", address: "Kochi, KL",
    guardianName: "Vinod Nair", guardianPhone: "9765400004",
    marks: 95.75, attendance: 96, feeStatus: "Paid", status: "Graduated",
    enrollmentDate: "2022-08-01", createdAt: "2022-08-01", updatedAt: "2026-12-01",
  },
  {
    id: 5, rollNo: "2024ECE029", name: "Karan Singh", dob: "2005-06-28", gender: "Male",
    department: "ECE", year: 2, semester: 4, section: "B",
    email: "karan.singh@example.com", phone: "9888777666", address: "Pune, MH",
    guardianName: "Vikram Singh", guardianPhone: "9888700005",
    marks: 64.5, attendance: 68, feeStatus: "Partial", status: "On Leave",
    enrollmentDate: "2024-08-01", createdAt: "2024-08-01", updatedAt: "2026-12-01",
  },
  {
    id: 6, rollNo: "2023IT019", name: "Meera Krishnan", dob: "2004-02-17", gender: "Female",
    department: "IT", year: 3, semester: 6, section: "A",
    email: "meera.k@example.com", phone: "9845123456", address: "Coimbatore, TN",
    guardianName: "Arun Krishnan", guardianPhone: "9845100006",
    marks: 89.0, attendance: 92, feeStatus: "Paid", status: "Active",
    enrollmentDate: "2023-08-01", createdAt: "2023-08-01", updatedAt: "2026-12-01",
  },
  {
    id: 7, rollNo: "2025EEE011", name: "Siddharth Rao", dob: "2006-07-09", gender: "Male",
    department: "EEE", year: 1, semester: 2, section: "B",
    email: "siddharth.rao@example.com", phone: "9731098765", address: "Mysuru, KA",
    guardianName: "Prakash Rao", guardianPhone: "9731000007",
    marks: 54.5, attendance: 62, feeStatus: "Pending", status: "Active",
    enrollmentDate: "2025-08-01", createdAt: "2025-08-01", updatedAt: "2026-12-01",
  },
];

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.students) && typeof parsed.nextId === "number") return parsed;
  } catch (_) {}
  return null;
}

const saved = loadSaved();

const state = {
  students: saved ? saved.students : SEED.map((r) => ({ ...r })),
  nextId: saved ? saved.nextId : 8,
  view: "list",
  search: "",
  filterDept: "ALL",
  filterStatus: "ALL",
  filterFee: "ALL",
  sortBy: "rollNo",
  sortDir: "asc",
  page: 1,
  pageSize: 5,
  selectedIds: new Set(),
  editingId: null,
  detailId: null,
  draft: null,
  report: "top",
  topN: 5,
  department: "CSE",
  modal: null,
  lastDeleted: null,
};

const desk = document.querySelector("#desk");
const modalRoot = document.querySelector("#modal-root");
const toastRoot = document.querySelector("#toast-root");
const csvInput = document.querySelector("#csv-import-input");
const themeToggle = document.querySelector("#theme-toggle");

/* ---------- Theme ---------- */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
}

function initTheme() {
  let theme = null;
  try { theme = localStorage.getItem(THEME_KEY); } catch (_) {}
  if (!theme) {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  applyTheme(theme);
}

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

/* ---------- Helpers ---------- */
function persist() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ students: state.students, nextId: state.nextId })
    );
  } catch (_) {}
}

function escapeHtml(val) {
  return String(val ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function marksText(m) {
  return Number(m).toFixed(2);
}

function gradeFor(m) {
  const v = Number(m);
  if (v >= 90) return "O";
  if (v >= 80) return "A+";
  if (v >= 70) return "A";
  if (v >= 60) return "B+";
  if (v >= 50) return "B";
  if (v >= 40) return "C";
  return "F";
}

function badgeClass(val) {
  if (val === "Paid" || val === "Active" || val === "Graduated") return "ok";
  if (val === "Partial" || val === "On Leave") return "warn";
  return "bad";
}

function selectOptions(list, selected) {
  return list
    .map((item) => `<option value="${escapeHtml(item)}" ${item === selected ? "selected" : ""}>${escapeHtml(item)}</option>`)
    .join("");
}

/* ---------- Toasts with Undo ---------- */
function showToast(message, { kind = "ok", undoable = false } = {}) {
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.innerHTML = `<span>${escapeHtml(message)}</span>${undoable ? `<button type="button" data-undo>Undo</button>` : ""}`;
  toastRoot.appendChild(el);

  const remove = () => {
    if (el.parentNode) el.remove();
  };
  const timer = setTimeout(remove, 5000);

  if (undoable) {
    el.querySelector("[data-undo]").addEventListener("click", () => {
      clearTimeout(timer);
      if (state.lastDeleted && state.lastDeleted.length) {
        state.students = [...state.students, ...state.lastDeleted].sort((a, b) => a.id - b.id);
        state.lastDeleted = null;
        persist();
        renderDesk();
        remove();
        showToast("Deleted record(s) restored.");
      }
    });
  }
}

/* ---------- Modal ---------- */
function openModal({ title, message, confirmLabel = "Confirm", danger = false, onConfirm }) {
  state.modal = { title, message, confirmLabel, danger, onConfirm };
  renderModal();
}

function closeModal() {
  state.modal = null;
  renderModal();
}

function renderModal() {
  if (!state.modal) {
    modalRoot.innerHTML = "";
    return;
  }
  const { title, message, confirmLabel, danger } = state.modal;
  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <h4 id="modal-title">${escapeHtml(title)}</h4>
        <p>${escapeHtml(message)}</p>
        <div class="actions">
          <button type="button" class="btn ${danger ? "danger" : ""}" data-modal-confirm>${escapeHtml(confirmLabel)}</button>
          <button type="button" class="ghost" data-modal-cancel>Cancel</button>
        </div>
      </div>
    </div>
  `;
  modalRoot.querySelector("[data-modal-confirm]").focus();
}

modalRoot.addEventListener("click", (e) => {
  if (e.target.matches("[data-modal-cancel]") || e.target.matches("[data-modal-backdrop]")) {
    closeModal();
  }
  if (e.target.matches("[data-modal-confirm]") && state.modal) {
    const fn = state.modal.onConfirm;
    closeModal();
    fn();
  }
});

/* ---------- Validation (Single-Field & Full) ---------- */
function validateField(name, raw, ignoreId) {
  const val = String(raw ?? "").trim();
  switch (name) {
    case "rollNo": {
      if (!val) return "Roll No is required.";
      const upper = val.toUpperCase();
      if (state.students.some((s) => s.rollNo === upper && s.id !== ignoreId)) return "Roll No already exists.";
      return "";
    }
    case "name":
      return val ? "" : "Full name is required.";
    case "dob":
      return val ? "" : "Date of birth is required.";
    case "enrollmentDate":
      return val ? "" : "Enrollment date is required.";
    case "year": {
      const n = Number(val);
      return Number.isInteger(n) && n >= 1 && n <= 4 ? "" : "Year must be 1–4.";
    }
    case "semester": {
      const n = Number(val);
      return Number.isInteger(n) && n >= 1 && n <= 8 ? "" : "Semester must be 1–8.";
    }
    case "marks": {
      const n = Number(val);
      return val !== "" && Number.isFinite(n) && n >= 0 && n <= 100 ? "" : "Marks must be 0–100.";
    }
    case "attendance": {
      const n = Number(val);
      return val !== "" && Number.isFinite(n) && n >= 0 && n <= 100 ? "" : "Attendance must be 0–100%.";
    }
    case "email": {
      const lower = val.toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lower)) return "Enter a valid email address.";
      if (state.students.some((s) => s.email === lower && s.id !== ignoreId)) return "Email already registered.";
      return "";
    }
    case "phone":
      return /^\d{10}$/.test(val) ? "" : "Phone must be 10 digits.";
    case "guardianName":
      return val ? "" : "Guardian name is required.";
    case "guardianPhone":
      return /^\d{10}$/.test(val) ? "" : "Guardian phone must be 10 digits.";
    default:
      return "";
  }
}

function validateAll(input, ignoreId) {
  const errors = {};
  const requiredFields = [
    "rollNo", "name", "dob", "enrollmentDate", "year", "semester",
    "marks", "attendance", "email", "phone", "guardianName", "guardianPhone",
  ];
  for (const field of requiredFields) {
    const msg = validateField(field, input[field], ignoreId);
    if (msg) errors[field] = msg;
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: {
      rollNo: input.rollNo.trim().toUpperCase(),
      name: input.name.trim(),
      dob: input.dob.trim(),
      gender: input.gender.trim() || "Male",
      department: (input.department.trim() || "CSE").toUpperCase(),
      year: Number(input.year),
      semester: Number(input.semester),
      section: (input.section.trim() || "A").toUpperCase(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      guardianName: input.guardianName.trim(),
      guardianPhone: input.guardianPhone.trim(),
      marks: Number(input.marks),
      attendance: Number(input.attendance),
      feeStatus: input.feeStatus.trim() || "Paid",
      status: input.status.trim() || "Active",
      enrollmentDate: input.enrollmentDate.trim(),
    },
  };
}

function readForm(form) {
  const data = new FormData(form);
  const keys = [
    "rollNo", "name", "dob", "gender", "department", "year", "semester",
    "section", "email", "phone", "address", "guardianName", "guardianPhone",
    "marks", "attendance", "feeStatus", "status", "enrollmentDate",
  ];
  const out = {};
  for (const k of keys) out[k] = String(data.get(k) || "");
  return out;
}

/* ---------- Filtering, Sorting & Pagination ---------- */
function getProcessedRows() {
  const q = state.search.trim().toLowerCase();
  const filtered = state.students.filter((row) => {
    if (state.filterDept !== "ALL" && row.department !== state.filterDept) return false;
    if (state.filterStatus !== "ALL" && row.status !== state.filterStatus) return false;
    if (state.filterFee !== "ALL" && row.feeStatus !== state.filterFee) return false;
    if (!q) return true;
    return (
      row.rollNo.toLowerCase().includes(q) ||
      row.name.toLowerCase().includes(q) ||
      row.email.toLowerCase().includes(q) ||
      row.phone.includes(q) ||
      row.department.toLowerCase().includes(q)
    );
  });

  const dir = state.sortDir === "asc" ? 1 : -1;
  filtered.sort((a, b) => {
    const av = a[state.sortBy];
    const bv = b[state.sortBy];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
    return String(av).localeCompare(String(bv)) * dir;
  });

  return filtered;
}

/* ---------- UI Renderers ---------- */
function renderStats() {
  const total = state.students.length;
  const active = state.students.filter((s) => s.status === "Active").length;
  const avgMarks = total ? state.students.reduce((sum, s) => sum + s.marks, 0) / total : 0;
  const pendingFees = state.students.filter((s) => s.feeStatus !== "Paid").length;

  return `
    <div class="stats">
      <div class="stat"><span>Total Students</span><strong>${total}</strong></div>
      <div class="stat"><span>Active</span><strong>${active}</strong></div>
      <div class="stat"><span>Avg Marks</span><strong>${marksText(avgMarks)}%</strong></div>
      <div class="stat"><span>Pending / Partial Fees</span><strong>${pendingFees}</strong></div>
    </div>
  `;
}

function sortHeader(key, label) {
  const active = state.sortBy === key;
  const ariaSort = active ? (state.sortDir === "asc" ? "ascending" : "descending") : "none";
  const arrow = active ? (state.sortDir === "asc" ? "↑" : "↓") : "↕";
  return `<th aria-sort="${ariaSort}"><button type="button" class="sort-btn" data-sort="${key}">${label} <span>${arrow}</span></button></th>`;
}

function renderTableBlock() {
  const allRows = getProcessedRows();
  const totalPages = Math.max(1, Math.ceil(allRows.length / state.pageSize));
  if (state.page > totalPages) state.page = totalPages;

  const start = (state.page - 1) * state.pageSize;
  const pageRows = allRows.slice(start, start + state.pageSize);
  const allPageSelected = pageRows.length > 0 && pageRows.every((r) => state.selectedIds.has(r.id));

  const bulkBar = state.selectedIds.size
    ? `<div class="bulk-bar">
        <strong>${state.selectedIds.size} student(s) selected</strong>
        <div class="bulk-actions">
          <button type="button" class="btn" data-bulk="mark-paid">Mark Fees Paid</button>
          <button type="button" class="ghost" data-bulk="promote">Promote Year</button>
          <button type="button" class="btn danger" data-bulk="delete">Delete Selected</button>
          <button type="button" class="ghost" data-bulk="clear">Clear</button>
        </div>
      </div>`
    : "";

  if (!allRows.length) {
    return `${bulkBar}
      <div class="empty-state">
        <p>No students match your current search or filters.</p>
        <button type="button" class="ghost" data-action="clear-filters">Clear Filters</button>
      </div>`;
  }

  const body = pageRows
    .map(
      (row) => `<tr>
        <td data-label="Select"><input type="checkbox" data-select-row="${row.id}" ${state.selectedIds.has(row.id) ? "checked" : ""} aria-label="Select ${escapeHtml(row.name)}" /></td>
        <td data-label="Roll No"><strong>${escapeHtml(row.rollNo)}</strong></td>
        <td data-label="Name">${escapeHtml(row.name)}</td>
        <td data-label="Dept">${escapeHtml(row.department)}</td>
        <td data-label="Batch">Y${row.year} / S${row.semester}-${escapeHtml(row.section)}</td>
        <td data-label="Marks" class="marks">${marksText(row.marks)} (${gradeFor(row.marks)})</td>
        <td data-label="Attendance" class="marks">${row.attendance}%</td>
        <td data-label="Fees"><span class="badge ${badgeClass(row.feeStatus)}">${escapeHtml(row.feeStatus)}</span></td>
        <td data-label="Status"><span class="badge ${badgeClass(row.status)}">${escapeHtml(row.status)}</span></td>
        <td data-label="Actions">
          <div class="row-actions">
            <button type="button" class="link-btn" data-detail="${row.id}">View</button>
            <button type="button" class="link-btn" data-edit="${row.id}">Edit</button>
            <button type="button" class="link-btn danger" data-delete="${row.id}">Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join("");

  return `
    ${bulkBar}
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th><input type="checkbox" data-select-all ${allPageSelected ? "checked" : ""} aria-label="Select all on page" /></th>
            ${sortHeader("rollNo", "Roll No")}
            ${sortHeader("name", "Name")}
            ${sortHeader("department", "Dept")}
            <th>Batch</th>
            ${sortHeader("marks", "Marks")}
            ${sortHeader("attendance", "Attd.")}
            <th>Fees</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    <div class="pagination">
      <span>Showing ${start + 1}–${Math.min(start + state.pageSize, allRows.length)} of ${allRows.length}</span>
      <div class="page-controls">
        <label>Per page
          <select data-select="page-size">
            ${[5, 10, 20].map((n) => `<option value="${n}" ${state.pageSize === n ? "selected" : ""}>${n}</option>`).join("")}
          </select>
        </label>
        <button type="button" class="ghost" data-page="prev" ${state.page <= 1 ? "disabled" : ""}>Prev</button>
        <span>Page ${state.page} / ${totalPages}</span>
        <button type="button" class="ghost" data-page="next" ${state.page >= totalPages ? "disabled" : ""}>Next</button>
      </div>
    </div>
  `;
}

function renderFormFields(student) {
  const v = student || {
    rollNo: "", name: "", dob: "", gender: "Male", department: "CSE",
    year: 1, semester: 1, section: "A", email: "", phone: "", address: "",
    guardianName: "", guardianPhone: "", marks: "", attendance: 100,
    feeStatus: "Paid", status: "Active", enrollmentDate: todayISO(),
  };

  const field = (name, label, inputHtml) => `
    <label class="field" data-field="${name}">
      <span>${label}</span>
      ${inputHtml}
      <small class="field-error"></small>
    </label>
  `;

  return `
    <p class="form-section">Personal &amp; Identity</p>
    ${field("rollNo", "Roll / Reg No *", `<input name="rollNo" placeholder="e.g. 2026CSE001" value="${escapeHtml(v.rollNo)}" />`)}
    ${field("name", "Full Name *", `<input name="name" value="${escapeHtml(v.name)}" />`)}
    ${field("dob", "Date of Birth *", `<input name="dob" type="date" value="${escapeHtml(v.dob)}" />`)}
    ${field("gender", "Gender", `<select name="gender">${selectOptions(GENDERS, v.gender)}</select>`)}
    ${field("enrollmentDate", "Enrollment Date *", `<input name="enrollmentDate" type="date" value="${escapeHtml(v.enrollmentDate)}" />`)}
    ${field("status", "Status", `<select name="status">${selectOptions(STUDENT_STATUSES, v.status)}</select>`)}

    <p class="form-section">Academic &amp; Performance</p>
    ${field("department", "Department", `<select name="department">${selectOptions(DEPARTMENTS, v.department)}</select>`)}
    ${field("year", "Year (1–4) *", `<input name="year" type="number" min="1" max="4" value="${escapeHtml(v.year)}" />`)}
    ${field("semester", "Semester (1–8) *", `<input name="semester" type="number" min="1" max="8" value="${escapeHtml(v.semester)}" />`)}
    ${field("section", "Section", `<select name="section">${selectOptions(SECTIONS, v.section)}</select>`)}
    ${field("marks", "Marks (0–100) *", `<input name="marks" type="number" step="0.01" min="0" max="100" value="${escapeHtml(v.marks)}" />`)}
    ${field("attendance", "Attendance (%) *", `<input name="attendance" type="number" min="0" max="100" value="${escapeHtml(v.attendance)}" />`)}

    <p class="form-section">Contact, Guardian &amp; Fees</p>
    ${field("email", "Email *", `<input name="email" type="email" value="${escapeHtml(v.email)}" />`)}
    ${field("phone", "Phone (10 digits) *", `<input name="phone" inputmode="numeric" value="${escapeHtml(v.phone)}" />`)}
    ${field("feeStatus", "Fee Status", `<select name="feeStatus">${selectOptions(FEE_STATUSES, v.feeStatus)}</select>`)}
    ${field("guardianName", "Guardian Name *", `<input name="guardianName" value="${escapeHtml(v.guardianName)}" />`)}
    ${field("guardianPhone", "Guardian Phone *", `<input name="guardianPhone" inputmode="numeric" value="${escapeHtml(v.guardianPhone)}" />`)}
    ${field("address", "City / Address", `<input name="address" value="${escapeHtml(v.address)}" />`)}
  `;
}

function renderBarChart(title, entries, colorClass = "") {
  const total = entries.reduce((sum, [, count]) => sum + count, 0) || 1;
  const rows = entries
    .map(([label, count]) => {
      const pct = Math.round((count / total) * 100);
      return `
        <div class="bar-row">
          <div class="bar-meta"><span>${escapeHtml(label)}</span><strong>${count} (${pct}%)</strong></div>
          <div class="bar-track"><div class="bar-fill ${colorClass}" style="width: ${pct}%"></div></div>
        </div>
      `;
    })
    .join("");
  return `<div class="chart-card"><h5>${title}</h5>${rows || `<p class="hint">No data</p>`}</div>`;
}

function renderCharts() {
  const deptCounts = DEPARTMENTS.map((d) => [d, state.students.filter((s) => s.department === d).length]).filter(([, c]) => c > 0);
  const feeCounts = FEE_STATUSES.map((f) => [f, state.students.filter((s) => s.feeStatus === f).length]);
  const grades = ["O", "A+", "A", "B+", "B", "C", "F"];
  const gradeCounts = grades.map((g) => [g, state.students.filter((s) => gradeFor(s.marks) === g).length]).filter(([, c]) => c > 0);

  return `
    <div class="charts-grid">
      ${renderBarChart("Department Distribution", deptCounts)}
      ${renderBarChart("Grade Breakdown", gradeCounts, "ok")}
      ${renderBarChart("Fee Collection Status", feeCounts, "warn")}
    </div>
  `;
}

function renderReportTable() {
  let rows = [];
  let subtitle = "";

  if (state.report === "top") {
    const n = Math.max(1, Number(state.topN) || 1);
    rows = [...state.students].sort((a, b) => b.marks - a.marks).slice(0, n);
    subtitle = `Top ${rows.length} student(s) ranked by marks.`;
  } else if (state.report === "low-attendance") {
    rows = state.students.filter((s) => s.attendance < 75);
    subtitle = `Students with attendance below 75% (${rows.length} found).`;
  } else if (state.report === "pending-fees") {
    rows = state.students.filter((s) => s.feeStatus !== "Paid");
    subtitle = `Students with Pending or Partial fees (${rows.length} found).`;
  } else {
    rows = state.students.filter((s) => s.department === state.department);
    const avg = rows.length ? rows.reduce((s, r) => s + r.marks, 0) / rows.length : 0;
    subtitle = `${rows.length} student(s) in ${state.department} — Average Marks: ${marksText(avg)}%.`;
  }

  if (!rows.length) {
    return `<p class="hint">${escapeHtml(subtitle)}</p><div class="empty-state"><p>No matching records for this report.</p></div>`;
  }

  const body = rows
    .map(
      (r) => `<tr>
        <td data-label="Roll No"><strong>${escapeHtml(r.rollNo)}</strong></td>
        <td data-label="Name">${escapeHtml(r.name)}</td>
        <td data-label="Dept">${escapeHtml(r.department)}</td>
        <td data-label="Marks" class="marks">${marksText(r.marks)} (${gradeFor(r.marks)})</td>
        <td data-label="Attendance" class="marks">${r.attendance}%</td>
        <td data-label="Fees"><span class="badge ${badgeClass(r.feeStatus)}">${escapeHtml(r.feeStatus)}</span></td>
      </tr>`
    )
    .join("");

  return `
    <p class="hint" style="margin-bottom:0.75rem;">${escapeHtml(subtitle)}</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Roll No</th><th>Name</th><th>Dept</th><th>Marks</th><th>Attd.</th><th>Fees</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  `;
}

function renderStage() {
  if (state.view === "list") {
    return `
      <div class="stage-top">
        <div>
          <h4>Student Directory</h4>
          <p class="hint">Click column headers to sort, or select rows for bulk actions.</p>
        </div>
        <button type="button" class="btn" data-view="add">+ Add Student</button>
      </div>
      ${renderStats()}
      <div class="toolbar">
        <label class="field">
          <input id="search-input" type="search" data-input="search" placeholder="Search roll no, name, email, phone... (press /)" value="${escapeHtml(state.search)}" />
        </label>
        <label class="field">
          <select data-select="filter-dept" aria-label="Filter by department">${selectOptions(["ALL", ...DEPARTMENTS], state.filterDept)}</select>
        </label>
        <label class="field">
          <select data-select="filter-status" aria-label="Filter by status">${selectOptions(["ALL", ...STUDENT_STATUSES], state.filterStatus)}</select>
        </label>
        <label class="field">
          <select data-select="filter-fee" aria-label="Filter by fee status">${selectOptions(["ALL", ...FEE_STATUSES], state.filterFee)}</select>
        </label>
      </div>
      <div id="table-area">${renderTableBlock()}</div>
    `;
  }

  if (state.view === "add" || state.view === "edit") {
    const isEdit = state.view === "edit";
    const current = isEdit ? state.students.find((s) => s.id === state.editingId) : null;
    if (isEdit && !current) {
      state.view = "list";
      return renderStage();
    }
    return `
      <div class="stage-top">
        <div>
          <h4>${isEdit ? `Edit Student — ${escapeHtml(current.rollNo)}` : "Add New Student"}</h4>
          <p class="hint">Fields validate automatically as you type.</p>
        </div>
        <button type="button" class="ghost" data-view="list">Back to Directory</button>
      </div>
      <form class="form" data-form="${isEdit ? "edit" : "add"}" novalidate>
        ${renderFormFields(state.draft || current)}
        <div class="actions">
          <button type="submit" class="btn">${isEdit ? "Save Changes" : "Create Student"}</button>
          <button type="button" class="ghost" data-view="list">Cancel</button>
        </div>
      </form>
    `;
  }

  if (state.view === "detail") {
    const s = state.students.find((r) => r.id === state.detailId);
    if (!s) {
      state.view = "list";
      return renderStage();
    }
    return `
      <div class="stage-top">
        <div>
          <h4>${escapeHtml(s.name)} — ${escapeHtml(s.rollNo)}</h4>
          <p class="hint">Official Student Record &amp; Academic Profile</p>
        </div>
      </div>
      <div class="detail-grid">
        <div class="detail-item"><span>Department &amp; Batch</span><strong>${escapeHtml(s.department)} • Year ${s.year}, Sem ${s.semester}, Sec ${escapeHtml(s.section)}</strong></div>
        <div class="detail-item"><span>Academic Standing</span><strong>${marksText(s.marks)}% (Grade ${gradeFor(s.marks)}) • Attendance: ${s.attendance}%</strong></div>
        <div class="detail-item"><span>Status &amp; Fees</span><strong>${escapeHtml(s.status)} • Fees: ${escapeHtml(s.feeStatus)}</strong></div>
        <div class="detail-item"><span>DOB &amp; Gender</span><strong>${escapeHtml(s.dob)} • ${escapeHtml(s.gender)}</strong></div>
        <div class="detail-item"><span>Contact</span><strong>${escapeHtml(s.email)} • ${escapeHtml(s.phone)}</strong></div>
        <div class="detail-item"><span>Guardian</span><strong>${escapeHtml(s.guardianName)} (${escapeHtml(s.guardianPhone)})</strong></div>
        <div class="detail-item"><span>Address</span><strong>${escapeHtml(s.address || "—")}</strong></div>
        <div class="detail-item"><span>Enrolled / Last Updated</span><strong>${escapeHtml(s.enrollmentDate)} / ${escapeHtml(s.updatedAt)}</strong></div>
      </div>
      <div class="actions">
        <button type="button" class="btn" data-action="print">Print Profile / ID</button>
        <button type="button" class="ghost" data-edit="${s.id}">Edit Record</button>
        <button type="button" class="ghost" data-view="list">Back to Directory</button>
      </div>
    `;
  }

  if (state.view === "reports") {
    return `
      <div class="stage-top">
        <div>
          <h4>Analytics &amp; Reports</h4>
          <p class="hint">Visual breakdown of departments, grades, fees, and filtered lists.</p>
        </div>
      </div>
      ${renderCharts()}
      <div class="form" style="margin-bottom: 1rem;">
        <label class="field">
          <span>Report Type</span>
          <select data-select="report-type">
            <option value="top" ${state.report === "top" ? "selected" : ""}>Top N Performers</option>
            <option value="department" ${state.report === "department" ? "selected" : ""}>By Department</option>
            <option value="low-attendance" ${state.report === "low-attendance" ? "selected" : ""}>Low Attendance (&lt; 75%)</option>
            <option value="pending-fees" ${state.report === "pending-fees" ? "selected" : ""}>Pending / Partial Fees</option>
          </select>
        </label>
        ${
          state.report === "top"
            ? `<label class="field"><span>Top N Count</span><input type="number" min="1" max="${Math.max(1, state.students.length)}" data-input="top-n" value="${state.topN}" /></label>`
            : state.report === "department"
              ? `<label class="field"><span>Department</span><select data-select="report-dept">${selectOptions(DEPARTMENTS, state.department)}</select></label>`
              : ""
        }
      </div>
      <div id="report-results">${renderReportTable()}</div>
    `;
  }

  return "";
}

function renderDesk() {
  const nav = [
    ["list", "1. Students"],
    ["add", "2. Add Student"],
    ["reports", "3. Reports & Charts"],
  ];

  desk.innerHTML = `
    <aside class="menu" aria-label="Primary Operations">
      <p>Navigation</p>
      ${nav.map(([k, label]) => `<button type="button" data-view="${k}" aria-current="${state.view === k}">${label}</button>`).join("")}
      <div class="menu-footer">
        <button type="button" class="ghost" data-action="import-csv">Import CSV</button>
        <button type="button" class="ghost" data-action="export-csv">Export CSV</button>
        <button type="button" class="ghost" data-action="reset">Reset Demo Data</button>
      </div>
    </aside>
    <div class="stage">${renderStage()}</div>
  `;
}

function refreshTableOnly() {
  const area = desk.querySelector("#table-area");
  if (area) area.innerHTML = renderTableBlock();
}

/* ---------- CSV Export & Import ---------- */
function exportCSV() {
  const headers = [
    "RollNo", "Name", "DOB", "Gender", "Department", "Year", "Semester",
    "Section", "Email", "Phone", "Address", "GuardianName", "GuardianPhone",
    "Marks", "Attendance", "FeeStatus", "Status", "EnrollmentDate",
  ];
  const lines = [headers.join(",")];
  for (const s of state.students) {
    const row = [
      s.rollNo, s.name, s.dob, s.gender, s.department, s.year, s.semester,
      s.section, s.email, s.phone, s.address, s.guardianName, s.guardianPhone,
      s.marks, s.attendance, s.feeStatus, s.status, s.enrollmentDate,
    ].map((val) => `"${String(val ?? "").replaceAll('"', '""')}"`);
    lines.push(row.join(","));
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `students_${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Exported ${state.students.length} student(s) to CSV.`);
}

function parseCSVLine(line) {
  const result = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') {
      cur += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur);
  return result;
}

csvInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;

  const text = await file.text();
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) {
    showToast("CSV file is empty or missing rows.", { kind: "error" });
    return;
  }

  let added = 0;
  let skipped = 0;
  const now = todayISO();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    const input = {
      rollNo: cols[0] || "", name: cols[1] || "", dob: cols[2] || "2005-01-01",
      gender: cols[3] || "Male", department: cols[4] || "CSE", year: cols[5] || "1",
      semester: cols[6] || "1", section: cols[7] || "A", email: cols[8] || "",
      phone: cols[9] || "", address: cols[10] || "", guardianName: cols[11] || "Guardian",
      guardianPhone: cols[12] || "9999999999", marks: cols[13] || "0",
      attendance: cols[14] || "100", feeStatus: cols[15] || "Paid",
      status: cols[16] || "Active", enrollmentDate: cols[17] || now,
    };
    const res = validateAll(input, null);
    if (res.valid) {
      state.students.push({ id: state.nextId++, ...res.value, createdAt: now, updatedAt: now });
      added++;
    } else {
      skipped++;
    }
  }

  if (added) {
    persist();
    state.view = "list";
    renderDesk();
  }
  showToast(`CSV Import: ${added} added, ${skipped} skipped (duplicate/invalid).`, {
    kind: added ? "ok" : "error",
  });
});

/* ---------- Events ---------- */
desk.addEventListener("click", (e) => {
  const viewBtn = e.target.closest("[data-view]");
  if (viewBtn) {
    state.view = viewBtn.dataset.view;
    state.draft = null;
    renderDesk();
    return;
  }

  const sortBtn = e.target.closest("[data-sort]");
  if (sortBtn) {
    const key = sortBtn.dataset.sort;
    if (state.sortBy === key) {
      state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    } else {
      state.sortBy = key;
      state.sortDir = "asc";
    }
    refreshTableOnly();
    return;
  }

  const pageBtn = e.target.closest("[data-page]");
  if (pageBtn) {
    state.page += pageBtn.dataset.page === "next" ? 1 : -1;
    refreshTableOnly();
    return;
  }

  const detailBtn = e.target.closest("[data-detail]");
  if (detailBtn) {
    state.detailId = Number(detailBtn.dataset.detail);
    state.view = "detail";
    renderDesk();
    return;
  }

  const editBtn = e.target.closest("[data-edit]");
  if (editBtn) {
    state.editingId = Number(editBtn.dataset.edit);
    state.draft = null;
    state.view = "edit";
    renderDesk();
    return;
  }

  const deleteBtn = e.target.closest("[data-delete]");
  if (deleteBtn) {
    const id = Number(deleteBtn.dataset.delete);
    const target = state.students.find((s) => s.id === id);
    if (!target) return;
    openModal({
      title: "Delete Student?",
      message: `Remove ${target.name} (${target.rollNo})? You can undo this for 5 seconds after deleting.`,
      confirmLabel: "Delete",
      danger: true,
      onConfirm: () => {
        state.lastDeleted = [target];
        state.students = state.students.filter((s) => s.id !== id);
        state.selectedIds.delete(id);
        persist();
        renderDesk();
        showToast(`Deleted ${target.rollNo} — ${target.name}.`, { undoable: true });
      },
    });
    return;
  }

  const bulkBtn = e.target.closest("[data-bulk]");
  if (bulkBtn) {
    const action = bulkBtn.dataset.bulk;
    const ids = Array.from(state.selectedIds);
    if (action === "clear") {
      state.selectedIds.clear();
      refreshTableOnly();
    } else if (action === "mark-paid") {
      state.students = state.students.map((s) =>
        state.selectedIds.has(s.id) ? { ...s, feeStatus: "Paid", updatedAt: todayISO() } : s
      );
      state.selectedIds.clear();
      persist();
      renderDesk();
      showToast(`Marked fees as Paid for ${ids.length} student(s).`);
    } else if (action === "promote") {
      state.students = state.students.map((s) => {
        if (!state.selectedIds.has(s.id)) return s;
        const nextYear = Math.min(4, s.year + 1);
        const nextSem = Math.min(8, s.semester + 2);
        return { ...s, year: nextYear, semester: nextSem, updatedAt: todayISO() };
      });
      state.selectedIds.clear();
      persist();
      renderDesk();
      showToast(`Promoted ${ids.length} student(s) to the next year.`);
    } else if (action === "delete") {
      openModal({
        title: `Delete ${ids.length} Student(s)?`,
        message: "Selected student records will be removed. You can undo this immediately after.",
        confirmLabel: "Delete All",
        danger: true,
        onConfirm: () => {
          state.lastDeleted = state.students.filter((s) => state.selectedIds.has(s.id));
          state.students = state.students.filter((s) => !state.selectedIds.has(s.id));
          state.selectedIds.clear();
          persist();
          renderDesk();
          showToast(`Deleted ${ids.length} student(s).`, { undoable: true });
        },
      });
    }
    return;
  }

  const actionBtn = e.target.closest("[data-action]");
  if (!actionBtn) return;

  const act = actionBtn.dataset.action;
  if (act === "clear-filters") {
    state.search = "";
    state.filterDept = "ALL";
    state.filterStatus = "ALL";
    state.filterFee = "ALL";
    state.page = 1;
    renderDesk();
  } else if (act === "print") {
    window.print();
  } else if (act === "export-csv") {
    exportCSV();
  } else if (act === "import-csv") {
    csvInput.click();
  } else if (act === "reset") {
    openModal({
      title: "Reset Demo Data?",
      message: "This will replace your current student records with the 7 default demo students.",
      confirmLabel: "Reset Data",
      danger: true,
      onConfirm: () => {
        state.students = SEED.map((r) => ({ ...r }));
        state.nextId = 8;
        state.selectedIds.clear();
        state.page = 1;
        state.view = "list";
        persist();
        renderDesk();
        showToast("Demo data restored.");
      },
    });
  }
});

/* Inline Real-Time Validation + Search */
desk.addEventListener("input", (e) => {
  if (e.target.matches('[data-input="search"]')) {
    state.search = e.target.value;
    state.page = 1;
    refreshTableOnly();
    return;
  }

  if (e.target.matches('[data-input="top-n"]')) {
    state.topN = Number(e.target.value) || 1;
    const el = desk.querySelector("#report-results");
    if (el) el.innerHTML = renderReportTable();
    return;
  }

  const form = e.target.closest("form[data-form]");
  if (form && e.target.name) {
    const ignoreId = form.dataset.form === "edit" ? state.editingId : null;
    const msg = validateField(e.target.name, e.target.value, ignoreId);
    const wrapper = e.target.closest(".field");
    if (wrapper) {
      wrapper.classList.toggle("invalid", Boolean(msg));
      wrapper.querySelector(".field-error").textContent = msg;
    }
  }
});

desk.addEventListener("change", (e) => {
  if (e.target.matches("[data-select-row]")) {
    const id = Number(e.target.dataset.selectRow);
    if (e.target.checked) state.selectedIds.add(id);
    else state.selectedIds.delete(id);
    refreshTableOnly();
    return;
  }

  if (e.target.matches("[data-select-all]")) {
    const rows = getProcessedRows().slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
    for (const r of rows) {
      if (e.target.checked) state.selectedIds.add(r.id);
      else state.selectedIds.delete(r.id);
    }
    refreshTableOnly();
    return;
  }

  if (e.target.matches('[data-select="filter-dept"]')) {
    state.filterDept = e.target.value;
    state.page = 1;
    refreshTableOnly();
  } else if (e.target.matches('[data-select="filter-status"]')) {
    state.filterStatus = e.target.value;
    state.page = 1;
    refreshTableOnly();
  } else if (e.target.matches('[data-select="filter-fee"]')) {
    state.filterFee = e.target.value;
    state.page = 1;
    refreshTableOnly();
  } else if (e.target.matches('[data-select="page-size"]')) {
    state.pageSize = Number(e.target.value);
    state.page = 1;
    refreshTableOnly();
  } else if (e.target.matches('[data-select="report-type"]')) {
    state.report = e.target.value;
    renderDesk();
  } else if (e.target.matches('[data-select="report-dept"]')) {
    state.department = e.target.value;
    const el = desk.querySelector("#report-results");
    if (el) el.innerHTML = renderReportTable();
  }
});

desk.addEventListener("submit", (e) => {
  const form = e.target.closest("form[data-form]");
  if (!form) return;
  e.preventDefault();

  const type = form.dataset.form;
  const ignoreId = type === "edit" ? state.editingId : null;
  const input = readForm(form);
  const res = validateAll(input, ignoreId);

  if (!res.valid) {
    for (const fieldEl of form.querySelectorAll("[data-field]")) {
      const name = fieldEl.dataset.field;
      const msg = res.errors[name] || "";
      fieldEl.classList.toggle("invalid", Boolean(msg));
      fieldEl.querySelector(".field-error").textContent = msg;
    }
    const firstInvalid = form.querySelector(".field.invalid input, .field.invalid select");
    if (firstInvalid) firstInvalid.focus();
    showToast("Please fix the highlighted fields.", { kind: "error" });
    return;
  }

  const now = todayISO();
  if (type === "add") {
    const created = { id: state.nextId++, ...res.value, createdAt: now, updatedAt: now };
    state.students.push(created);
    persist();
    state.view = "list";
    renderDesk();
    showToast(`Added ${created.rollNo} — ${created.name}.`);
  } else if (type === "edit") {
    state.students = state.students.map((row) =>
      row.id === state.editingId ? { ...row, ...res.value, updatedAt: now } : row
    );
    persist();
    state.view = "list";
    renderDesk();
    showToast(`Updated ${res.value.rollNo} — ${res.value.name}.`);
  }
});

/* ---------- Keyboard Shortcuts ---------- */
document.addEventListener("keydown", (e) => {
  const inInput = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);

  if (e.key === "Escape") {
    if (state.modal) {
      closeModal();
    } else if (state.view !== "list") {
      state.view = "list";
      renderDesk();
    }
    return;
  }

  if (e.key === "/" && !inInput && !state.modal) {
    e.preventDefault();
    if (state.view !== "list") {
      state.view = "list";
      renderDesk();
    }
    desk.querySelector("#search-input")?.focus();
  }

  if (e.altKey && e.key.toLowerCase() === "n" && !state.modal) {
    e.preventDefault();
    state.view = "add";
    state.draft = null;
    renderDesk();
    desk.querySelector('input[name="rollNo"]')?.focus();
  }
});

initTheme();
renderDesk();