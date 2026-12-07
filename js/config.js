/* ==========================================================================
   config.js — Centralised faculty configuration
   --------------------------------------------------------------------------
   This is the ONLY file you edit to personalise the website for a faculty
   member. Academic content (years, branches, semesters, subjects, modules and
   materials) lives in the /materials folder and never needs to be listed here.

   Rules:
   - Leave an optional field as "" (text) or [] (list) to hide it on the site.
   - Keep the quotation marks and commas exactly as they are.
   - The values below are DEMONSTRATION DATA. Replace them with real details.
   ========================================================================== */

window.FACULTY_CONFIG = {

  /* ---- Institution ---------------------------------------------------- */
  college: {
    name: "Viswajyothi College of Engineering and Technology",
    shortName: "VJCET",
    website: "https://vjcet.org/",
    // Replace assets/college-logo.png with the official logo (same file name),
    // or change this path. The supplied file is only a placeholder.
    logo: "assets/college-logo.png"
  },

  /* ---- Faculty member ------------------------------------------------- */
  faculty: {
    name: "Dr. Ananya Menon",
    designation: "Assistant Professor",
    department: "Computer Science and Engineering (CSE)",
    qualifications: "M.Tech. in Computer Science and Engineering",
    experience: "8 years",
    email: "ananya.menon@example.com",
    phone: "",                         // optional — leave "" to hide
    photo: "assets/faculty-photo.jpg", // placeholder image; replace with a real photo
    bio: "A sample faculty profile focused on undergraduate teaching, practical learning, and student mentoring in computer science.",
    expertise: ["Data Structures", "C Programming", "Algorithms", "Problem Solving"],
    researchInterests: ["Artificial Intelligence", "Machine Learning", "Educational Technology"],
    publications: [],                  // optional — e.g. ["Author A., Title, Journal, 2024."]
    achievements: [],                  // optional — e.g. ["Best Teacher Award, 2023"]
    links: {
      linkedin: "",                    // optional — full https:// address
      googleScholar: ""                // optional — full https:// address
    }
  },

  /* ---- Academic settings ---------------------------------------------- */
  // Years earlier than this appear in the Academic Archive page.
  // Format must be "YYYY-YYYY".
  currentAcademicYear: "2026-2027",

  /* ---- Website preferences -------------------------------------------- */
  site: {
    title: "Faculty Academic Resource Portal",
    welcomeMessage: "Welcome to my academic resource portal. Access subject materials, notes, assignments, and practice resources here."
  },

  /* ---- Theme (any valid CSS colour) ------------------------------------ */
  theme: {
    primary: "#0b2545", // navy blue
    accent: "#0f8b8d"   // teal
  },

  /* ---- Demonstration notice -------------------------------------------- */
  // Shown as a thin banner on every page. Set to "" once real details are in.
  demoNotice: "Demonstration site: faculty details, subject codes and learning materials are sample data, not official information."
};
