# Faculty Curriculum Management System

A personal academic resource portal for a faculty member of **Viswajyothi College of Engineering and Technology (VJCET)**. Students browse learning materials by **Academic Year → Branch → Semester → Subject → Module**, while the site also presents the faculty member's profile.

> **This download is a demonstration.** The faculty name, contact details, subject codes, curriculum descriptions and all learning materials are sample data. The two images in `assets/` are placeholders. Replace everything with real, verified information before publishing. Do not present sample details as official information.

---

## 1. Project overview

* Pure static website: no server code, no database, no login.
* All faculty details live in one file: `js/config.js`.
* All academic content lives in the `materials/` folder, described by small JSON files.
* Adding a year, branch, semester, subject, module or file **never requires editing HTML, CSS or JavaScript**.
* Features: light and dark mode, responsive layout, cascading filters, search, expandable modules, file preview (PDF, images, text, Markdown, source code) and download, shareable subject links, academic archive.

## 2. Technology stack

HTML5, CSS3, vanilla JavaScript (Fetch API) and local JSON files. No frameworks, libraries, npm packages, build tools or external services.

## 3. Project directory structure

```
faculty-curriculum-management/
├── index.html            Home page
├── subjects.html         Subject catalogue with filters and search
├── subject.html          Subject details (opened as subject.html?id=...)
├── archive.html          Previous academic years
├── profile.html          Faculty profile and contact
├── css/style.css         All styling
├── js/
│   ├── config.js         ★ Faculty details, college details, theme (edit this)
│   └── app.js            Application logic (normally never edited)
├── assets/
│   ├── faculty-photo.jpg   Placeholder: replace
│   └── college-logo.png    Placeholder: replace
├── materials/
│   ├── academic-index.json ★ Registry of every subject
│   └── 2026-2027/
│       └── CSE/
│           └── S3/
│               ├── data-structures/
│               ├── programming-in-c/
│               └── data-structures-laboratory/
└── README.md
```

Every subject folder has the same layout:

```
data-structures/
├── subject.json          Subject details and module names
├── materials.json        ★ List of files shown on the website
├── syllabus/
├── modules/
│   ├── module-01/ … module-05/
├── assignments/
├── lab-materials/
├── sample-programs/
├── question-papers/
│   ├── internal-examinations/
│   └── previous-university-papers/
├── references/
└── additional-resources/
```

> Some folders are empty in the demo. If you use Git, add a placeholder file (for example `.gitkeep`) to keep an empty folder.

## 4. Customise faculty details

1. Open `js/config.js` in a text editor (VS Code is recommended).
2. Change the values between the quotation marks. Keep the commas and quotes.
3. Optional items (`phone`, `publications`, `achievements`, `links.linkedin`, `links.googleScholar`) are **hidden automatically** when left as `""` or `[]`.
4. Set `currentAcademicYear` (format `2026-2027`). Years before it appear in the Academic Archive.
5. Clear `demoNotice` (set it to `""`) when your real details are in.
6. Change the colours in `theme` (`primary` and `accent`).

## 5. Replace the photograph and college logo

* Put the faculty photograph at `assets/faculty-photo.jpg` (square, at least 400 × 400 px), replacing the placeholder. Use a different file name if you prefer and update `photo` in `config.js`.
* Put the **official** VJCET logo at `assets/college-logo.png` the same way (update `logo` if the name differs). Use only an authentic logo supplied by the college; the included image is a generic placeholder.

## 6. Run the site locally

The site loads JSON files with JavaScript, so it **must be served over HTTP**. Double-clicking `index.html` (a `file://` address) will not work: browsers block JSON loading there.

Choose one:

* **VS Code Live Server:** install the *Live Server* extension, open the project folder, right-click `index.html` and choose *Open with Live Server*.
* **Python:** in the project folder run `python -m http.server 8000`, then open <http://localhost:8000>.
* **Any static host** (GitHub Pages, Netlify, an institutional web server): upload the whole folder. No build step is needed.

## 7. Add a new academic year

1. Create `materials/2027-2028/`.
2. Inside, create the branch, semester and subject folders (see sections 8–10).
3. Register each subject in `materials/academic-index.json` (section 14).
4. When the new year becomes current, change `currentAcademicYear` in `js/config.js`. The old year moves to the Academic Archive automatically.

## 8. Add a new branch

Create a branch folder inside the year, for example `materials/2026-2027/ECE/`, then add a semester and subject folder inside it. Use the same branch spelling in `academic-index.json`, `subject.json` and the folder name. The branch filter appears automatically.

## 9. Add a new semester

Create a semester folder inside the branch, for example `materials/2026-2027/CSE/S5/`, then add subjects inside it. The semester filter updates automatically.

## 10. Add a new subject

1. Copy an existing subject folder (for example `data-structures`) next to its siblings and rename it with lowercase words joined by hyphens, such as `database-management-systems`.
2. Edit its `subject.json` (section 11).
3. Replace its `materials.json` with `{ "materials": [] }`, then add your own entries (section 15).
4. Delete the demo files you do not need.
5. Register the subject in `academic-index.json` (section 14).

## 11. Create subject metadata (`subject.json`)

```json
{
  "subjectName": "Database Management Systems",
  "subjectCode": "CST-XXX",
  "academicYear": "2026-2027",
  "branch": "CSE",
  "semester": "S5",
  "scheme": "Write the applicable curriculum scheme here",
  "description": "One or two sentences about the course.",
  "modules": [
    { "id": "module-01", "name": "Introduction to Databases" },
    { "id": "module-02", "name": "Relational Model" }
  ]
}
```

Use the official subject code and module names from the approved syllabus. If a module name is unknown, use `Module 1`, `Module 2` and so on.

## 12. Add a new module

1. Create the folder `modules/module-06/` in the subject folder.
2. Add `{ "id": "module-06", "name": "Your module title" }` to the `modules` list in `subject.json` (watch the comma between entries).
3. Add file entries with `"module": "module-06"` in `materials.json`.

## 13. Add learning materials

Example: add `relational-model.pdf` to Module 2 of Database Management Systems.

1. Copy the file to `materials/2026-2027/CSE/S5/database-management-systems/modules/module-02/relational-model.pdf`.
2. Add an entry to that subject's `materials.json` (next section).
3. Upload or save the project files and refresh the browser.

The file will appear under **2026-2027 → CSE → S5 → Database Management Systems → Module 2**.

**Supported formats:** PDF, DOC/DOCX, PPT/PPTX, TXT, Markdown, JPG/JPEG/PNG/WebP, Python, C, C++, Java, JavaScript, SQL, CSV, XLS/XLSX, ZIP. Preview works for PDF, images, text, Markdown, source code, CSV and JSON; other formats offer download. Source code is only displayed, never run.

> Only publish material you are authorised to distribute. Do not include confidential documents, student information, restricted examination papers, answer keys, passwords or keys.

## 14. Update `academic-index.json`

This file lists every subject so the filters and cards can be built.

```json
{
  "subjects": [
    {
      "id": "2026-2027-cse-s5-dbms",
      "academicYear": "2026-2027",
      "branch": "CSE",
      "semester": "S5",
      "subjectName": "Database Management Systems",
      "subjectCode": "CST-XXX",
      "path": "materials/2026-2027/CSE/S5/database-management-systems/"
    }
  ]
}
```

* `id` must be **unique**. Use letters, numbers and hyphens only. It forms the shareable link `subject.html?id=2026-2027-cse-s5-dbms`.
* `path` must start with `materials/`, end with `/`, and match the real folder (folder names are case-sensitive on most servers).
* Separate entries with commas; no comma after the last one.

## 15. Update `materials.json`

```json
{
  "materials": [
    {
      "title": "Relational Model Lecture Notes",
      "category": "modules",
      "module": "module-02",
      "type": "Lecture Notes",
      "file": "modules/module-02/relational-model.pdf",
      "description": "Relations, keys and integrity constraints."
    },
    {
      "title": "Assignment 1",
      "category": "assignments",
      "type": "Assignment",
      "file": "assignments/assignment-01.pdf",
      "description": "Practice questions."
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `title` | Name shown to students (required) |
| `category` | Section it belongs to (see below) |
| `module` | Optional. A module id such as `module-02`; the file then appears inside that module |
| `type` | Optional label, for example *Lecture Notes* |
| `file` | Path **relative to the subject folder** (required). Spaces and special characters are fine |
| `description` | Optional short text |

Common categories: `syllabus`, `modules`, `presentations`, `assignments`, `lab-materials`, `sample-programs`, `internal-examinations`, `previous-university-papers`, `question-papers`, `references`, `additional-resources`. A new category name also works: it gets its own section automatically.

The website shows **only** what is listed in `materials.json`; it never scans folders.

## 16. Remove or rename materials

* **Remove:** delete the file and delete its entry in `materials.json`.
* **Rename or replace:** change the file name and update the `file` value in `materials.json` to match exactly.
* **Update contents:** overwrite the file with the same name; the registry needs no change.

## 17. Troubleshooting

| Problem | What to check |
|---|---|
| Page shows an error about HTTP or stays on "Loading" | Serve the folder over HTTP (section 6); do not open files directly |
| A subject is missing from the Subjects page | Is it in `academic-index.json`? Is the JSON valid (commas, quotes)? Is the `id` unique and `path` correct? Open the browser console (F12) for "skipped invalid entry" messages |
| "Subject could not be loaded" | `subject.json` or `materials.json` is missing or invalid at the `path` given in the index |
| A file shows but Preview or Download fails | The `file` path does not match the real file name and folder, including upper/lower case |
| A new material does not appear | Is it in that subject's `materials.json`? Hard-refresh with Ctrl+F5 |
| Subject appears under the wrong year | Check `academicYear` in the index and the `currentAcademicYear` setting |
| Archive page is empty | It lists only years before `currentAcademicYear`. The demo contains only 2026-2027 |
| Photo or logo not showing | Check the file name and path in `config.js`; a letter placeholder appears if the image is missing |
| Changes are not visible | Hard-refresh; if hosted, confirm the updated files were uploaded |

A quick way to check a JSON file is to paste it into any online or editor JSON validator.

---

## Privacy and security notes

* No data is collected; the only thing stored in the browser is the light/dark preference.
* File paths from the JSON files are validated: absolute paths, URLs and `..` are rejected, so entries cannot point outside the subject folder.
* Titles, descriptions and file contents are inserted as plain text, and Markdown is rendered safely without allowing raw HTML.
* The site has no external dependencies and does not copy the official college website's design. It is an individual faculty resource portal, not an official college site.
