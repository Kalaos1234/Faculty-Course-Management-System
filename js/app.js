/* ==========================================================================
   app.js — Faculty Curriculum Management System (vanilla JavaScript)
   --------------------------------------------------------------------------
   You normally never edit this file. Faculty details live in js/config.js and
   academic content lives in the /materials folder.

   Sections
     1. Helpers (DOM, icons, validation, formatting)
     2. Data loading (academic index, subject.json, materials.json)
     3. Shared UI (theme, header, footer, cards, states)
     4. File preview dialog (safe Markdown / text / code / PDF / image)
     5. Page controllers: home, subjects, archive, subject, profile
     6. Boot
   Safety notes: all dynamic text is inserted with textContent / DOM nodes
   (never innerHTML); file paths are validated; source files are only ever
   displayed as text and are never executed.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.FACULTY_CONFIG || {};
  var COLLEGE = CFG.college || {};
  var FACULTY = CFG.faculty || {};
  var SITE = CFG.site || {};
  var PAGE = document.body.getAttribute('data-page') || '';

  /* ======================================================================
     1. HELPERS
     ====================================================================== */

  function $(sel, root) { return (root || document).querySelector(sel); }

  /** Create an element safely. attrs: class, text, on<event>, anything else = attribute. */
  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      });
    }
    for (var i = 2; i < arguments.length; i++) appendKid(node, arguments[i]);
    return node;
  }
  function appendKid(node, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { appendKid(node, k); }); return; }
    node.appendChild(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }

  /* --- Minimal line icons (static, trusted SVG strings) --- */
  var FILE = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>';
  var ICONS = {
    file: FILE,
    text: FILE + '<path d="M9 13h6M9 17h6"/>',
    code: FILE + '<path d="m10 13-2 2 2 2M14 13l2 2-2 2"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m21 16-5-5-9 9"/>',
    slides: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
    zip: '<path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8"/><path d="M1 3h22v5H1z"/><path d="M10 12h4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };
  function icon(name) {
    var span = document.createElement('span');
    span.className = 'icon';
    span.setAttribute('aria-hidden', 'true');
    span.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + (ICONS[name] || ICONS.file) + '</svg>'; // trusted constants only
    return span;
  }

  /* --- Validation of identifiers and paths (security) --- */
  var ID_RE = /^[a-z0-9][a-z0-9_-]*$/i;

  /** A relative path is safe when it has no scheme, no absolute root, no backslash, no ".." segment. */
  function isSafeRelPath(p) {
    if (typeof p !== 'string' || !p || p.length > 300) return false;
    if (p.indexOf('\\') !== -1 || p.indexOf('\0') !== -1) return false;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(p)) return false;
    if (p.charAt(0) === '/') return false;
    return p.split('/').every(function (seg) { return seg !== '..'; });
  }
  function isSafeSubjectPath(p) {
    return isSafeRelPath(p) && p.indexOf('materials/') === 0 && p.charAt(p.length - 1) === '/';
  }
  /** Encode every path segment so spaces and special characters work in URLs. */
  function encodePath(p) { return p.split('/').map(encodeURIComponent).join('/'); }
  function safeExternalUrl(u) { return typeof u === 'string' && /^https?:\/\//i.test(u.trim()) ? u.trim() : ''; }

  /* --- Formatting --- */
  function has(v) { return Array.isArray(v) ? v.length > 0 : (typeof v === 'string' && v.trim() !== ''); }
  function naturalCompare(a, b) { return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }); }
  function uniq(arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); }
  function prettify(s) {
    return String(s).replace(/[-_]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }
  function initials(name) {
    var parts = String(name || '?').replace(/^(Dr|Prof|Mr|Ms|Mrs)\.?\s+/i, '').split(/\s+/);
    return ((parts[0] || '?')[0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }
  function startYear(y) { return parseInt(String(y).slice(0, 4), 10) || 0; }
  function isArchived(entry) { return startYear(entry.academicYear) < startYear(CFG.currentAcademicYear); }
  function fileExt(file) {
    var name = file.split('/').pop();
    var i = name.lastIndexOf('.');
    return i > 0 ? name.slice(i + 1).toLowerCase() : '';
  }

  /* ======================================================================
     2. DATA LOADING
     ====================================================================== */

  function fetchJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('Could not load "' + decodeURI(url) + '" (HTTP ' + res.status + ').');
      return res.json();
    }).catch(function (err) {
      if (err instanceof SyntaxError) throw new Error('"' + decodeURI(url) + '" is not valid JSON. Check for a missing comma or quote.');
      if (location.protocol === 'file:') throw new Error('This site must be served over HTTP (for example with VS Code Live Server). It cannot read its data files when opened directly from the file system.');
      throw err;
    });
  }

  var indexPromise = null;
  /** Load and validate materials/academic-index.json. Returns a sorted array of subject entries. */
  function loadIndex() {
    if (indexPromise) return indexPromise;
    indexPromise = fetchJSON('materials/academic-index.json').then(function (data) {
      var raw = data && Array.isArray(data.subjects) ? data.subjects : null;
      if (!raw) throw new Error('academic-index.json must contain a "subjects" list.');
      var seen = {};
      var list = [];
      raw.forEach(function (s, i) {
        var ok = s && ID_RE.test(String(s.id || '')) && !seen[s.id] &&
          has(s.academicYear) && has(s.branch) && has(s.semester) && has(s.subjectName) &&
          isSafeSubjectPath(s.path);
        if (!ok) { console.warn('academic-index.json: skipped invalid or duplicate entry #' + (i + 1), s); return; }
        seen[s.id] = true;
        list.push({
          id: s.id, academicYear: s.academicYear.trim(), branch: s.branch.trim(), semester: s.semester.trim(),
          subjectName: s.subjectName.trim(), subjectCode: has(s.subjectCode) ? s.subjectCode.trim() : '', path: s.path
        });
      });
      list.sort(function (a, b) {
        return naturalCompare(b.academicYear, a.academicYear) || naturalCompare(a.branch, b.branch) ||
          naturalCompare(a.semester, b.semester) || naturalCompare(a.subjectName, b.subjectName);
      });
      return list;
    });
    return indexPromise;
  }

  var subjectCache = {};
  /** Load subject.json + materials.json for an index entry. */
  function loadSubject(entry) {
    if (subjectCache[entry.id]) return subjectCache[entry.id];
    var base = encodePath(entry.path);
    subjectCache[entry.id] = Promise.all([fetchJSON(base + 'subject.json'), fetchJSON(base + 'materials.json')]).then(function (res) {
      var meta = res[0] || {};
      var reg = res[1] || {};
      var modules = (Array.isArray(meta.modules) ? meta.modules : []).filter(function (m) { return m && ID_RE.test(String(m.id || '')); })
        .map(function (m, i) { return { id: m.id, name: has(m.name) ? m.name : 'Module ' + (i + 1), number: i + 1 }; });
      var skipped = 0;
      var materials = (Array.isArray(reg.materials) ? reg.materials : []).map(function (m) {
        if (!m || !has(m.title) || !isSafeRelPath(m.file)) { skipped++; console.warn('materials.json: skipped invalid entry', m); return null; }
        var ext = fileExt(m.file);
        return {
          title: m.title, category: has(m.category) ? m.category : 'additional-resources',
          module: has(m.module) && ID_RE.test(m.module) ? m.module : '',
          type: has(m.type) ? m.type : '', file: m.file, description: has(m.description) ? m.description : '',
          ext: ext, filename: m.file.split('/').pop(), url: encodePath(entry.path + m.file)
        };
      }).filter(Boolean);
      return { entry: entry, meta: meta, modules: modules, materials: materials, skipped: skipped };
    });
    return subjectCache[entry.id];
  }

  /* ======================================================================
     3. SHARED UI
     ====================================================================== */

  /* --- Theme (light / dark) --- */
  function currentTheme() {
    var t = null;
    try { t = localStorage.getItem('fcms-theme'); } catch (e) { /* storage blocked */ }
    if (t === 'dark' || t === 'light') return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(mode) {
    var root = document.documentElement;
    root.setAttribute('data-theme', mode);
    var t = CFG.theme || {};
    if (t.primary) root.style.setProperty('--primary', t.primary);
    if (t.accent) root.style.setProperty('--accent', t.accent);
  }

  /* --- Page chrome --- */
  function pageTitle(part) {
    document.title = (part ? part + ' | ' : '') + (SITE.title || 'Faculty Academic Resource Portal');
  }

  function logoImg(cls) {
    var img = el('img', { class: cls, src: COLLEGE.logo || '', alt: '', width: 40, height: 40 });
    img.addEventListener('error', function () { img.replaceWith(el('span', { class: cls + ' photo-fallback', 'aria-hidden': 'true', text: (COLLEGE.shortName || 'C').slice(0, 2) })); });
    return img;
  }
  function photoImg(cls) {
    var img = el('img', { class: cls, src: FACULTY.photo || '', alt: 'Profile photograph of ' + (FACULTY.name || 'faculty member'), width: 230, height: 230 });
    img.addEventListener('error', function () {
      img.replaceWith(el('div', { class: cls + ' photo-fallback', role: 'img', 'aria-label': 'Profile placeholder for ' + FACULTY.name, text: initials(FACULTY.name), style: 'font-size:3rem' }));
    });
    return img;
  }

  function buildHeader() {
    var host = $('#site-header');
    if (!host) return;
    var links = [
      ['index.html', 'Home', 'home'], ['subjects.html', 'Subjects', 'subjects'], ['archive.html', 'Academic Archive', 'archive'],
      ['profile.html', 'Faculty Profile', 'profile'], ['profile.html#contact', 'Contact', 'contact']
    ];
    var activePage = PAGE === 'subject' ? 'subjects' : PAGE;
    var nav = el('ul', { class: 'nav', id: 'primary-nav' }, links.map(function (l) {
      return el('li', null, el('a', { href: l[0], text: l[1], 'aria-current': l[2] === activePage ? 'page' : null }));
    }));
    var toggle = el('button', { class: 'icon-btn menu-toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'primary-nav', 'aria-label': 'Open menu' }, icon('menu'));
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggle.replaceChildren(icon(open ? 'close' : 'menu'));
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.replaceChildren(icon('menu')); } });

    var themeBtn = el('button', { class: 'icon-btn', type: 'button' });
    function syncThemeBtn() {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      themeBtn.replaceChildren(icon(dark ? 'sun' : 'moon'));
      themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      themeBtn.setAttribute('title', dark ? 'Light mode' : 'Dark mode');
    }
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('fcms-theme', next); } catch (e) { /* ignore */ }
      syncThemeBtn();
    });
    syncThemeBtn();

    var banner = has(CFG.demoNotice) ? el('div', { class: 'demo-banner', role: 'note', text: CFG.demoNotice }) : null;
    var header = el('header', { class: 'site-header' },
      el('div', { class: 'container header-inner' },
        el('a', { class: 'brand', href: 'index.html' }, logoImg('brand-logo'),
          el('span', { class: 'brand-text' }, el('span', { class: 'brand-title', text: SITE.title || 'Academic Resource Portal' }),
            el('span', { class: 'brand-sub', text: (FACULTY.name || '') + ' · ' + (COLLEGE.shortName || '') }))),
        el('nav', { class: 'nav-wrap', 'aria-label': 'Primary' }, nav, themeBtn, toggle)));
    host.replaceChildren(banner, header);
  }

  function buildFooter() {
    var host = $('#site-footer');
    if (!host) return;
    var site = safeExternalUrl(COLLEGE.website);
    host.replaceChildren(el('footer', { class: 'site-footer' }, el('div', { class: 'container' },
      el('div', { class: 'footer-grid' },
        el('div', null, el('h2', { text: 'Faculty' }), el('p', { text: (FACULTY.name || '') + (FACULTY.designation ? ', ' + FACULTY.designation : '') }),
          el('p', { class: 'muted', text: FACULTY.department || '' })),
        el('div', null, el('h2', { text: 'Explore' }), el('ul', null,
          el('li', null, el('a', { href: 'subjects.html', text: 'Subjects' })),
          el('li', null, el('a', { href: 'archive.html', text: 'Academic Archive' })),
          el('li', null, el('a', { href: 'profile.html', text: 'Faculty Profile' })))),
        el('div', null, el('h2', { text: 'Institution' }), el('p', { text: COLLEGE.name || '' }),
          site ? el('a', { href: site, target: '_blank', rel: 'noopener noreferrer' }, 'Official college website ', icon('external')) : null)),
      el('p', { class: 'footer-note' }, 'This is an individual faculty resource portal and is not the official website of ' + (COLLEGE.shortName || 'the college') + '. © ' + new Date().getFullYear() + ' ' + (FACULTY.name || '') + '.'))));
  }

  /* --- State blocks --- */
  function loadingState(msg) {
    return el('div', { class: 'state', role: 'status' }, el('div', { class: 'spinner' }), el('p', { text: msg || 'Loading…' }));
  }
  function emptyState(title, msg) {
    return el('div', { class: 'state' }, el('h3', { text: title }), el('p', { text: msg }));
  }
  function errorState(title, msg) {
    return el('div', { class: 'state state-error', role: 'alert' }, el('h3', { text: title }), el('p', { text: msg }));
  }

  /* --- URLs --- */
  function subjectUrl(id) { return 'subject.html?id=' + encodeURIComponent(id); }
  function catalogUrl(entry, level) {
    var page = isArchived(entry) ? 'archive.html' : 'subjects.html';
    var q = ['year=' + encodeURIComponent(entry.academicYear)];
    if (level >= 2) q.push('branch=' + encodeURIComponent(entry.branch));
    if (level >= 3) q.push('sem=' + encodeURIComponent(entry.semester));
    return page + '?' + q.join('&');
  }

  /* --- Subject card (used on home, subjects and archive pages) --- */
  function subjectCard(entry) {
    var modulesStat = el('strong', { text: '…' });
    var resourcesStat = el('strong', { text: '…' });
    var card = el('article', { class: 'card subject-card' },
      el('div', { class: 'card-head' },
        entry.subjectCode ? el('span', { class: 'code', text: entry.subjectCode }) : el('span'),
        el('span', { class: 'badge', text: entry.semester })),
      el('h3', null, el('a', { href: subjectUrl(entry.id), text: entry.subjectName })),
      el('dl', { class: 'meta' },
        el('div', null, el('dt', { text: 'Year:' }), el('dd', { text: entry.academicYear })),
        el('div', null, el('dt', { text: 'Branch:' }), el('dd', { text: entry.branch })),
        el('div', null, el('dt', { text: 'Semester:' }), el('dd', { text: entry.semester }))),
      el('p', { class: 'card-stats' },
        el('span', null, modulesStat, ' modules'), el('span', null, resourcesStat, ' resources')),
      el('a', { class: 'btn btn-sm', href: subjectUrl(entry.id), 'aria-label': 'View subject: ' + entry.subjectName }, 'View Subject', icon('arrow')));
    loadSubject(entry).then(function (d) {
      modulesStat.textContent = d.modules.length;
      resourcesStat.textContent = d.materials.length;
    }).catch(function () {
      modulesStat.textContent = '–';
      resourcesStat.textContent = '–';
      card.querySelector('.card-stats').setAttribute('title', 'Subject data could not be loaded');
    });
    return card;
  }

  /* ======================================================================
     4. FILE PREVIEW DIALOG
     ====================================================================== */

  var IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp'];
  var TEXT_EXT = ['txt', 'md', 'markdown', 'c', 'h', 'cpp', 'cc', 'hpp', 'java', 'py', 'js', 'sql', 'csv', 'json'];
  var CODE_EXT = ['c', 'h', 'cpp', 'cc', 'hpp', 'java', 'py', 'js', 'sql'];
  var MAX_PREVIEW_BYTES = 1024 * 1024;

  function canPreview(ext) { return ext === 'pdf' || IMAGE_EXT.indexOf(ext) !== -1 || TEXT_EXT.indexOf(ext) !== -1; }
  function iconFor(ext) {
    if (ext === 'pdf' || ext === 'doc' || ext === 'docx' || ext === 'txt' || ext === 'md' || ext === 'markdown') return 'text';
    if (ext === 'ppt' || ext === 'pptx') return 'slides';
    if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'sheet';
    if (IMAGE_EXT.indexOf(ext) !== -1) return 'image';
    if (CODE_EXT.indexOf(ext) !== -1 || ext === 'json') return 'code';
    if (ext === 'zip') return 'zip';
    return 'file';
  }

  var dialog = null, pvTitle, pvMeta, pvBody, pvDownload, pvToken = 0;
  function ensureDialog() {
    if (dialog) return dialog;
    pvTitle = el('h2', { id: 'preview-title' });
    pvMeta = el('span', { class: 'badge badge-ext' });
    pvDownload = el('a', { class: 'btn btn-sm', href: '#' }, icon('download'), 'Download');
    var closeBtn = el('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close preview' }, icon('close'));
    pvBody = el('div', { class: 'pv-body' });
    dialog = el('dialog', { class: 'preview-dialog', 'aria-labelledby': 'preview-title' },
      el('div', { class: 'pv-head' }, pvTitle, pvMeta, pvDownload, closeBtn), pvBody);
    closeBtn.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () { pvToken++; pvBody.replaceChildren(); });
    document.body.appendChild(dialog);
    return dialog;
  }

  function openPreview(m) {
    var dlg = ensureDialog();
    var token = ++pvToken;
    pvTitle.textContent = m.title;
    pvMeta.textContent = m.ext || 'file';
    pvDownload.setAttribute('href', m.url);
    pvDownload.setAttribute('download', m.filename);
    pvBody.replaceChildren(loadingState('Loading preview…'));
    if (!dlg.open) dlg.showModal();

    if (m.ext === 'pdf') {
      pvBody.replaceChildren(el('iframe', { class: 'pv-frame', src: m.url, title: 'PDF preview: ' + m.title }));
      return;
    }
    if (IMAGE_EXT.indexOf(m.ext) !== -1) {
      var img = el('img', { class: 'pv-img', src: m.url, alt: m.title });
      img.addEventListener('error', function () { if (token === pvToken) pvBody.replaceChildren(el('div', { class: 'pv-pad' }, errorState('Image not found', 'The file "' + m.filename + '" could not be loaded.'))); });
      pvBody.replaceChildren(img);
      return;
    }
    fetch(m.url).then(function (res) {
      if (!res.ok) throw new Error('The file could not be loaded (HTTP ' + res.status + ').');
      var len = parseInt(res.headers.get('content-length') || '0', 10);
      if (len > MAX_PREVIEW_BYTES * 2) throw new Error('This file is too large to preview. Please download it instead.');
      return res.text();
    }).then(function (text) {
      if (token !== pvToken) return;
      var note = null;
      if (text.length > MAX_PREVIEW_BYTES) { text = text.slice(0, MAX_PREVIEW_BYTES); note = 'Preview truncated. Download the file to see everything.'; }
      var content;
      if (m.ext === 'md' || m.ext === 'markdown') content = el('div', { class: 'pv-pad' }, note ? el('p', { class: 'pv-note', text: note }) : null, renderMarkdown(text));
      else content = el('div', null, note ? el('p', { class: 'pv-note pv-pad', text: note }) : null, el('pre', { class: 'code pv-code', tabindex: '0' }, el('code', { text: text })));
      pvBody.replaceChildren(content);
    }).catch(function (err) {
      if (token === pvToken) pvBody.replaceChildren(el('div', { class: 'pv-pad' }, errorState('Preview unavailable', err.message)));
    });
  }

  /* --- Tiny, safe Markdown renderer (builds DOM nodes; never uses innerHTML) --- */
  function renderInline(parent, text) {
    var re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[[^\]]+\]\([^)\s]+\))/g;
    var last = 0, m;
    while ((m = re.exec(text)) !== null) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var tok = m[0];
      if (m[1]) parent.appendChild(el('code', { text: tok.slice(1, -1) }));
      else if (m[2]) { var b = el('strong'); renderInline(b, tok.slice(2, -2)); parent.appendChild(b); }
      else if (m[3]) { var i = el('em'); renderInline(i, tok.slice(1, -1)); parent.appendChild(i); }
      else {
        var lm = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        var href = lm ? safeExternalUrl(lm[2]) : '';
        if (href) parent.appendChild(el('a', { href: href, target: '_blank', rel: 'noopener noreferrer', text: lm[1] }));
        else parent.appendChild(document.createTextNode(lm ? lm[1] : tok));
      }
      last = m.index + tok.length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  function renderMarkdown(src) {
    var root = el('div', { class: 'md' });
    var lines = src.replace(/\r\n?/g, '\n').split('\n');
    var i = 0, m;
    function isBlockStart(l) { return /^(#{1,6}\s|```|>\s?|\s*[-*+]\s+|\s*\d+[.)]\s+|\s*([-*_])\2{2,}\s*$)/.test(l); }
    while (i < lines.length) {
      var line = lines[i];
      if (/^\s*$/.test(line)) { i++; continue; }
      if (/^```/.test(line)) {
        var buf = []; i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) { buf.push(lines[i]); i++; }
        i++;
        root.appendChild(el('pre', { class: 'code', tabindex: '0' }, el('code', { text: buf.join('\n') })));
      } else if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
        var h = el('h' + Math.min(m[1].length + 2, 6)); renderInline(h, m[2]); root.appendChild(h); i++;
      } else if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
        root.appendChild(el('hr')); i++;
      } else if (/^>\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; }
        var bq = el('blockquote'), bp = el('p'); renderInline(bp, q.join(' ')); bq.appendChild(bp); root.appendChild(bq);
      } else if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
        var ordered = /^\s*\d+[.)]\s+/.test(line);
        var list = el(ordered ? 'ol' : 'ul');
        var itemRe = ordered ? /^\s*\d+[.)]\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
        while (i < lines.length && (m = lines[i].match(itemRe))) {
          var li = el('li'); renderInline(li, m[1]); list.appendChild(li); i++;
        }
        root.appendChild(list);
      } else {
        var para = [];
        while (i < lines.length && !/^\s*$/.test(lines[i]) && (para.length === 0 || !isBlockStart(lines[i]))) { para.push(lines[i]); i++; }
        var p = el('p'); renderInline(p, para.join(' ')); root.appendChild(p);
      }
    }
    return root;
  }

  /* ======================================================================
     5. PAGE CONTROLLERS
     ====================================================================== */

  /* ---------- Home ---------- */
  function initHome(main) {
    var site = safeExternalUrl(COLLEGE.website);
    var collegeLine = site
      ? el('a', { class: 'college-line', href: site, target: '_blank', rel: 'noopener noreferrer' }, logoImg('college-mark'), COLLEGE.name || '', icon('external'))
      : el('span', { class: 'college-line' }, logoImg('college-mark'), COLLEGE.name || '');
    var hero = el('section', { class: 'hero', 'aria-labelledby': 'hero-name' }, el('div', { class: 'container hero-inner' },
      el('div', null,
        collegeLine,
        el('h1', { id: 'hero-name', text: FACULTY.name || '' }),
        el('p', { class: 'hero-role', text: [FACULTY.designation, FACULTY.department].filter(Boolean).join(' · ') }),
        el('p', { class: 'hero-welcome', text: SITE.welcomeMessage || '' }),
        el('div', { class: 'chip-row' }, el('span', { class: 'chip', text: 'Current academic year: ' + (CFG.currentAcademicYear || '') })),
        el('div', { class: 'btn-row' },
          el('a', { class: 'btn btn-light', href: 'subjects.html' }, 'Browse subjects', icon('arrow')),
          el('a', { class: 'btn btn-ghost-light', href: 'archive.html' }, 'Academic archive'),
          el('a', { class: 'btn btn-ghost-light', href: 'profile.html' }, 'Faculty profile'))),
      photoImg('hero-photo')));

    var about = el('section', { class: 'container section', 'aria-labelledby': 'about-h' },
      el('div', { class: 'split' },
        el('div', { class: 'card' }, el('h2', { id: 'about-h', text: 'About' }),
          has(FACULTY.bio) ? el('p', { text: FACULTY.bio }) : null,
          has(FACULTY.qualifications) ? el('p', { class: 'muted' }, el('strong', { text: 'Qualification: ' }), FACULTY.qualifications) : null,
          el('a', { href: 'profile.html' }, 'Read the full profile ', icon('arrow'))),
        has(FACULTY.expertise) ? el('div', { class: 'card' }, el('h2', { text: 'Areas of expertise' }),
          el('div', { class: 'tag-row' }, FACULTY.expertise.map(function (t) { return el('span', { class: 'tag', text: t }); }))) : null));

    var subjectsHost = el('div', null, loadingState('Loading current subjects…'));
    var current = el('section', { class: 'container section', 'aria-labelledby': 'cur-h', style: 'padding-top:0' },
      el('div', { class: 'section-head' },
        el('div', null, el('h2', { id: 'cur-h', text: 'Currently handled subjects' }), el('p', { text: 'Quick access to learning materials for ' + (CFG.currentAcademicYear || 'this year') + '.' })),
        el('a', { class: 'btn btn-outline btn-sm', href: 'subjects.html' }, 'All subjects')),
      subjectsHost);

    main.replaceChildren(hero, about, current);

    loadIndex().then(function (all) {
      var cur = all.filter(function (e) { return e.academicYear === CFG.currentAcademicYear; });
      if (!cur.length) { subjectsHost.replaceChildren(emptyState('No subjects for ' + CFG.currentAcademicYear, 'Add subjects for the current academic year in materials/academic-index.json.')); return; }
      subjectsHost.replaceChildren(el('div', { class: 'grid' }, cur.map(subjectCard)));
    }).catch(function (err) { subjectsHost.replaceChildren(errorState('Subjects could not be loaded', err.message)); });
  }

  /* ---------- Subjects + Archive (shared catalog) ---------- */
  function initCatalog(main, archive) {
    var params = new URLSearchParams(location.search);
    var state = { year: params.get('year') || '', branch: params.get('branch') || '', sem: params.get('sem') || '', q: params.get('q') || '' };

    var selYear = el('select', { id: 'f-year' }), selBranch = el('select', { id: 'f-branch' }), selSem = el('select', { id: 'f-sem' });
    var search = el('input', { id: 'f-search', type: 'search', placeholder: 'Search by subject name or code', autocomplete: 'off', value: state.q });
    var count = el('p', { class: 'result-count', 'aria-live': 'polite' });
    var results = el('div', null, loadingState('Loading subjects…'));

    var head = el('div', { class: 'container page-head' },
      el('h1', { text: archive ? 'Academic Archive' : 'Subjects' }),
      el('p', { text: archive ? 'Browse subjects and learning materials from previous academic years (before ' + CFG.currentAcademicYear + ').' : 'Filter by academic year, branch and semester, or search by subject name or code.' }));
    var filters = el('form', { class: 'filters', role: 'search', onsubmit: function (e) { e.preventDefault(); } },
      el('div', { class: 'field' }, el('label', { for: 'f-year', text: archive ? 'Previous academic year' : 'Academic year' }), selYear),
      el('div', { class: 'field' }, el('label', { for: 'f-branch', text: 'Branch' }), selBranch),
      el('div', { class: 'field' }, el('label', { for: 'f-sem', text: 'Semester' }), selSem),
      el('div', { class: 'field' }, el('label', { for: 'f-search', text: 'Search' }), el('div', { class: 'searchbox' }, icon('search'), search)));
    main.replaceChildren(head, el('div', { class: 'container' }, filters, count, results));

    loadIndex().then(function (all) {
      var pool = archive ? all.filter(isArchived) : all;
      if (!pool.length) {
        filters.hidden = true; count.hidden = true;
        results.replaceChildren(archive
          ? emptyState('No archived subjects yet', 'Subjects from academic years before ' + CFG.currentAcademicYear + ' will appear here once they are added to materials/academic-index.json.')
          : emptyState('No subjects yet', 'Add subjects to materials/academic-index.json to see them here.'));
        return;
      }

      function setOptions(select, values, allLabel, selected) {
        select.replaceChildren(el('option', { value: '', text: allLabel }));
        values.forEach(function (v) { select.appendChild(el('option', { value: v, text: v })); });
        select.value = values.indexOf(selected) !== -1 ? selected : '';
        return select.value;
      }
      function rebuildFilters() {
        var years = uniq(pool.map(function (e) { return e.academicYear; })).sort(function (a, b) { return naturalCompare(b, a); });
        state.year = setOptions(selYear, years, archive ? 'All previous years' : 'All academic years', state.year);
        var inYear = pool.filter(function (e) { return !state.year || e.academicYear === state.year; });
        state.branch = setOptions(selBranch, uniq(inYear.map(function (e) { return e.branch; })).sort(naturalCompare), 'All branches', state.branch);
        var inBranch = inYear.filter(function (e) { return !state.branch || e.branch === state.branch; });
        state.sem = setOptions(selSem, uniq(inBranch.map(function (e) { return e.semester; })).sort(naturalCompare), 'All semesters', state.sem);
      }
      function render() {
        var q = state.q.trim().toLowerCase();
        var list = pool.filter(function (e) {
          return (!state.year || e.academicYear === state.year) && (!state.branch || e.branch === state.branch) &&
            (!state.sem || e.semester === state.sem) &&
            (!q || e.subjectName.toLowerCase().indexOf(q) !== -1 || e.subjectCode.toLowerCase().indexOf(q) !== -1);
        });
        count.textContent = list.length + (list.length === 1 ? ' subject found' : ' subjects found');
        results.replaceChildren(list.length ? el('div', { class: 'grid' }, list.map(subjectCard))
          : emptyState('No matching subjects', 'Try a different filter or clear the search box.'));
        // keep the URL shareable
        var qs = new URLSearchParams();
        if (state.year) qs.set('year', state.year);
        if (state.branch) qs.set('branch', state.branch);
        if (state.sem) qs.set('sem', state.sem);
        if (state.q) qs.set('q', state.q);
        try { history.replaceState(null, '', location.pathname + (qs.toString() ? '?' + qs : '')); } catch (e) { /* ignore */ }
      }
      selYear.addEventListener('change', function () { state.year = selYear.value; rebuildFilters(); render(); });
      selBranch.addEventListener('change', function () { state.branch = selBranch.value; rebuildFilters(); render(); });
      selSem.addEventListener('change', function () { state.sem = selSem.value; render(); });
      search.addEventListener('input', function () { state.q = search.value; render(); });
      rebuildFilters();
      render();
    }).catch(function (err) {
      filters.hidden = true; count.hidden = true;
      results.replaceChildren(errorState('Subjects could not be loaded', err.message));
    });
  }

  /* ---------- Subject details ---------- */
  var CATEGORY_LABELS = {
    syllabus: 'Syllabus', modules: 'Module Material', presentations: 'Classroom Presentations', assignments: 'Assignments',
    'lab-materials': 'Lab Manuals & Materials', 'sample-programs': 'Sample Programs', 'question-papers': 'Question Papers',
    'internal-examinations': 'Internal Examination Papers', 'previous-university-papers': 'Previous University Papers',
    references: 'Reference Materials', 'additional-resources': 'Additional Resources'
  };
  var CATEGORY_ORDER = ['presentations', 'assignments', 'lab-materials', 'sample-programs', 'internal-examinations', 'previous-university-papers', 'question-papers', 'references', 'additional-resources'];
  function categoryLabel(c) { return CATEGORY_LABELS[c] || prettify(c); }

  function materialRow(m, moduleName) {
    return el('li', { class: 'mat' },
      el('span', { class: 'mat-icon', 'aria-hidden': 'true' }, icon(iconFor(m.ext))),
      el('div', null,
        el('p', { class: 'mat-title', text: m.title }),
        el('p', { class: 'mat-meta' },
          el('span', { class: 'badge badge-ext', text: m.ext || 'file' }),
          el('span', { class: 'badge', text: m.type || categoryLabel(m.category) }),
          m.type && m.type.toLowerCase() !== categoryLabel(m.category).toLowerCase() ? el('span', { class: 'badge', text: categoryLabel(m.category) }) : null),
        m.description ? el('p', { class: 'mat-desc', text: m.description }) : null),
      el('div', { class: 'mat-actions' },
        canPreview(m.ext) ? el('button', { class: 'btn btn-sm btn-outline', type: 'button', 'aria-label': 'Preview ' + m.title, onclick: function () { openPreview(m); } }, icon('eye'), 'Preview') : null,
        el('a', { class: 'btn btn-sm', href: m.url, download: m.filename, 'aria-label': 'Download ' + m.title }, icon('download'), 'Download')));
  }

  function initSubject(main) {
    var id = new URLSearchParams(location.search).get('id') || '';
    pageTitle('Subject');
    main.replaceChildren(el('div', { class: 'container section' }, loadingState('Loading subject…')));
    if (!ID_RE.test(id)) {
      main.replaceChildren(el('div', { class: 'container section' }, errorState('No subject selected', 'The link is missing a valid subject id. Open a subject from the Subjects page.'),
        el('p', { style: 'text-align:center;margin-top:1rem' }, el('a', { class: 'btn', href: 'subjects.html' }, 'Go to Subjects'))));
      return;
    }
    loadIndex().then(function (all) {
      var entry = all.filter(function (e) { return e.id === id; })[0];
      if (!entry) throw new Error('NOTFOUND');
      return loadSubject(entry);
    }).then(function (data) {
      renderSubject(main, data);
    }).catch(function (err) {
      var notFound = err && err.message === 'NOTFOUND';
      main.replaceChildren(el('div', { class: 'container section' },
        errorState(notFound ? 'Subject not found' : 'Subject could not be loaded', notFound ? 'No subject with the id "' + id + '" is registered in academic-index.json.' : err.message),
        el('p', { style: 'text-align:center;margin-top:1rem' }, el('a', { class: 'btn', href: 'subjects.html' }, 'Go to Subjects'))));
    });
  }

  function renderSubject(main, data) {
    var entry = data.entry, meta = data.meta, modules = data.modules, materials = data.materials;
    var name = has(meta.subjectName) ? meta.subjectName : entry.subjectName;
    var code = has(meta.subjectCode) ? meta.subjectCode : entry.subjectCode;
    pageTitle(name);

    var crumb = el('nav', { class: 'container breadcrumb', 'aria-label': 'Breadcrumb' }, el('ol', null,
      el('li', null, el('a', { href: catalogUrl(entry, 1), text: entry.academicYear })),
      el('li', null, el('a', { href: catalogUrl(entry, 2), text: entry.branch })),
      el('li', null, el('a', { href: catalogUrl(entry, 3), text: entry.semester })),
      el('li', null, el('span', { 'aria-current': 'page', text: name }))));

    var info = el('dl', { class: 'info-grid' });
    [['Academic year', entry.academicYear], ['Branch', entry.branch], ['Semester', entry.semester], ['Curriculum scheme', meta.scheme], ['Modules', String(modules.length)], ['Resources', String(materials.length)]]
      .forEach(function (p) { if (has(p[1])) info.appendChild(el('div', null, el('dt', { text: p[0] }), el('dd', { text: p[1] }))); });

    var head = el('header', { class: 'container subject-head' },
      code ? el('span', { class: 'code', text: code }) : null,
      el('h1', { text: name }),
      has(meta.description) ? el('p', { class: 'muted', style: 'max-width:75ch', text: meta.description }) : null,
      info);

    var search = el('input', { id: 'm-search', type: 'search', placeholder: 'Search learning materials in this subject', autocomplete: 'off', 'aria-label': 'Search learning materials' });
    var expandBtn = el('button', { class: 'btn btn-sm btn-outline', type: 'button', text: 'Expand all' });
    var collapseBtn = el('button', { class: 'btn btn-sm btn-outline', type: 'button', text: 'Collapse all' });
    var status = el('p', { class: 'result-count', 'aria-live': 'polite' });
    var body = el('div');

    main.replaceChildren(crumb, head, el('div', { class: 'container', style: 'padding-bottom:1rem' },
      el('div', { class: 'toolbar' }, el('div', { class: 'searchbox' }, icon('search'), search), expandBtn, collapseBtn), status, body));

    /* ---- Build the list of sections from subject.json + materials.json ---- */
    var moduleNames = {};
    modules.forEach(function (m) { moduleNames[m.id] = m; });
    var extraModules = uniq(materials.filter(function (m) { return m.module && !moduleNames[m.module]; }).map(function (m) { return m.module; }));
    extraModules.forEach(function (id) { var n = modules.length + 1; moduleNames[id] = { id: id, name: prettify(id), number: n }; modules.push(moduleNames[id]); });

    var sections = [];
    var syl = materials.filter(function (m) { return !m.module && m.category === 'syllabus'; });
    if (syl.length) sections.push({ key: 'syllabus', group: 'Syllabus', title: 'Syllabus', sub: 'Course outline', items: syl, num: null, open: true });
    modules.forEach(function (m, i) {
      sections.push({ key: 'm:' + m.id, group: 'Module-wise materials', title: m.name, sub: 'Module ' + (i + 1), num: String(i + 1),
        items: materials.filter(function (x) { return x.module === m.id; }), open: i === 0, isModule: true });
    });
    var rest = materials.filter(function (m) { return !m.module && m.category !== 'syllabus'; });
    var cats = uniq(rest.map(function (m) { return m.category; })).sort(function (a, b) {
      var ia = CATEGORY_ORDER.indexOf(a), ib = CATEGORY_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || naturalCompare(a, b);
    });
    cats.forEach(function (c) {
      sections.push({ key: 'c:' + c, group: 'Other resources', title: categoryLabel(c), sub: '', num: null,
        items: rest.filter(function (m) { return m.category === c; }), open: false });
    });

    var openState = {};
    sections.forEach(function (s) { openState[s.key] = s.open; });

    function matches(m, q) {
      var mod = m.module && moduleNames[m.module] ? moduleNames[m.module].name : '';
      var hay = [m.title, m.description, m.type, categoryLabel(m.category), m.filename, mod].join(' ').toLowerCase();
      return q.split(/\s+/).every(function (t) { return hay.indexOf(t) !== -1; });
    }

    function render() {
      var q = search.value.trim().toLowerCase();
      body.replaceChildren();
      var shown = 0, lastGroup = '';
      sections.forEach(function (s) {
        var items = q ? s.items.filter(function (m) { return matches(m, q); }) : s.items;
        if (q && !items.length) return;
        shown += items.length;
        if (s.group !== lastGroup) { body.appendChild(el('h2', { class: 'group-title', text: s.group })); lastGroup = s.group; }
        var det = el('details', { class: 'acc' });
        if (q || openState[s.key]) det.setAttribute('open', '');
        var summary = el('summary', null,
          s.num ? el('span', { class: 'acc-num', text: s.num }) : el('span', { class: 'acc-num', 'aria-hidden': 'true' }, icon(s.key === 'syllabus' ? 'text' : 'file')),
          el('span', { class: 'acc-title' }, s.title, s.sub ? el('span', { class: 'acc-sub', text: s.sub }) : null),
          el('span', { class: 'badge', text: items.length + (items.length === 1 ? ' item' : ' items') }),
          el('span', { class: 'chev' }, icon('chevron')));
        summary.addEventListener('click', function () { openState[s.key] = !det.open; }); // runs before the browser toggles
        det.appendChild(summary);
        det.appendChild(el('div', { class: 'acc-body' }, items.length
          ? el('ul', { class: 'mat-list' }, items.map(function (m) { return materialRow(m); }))
          : el('p', { class: 'acc-empty', text: 'No learning materials have been added to this section yet.' })));
        body.appendChild(det);
      });
      if (!sections.length || (!materials.length && !modules.length)) {
        body.replaceChildren(emptyState('No learning materials yet', 'Add entries to this subject’s materials.json to see them here.'));
        status.textContent = '';
      } else if (q && !shown) {
        body.replaceChildren(emptyState('No matching materials', 'Nothing matched "' + search.value.trim() + '". Try different words.'));
        status.textContent = '0 materials found';
      } else {
        status.textContent = q ? shown + (shown === 1 ? ' material found' : ' materials found') : '';
      }
    }
    search.addEventListener('input', render);
    expandBtn.addEventListener('click', function () { Object.keys(openState).forEach(function (k) { openState[k] = true; }); render(); });
    collapseBtn.addEventListener('click', function () { Object.keys(openState).forEach(function (k) { openState[k] = false; }); search.value = ''; render(); });
    render();
    if (data.skipped) status.textContent = data.skipped + ' invalid entr' + (data.skipped === 1 ? 'y was' : 'ies were') + ' skipped in materials.json (see the browser console).';
  }

  /* ---------- Faculty profile ---------- */
  function initProfile(main) {
    pageTitle('Faculty Profile');
    var f = FACULTY;
    var site = safeExternalUrl(COLLEGE.website);
    var links = f.links || {};

    var top = el('div', { class: 'card profile-card' }, photoImg('profile-photo'),
      el('div', null,
        el('h1', { text: f.name || '' }),
        el('p', { class: 'role', text: [f.designation, f.department].filter(Boolean).join(' · ') }),
        el('p', { class: 'muted', text: COLLEGE.name || '' })));

    var facts = el('dl', { class: 'facts' });
    [['Department', f.department], ['Educational qualifications', f.qualifications], ['Teaching experience', f.experience]].forEach(function (p) {
      if (has(p[1])) facts.appendChild(el('div', null, el('dt', { text: p[0] }), el('dd', { text: p[1] })));
    });

    function section(title, content, id) {
      return el('section', { class: 'card profile-section', id: id || null, 'aria-label': title }, el('h2', { text: title }), content);
    }
    function tagList(arr) { return el('div', { class: 'tag-row' }, arr.map(function (t) { return el('span', { class: 'tag', text: t }); })); }
    function bullets(arr) { return el('ul', null, arr.map(function (t) { return el('li', { text: t }); })); }

    var contact = el('ul', { class: 'contact-list' });
    if (has(f.email)) contact.appendChild(el('li', null, icon('mail'), el('a', { href: 'mailto:' + encodeURI(f.email.trim()), text: f.email })));
    if (has(f.phone)) contact.appendChild(el('li', null, icon('phone'), el('a', { href: 'tel:' + f.phone.replace(/[^+\d]/g, ''), text: f.phone })));
    var profLinks = [];
    if (safeExternalUrl(links.linkedin)) profLinks.push(el('li', null, icon('link'), el('a', { href: safeExternalUrl(links.linkedin), target: '_blank', rel: 'noopener noreferrer', text: 'LinkedIn profile' })));
    if (safeExternalUrl(links.googleScholar)) profLinks.push(el('li', null, icon('link'), el('a', { href: safeExternalUrl(links.googleScholar), target: '_blank', rel: 'noopener noreferrer', text: 'Google Scholar profile' })));

    var wrap = el('div', { class: 'container section' }, top);
    if (facts.children.length) wrap.appendChild(el('section', { class: 'card profile-section', 'aria-label': 'Quick facts' }, facts));
    if (has(f.bio)) wrap.appendChild(section('Professional biography', el('p', { text: f.bio })));
    if (has(f.expertise)) wrap.appendChild(section('Areas of expertise', tagList(f.expertise)));
    if (has(f.researchInterests)) wrap.appendChild(section('Research interests', tagList(f.researchInterests)));
    if (has(f.publications)) wrap.appendChild(section('Research publications', bullets(f.publications)));
    if (has(f.achievements)) wrap.appendChild(section('Professional achievements', bullets(f.achievements)));
    if (profLinks.length) wrap.appendChild(section('Professional profiles', el('ul', { class: 'contact-list' }, profLinks)));
    var contactCard = section('Contact', contact, 'contact');
    if (site) contactCard.appendChild(el('p', { style: 'margin-top:1rem' }, el('a', { href: site, target: '_blank', rel: 'noopener noreferrer' }, (COLLEGE.name || 'College') + ' website ', icon('external'))));
    wrap.appendChild(contactCard);
    main.replaceChildren(wrap);
    if (location.hash === '#contact') { var c = $('#contact'); if (c) c.scrollIntoView(); }
  }

  /* ======================================================================
     6. BOOT
     ====================================================================== */

  function boot() {
    applyTheme(currentTheme());
    buildHeader();
    buildFooter();
    var main = $('#main');
    if (!main) return;
    var titles = { home: '', subjects: 'Subjects', archive: 'Academic Archive', profile: 'Faculty Profile' };
    if (PAGE !== 'subject') pageTitle(titles[PAGE] || '');
    var controllers = { home: initHome, subjects: function (m) { initCatalog(m, false); }, archive: function (m) { initCatalog(m, true); }, subject: initSubject, profile: initProfile };
    var run = controllers[PAGE];
    if (!run) return;
    try { run(main); }
    catch (err) { console.error(err); main.replaceChildren(el('div', { class: 'container section' }, errorState('Something went wrong', err.message))); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
