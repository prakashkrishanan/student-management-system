# Student Management System

A responsive, zero-dependency frontend web application for managing student records, tracking attendance and fees, visualizing academic analytics, and importing/exporting CSV data.

## Features

- **Full CRUD & Persistent Storage:** Add, view, edit, and delete 19-field student records with automatic `localStorage` persistence.
- **Real-Time Inline Validation:** Instant field-level validation for unique Roll Numbers, unique emails, 10-digit phone numbers, marks (`0–100`), and attendance (`0–100%`).
- **Search, Multi-Filter, Sort & Pagination:** Live search across Roll No, Name, Email, and Phone combined with Department, Status, and Fee filters, clickable column sorting (`aria-sort`), and configurable pagination.
- **Bulk Actions & Undo Toasts:** Select multiple rows to mark fees as paid, promote year/semester, or bulk delete—with a custom confirmation modal and a 5-second **Undo** toast on deletions.
- **Analytics & Reports:** Pure CSS/SVG charts for Department Distribution, Grade Breakdown (`O`–`F`), and Fee Collection Status, plus Top N Performers, Low Attendance (`< 75%`), and Pending Fees reports.
- **CSV Import & Export:** Batch-import students from `.csv` files (with automatic duplicate/invalid row skipping) and export the full directory to CSV.
- **Theme & Accessibility:** Light/Dark mode toggle (syncs with system preference), responsive mobile card layout (`< 768px`), printable student profile (`@media print`), and keyboard shortcuts (`/` to search, `Alt+N` to add, `Esc` to go back).

## Tech Stack

- **HTML5** (Semantic markup, ARIA attributes)
- **CSS3** (Custom properties, CSS Grid/Flexbox, Light/Dark themes, `@media print`)
- **Vanilla JavaScript (ES6+)** (Modular state management, `localStorage`, File API, Blob CSV export)

## Project Structure

```text
student-management-system/
├── index.html
├── style.css
├── script.js
└── README.md