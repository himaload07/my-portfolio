/* ============================================================================
   dockfolio studio v3 — visual live builder, duplicate/add controls,
   slide-out customize drawer, master auth & GitHub Pages publish API
   ========================================================================== */

(function () {
  var STORAGE_KEY = 'dockfolio_studio_data_v2';
  var GH_CONFIG_KEY = 'dockfolio_github_config_v1';
  var SESSION_AUTH_KEY = 'dockfolio_studio_master_auth';
  var SESSION_EDIT_KEY = 'dockfolio_studio_live_edit';

  var THEME_PRESETS = {
    dockfolio: { name: 'dockfolio', bg: '#f3f3f1', surface: '#ffffff', ink: '#111111', muted: '#6b6b6b', accentBlue: '#2b7bf4', accentYellow: '#ffe266' },
    warm: { name: 'warm cream', bg: '#f7f1e6', surface: '#fffdf9', ink: '#1f1b16', muted: '#6e655a', accentBlue: '#d96b27', accentYellow: '#ffd65c' },
    lavender: { name: 'lavender', bg: '#f3f1fa', surface: '#ffffff', ink: '#191429', muted: '#6b6380', accentBlue: '#7c3aed', accentYellow: '#ffdf6b' },
    forest: { name: 'sage calm', bg: '#eef3ef', surface: '#fbfdfb', ink: '#142119', muted: '#5a6e61', accentBlue: '#1f8a5b', accentYellow: '#f7e073' },
    ocean: { name: 'ocean mist', bg: '#ecf4fa', surface: '#ffffff', ink: '#0f2233', muted: '#516c80', accentBlue: '#0284c7', accentYellow: '#fde047' },
    rose: { name: 'rose paper', bg: '#faf0f2', surface: '#ffffff', ink: '#2a1218', muted: '#7a5a63', accentBlue: '#e11d48', accentYellow: '#fde68a' },
    solar: { name: 'solar', bg: '#fdf6e3', surface: '#fffdf5', ink: '#2c2517', muted: '#6e634e', accentBlue: '#0f766e', accentYellow: '#fbbf24' },
    midnight: { name: 'midnight', bg: '#111318', surface: '#1b1f27', ink: '#f4f4f6', muted: '#a1a7b5', accentBlue: '#4f8cff', accentYellow: '#ffe266' },
    neon: { name: 'neon ink', bg: '#0c0d10', surface: '#151821', ink: '#f5f7fa', muted: '#9aa4b2', accentBlue: '#22c55e', accentYellow: '#f472b6' },
    mono: { name: 'mono', bg: '#f4f4f4', surface: '#ffffff', ink: '#111111', muted: '#666666', accentBlue: '#111111', accentYellow: '#e5e5e5' }
  };

  var FONT_STACKS = {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Iowan Old Style', 'Times New Roman', serif",
    mono: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
    rounded: "'SF Pro Rounded', 'Nunito', 'Segoe UI', system-ui, sans-serif"
  };

  var GOOGLE_FONTS = [
    'Inter', 'Plus Jakarta Sans', 'Space Grotesk', 'DM Sans',
    'Poppins', 'Outfit', 'Syne', 'Bricolage Grotesque',
    'Playfair Display', 'Fraunces', 'Instrument Serif', 'JetBrains Mono'
  ];

  function loadGoogleFont(name) {
    if (!name) return;
    var clean = String(name).trim();
    if (!clean) return;
    var id = 'ds-gfont-' + clean.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (!document.getElementById(id)) {
      var link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(clean).replace(/%20/g, '+') + ':wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
  }

  var WORK_LAYOUTS = [
    { id: 'stack', label: 'stack' },
    { id: 'carousel', label: 'carousel' },
    { id: 'marquee', label: 'auto slide' },
    { id: 'folder-grid', label: 'folders' }
  ];

  var PAGE_ANIMS = [
    { id: 'none', label: 'none' },
    { id: 'slide-up', label: 'slide up' },
    { id: 'fade-in', label: 'fade in' },
    { id: 'zoom-in', label: 'zoom in' }
  ];

  var EL_ANIMS = [
    { id: 'none', label: 'none' },
    { id: 'slide-up', label: 'slide up' },
    { id: 'fade-in', label: 'fade in' },
    { id: 'fade-pulse', label: 'fade in/out' },
    { id: 'zoom-in', label: 'zoom in' },
    { id: 'float', label: 'smooth float' },
    { id: 'wiggle', label: 'wiggle' },
    { id: 'wiggle-hover', label: 'wiggle hover' },
    { id: 'spin', label: 'spin' },
    { id: 'spin-burst', label: 'spin burst ✨' }
  ];

  function elAnimClass(item) {
    return item && item.anim && item.anim !== 'none' ? ' el-anim-' + item.anim : '';
  }

  function animSelectHtml(id, current) {
    return '<div class="field"><label>animation style</label><select id="' + id + '">' +
      EL_ANIMS.map(function (a) { return '<option value="' + a.id + '" ' + ((current || 'none') === a.id ? 'selected' : '') + '>' + a.label + '</option>'; }).join('') +
      '</select></div>';
  }

  /* ---------- Compact Pure-JS SHA-256 (works offline on file://) ---------- */
  function sha256(ascii) {
    function rightRotate(value, amount) { return (value >>> amount) | (value << (32 - amount)); }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), lengthProperty = 'length';
    var i, j, result = '', words = [], asciiBitLength = ascii[lengthProperty] * 8;
    var hash = [], k = [], primeCounter = 0, isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while ((ascii[lengthProperty] % 64) - 56) ascii += '\x00';
    for (i = 0; i < ascii[lengthProperty]; i++) {
      j = ascii.charCodeAt(i);
      if (j >> 8) return '';
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words[lengthProperty]] = (asciiBitLength / maxWord) | 0;
    words[words[lengthProperty]] = asciiBitLength;
    for (j = 0; j < words[lengthProperty]; ) {
      var w = words.slice(j, (j += 16)), oldHash = hash;
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
        var temp1 =
          hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) + k[i] +
          (w[i] = i < 16 ? w[i] :
            (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
              w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  function hashPassword(password, salt) {
    return sha256(unescape(encodeURIComponent((salt || 'dockfolio-studio-v1') + '::' + password)));
  }

  /* ---------- Utilities ---------- */
  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function stripHtmlToText(str) {
    var s = String(str == null ? '' : str);
    if (!/[<&]/.test(s)) return s.trim();
    try {
      var doc = new DOMParser().parseFromString(s, 'text/html');
      return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
    } catch (e) {
      return s.replace(/<[^>]*>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
    }
  }
  function isRichTextField(path) {
    return path === 'site.brand' || path === 'site.heroSubtitle';
  }
  function sanitizeRichHtml(html) {
    var s = String(html == null ? '' : html);
    try {
      var doc = new DOMParser().parseFromString(s, 'text/html');
      var allowed = { B: 1, I: 1, U: 1, STRONG: 1, EM: 1, MARK: 1, SPAN: 1, FONT: 1, BR: 1 };
      function cleanNode(node) {
        if (node.nodeType === 3) return document.createTextNode(node.nodeValue);
        if (node.nodeType !== 1) return document.createDocumentFragment();
        if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return document.createDocumentFragment();
        var frag = document.createDocumentFragment();
        var target = allowed[node.tagName] ? document.createElement(node.tagName.toLowerCase()) : frag;
        if (allowed[node.tagName]) {
          var st = node.getAttribute('style') || '';
          var safeStyles = [];
          st.split(';').forEach(function (part) {
            var m = part.match(/^\s*(color|background-color|font-size|font-weight|font-style|text-decoration)\s*:\s*([^;]+)$/i);
            if (m && !/url\(|expression\(/i.test(m[2])) safeStyles.push(m[1].toLowerCase() + ':' + m[2].trim());
          });
          if (safeStyles.length) target.setAttribute('style', safeStyles.join(';'));
          if (node.tagName === 'FONT' && node.getAttribute('color')) target.setAttribute('color', node.getAttribute('color'));
        }
        for (var i = 0; i < node.childNodes.length; i++) target.appendChild(cleanNode(node.childNodes[i]));
        if (allowed[node.tagName]) frag.appendChild(target);
        return frag;
      }
      var wrap = document.createElement('div');
      for (var j = 0; j < doc.body.childNodes.length; j++) wrap.appendChild(cleanNode(doc.body.childNodes[j]));
      return wrap.innerHTML.trim();
    } catch (e) {
      return escapeHtml(stripHtmlToText(s));
    }
  }
  function setByPath(obj, path, value) {
    var parts = path.split('.'), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var key = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i];
      if (cur[key] == null) cur[key] = {};
      cur = cur[key];
    }
    var last = /^\d+$/.test(parts[parts.length - 1]) ? Number(parts[parts.length - 1]) : parts[parts.length - 1];
    cur[last] = value;
  }
  function slugify(str) {
    return String(str || 'project').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item-' + Date.now();
  }
  function utf8ToBase64(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function makePlaceholderSvg(label) {
    var safe = escapeHtml(label || 'image');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" width="900" height="600">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8f0ff"/><stop offset="100%" stop-color="#dce8fb"/></linearGradient></defs>' +
      '<rect width="900" height="600" fill="url(#g)"/>' +
      '<circle cx="450" cy="260" r="95" fill="#2b7bf4" opacity="0.18"/>' +
      '<text x="450" y="395" text-anchor="middle" font-family="Inter,sans-serif" font-size="38" font-weight="700" fill="#111" opacity="0.72">' + safe + '</text>' +
      '<text x="450" y="440" text-anchor="middle" font-family="Inter,sans-serif" font-size="22" fill="#111" opacity="0.45">click image to upload photo</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* ---------- Array helpers for Duplicate / Move / Delete ---------- */
  function duplicateInArray(arr, idx, customizer) {
    if (!Array.isArray(arr) || !arr[idx]) return arr;
    var copy = deepClone(arr[idx]);
    if (copy.id) copy.id = copy.id.split('-')[0] + '-' + Date.now() + Math.floor(Math.random() * 99);
    if (typeof customizer === 'function') customizer(copy, idx);
    arr.splice(idx + 1, 0, copy);
    return copy;
  }
  function moveInArray(arr, idx, dir) {
    var target = idx + dir;
    if (!Array.isArray(arr) || target < 0 || target >= arr.length) return false;
    var tmp = arr[target]; arr[target] = arr[idx]; arr[idx] = tmp;
    return true;
  }

  /* ---------- Data Layer ---------- */
  function ensureTheme(data) {
    var defaults = { preset: 'dockfolio', bg: '#f3f3f1', surface: '#ffffff', ink: '#111111', muted: '#6b6b6b', accentBlue: '#2b7bf4', accentYellow: '#ffe266', fontFamily: 'sans', radius: 14, dotGrid: true, rainbowFooter: true };
    data.site = data.site || {};
    data.site.theme = Object.assign({}, defaults, {
      accentBlue: data.site.accentBlue || defaults.accentBlue,
      accentYellow: data.site.accentYellow || defaults.accentYellow
    }, data.site.theme || {});
    data.customBlocks = Array.isArray(data.customBlocks) ? data.customBlocks : [];
    data.worksPage = Object.assign({
      badge: 'archive · works',
      pageBadge: 'archive · works',
      heading: 'selected works',
      subtitle: 'hover any work in edit mode to duplicate, reorder, edit or delete.',
      pageSubtitle: 'browse case studies by category, or edit/duplicate right in place.'
    }, data.worksPage || {});
    return data;
  }

  function migrateStalePortfolioLabels(data) {
    var changed = false;
    if (data.contents && Array.isArray(data.contents.items)) {
      var filtered = data.contents.items.filter(function (it) {
        var t = String(it && it.title || '').toLowerCase().trim();
        var l = String(it && it.link || '').toLowerCase().trim();
        var isAbout = (t === 'about me' && l === 'about.html');
        var isCta = ((t === 'contact & cta' || t === 'contact') && l === 'contact.html');
        if (isAbout || isCta) { changed = true; return false; }
        return true;
      });
      if (changed) {
        data.contents.items = filtered.map(function (it, idx) {
          return Object.assign({}, it, { num: String(idx + 1).padStart(2, '0') });
        });
      }
      if (/chapter/i.test(data.contents.statusText || '')) {
        data.contents.statusText = data.contents.items.length + ' works · editable in master studio';
        changed = true;
      }
      if (/cover → about → contents/i.test(data.contents.noteText || '')) {
        data.contents.noteText = 'click any row to open case study';
        changed = true;
      }
    }
    if (data.contact && /chapter/i.test(data.contact.ctaEyebrow || '')) {
      data.contact.ctaEyebrow = 'say hello';
      changed = true;
    }
    if (data.about && Array.isArray(data.about.paragraphs)) {
      data.about.paragraphs = data.about.paragraphs.map(function (p) {
        if (/chapter/i.test(p || '')) { changed = true; return p.replace(/chapters?/gi, 'work'); }
        return p;
      });
    }
    // Auto-heal raw pasted HTML tags (e.g. <h2 style="...">, <span style="...">) inside plain-text fields
    var htmlTagRe = /<\/?(h[1-6]|span|div|p|em|strong|b|i|u|font|mark|br|a|section|article)\b[^>]*>/i;
    function healPlain(obj, key) {
      if (obj && typeof obj[key] === 'string' && htmlTagRe.test(obj[key])) {
        obj[key] = stripHtmlToText(obj[key]);
        changed = true;
      }
    }
    if (data.about) {
      ['badge', 'pageTitle', 'heading', 'timelineHeading', 'timelineSubtitle'].forEach(function (k) { healPlain(data.about, k); });
      if (Array.isArray(data.about.paragraphs)) {
        data.about.paragraphs = data.about.paragraphs.map(function (p) {
          if (typeof p === 'string' && htmlTagRe.test(p)) { changed = true; return stripHtmlToText(p); }
          return p;
        });
      }
    }
    if (data.contents) ['badge', 'pageBadge', 'heading', 'intro', 'statusText', 'noteText'].forEach(function (k) { healPlain(data.contents, k); });
    if (data.worksPage) ['badge', 'pageBadge', 'heading', 'subtitle', 'pageSubtitle'].forEach(function (k) { healPlain(data.worksPage, k); });
    if (data.contact) ['ctaEyebrow', 'headlinePrefix', 'headlineHighlight', 'intro'].forEach(function (k) { healPlain(data.contact, k); });
    if (Array.isArray(data.projects)) {
      data.projects.forEach(function (pr) {
        ['name', 'tagline', 'summary', 'client', 'role', 'year'].forEach(function (k) { healPlain(pr, k); });
        if (pr && pr.story) ['brief', 'made', 'outcome'].forEach(function (k) { healPlain(pr.story, k); });
      });
    }
    if (data.site && typeof data.site.brand === 'string' && /<\/?(h[1-6]|div|p|section|article)\b/i.test(data.site.brand)) {
      data.site.brand = stripHtmlToText(data.site.brand); changed = true;
    }
    if (data.site && typeof data.site.heroSubtitle === 'string' && /<\/?(h[1-6]|div|p|section|article)\b/i.test(data.site.heroSubtitle)) {
      data.site.heroSubtitle = stripHtmlToText(data.site.heroSubtitle); changed = true;
    }
    if (changed) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
    }
    return data;
  }

  function loadData() {
    var fallback = ensureTheme(deepClone(window.DEFAULT_PORTFOLIO_DATA || {}));
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return fallback;
      // If a newer published data.js was deployed to GitHub Pages, prefer it over stale browser cache!
      if (fallback.publishedAt) {
        var pubTs = Date.parse(fallback.publishedAt) || 0;
        var locTs = Math.max(Date.parse(saved.updatedAt || '') || 0, Date.parse(saved.publishedAt || '') || 0);
        if (pubTs > locTs) {
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback)); } catch (e2) {}
          return fallback;
        }
      }
      return migrateStalePortfolioLabels(ensureTheme(Object.assign({}, fallback, saved, {
        auth: Object.assign({}, fallback.auth, saved.auth || {}),
        site: Object.assign({}, fallback.site, saved.site || {}, {
          theme: Object.assign({}, (fallback.site && fallback.site.theme) || {}, (saved.site && saved.site.theme) || {})
        }),
        about: Object.assign({}, fallback.about, saved.about || {}),
        contents: Object.assign({}, fallback.contents, saved.contents || {}),
        worksPage: Object.assign({}, fallback.worksPage, saved.worksPage || {}),
        contact: Object.assign({}, fallback.contact, saved.contact || {})
      })));
    } catch (e) {
      return fallback;
    }
  }

  /* ---------- Persistent Undo / Redo History Stack ---------- */
  var UNDO_KEY = 'dockfolio_studio_undo_v1';
  var REDO_KEY = 'dockfolio_studio_redo_v1';
  var MAX_HISTORY = 40;
  var suppressHistory = false;

  function readStack(key) {
    try { var r = sessionStorage.getItem(key); return r ? JSON.parse(r) : []; } catch (e) { return []; }
  }
  function writeStack(key, arr) {
    try {
      while (arr.length > MAX_HISTORY) arr.shift();
      sessionStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {
      // If sessionStorage quota is tight (large uploaded images), keep fewer snapshots
      try { sessionStorage.setItem(key, JSON.stringify(arr.slice(-8))); } catch (e2) {}
    }
  }
  var undoStack = readStack(UNDO_KEY);
  var redoStack = readStack(REDO_KEY);

  function snapshotCurrentJson() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return raw;
      return JSON.stringify(ensureTheme(deepClone(window.DEFAULT_PORTFOLIO_DATA || {})));
    } catch (e) { return ''; }
  }

  function recordUndoSnapshot(explicitPrevJson) {
    if (suppressHistory) return;
    var prev = explicitPrevJson != null ? explicitPrevJson : snapshotCurrentJson();
    if (!prev) return;
    if (undoStack.length && undoStack[undoStack.length - 1] === prev) return;
    undoStack.push(prev);
    redoStack = [];
    writeStack(UNDO_KEY, undoStack);
    writeStack(REDO_KEY, redoStack);
  }

  function updateDockHistoryButtons() {
    var u = document.getElementById('dock-undo');
    var r = document.getElementById('dock-redo');
    if (u) { u.disabled = !undoStack.length; u.title = undoStack.length ? 'Undo (' + undoStack.length + ')' : 'Nothing to undo'; }
    if (r) { r.disabled = !redoStack.length; r.title = redoStack.length ? 'Redo (' + redoStack.length + ')' : 'Nothing to redo'; }
  }

  function performUndo() {
    undoStack = readStack(UNDO_KEY);
    if (!undoStack.length) { showToast('nothing to undo'); return; }
    try {
      var current = snapshotCurrentJson();
      redoStack.push(current);
      var prev = undoStack.pop();
      writeStack(UNDO_KEY, undoStack);
      writeStack(REDO_KEY, redoStack);
      suppressHistory = true;
      localStorage.setItem(STORAGE_KEY, prev);
      suppressHistory = false;
      rerenderCurrentPage();
      var dr = document.getElementById('ds-customize-drawer');
      if (dr && dr.classList.contains('open')) populateCustomizeDrawer();
      updateDockHistoryButtons();
      showToast('undone ↩');
    } catch (e) { suppressHistory = false; }
  }

  function performRedo() {
    redoStack = readStack(REDO_KEY);
    if (!redoStack.length) { showToast('nothing to redo'); return; }
    try {
      var current = snapshotCurrentJson();
      undoStack.push(current);
      var next = redoStack.pop();
      writeStack(UNDO_KEY, undoStack);
      writeStack(REDO_KEY, redoStack);
      suppressHistory = true;
      localStorage.setItem(STORAGE_KEY, next);
      suppressHistory = false;
      rerenderCurrentPage();
      var dr = document.getElementById('ds-customize-drawer');
      if (dr && dr.classList.contains('open')) populateCustomizeDrawer();
      updateDockHistoryButtons();
      showToast('redone ↪');
    } catch (e) { suppressHistory = false; }
  }

  function saveData(data, silent, skipSnapshot) {
    try {
      data.schemaVersion = 2;
      data.updatedAt = new Date().toISOString();
      var serialized = JSON.stringify(data);
      var prevRaw = snapshotCurrentJson();
      if (prevRaw !== serialized) {
        if (!skipSnapshot) recordUndoSnapshot(prevRaw);
        localStorage.setItem(STORAGE_KEY, serialized);
      }
      updateDockHistoryButtons();
      if (!silent) showToast('saved ✓');
      return true;
    } catch (e) {
      showToast('storage full — use smaller images or publish/save data.js');
      return false;
    }
  }

  function resetData() {
    localStorage.removeItem(STORAGE_KEY);
    return ensureTheme(deepClone(window.DEFAULT_PORTFOLIO_DATA || {}));
  }

  function applyTheme(data) {
    ensureTheme(data);
    var t = data.site.theme;
    var root = document.documentElement;
    root.style.setProperty('--bg', t.bg || '#f3f3f1');
    root.style.setProperty('--surface', t.surface || '#ffffff');
    var isDark = (t.preset === 'midnight' || t.preset === 'neon' || t.preset === 'diwali' || t.preset === 'festive-night' || t.bg === '#111318' || t.bg === '#0c0d10' || t.bg === '#16111c' || t.bg === '#0f172a');
    root.style.setProperty('--surface-soft', isDark ? 'rgba(255,255,255,0.08)' : '#f9f9f7');
    root.style.setProperty('--ink', t.ink || '#111111');
    root.style.setProperty('--muted', t.muted || '#6b6b6b');
    root.style.setProperty('--blue', t.accentBlue || data.site.accentBlue || '#2b7bf4');
    root.style.setProperty('--yellow', t.accentYellow || data.site.accentYellow || '#ffe266');
    root.style.setProperty('--radius-win', (t.radius != null ? t.radius : 14) + 'px');
    if (t.googleFont) {
      loadGoogleFont(t.googleFont);
      root.style.setProperty('--font', "'" + String(t.googleFont).replace(/'/g, '') + "', " + (FONT_STACKS[t.fontFamily] || FONT_STACKS.sans));
    } else {
      root.style.setProperty('--font', FONT_STACKS[t.fontFamily] || FONT_STACKS.sans);
    }
    root.style.setProperty('--line', isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.09)');
    root.style.setProperty('--line-strong', isDark ? 'rgba(255,255,255,0.24)' : 'rgba(0,0,0,0.16)');
    document.body.classList.toggle('no-dots', t.dotGrid === false);
    document.body.classList.toggle('no-rainbow', t.rainbowFooter === false);
    document.body.classList.remove('anim-slow', 'anim-normal', 'anim-snappy');
    document.body.classList.add('anim-' + (t.animSpeed || 'normal'));
    applyAmbientEffect(t.effect || 'none');
  }

  /* ---------- Live Interactive Weather & Festival Ambient Effects ---------- */
  var AMBIENT_THEMES = [
    { id: 'none', label: 'none', icon: '○' },
    { id: 'sunny', label: 'sunny', icon: '☀', palette: { bg: '#fffaf0', surface: '#ffffff', ink: '#1f1b14', muted: '#70634e', accentBlue: '#e67e22', accentYellow: '#ffd65c' } },
    { id: 'rain', label: 'rain', icon: '🌧', palette: { bg: '#edf2f7', surface: '#ffffff', ink: '#13202e', muted: '#54687d', accentBlue: '#2563eb', accentYellow: '#fde047' } },
    { id: 'snow', label: 'winter', icon: '❄', palette: { bg: '#f0f5fa', surface: '#ffffff', ink: '#132238', muted: '#5b6f86', accentBlue: '#0284c7', accentYellow: '#e0f2fe' } },
    { id: 'autumn', label: 'autumn', icon: '🍂', palette: { bg: '#fbf3ea', surface: '#fffdf9', ink: '#2c1810', muted: '#7a5848', accentBlue: '#c2410c', accentYellow: '#fbbf24' } },
    { id: 'diwali', label: 'diwali', icon: '🪔', palette: { bg: '#16111c', surface: '#221a2b', ink: '#fef3c7', muted: '#c4b5a0', accentBlue: '#f59e0b', accentYellow: '#fde047' } },
    { id: 'holi', label: 'holi', icon: '🎨', palette: { bg: '#fff8fc', surface: '#ffffff', ink: '#1d1528', muted: '#6b5a78', accentBlue: '#ec4899', accentYellow: '#facc15' } },
    { id: 'christmas', label: 'christmas', icon: '🎄', palette: { bg: '#f4f8f5', surface: '#ffffff', ink: '#13261b', muted: '#546b5d', accentBlue: '#dc2626', accentYellow: '#facc15' } },
    { id: 'festive-night', label: 'eid / night', icon: '🌙', palette: { bg: '#0f172a', surface: '#1e293b', ink: '#f8fafc', muted: '#94a3b8', accentBlue: '#38bdf8', accentYellow: '#fcd34d' } }
  ];

  var fxRafId = null;
  var fxActiveType = 'none';

  function applyAmbientEffect(type) {
    var eff = type || 'none';
    if (eff === fxActiveType && (eff === 'none' || document.getElementById('ds-ambient-fx'))) return;
    fxActiveType = eff;

    if (fxRafId) { cancelAnimationFrame(fxRafId); fxRafId = null; }
    ['ds-ambient-fx', 'ds-sun-glow', 'ds-fest-lights'].forEach(function (id) {
      var old = document.getElementById(id); if (old) old.remove();
    });
    if (eff === 'none') return;

    if (eff === 'sunny') {
      var sun = document.createElement('div');
      sun.id = 'ds-sun-glow'; sun.className = 'fx-sun-glow';
      document.body.appendChild(sun);
    }
    if (eff === 'christmas' || eff === 'diwali') {
      var bar = document.createElement('div');
      bar.id = 'ds-fest-lights'; bar.className = 'fx-festival-lights';
      var cols = eff === 'diwali'
        ? ['#fbbf24', '#f97316', '#fde047', '#ec4899', '#fbbf24']
        : ['#ef4444', '#22c55e', '#facc15', '#3b82f6', '#ef4444'];
      var bulbs = '';
      for (var bi = 0; bi < 16; bi++) {
        var c = cols[bi % cols.length];
        bulbs += '<span class="fx-bulb" style="background:' + c + ';color:' + c + ';"></span>';
      }
      bar.innerHTML = bulbs;
      document.body.appendChild(bar);
    }

    var canvas = document.createElement('canvas');
    canvas.id = 'ds-ambient-fx';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    var count = eff === 'rain' ? 95 : (eff === 'snow' || eff === 'christmas' ? 65 : 36);
    var holiColors = ['#ec4899', '#facc15', '#06b6d4', '#a855f7', '#fb923c', '#22c55e'];
    var autumnColors = ['#ea580c', '#f59e0b', '#b45309', '#dc2626'];
    var parts = [];
    for (var i = 0; i < count; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: eff === 'holi' ? 4 + Math.random() * 7 : (eff === 'autumn' ? 5 + Math.random() * 5 : 1.5 + Math.random() * 3.5),
        vx: eff === 'rain' ? -2.2 : (Math.random() - 0.5) * 0.9,
        vy: eff === 'rain' ? 9 + Math.random() * 7 : (eff === 'diwali' || eff === 'holi' || eff === 'sunny' ? -(0.3 + Math.random() * 0.7) : 0.7 + Math.random() * 1.4),
        a: Math.random() * 6.28,
        color: eff === 'holi' ? holiColors[i % holiColors.length] : (eff === 'autumn' ? autumnColors[i % autumnColors.length] : '#fff')
      });
    }

    function tick() {
      if (fxActiveType !== eff) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx + (eff === 'snow' || eff === 'autumn' || eff === 'christmas' ? Math.sin(p.a) * 0.45 : 0);
        p.y += p.vy;
        p.a += 0.025;
        if (p.y > canvas.height + 16) { p.y = -12; p.x = Math.random() * canvas.width; }
        if (p.y < -16) { p.y = canvas.height + 12; p.x = Math.random() * canvas.width; }
        if (p.x < -16) p.x = canvas.width + 12;
        if (p.x > canvas.width + 16) p.x = -12;

        ctx.save();
        if (eff === 'rain') {
          ctx.strokeStyle = 'rgba(59, 130, 246, 0.35)';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4, p.y + 15); ctx.stroke();
        } else if (eff === 'snow' || eff === 'christmas') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.shadowColor = 'rgba(148, 163, 184, 0.35)'; ctx.shadowBlur = 4;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        } else if (eff === 'diwali' || eff === 'sunny') {
          ctx.fillStyle = eff === 'diwali' ? 'rgba(253, 224, 71, ' + (0.35 + 0.55 * Math.abs(Math.sin(p.a))) + ')' : 'rgba(245, 158, 11, ' + (0.2 + 0.35 * Math.abs(Math.sin(p.a))) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, 6.28); ctx.fill();
        } else if (eff === 'festive-night') {
          ctx.fillStyle = 'rgba(252, 211, 77, ' + (0.25 + 0.7 * Math.abs(Math.sin(p.a))) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.75, 0, 6.28); ctx.fill();
        } else if (eff === 'holi') {
          ctx.globalAlpha = 0.28;
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
        } else if (eff === 'autumn') {
          ctx.translate(p.x, p.y); ctx.rotate(p.a);
          ctx.globalAlpha = 0.72;
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, 6.28); ctx.fill();
        }
        ctx.restore();
      }
      fxRafId = requestAnimationFrame(tick);
    }
    tick();
  }

  function setupScrollReveals(data) {
    var anim = (data.site.theme && data.site.theme.pageAnim) || 'slide-up';
    var targets = document.querySelectorAll('.project-entry, .about-grid, .finder-window, .custom-block, .contact-section .container');
    targets.forEach(function (el) {
      el.classList.remove('ds-reveal', 'in-view', 'anim-none', 'anim-slide-up', 'anim-fade-in', 'anim-zoom-in');
      if (anim === 'none' || isLiveEditOn()) {
        el.style.opacity = '';
        return;
      }
      el.classList.add('ds-reveal', 'anim-' + anim);
    });
    if (anim === 'none' || isLiveEditOn()) return;
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: '0px 0px 80px 0px' });
    targets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (el.closest('.layout-carousel') || el.closest('.work-marquee-wrap') || rect.top < window.innerHeight * 1.02) {
        el.classList.add('in-view');
      } else {
        obs.observe(el);
      }
    });
    // Safety fallback so no card or section is ever stuck invisible
    setTimeout(function () {
      targets.forEach(function (el) { el.classList.add('in-view'); });
      obs.disconnect();
    }, 550);
  }

  /* ---------- GitHub Config & Publish API ---------- */
  function loadGitHubConfig() {
    try {
      var raw = localStorage.getItem(GH_CONFIG_KEY);
      if (!raw) return { owner: '', repo: '', branch: 'main', path: 'data.js', token: '' };
      return Object.assign({ owner: '', repo: '', branch: 'main', path: 'data.js', token: '' }, JSON.parse(raw));
    } catch (e) {
      return { owner: '', repo: '', branch: 'main', path: 'data.js', token: '' };
    }
  }
  function saveGitHubConfig(cfg) { localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(cfg)); }
  function clearGitHubConfig() { localStorage.removeItem(GH_CONFIG_KEY); }

  async function publishToGitHub(data, commitMessage) {
    var cfg = loadGitHubConfig();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      throw new Error('connect your github repo & token first in admin → security & github.');
    }
    var filePath = (cfg.path || 'data.js').replace(/^\/+/, '');
    var branch = cfg.branch || 'main';
    var apiBase = 'https://api.github.com/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) + '/contents/' + filePath;
    var headers = { Authorization: 'Bearer ' + cfg.token.trim(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };
    var sha = null;
    var getRes = await fetch(apiBase + '?ref=' + encodeURIComponent(branch), { headers: headers });
    if (getRes.ok) sha = (await getRes.json()).sha || null;
    else if (getRes.status !== 404) throw new Error('github lookup failed (' + getRes.status + ')');
    var body = { message: commitMessage || 'Update portfolio via Master Studio', content: utf8ToBase64(buildDataJsSource(data)), branch: branch };
    if (sha) body.sha = sha;
    var putRes = await fetch(apiBase, { method: 'PUT', headers: headers, body: JSON.stringify(body) });
    if (!putRes.ok) throw new Error('github publish failed (' + putRes.status + ')');
    return await putRes.json();
  }

  /* ---------- Auth Layer ---------- */
  function isUnlocked() { try { return sessionStorage.getItem(SESSION_AUTH_KEY) === '1'; } catch (e) { return false; } }
  function isLiveEditOn() { if (!isUnlocked()) return false; try { return sessionStorage.getItem(SESSION_EDIT_KEY) === '1'; } catch (e) { return false; } }
  function setLiveEdit(on) {
    try { sessionStorage.setItem(SESSION_EDIT_KEY, on ? '1' : '0'); } catch (e) {}
    document.body.classList.toggle('edit-mode', Boolean(on && isUnlocked()));
    applyInlineEditAttributes();
    renderMasterDock();
    showToast(on ? 'edit mode ON — hover any item to duplicate, edit or delete' : 'edit mode paused');
  }
  function verifyMasterPassword(inputPassword, data) {
    var auth = data.auth || {}, salt = auth.salt || 'dockfolio-studio-v1';
    return hashPassword(String(inputPassword || ''), salt) === (auth.hash || hashPassword(auth.defaultHint || 'demo1234', salt));
  }
  function unlockSession(password, data) {
    if (!verifyMasterPassword(password, data)) return false;
    try { sessionStorage.setItem(SESSION_AUTH_KEY, '1'); sessionStorage.setItem(SESSION_EDIT_KEY, '1'); } catch (e) {}
    return true;
  }
  function lockSession() {
    try { sessionStorage.removeItem(SESSION_AUTH_KEY); sessionStorage.removeItem(SESSION_EDIT_KEY); } catch (e) {}
    document.body.classList.remove('edit-mode');
    closeCustomizeDrawer();
    showToast('master session locked');
    renderChrome();
    applyInlineEditAttributes();
    renderMasterDock();
  }
  function updateMasterPassword(newPassword, data) {
    var salt = 'ds-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    data.auth = { salt: salt, hash: hashPassword(newPassword, salt), defaultHint: '', isDefault: false };
    saveData(data, true);
    return data;
  }

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = document.getElementById('ds-toast');
    if (!el) { el = document.createElement('div'); el.id = 'ds-toast'; el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  /* ---------- Export / Backup ---------- */
  function buildDataJsSource(data) {
    var clean = deepClone(data);
    clean.schemaVersion = 2;
    clean.publishedAt = new Date().toISOString();
    return '/* dockfolio studio — exported portfolio data */\nwindow.DEFAULT_PORTFOLIO_DATA = ' + JSON.stringify(clean, null, 2) + ';\n';
  }
  async function downloadDataJs(data) {
    var source = buildDataJsSource(data);
    if (window.showSaveFilePicker) {
      try {
        var handle = await window.showSaveFilePicker({ suggestedName: 'data.js', types: [{ description: 'JavaScript File', accept: { 'text/javascript': ['.js'] } }] });
        var writable = await handle.createWritable();
        await writable.write(source);
        await writable.close();
        showToast('data.js saved directly ✓');
        return;
      } catch (err) { if (err && err.name === 'AbortError') return; }
    }
    triggerDownload(source, 'data.js', 'text/javascript;charset=utf-8');
    showToast('downloaded data.js ✓');
  }
  function downloadJsonBackup(data) { triggerDownload(JSON.stringify(data, null, 2), 'dockfolio-backup.json', 'application/json'); showToast('backup json downloaded ✓'); }
  function triggerDownload(content, filename, mime) {
    var blob = new Blob([content], { type: mime }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------- Image Upload & Compression ---------- */
  function pickAndCompressImage(callback, maxWidth) {
    var input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var maxW = maxWidth || 1200, scale = img.width > maxW ? maxW / img.width : 1;
          var canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          callback(canvas.toDataURL('image/jpeg', 0.84), file.name);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  /* ---------- Chrome, Master Dock & Slide-out Customize Drawer ---------- */
  function currentPage() { return document.body.getAttribute('data-page') || 'home'; }

  function buildBgWorksMotion(data, sectionKey) {
    var t = (data && data.site && data.site.theme) || {};
    var map = t.bgWorks || {};
    if (sectionKey && !map[sectionKey]) return '';
    var list = (data && data.projects) || [];
    if (!list.length) return '';
    var tiles = list.concat(list).map(function (p) {
      return '<div class="bg-work-tile"><img src="' + escapeHtml(p.cover) + '" alt="" /></div>';
    }).join('');
    var rev = list.slice().reverse();
    var tilesRev = rev.concat(rev).map(function (p) {
      return '<div class="bg-work-tile"><img src="' + escapeHtml(p.cover) + '" alt="" /></div>';
    }).join('');
    return '<div class="bg-work-motion" aria-hidden="true">' +
      '<div class="bg-work-col scroll-up">' + tiles + '</div>' +
      '<div class="bg-work-col scroll-down">' + tilesRev + '</div>' +
      '</div>';
  }

  function renderFooterShapeSvg(mode, c1, c2, c3) {
    var grad = '<defs><linearGradient id="dsFbg" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + escapeHtml(c1) + '" stop-opacity="0.92"/>' +
      '<stop offset="52%" stop-color="' + escapeHtml(c2) + '" stop-opacity="0.95"/>' +
      '<stop offset="100%" stop-color="' + escapeHtml(c3) + '" stop-opacity="1"/>' +
      '</linearGradient></defs>';
    var shapes = {
      steps: '<polygon fill="url(#dsFbg)" points="0,156 100,156 100,124 200,124 200,92 300,92 300,60 400,60 400,36 600,36 600,60 700,60 700,92 800,92 800,124 900,124 900,156 1000,156 1000,200 0,200"/>',
      wave: '<path fill="url(#dsFbg)" d="M0,120 C180,40 340,170 520,100 C700,30 860,150 1000,85 L1000,200 L0,200 Z"/>',
      arc: '<path fill="url(#dsFbg)" d="M0,180 Q500,-10 1000,180 L1000,200 L0,200 Z"/>',
      peaks: '<polygon fill="url(#dsFbg)" points="0,190 120,95 260,155 420,55 560,130 700,38 850,125 1000,72 1000,200 0,200"/>',
      zigzag: '<polygon fill="url(#dsFbg)" points="0,150 83,95 166,150 250,95 333,150 416,95 500,150 583,95 666,150 750,95 833,150 916,95 1000,150 1000,200 0,200"/>',
      smooth: '<rect x="0" y="24" width="1000" height="176" fill="url(#dsFbg)"/>',
      solid: '<rect x="0" y="0" width="1000" height="200" fill="' + escapeHtml(c3) + '"/>'
    };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 200" preserveAspectRatio="none">' + grad + (shapes[mode] || shapes.steps) + '</svg>';
  }

  function renderChrome() {
    var data = loadData(), site = data.site, page = currentPage(), unlocked = isUnlocked();
    var headerHost = document.getElementById('site-header');
    if (headerHost) {
      var logoMode = site.logoMode || (site.logoUrl ? 'image' : 'text');
      var brandInner = '';
      if (site.logoUrl && (logoMode === 'image' || logoMode === 'both')) {
        brandInner += '<img src="' + escapeHtml(site.logoUrl) + '" alt="' + escapeHtml(stripHtmlToText(site.brand)) + '" class="menubar-logo-img" style="height:' + (Number(site.logoHeight) || 24) + 'px;" />';
      }
      if (!site.logoUrl || logoMode === 'text' || logoMode === 'both') {
        brandInner += '<span data-edit="site.brand">' + escapeHtml(stripHtmlToText(site.brand)) + '</span>';
      }
      headerHost.innerHTML =
        '<header class="menubar">' +
        '  <div class="menubar-left">' +
        '    <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Menu">menu</button>' +
        '    <a href="index.html" class="menubar-brand menubar-brand-wrap">' + brandInner + '</a>' +
        '    <nav class="menubar-nav" aria-label="Primary">' +
        '      <a href="index.html" class="' + (page === 'home' ? 'active' : '') + '">home</a>' +
        '      <a href="about.html" class="' + (page === 'about' ? 'active' : '') + '">about</a>' +
        '      <a href="contents.html" class="' + (page === 'contents' ? 'active' : '') + '">contents</a>' +
        '      <a href="work.html" class="' + (page === 'work' || page === 'project' ? 'active' : '') + '">works</a>' +
        '      <a href="contact.html" class="' + (page === 'contact' ? 'active' : '') + '">contact</a>' +
        '    </nav>' +
        '  </div>' +
        '  <div></div>' +
        '  <div class="menubar-right">' +
        '    <span class="status-pill"><span class="status-dot ' + (site.availabilityOnline ? '' : 'offline') + '"></span><span data-edit="site.availabilityText">' + escapeHtml(site.availabilityText) + '</span></span>' +
        '    <a class="say-hi-link" href="contact.html">say hi</a>' +
        '  </div>' +
        '</header>' +
        '<div class="mobile-drawer" id="mobile-drawer">' +
        '  <a href="index.html" class="' + (page === 'home' ? 'active' : '') + '">cover / home</a>' +
        '  <a href="about.html" class="' + (page === 'about' ? 'active' : '') + '">about me</a>' +
        '  <a href="contents.html" class="' + (page === 'contents' ? 'active' : '') + '">table of contents</a>' +
        '  <a href="work.html" class="' + (page === 'work' || page === 'project' ? 'active' : '') + '">works</a>' +
        '  <a href="contact.html" class="' + (page === 'contact' ? 'active' : '') + '">contact</a>' +
        '</div>';
      document.getElementById('mobile-menu-toggle').addEventListener('click', function () {
        document.getElementById('mobile-drawer').classList.toggle('open');
      });
    }

    var footerHost = document.getElementById('site-footer');
    if (footerHost) {
      var fbg = (site.theme && site.theme.footerBg) || {};
      var fMode = (site.theme && site.theme.rainbowFooter === false) ? 'none' : (fbg.mode || 'steps');
      document.body.classList.toggle('footer-bg-none', fMode === 'none');

      var fHeight = Number(fbg.height || 200);
      var fBlur = fbg.blur != null ? Number(fbg.blur) : 22;
      var c1 = fbg.c1 || '#ff00d4';
      var c2 = fbg.c2 || '#ff7700';
      var c3 = fbg.c3 || '#1976ff';
      var fTextStyle = fbg.textColor ? ' style="color:' + escapeHtml(fbg.textColor) + ';"' : '';
      var footerPadStyle = fMode === 'none' ? '' : ' style="padding-top:' + Math.max(60, fHeight - 40) + 'px;"';

      var bgMarkup = '';
      if (fMode === 'image' && fbg.imageUrl) {
        bgMarkup = '<div class="rainbow-glow-wrap" id="footer-bg-click" title="Click to edit footer background"><img class="rainbow-glow-img" src="' + escapeHtml(fbg.imageUrl) + '" alt="" style="opacity:' + (fbg.opacity != null ? fbg.opacity : 0.9) + ';" /></div>';
      } else if (fMode !== 'none') {
        var blurPx = fMode === 'solid' ? 0 : fBlur;
        bgMarkup = '<div class="rainbow-glow-wrap" id="footer-bg-click" title="Click to edit footer background"><div class="rainbow-glow-blur-layer" style="height:' + fHeight + 'px;filter:blur(' + blurPx + 'px);">' + renderFooterShapeSvg(fMode, c1, c2, c3) + '</div></div>';
      }

      footerHost.innerHTML =
        '<footer class="rainbow-footer"' + footerPadStyle + '>' +
        bgMarkup +
        '  <div class="footer-bg-edit-bar">' +
        '    <button type="button" class="rt-btn" id="footer-bg-edit-btn" title="Edit footer background">✎ edit footer bg</button>' +
        (fMode !== 'none'
          ? '<button type="button" class="rt-btn" id="footer-bg-remove-btn" title="Remove background" style="background:#ef4444;">× remove</button>'
          : '<button type="button" class="rt-btn" id="footer-bg-restore-btn" title="Show background" style="background:var(--blue);">+ show bg</button>') +
        '  </div>' +
        '  <div class="footer-inner"' + fTextStyle + '>' +
        '    <div class="footer-left"><span data-edit="site.copyright">' + escapeHtml(site.copyright) + '</span><span class="muted-white" data-edit="site.footerNote">' + escapeHtml(site.footerNote) + '</span></div>' +
        '    <div class="footer-links"><a href="index.html">home</a><a href="about.html">about</a><a href="contents.html">contents</a><a href="work.html">works</a><a href="contact.html">contact</a><a href="#top" id="back-to-top">top ↑</a><button type="button" id="footer-key-btn" class="footer-key-btn ' + (unlocked ? 'unlocked' : '') + '" title="Owner edit key" aria-label="Owner edit key">' + (unlocked ? '✎' : '🔑') + '</button></div>' +
        '  </div></footer>';
      document.getElementById('back-to-top').addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      document.getElementById('footer-key-btn').addEventListener('click', function () {
        if (isUnlocked()) openCustomizeDrawer();
        else openLoginModal();
      });
      var fBgClick = document.getElementById('footer-bg-click');
      if (fBgClick) fBgClick.onclick = function () { if (isLiveEditOn()) openFooterBgInspector(); };
      var fEditBtn = document.getElementById('footer-bg-edit-btn');
      if (fEditBtn) fEditBtn.onclick = openFooterBgInspector;
      var fRemBtn = document.getElementById('footer-bg-remove-btn');
      if (fRemBtn) fRemBtn.onclick = function () {
        var latest = loadData();
        latest.site.theme.rainbowFooter = false;
        latest.site.theme.footerBg = Object.assign({}, latest.site.theme.footerBg || {}, { mode: 'none' });
        saveData(latest); applyTheme(latest); renderChrome(); applyInlineEditAttributes(); showToast('footer background removed ✓');
      };
      var fResBtn = document.getElementById('footer-bg-restore-btn');
      if (fResBtn) fResBtn.onclick = function () {
        var latest = loadData();
        latest.site.theme.rainbowFooter = true;
        latest.site.theme.footerBg = Object.assign({}, latest.site.theme.footerBg || {}, { mode: 'steps' });
        saveData(latest); applyTheme(latest); renderChrome(); applyInlineEditAttributes(); showToast('footer background restored ✓');
      };
    }
    var oldFab = document.getElementById('ds-key-fab');
    if (oldFab) oldFab.remove();
    ensureLoginModal();
    ensureCustomizeDrawer();
    renderMasterDock();
  }

  function openFooterBgInspector() {
    var existing = document.getElementById('ds-inspector-modal');
    if (existing) existing.remove();
    var data = loadData(), t = data.site.theme || {}, fbg = t.footerBg || {};
    var curMode = t.rainbowFooter === false ? 'none' : (fbg.mode || 'steps');
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    var footerShapeOpts = [
      { id: 'steps', label: 'staircase' },
      { id: 'wave', label: 'wave' },
      { id: 'arc', label: 'arch / dome' },
      { id: 'peaks', label: 'peaks' },
      { id: 'zigzag', label: 'zigzag' },
      { id: 'smooth', label: 'gradient' },
      { id: 'solid', label: 'solid color' },
      { id: 'image', label: 'image' },
      { id: 'none', label: 'none (hide)' }
    ];
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="fb-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">edit-footer-background.app</div><div></div></div>' +
      '<form class="form-body" id="fb-form">' +
      '  <div class="field"><label>choose shape / background style</label><div class="footer-shape-grid">' +
      footerShapeOpts.map(function (so) { return '<button type="button" class="footer-shape-opt ' + (curMode === so.id ? 'active' : '') + '" data-fshape="' + so.id + '">' + so.label + '</button>'; }).join('') +
      '  </div><input type="hidden" id="fb-mode" value="' + escapeHtml(curMode) + '" /></div>' +
      '  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
      '    <button type="button" class="pill-btn primary small" id="fb-upload-img">upload background image</button>' +
      (fbg.imageUrl ? '<button type="button" class="pill-btn danger small" id="fb-clear-img">remove image</button>' : '') +
      '  </div>' +
      '  <div class="admin-grid-2" style="grid-template-columns:1fr 1fr 1fr;">' +
      '    <div class="field"><label>color 1</label><input type="color" id="fb-c1" value="' + escapeHtml(fbg.c1 || '#ff00d4') + '" style="height:38px;padding:3px;" /></div>' +
      '    <div class="field"><label>color 2</label><input type="color" id="fb-c2" value="' + escapeHtml(fbg.c2 || '#ff7700') + '" style="height:38px;padding:3px;" /></div>' +
      '    <div class="field"><label>color 3</label><input type="color" id="fb-c3" value="' + escapeHtml(fbg.c3 || '#1976ff') + '" style="height:38px;padding:3px;" /></div>' +
      '  </div>' +
      '  <div class="admin-grid-2">' +
      '    <div class="field"><label>height (<span id="fb-h-val">' + (fbg.height || 200) + '</span>px)</label><input type="range" id="fb-height" min="70" max="320" value="' + (fbg.height || 200) + '" /></div>' +
      '    <div class="field"><label>blur (<span id="fb-b-val">' + (fbg.blur != null ? fbg.blur : 22) + '</span>px)</label><input type="range" id="fb-blur" min="0" max="48" value="' + (fbg.blur != null ? fbg.blur : 22) + '" /></div>' +
      '  </div>' +
      '  <div class="field"><label>footer text color (optional)</label><div class="color-chip-hex-row"><input type="color" id="fb-tc-p" value="' + escapeHtml(fbg.textColor || (curMode === 'none' ? '#111111' : '#ffffff')) + '" style="width:32px;height:32px;padding:1px;" /><input class="color-hex-input" id="fb-tc-h" value="' + escapeHtml(fbg.textColor || '') + '" placeholder="auto" maxlength="7" /></div></div>' +
      '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <button type="submit" class="pill-btn primary small">save footer bg</button>' +
      '    <div style="display:flex;gap:6px;">' +
      '      <button type="button" class="pill-btn secondary small" id="fb-reset">reset rainbow</button>' +
      '      <button type="button" class="pill-btn danger small" id="fb-remove">remove</button>' +
      '    </div>' +
      '  </div>' +
      '</form></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('fb-close').onclick = function () { modal.remove(); };
    modal.querySelectorAll('[data-fshape]').forEach(function (btn) {
      btn.onclick = function () {
        var m = btn.getAttribute('data-fshape');
        document.getElementById('fb-mode').value = m;
        modal.querySelectorAll('[data-fshape]').forEach(function (x) { x.classList.remove('active'); });
        btn.classList.add('active');
        // Live preview immediately!
        var d = loadData();
        d.site.theme.rainbowFooter = m !== 'none';
        d.site.theme.footerBg = Object.assign({}, d.site.theme.footerBg || {}, { mode: m });
        saveData(d, true); applyTheme(d); renderChrome(); applyInlineEditAttributes();
      };
    });
    document.getElementById('fb-height').oninput = function () { document.getElementById('fb-h-val').textContent = this.value; };
    document.getElementById('fb-blur').oninput = function () { document.getElementById('fb-b-val').textContent = this.value; };
    var tcp = document.getElementById('fb-tc-p'), tch = document.getElementById('fb-tc-h');
    tcp.oninput = function () { tch.value = tcp.value; };
    tch.oninput = function () { var v = tch.value.trim(); if (v && v[0] !== '#') v = '#' + v; if (/^#[0-9a-fA-F]{6}$/.test(v)) tcp.value = v; };
    document.getElementById('fb-upload-img').onclick = function () {
      pickAndCompressImage(function (dataUrl) {
        var d = loadData();
        d.site.theme.rainbowFooter = true;
        d.site.theme.footerBg = Object.assign({}, d.site.theme.footerBg || {}, { mode: 'image', imageUrl: dataUrl });
        saveData(d); applyTheme(d); renderChrome(); applyInlineEditAttributes(); modal.remove(); showToast('footer image uploaded ✓');
      }, 1400);
    };
    var clr = document.getElementById('fb-clear-img');
    if (clr) clr.onclick = function () {
      var d = loadData();
      if (d.site.theme.footerBg) { d.site.theme.footerBg.imageUrl = ''; d.site.theme.footerBg.mode = 'steps'; }
      saveData(d); renderChrome(); applyInlineEditAttributes(); modal.remove(); showToast('footer image removed');
    };
    document.getElementById('fb-remove').onclick = function () {
      var d = loadData();
      d.site.theme.rainbowFooter = false;
      d.site.theme.footerBg = Object.assign({}, d.site.theme.footerBg || {}, { mode: 'none' });
      saveData(d); applyTheme(d); renderChrome(); applyInlineEditAttributes(); modal.remove(); showToast('footer background removed ✓');
    };
    document.getElementById('fb-reset').onclick = function () {
      var d = loadData();
      d.site.theme.rainbowFooter = true;
      d.site.theme.footerBg = { mode: 'steps', c1: '#ff00d4', c2: '#ff7700', c3: '#1976ff', height: 200, blur: 22, textColor: '', imageUrl: '' };
      saveData(d); applyTheme(d); renderChrome(); applyInlineEditAttributes(); modal.remove(); showToast('footer rainbow reset ✓');
    };
    document.getElementById('fb-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData();
      var mode = document.getElementById('fb-mode').value;
      d.site.theme.rainbowFooter = mode !== 'none';
      var txtHex = document.getElementById('fb-tc-h').value.trim();
      d.site.theme.footerBg = Object.assign({}, d.site.theme.footerBg || {}, {
        mode: mode,
        c1: document.getElementById('fb-c1').value,
        c2: document.getElementById('fb-c2').value,
        c3: document.getElementById('fb-c3').value,
        height: Number(document.getElementById('fb-height').value) || 200,
        blur: Number(document.getElementById('fb-blur').value),
        textColor: /^#?[0-9a-fA-F]{6}$/.test(txtHex) ? (txtHex[0] === '#' ? txtHex : '#' + txtHex) : ''
      });
      saveData(d); applyTheme(d); renderChrome(); applyInlineEditAttributes(); modal.remove(); showToast('footer background saved ✓');
    };
  }

  function ensureLoginModal() {
    if (document.getElementById('ds-login-modal')) return;
    var modal = document.createElement('div');
    modal.id = 'ds-login-modal'; modal.className = 'modal-backdrop';
    modal.innerHTML =
      '<div class="mac-window login-window" id="ds-login-box">' +
      '  <div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="ds-login-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">master-login.app</div><div></div></div>' +
      '  <form class="form-body" id="ds-login-form">' +
      '    <div style="font-size:18px;font-weight:700;">unlock visual editor</div>' +
      '    <div style="font-size:13px;color:var(--muted);">edit text, upload photos, add or duplicate elements &amp; customize colors live.</div>' +
      '    <div class="field"><label for="ds-modal-pw">master password</label><input id="ds-modal-pw" type="password" placeholder="enter password" required /></div>' +
      '    <p class="error-text" id="ds-login-error" style="display:none;"></p>' +
      '    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
      '      <button type="submit" class="pill-btn primary small">unlock editor</button>' +
      '      <a href="admin.html" class="project-link" style="font-size:12.5px;">full panel →</a>' +
      '    </div>' +
      '    <div style="font-size:11.5px;color:var(--muted);border-top:1px solid var(--line);padding-top:10px;">starter password: <code>demo1234</code></div>' +
      '  </form></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });
    document.getElementById('ds-login-close').addEventListener('click', function () { modal.classList.remove('open'); });
    document.getElementById('ds-login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var pw = document.getElementById('ds-modal-pw').value, err = document.getElementById('ds-login-error'), box = document.getElementById('ds-login-box');
      if (unlockSession(pw, loadData())) {
        err.style.display = 'none'; document.getElementById('ds-modal-pw').value = '';
        modal.classList.remove('open');
        renderChrome(); rerenderCurrentPage();
        showToast('unlocked — hover any item to duplicate, edit or delete ✓');
      } else {
        err.textContent = 'wrong master password.'; err.style.display = 'block';
        box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      }
    });
  }
  function openLoginModal() { ensureLoginModal(); document.getElementById('ds-login-modal').classList.add('open'); setTimeout(function () { document.getElementById('ds-modal-pw').focus(); }, 60); }

  /* ---------- Slide-Out Visual Customize Drawer ---------- */
  function ensureCustomizeDrawer() {
    if (document.getElementById('ds-customize-drawer')) return;
    var drawer = document.createElement('aside');
    drawer.id = 'ds-customize-drawer'; drawer.className = 'customize-drawer';
    document.body.appendChild(drawer);
  }

  function populateCustomizeDrawer() {
    var drawer = document.getElementById('ds-customize-drawer');
    if (!drawer) return;
    var data = loadData(), t = data.site.theme;
    var presetBtns = Object.keys(THEME_PRESETS).map(function (key) {
      var p = THEME_PRESETS[key];
      return '<button type="button" class="preset-btn ' + (t.preset === key ? 'active' : '') + '" data-preset="' + key + '">' +
        '<span class="preset-dots"><span style="background:' + p.bg + ';"></span><span style="background:' + p.accentBlue + ';"></span><span style="background:' + p.accentYellow + ';"></span></span>' +
        escapeHtml(p.name) + '</button>';
    }).join('');
    var customPresets = Array.isArray(data.site.customPresets) ? data.site.customPresets : [];
    var customPresetBtns = customPresets.map(function (cp, ci) {
      var key = 'cp-' + (cp.id || ci);
      return '<div class="preset-btn-wrap">' +
        '<button type="button" class="preset-btn ' + (t.preset === key ? 'active' : '') + '" data-cpreset="' + ci + '">' +
        '<span class="preset-dots"><span style="background:' + escapeHtml(cp.bg) + ';"></span><span style="background:' + escapeHtml(cp.accentBlue) + ';"></span><span style="background:' + escapeHtml(cp.accentYellow) + ';"></span></span>' +
        escapeHtml(cp.name) + '</button>' +
        '<button type="button" class="preset-del-x" data-cpreset-del="' + ci + '" title="Delete preset">×</button>' +
        '</div>';
    }).join('');
    var fontBtns = Object.keys(FONT_STACKS).map(function (fk) {
      return '<button type="button" class="font-btn ' + (t.fontFamily === fk ? 'active' : '') + '" data-font="' + fk + '" style="font-family:' + FONT_STACKS[fk] + ';">' + fk + '</button>';
    }).join('');

    drawer.innerHTML =
      '<div class="drawer-head"><strong>🎨 customize look &amp; layout</strong><button type="button" class="chip-btn light" id="drawer-close">×</button></div>' +
      '<div class="drawer-body">' +
      '  <div class="drawer-group"><label>header logo</label>' +
      '    <div class="drawer-btn-grid">' +
      '      <button type="button" class="add-pill" id="dr-upload-logo">upload logo</button>' +
      (data.site.logoUrl ? '<button type="button" class="font-btn" id="dr-remove-logo">remove logo</button>' : '<button type="button" class="font-btn" disabled>no logo</button>') +
      '    </div>' +
      (data.site.logoUrl
        ? '<div class="drawer-btn-grid" style="margin-top:6px;">' +
          '<button type="button" class="font-btn ' + ((data.site.logoMode || 'image') === 'image' ? 'active' : '') + '" data-lmode="image">logo only</button>' +
          '<button type="button" class="font-btn ' + (data.site.logoMode === 'both' ? 'active' : '') + '" data-lmode="both">logo + name</button>' +
          '</div>'
        : '') +
      '  </div>' +
      '  <div class="drawer-group"><label>weather &amp; festival themes (live fx)</label>' +
      '    <div class="fx-grid">' + AMBIENT_THEMES.map(function (am) {
        return '<button type="button" class="fx-btn ' + ((t.effect || 'none') === am.id ? 'active' : '') + '" data-effect="' + am.id + '"><span>' + am.icon + '</span><span>' + escapeHtml(am.label) + '</span></button>';
      }).join('') + '</div>' +
      '    <label class="toggle-row" style="text-transform:none;font-size:12px;font-weight:500;color:var(--muted);margin-top:4px;"><span>also switch colors to match</span><input type="checkbox" id="drawer-fx-colors" checked /></label>' +
      '  </div>' +
      '  <div class="drawer-group"><label>one-click color themes</label><div class="preset-grid">' + presetBtns + customPresetBtns + '</div></div>' +
      '  <div class="drawer-group"><label>custom colors (1-click or pick)</label>' +
      '    <div class="quick-swatch-row">' +
      ['#2b7bf4', '#7c3aed', '#e11d48', '#d96b27', '#1f8a5b', '#0ea5e9', '#111111'].map(function (c) {
        return '<button type="button" class="quick-swatch ' + (t.accentBlue === c ? 'active' : '') + '" data-qaccent="' + c + '" style="background:' + c + ';" title="Accent ' + c + '"></button>';
      }).join('') +
      '    </div>' +
      '    <div class="quick-swatch-row" style="margin-bottom:8px;">' +
      ['#f3f3f1', '#ffffff', '#f7f1e6', '#f3f1fa', '#eef3ef', '#edf4ff', '#111318'].map(function (c) {
        return '<button type="button" class="quick-swatch ' + (t.bg === c ? 'active' : '') + '" data-qbg="' + c + '" style="background:' + c + ';" title="Background ' + c + '"></button>';
      }).join('') +
      '    </div>' +
      '    <div class="color-row">' +
      [
        { key: 'bg', label: 'background' },
        { key: 'surface', label: 'cards' },
        { key: 'ink', label: 'text' },
        { key: 'accentBlue', label: 'accent' },
        { key: 'accentYellow', label: 'highlight' },
        { key: 'muted', label: 'muted' }
      ].map(function (c) {
        var val = t[c.key] || '#111111';
        return '<div class="color-chip-hex"><span>' + c.label + '</span><div class="color-chip-hex-row">' +
          '<input type="color" data-tcolor="' + c.key + '" value="' + escapeHtml(val) + '"/>' +
          '<input type="text" class="color-hex-input" data-thex="' + c.key + '" value="' + escapeHtml(val) + '" maxlength="7" placeholder="#000000"/>' +
          '</div></div>';
      }).join('') +
      '    </div>' +
      '    <div class="save-preset-row">' +
      '      <input type="text" id="drawer-preset-name" placeholder="preset name (e.g. my brand)" maxlength="24" />' +
      '      <button type="button" class="add-pill" id="drawer-save-preset" style="padding:5px 10px;">+ save</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="drawer-group"><label>font style (google fonts)</label>' +
      '    <select id="drawer-gfont" style="width:100%;padding:7px 9px;border-radius:8px;border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);font-size:12.5px;margin-bottom:6px;">' +
      '      <option value="">system default (' + escapeHtml(t.fontFamily || 'sans') + ')</option>' +
      GOOGLE_FONTS.map(function (gf) { return '<option value="' + escapeHtml(gf) + '" ' + (t.googleFont === gf ? 'selected' : '') + '>' + escapeHtml(gf) + '</option>'; }).join('') +
      '    </select>' +
      '    <div style="display:flex;gap:5px;margin-bottom:7px;">' +
      '      <input type="text" id="drawer-gfont-custom" class="color-hex-input" placeholder="any google font (e.g. Caveat)" value="' + escapeHtml(t.googleFont || '') + '" style="font-family:var(--font);" />' +
      '      <button type="button" class="add-pill" id="drawer-gfont-apply" style="padding:4px 10px;">use</button>' +
      '    </div>' +
      '    <div class="drawer-btn-grid">' + fontBtns + '</div>' +
      '  </div>' +
      '  <div class="drawer-group"><label>card corners (<span id="rad-val">' + (t.radius != null ? t.radius : 14) + '</span>px)</label>' +
      '    <input type="range" id="drawer-radius" min="4" max="24" value="' + (t.radius != null ? t.radius : 14) + '" style="width:100%;" />' +
      '  </div>' +
      '  <div class="drawer-group"><label>effects</label>' +
      '    <label class="toggle-row" style="text-transform:none;font-size:13px;font-weight:500;color:var(--ink);"><span>dot-grid background</span><input type="checkbox" id="drawer-dots" ' + (t.dotGrid !== false ? 'checked' : '') + ' /></label>' +
      '    <label class="toggle-row" style="text-transform:none;font-size:13px;font-weight:500;color:var(--ink);"><span>rainbow footer glow</span><input type="checkbox" id="drawer-rainbow" ' + (t.rainbowFooter !== false ? 'checked' : '') + ' /></label>' +
      '    <button type="button" class="pill-btn secondary small" id="drawer-edit-footer-bg" style="width:100%;margin-top:4px;">✎ edit / remove footer bg</button>' +
      '  </div>' +
      '  <div class="drawer-group"><label>works motion layout</label>' +
      '    <div class="anim-picker-grid">' + WORK_LAYOUTS.map(function (wl) { return '<button type="button" class="anim-opt-btn ' + ((t.workLayout || 'stack') === wl.id ? 'active' : '') + '" data-wlayout="' + wl.id + '">' + wl.label + '</button>'; }).join('') + '</div>' +
      '  </div>' +
      '  <div class="drawer-group"><label>background work motion (add anywhere)</label>' +
      ['cover', 'about', 'contents', 'work', 'cta'].map(function (sk) {
        var on = Boolean(t.bgWorks && t.bgWorks[sk]);
        var lbl = sk === 'work' ? 'behind works' : (sk === 'cta' ? 'behind cta / footer' : 'behind ' + sk);
        return '<label class="toggle-row" style="text-transform:none;font-size:13px;font-weight:500;color:var(--ink);"><span>' + lbl + '</span><input type="checkbox" data-bgwork="' + sk + '" ' + (on ? 'checked' : '') + ' /></label>';
      }).join('') +
      '  </div>' +
      '  <div class="drawer-group"><label>panel animation templates</label>' +
      '    <div class="anim-picker-grid">' + PAGE_ANIMS.map(function (pa) { return '<button type="button" class="anim-opt-btn ' + ((t.pageAnim || 'slide-up') === pa.id ? 'active' : '') + '" data-panim="' + pa.id + '">' + pa.label + '</button>'; }).join('') + '</div>' +
      '    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-top:7px;">' +
      ['slow', 'normal', 'snappy'].map(function (sp) { return '<button type="button" class="anim-opt-btn ' + ((t.animSpeed || 'normal') === sp ? 'active' : '') + '" data-aspeed="' + sp + '">' + sp + '</button>'; }).join('') +
      '    </div>' +
      '    <button type="button" class="pill-btn secondary small" id="dr-replay-anim" style="width:100%;margin-top:7px;">↻ preview animation</button>' +
      '  </div>' +
      '  <div class="drawer-group"><label>quick add elements</label>' +
      '    <div class="drawer-btn-grid">' +
      '      <button type="button" class="add-pill" id="dr-add-photo">+ upload photo</button>' +
      '      <button type="button" class="add-pill" id="dr-add-work">+ new work</button>' +
      '      <button type="button" class="add-pill" id="dr-add-toc">+ toc item</button>' +
      '      <button type="button" class="add-pill" id="dr-add-video">+ video</button>' +
      '      <button type="button" class="add-pill" id="dr-add-shape">+ shape</button>' +
      '      <button type="button" class="add-pill" id="dr-add-block">+ text block</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="drawer-group"><label>cover title style</label>' +
      '    <label class="toggle-row" style="text-transform:none;font-size:12px;font-weight:500;color:var(--muted);padding:0 0 4px;"><span>title size</span><span id="ht-size-val">' + (t.heroTitleSize || 4.4) + 'rem</span></label>' +
      '    <input type="range" id="drawer-ht-size" min="2" max="6.5" step="0.1" value="' + (t.heroTitleSize || 4.4) + '" style="width:100%;margin-bottom:8px;" />' +
      '    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;margin-bottom:8px;">' +
      ['left', 'center', 'right'].map(function (al) { return '<button type="button" class="anim-opt-btn ' + ((t.heroAlign || 'center') === al ? 'active' : '') + '" data-halign="' + al + '">' + al + '</button>'; }).join('') +
      '    </div>' +
      '    <div class="color-chip-hex"><span>title color (hex)</span><div class="color-chip-hex-row">' +
      '      <input type="color" id="drawer-ht-col" value="' + escapeHtml(t.heroTitleColor || t.ink || '#111111') + '" />' +
      '      <input type="text" class="color-hex-input" id="drawer-ht-hex" value="' + escapeHtml(t.heroTitleColor || t.ink || '#111111') + '" maxlength="7" />' +
      '    </div></div>' +
      '  </div>' +
      '  <div class="drawer-group"><label>reset layout</label><button type="button" class="pill-btn secondary small" id="dr-reset-hero-pos" style="width:100%;">center hero text box</button></div>' +
      '  <div class="drawer-group"><label>open full dashboard</label><a class="pill-btn secondary small" href="admin.html" style="width:100%;">⊞ open master studio &amp; github</a></div>' +
      '</div>';

    document.getElementById('drawer-close').onclick = closeCustomizeDrawer;
    document.getElementById('dr-upload-logo').onclick = function () {
      pickAndCompressImage(function (dataUrl) {
        var latest = loadData(); latest.site.logoUrl = dataUrl; latest.site.logoMode = latest.site.logoMode || 'image';
        saveData(latest); renderChrome(); populateCustomizeDrawer(); showToast('header logo uploaded ✓');
      }, 480);
    };
    var rmLogo = document.getElementById('dr-remove-logo');
    if (rmLogo) rmLogo.onclick = function () {
      var latest = loadData(); latest.site.logoUrl = ''; latest.site.logoMode = 'text';
      saveData(latest); renderChrome(); populateCustomizeDrawer(); showToast('logo removed');
    };
    drawer.querySelectorAll('[data-lmode]').forEach(function (btn) {
      btn.onclick = function () {
        var latest = loadData(); latest.site.logoMode = btn.getAttribute('data-lmode');
        saveData(latest); renderChrome(); populateCustomizeDrawer();
      };
    });
    drawer.querySelectorAll('[data-effect]').forEach(function (btn) {
      btn.onclick = function () {
        var eff = btn.getAttribute('data-effect'), latest = loadData();
        latest.site.theme.effect = eff;
        var matchColors = document.getElementById('drawer-fx-colors') && document.getElementById('drawer-fx-colors').checked;
        var meta = AMBIENT_THEMES.find(function (x) { return x.id === eff; });
        if (matchColors && meta && meta.palette) {
          latest.site.theme = Object.assign({}, latest.site.theme, meta.palette, { preset: eff, effect: eff });
          latest.site.accentBlue = meta.palette.accentBlue;
          latest.site.accentYellow = meta.palette.accentYellow;
        }
        saveData(latest, true); applyTheme(latest); populateCustomizeDrawer();
        showToast(eff === 'none' ? 'ambient effect off' : 'theme: ' + (meta ? meta.label : eff) + ' ✨');
      };
    });
    drawer.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.onclick = function () {
        var key = btn.getAttribute('data-preset'), p = THEME_PRESETS[key], latest = loadData();
        latest.site.theme = Object.assign({}, latest.site.theme, p, { preset: key });
        latest.site.accentBlue = p.accentBlue; latest.site.accentYellow = p.accentYellow;
        saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast('theme: ' + p.name + ' ✓');
      };
    });
    drawer.querySelectorAll('[data-cpreset]').forEach(function (btn) {
      btn.onclick = function () {
        var ci = Number(btn.getAttribute('data-cpreset')), latest = loadData();
        var cp = (latest.site.customPresets || [])[ci];
        if (!cp) return;
        var key = 'cp-' + (cp.id || ci);
        latest.site.theme = Object.assign({}, latest.site.theme, {
          bg: cp.bg, surface: cp.surface, ink: cp.ink, muted: cp.muted,
          accentBlue: cp.accentBlue, accentYellow: cp.accentYellow, preset: key
        });
        latest.site.accentBlue = cp.accentBlue; latest.site.accentYellow = cp.accentYellow;
        saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast('preset: ' + cp.name + ' ✓');
      };
    });
    drawer.querySelectorAll('[data-cpreset-del]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        var ci = Number(btn.getAttribute('data-cpreset-del')), latest = loadData();
        if (!Array.isArray(latest.site.customPresets)) return;
        latest.site.customPresets.splice(ci, 1);
        saveData(latest, true); populateCustomizeDrawer(); showToast('preset removed');
      };
    });
    var savePresetBtn = document.getElementById('drawer-save-preset');
    if (savePresetBtn) savePresetBtn.onclick = function () {
      var nameInput = document.getElementById('drawer-preset-name');
      var name = (nameInput && nameInput.value.trim()) || ('custom ' + ((loadData().site.customPresets || []).length + 1));
      var latest = loadData(), th = latest.site.theme || {};
      var id = String(Date.now());
      latest.site.customPresets = Array.isArray(latest.site.customPresets) ? latest.site.customPresets : [];
      latest.site.customPresets.push({
        id: id,
        name: name,
        bg: th.bg || '#f3f3f1',
        surface: th.surface || '#ffffff',
        ink: th.ink || '#111111',
        muted: th.muted || '#6b6b6b',
        accentBlue: th.accentBlue || latest.site.accentBlue || '#2b7bf4',
        accentYellow: th.accentYellow || latest.site.accentYellow || '#ffe266'
      });
      latest.site.theme.preset = 'cp-' + id;
      saveData(latest, true); populateCustomizeDrawer(); showToast('saved preset: ' + name + ' ✓');
    };
    drawer.querySelectorAll('[data-qaccent]').forEach(function (btn) {
      btn.onclick = function () {
        var col = btn.getAttribute('data-qaccent'), latest = loadData();
        latest.site.theme.accentBlue = col; latest.site.accentBlue = col; latest.site.theme.preset = 'custom';
        saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast('accent color updated ✓');
      };
    });
    drawer.querySelectorAll('[data-qbg]').forEach(function (btn) {
      btn.onclick = function () {
        var col = btn.getAttribute('data-qbg'), latest = loadData();
        latest.site.theme.bg = col; latest.site.theme.preset = 'custom';
        if (col === '#111318') { latest.site.theme.surface = '#1b1f27'; latest.site.theme.ink = '#f4f4f6'; latest.site.theme.muted = '#a1a7b5'; }
        else { latest.site.theme.surface = '#ffffff'; latest.site.theme.ink = '#111111'; latest.site.theme.muted = '#6b6b6b'; }
        saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast('background color updated ✓');
      };
    });
    drawer.querySelectorAll('[data-tcolor]').forEach(function (inp) {
      inp.oninput = function () {
        var k = inp.getAttribute('data-tcolor'), latest = loadData();
        latest.site.theme[k] = inp.value; latest.site.theme.preset = 'custom';
        if (k === 'accentBlue') latest.site.accentBlue = inp.value;
        if (k === 'accentYellow') latest.site.accentYellow = inp.value;
        var hexBox = drawer.querySelector('[data-thex="' + k + '"]');
        if (hexBox) hexBox.value = inp.value;
        applyTheme(latest); saveData(latest, true);
      };
    });
    drawer.querySelectorAll('[data-thex]').forEach(function (inp) {
      inp.oninput = function () {
        var raw = inp.value.trim();
        if (raw && raw[0] !== '#') raw = '#' + raw;
        if (!/^#[0-9a-fA-F]{6}$/.test(raw)) return;
        var k = inp.getAttribute('data-thex'), latest = loadData();
        latest.site.theme[k] = raw; latest.site.theme.preset = 'custom';
        if (k === 'accentBlue') latest.site.accentBlue = raw;
        if (k === 'accentYellow') latest.site.accentYellow = raw;
        var picker = drawer.querySelector('[data-tcolor="' + k + '"]');
        if (picker) picker.value = raw;
        applyTheme(latest); saveData(latest, true);
      };
    });
    document.getElementById('drawer-gfont').onchange = function () {
      var val = this.value, latest = loadData();
      latest.site.theme.googleFont = val;
      if (val) loadGoogleFont(val);
      saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast(val ? 'font: ' + val + ' ✓' : 'using system font');
    };
    document.getElementById('drawer-gfont-apply').onclick = function () {
      var val = document.getElementById('drawer-gfont-custom').value.trim(), latest = loadData();
      latest.site.theme.googleFont = val;
      if (val) loadGoogleFont(val);
      saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast(val ? 'loaded google font: ' + val + ' ✓' : 'cleared google font');
    };
    drawer.querySelectorAll('[data-font]').forEach(function (btn) {
      btn.onclick = function () {
        var fk = btn.getAttribute('data-font'), latest = loadData();
        latest.site.theme.fontFamily = fk; latest.site.theme.googleFont = '';
        saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast('font updated ✓');
      };
    });
    document.getElementById('drawer-radius').oninput = function () {
      var val = Number(this.value), latest = loadData();
      document.getElementById('rad-val').textContent = val;
      latest.site.theme.radius = val; applyTheme(latest); saveData(latest, true);
    };
    document.getElementById('drawer-dots').onchange = function () {
      var latest = loadData(); latest.site.theme.dotGrid = this.checked; applyTheme(latest); saveData(latest);
    };
    document.getElementById('drawer-rainbow').onchange = function () {
      var latest = loadData(); latest.site.theme.rainbowFooter = this.checked;
      latest.site.theme.footerBg = Object.assign({}, latest.site.theme.footerBg || {}, { mode: this.checked ? (latest.site.theme.footerBg && latest.site.theme.footerBg.mode !== 'none' ? latest.site.theme.footerBg.mode : 'steps') : 'none' });
      applyTheme(latest); saveData(latest); renderChrome(); applyInlineEditAttributes();
    };
    document.getElementById('drawer-edit-footer-bg').onclick = function () {
      closeCustomizeDrawer(); openFooterBgInspector();
    };
    drawer.querySelectorAll('[data-wlayout]').forEach(function (btn) {
      btn.onclick = function () {
        var wl = btn.getAttribute('data-wlayout'), latest = loadData();
        latest.site.theme.workLayout = wl;
        saveData(latest, true); populateCustomizeDrawer(); rerenderCurrentPage();
        showToast('works layout: ' + wl + ' ✓');
      };
    });
    drawer.querySelectorAll('[data-bgwork]').forEach(function (chk) {
      chk.onchange = function () {
        var sk = chk.getAttribute('data-bgwork'), latest = loadData();
        latest.site.theme.bgWorks = latest.site.theme.bgWorks || {};
        latest.site.theme.bgWorks[sk] = chk.checked;
        saveData(latest); rerenderCurrentPage(); populateCustomizeDrawer();
        showToast((chk.checked ? 'added' : 'removed') + ' scrolling works behind ' + sk);
      };
    });
    drawer.querySelectorAll('[data-panim]').forEach(function (btn) {
      btn.onclick = function () {
        var latest = loadData(); latest.site.theme.pageAnim = btn.getAttribute('data-panim');
        saveData(latest, true); populateCustomizeDrawer();
        var anim = latest.site.theme.pageAnim;
        document.querySelectorAll('.project-entry, .about-grid, .finder-window, .custom-block').forEach(function (el) {
          el.classList.remove('ds-reveal', 'in-view', 'anim-none', 'anim-slide-up', 'anim-fade-in', 'anim-zoom-in');
          if (anim !== 'none') { void el.offsetWidth; el.classList.add('ds-reveal', 'in-view', 'anim-' + anim); }
        });
        showToast('animation: ' + anim + ' ✓');
      };
    });
    drawer.querySelectorAll('[data-aspeed]').forEach(function (btn) {
      btn.onclick = function () {
        var latest = loadData(); latest.site.theme.animSpeed = btn.getAttribute('data-aspeed');
        saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast('speed: ' + latest.site.theme.animSpeed);
      };
    });
    document.getElementById('dr-replay-anim').onclick = function () {
      var latest = loadData(), anim = (latest.site.theme && latest.site.theme.pageAnim) || 'slide-up';
      if (anim === 'none') { showToast('pick slide up, fade in or zoom in first'); return; }
      document.querySelectorAll('.project-entry, .about-grid, .finder-window, .custom-block').forEach(function (el) {
        el.classList.remove('ds-reveal', 'in-view', 'anim-slide-up', 'anim-fade-in', 'anim-zoom-in');
        void el.offsetWidth;
        el.classList.add('ds-reveal', 'in-view', 'anim-' + anim);
      });
    };
    document.getElementById('dr-add-photo').onclick = function () {
      pickAndCompressImage(function (dataUrl, name) {
        var latest = loadData();
        latest.desktopItems = latest.desktopItems || [];
        latest.desktopItems.push({
          id: 'desk-' + Date.now(), type: 'window', title: name || 'photo.jpg', image: dataUrl,
          link: '', x: 34 + Math.round(Math.random() * 18), y: 14 + Math.round(Math.random() * 34),
          rotate: Math.round((Math.random() * 8 - 4) * 2) / 2, width: 205, anim: 'float'
        });
        if (saveData(latest)) { rerenderCurrentPage(); showToast('photo added to cover ✓'); }
      });
    };
    document.getElementById('dr-add-work').onclick = function () { quickAddWork(); };
    document.getElementById('dr-add-toc').onclick = function () { quickAddTocChapter(); };
    document.getElementById('dr-add-video').onclick = function () { quickAddCustomBlock('video'); };
    document.getElementById('dr-add-shape').onclick = function () { quickAddCustomBlock('shape'); };
    document.getElementById('drawer-ht-size').oninput = function () {
      var val = parseFloat(this.value) || 4.4;
      document.getElementById('ht-size-val').textContent = val + 'rem';
      var h1 = document.querySelector('.hero-title');
      if (h1) h1.style.fontSize = val + 'rem';
    };
    document.getElementById('drawer-ht-size').onchange = function () {
      var latest = loadData(); latest.site.theme.heroTitleSize = parseFloat(this.value) || 4.4;
      saveData(latest, true); showToast('title size saved ✓');
    };
    drawer.querySelectorAll('[data-halign]').forEach(function (btn) {
      btn.onclick = function () {
        var al = btn.getAttribute('data-halign'), latest = loadData();
        latest.site.theme.heroAlign = al;
        saveData(latest); rerenderCurrentPage(); populateCustomizeDrawer();
        showToast('title aligned ' + al + ' ✓');
      };
    });
    var htCol = document.getElementById('drawer-ht-col'), htHex = document.getElementById('drawer-ht-hex');
    if (htCol && htHex) {
      htCol.oninput = function () {
        htHex.value = htCol.value;
        var h1 = document.querySelector('.hero-title'); if (h1) h1.style.color = htCol.value;
      };
      htCol.onchange = function () {
        var latest = loadData(); latest.site.theme.heroTitleColor = htCol.value; saveData(latest, true);
      };
      htHex.oninput = function () {
        var v = htHex.value.trim(); if (v && v[0] !== '#') v = '#' + v;
        if (!/^#[0-9a-fA-F]{6}$/.test(v)) return;
        htCol.value = v;
        var h1 = document.querySelector('.hero-title'); if (h1) h1.style.color = v;
        var latest = loadData(); latest.site.theme.heroTitleColor = v; saveData(latest, true);
      };
    }
    document.getElementById('dr-reset-hero-pos').onclick = function () {
      var latest = loadData();
      latest.site.heroOffset = { x: 0, y: 0 };
      latest.site.heroOffsets = {};
      latest.site.heroHidden = {};
      saveData(latest); rerenderCurrentPage(); showToast('all hero items centered & restored ✓');
    };
    document.getElementById('dr-add-block').onclick = function () { quickAddCustomBlock('heading'); };
  }

  function openCustomizeDrawer() {
    ensureCustomizeDrawer(); populateCustomizeDrawer();
    document.getElementById('ds-customize-drawer').classList.add('open');
  }
  function closeCustomizeDrawer() {
    var d = document.getElementById('ds-customize-drawer');
    if (d) d.classList.remove('open');
  }

  /* ---------- Shape & Video Helpers ---------- */
  function renderShapeSvg(item) {
    var shape = item.shape || 'circle';
    var fill = item.color || '#2b7bf4';
    var stroke = item.stroke || 'transparent';
    var sw = Number(item.strokeWidth || 0);
    var size = Math.max(60, Math.min(360, Number(item.size || 140)));
    var opacity = item.opacity != null ? Number(item.opacity) : 0.92;
    var text = item.text || '';
    var textColor = item.textColor || '#ffffff';
    var inner = '';
    if (shape === 'square') inner = '<rect x="10" y="10" width="180" height="180" rx="28" fill="' + escapeHtml(fill) + '" stroke="' + escapeHtml(stroke) + '" stroke-width="' + sw + '"/>';
    else if (shape === 'pill') inner = '<rect x="8" y="48" width="184" height="104" rx="52" fill="' + escapeHtml(fill) + '" stroke="' + escapeHtml(stroke) + '" stroke-width="' + sw + '"/>';
    else if (shape === 'diamond') inner = '<polygon points="100,8 192,100 100,192 8,100" fill="' + escapeHtml(fill) + '" stroke="' + escapeHtml(stroke) + '" stroke-width="' + sw + '"/>';
    else if (shape === 'triangle') inner = '<polygon points="100,14 190,182 10,182" fill="' + escapeHtml(fill) + '" stroke="' + escapeHtml(stroke) + '" stroke-width="' + sw + '"/>';
    else if (shape === 'star') inner = '<polygon points="100,8 124,68 190,74 140,118 155,184 100,149 45,184 60,118 10,74 76,68" fill="' + escapeHtml(fill) + '" stroke="' + escapeHtml(stroke) + '" stroke-width="' + sw + '"/>';
    else if (shape === 'blob') inner = '<path d="M106,18 C148,14 186,44 186,88 C186,136 164,182 112,184 C62,186 14,154 16,104 C18,52 62,22 106,18 Z" fill="' + escapeHtml(fill) + '" stroke="' + escapeHtml(stroke) + '" stroke-width="' + sw + '"/>';
    else inner = '<circle cx="100" cy="100" r="88" fill="' + escapeHtml(fill) + '" stroke="' + escapeHtml(stroke) + '" stroke-width="' + sw + '"/>';
    var labelSvg = text ? '<text x="100" y="106" text-anchor="middle" font-family="Inter,sans-serif" font-size="22" font-weight="700" fill="' + escapeHtml(textColor) + '">' + escapeHtml(text) + '</text>' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="' + size + '" height="' + size + '" style="opacity:' + opacity + ';display:block;overflow:visible;">' + inner + labelSvg + '</svg>';
  }

  function toVideoEmbedHtml(rawUrl) {
    var url = String(rawUrl || '').trim();
    if (!url) {
      return '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;padding:16px;text-align:center;">click ✎ to paste a youtube, vimeo, or .mp4 video link</div>';
    }
    var ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
      return '<iframe src="https://www.youtube.com/embed/' + ytMatch[1] + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    }
    var vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      return '<iframe src="https://player.vimeo.com/video/' + vimeoMatch[1] + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    }
    return '<video src="' + escapeHtml(url) + '" controls playsinline style="object-fit:contain;"></video>';
  }

  var SHAPE_TYPES = ['circle', 'square', 'pill', 'diamond', 'triangle', 'star', 'blob'];

  function alignButtonsHtml(hiddenId, current, label) {
    var cur = current || 'left';
    var opts = [{ v: 'left', l: '← left' }, { v: 'center', l: '≡ center' }, { v: 'right', l: '→ right' }];
    return '<div class="field"><label>' + escapeHtml(label || 'alignment') + '</label>' +
      '<div class="align-picker-row">' +
      opts.map(function (o) {
        return '<button type="button" class="align-opt-btn ' + (cur === o.v ? 'active' : '') + '" data-align-for="' + escapeHtml(hiddenId) + '" data-align-val="' + o.v + '">' + o.l + '</button>';
      }).join('') +
      '</div><input type="hidden" id="' + escapeHtml(hiddenId) + '" value="' + escapeHtml(cur) + '" /></div>';
  }
  function bindAlignButtons(scope) {
    scope.querySelectorAll('[data-align-for]').forEach(function (btn) {
      btn.onclick = function () {
        var tid = btn.getAttribute('data-align-for'), val = btn.getAttribute('data-align-val');
        var input = document.getElementById(tid);
        if (input) input.value = val;
        scope.querySelectorAll('[data-align-for="' + tid + '"]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
      };
    });
  }
  function applyElementAligns(data) {
    var aligns = (data && data.site && data.site.theme && data.site.theme.elAligns) || {};
    document.querySelectorAll('[data-edit]').forEach(function (el) {
      var p = el.getAttribute('data-edit');
      if (p && aligns[p]) el.style.textAlign = aligns[p];
    });
  }

  function openBlockInspector(idx) {
    var existing = document.getElementById('ds-inspector-modal');
    if (existing) existing.remove();
    var data = loadData(), b = data.customBlocks[idx];
    if (!b) return;
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    var bodyFields = '';
    if (b.type === 'video') {
      bodyFields =
        '<div class="field"><label>window title</label><input id="bi-title" value="' + escapeHtml(b.title || 'showreel.mp4') + '" /></div>' +
        '<div class="field"><label>youtube, vimeo, or direct .mp4 url</label><input id="bi-video" value="' + escapeHtml(b.videoUrl || '') + '" placeholder="https://www.youtube.com/watch?v=..." /></div>' +
        '<div class="field"><label>caption (optional)</label><input id="bi-body" value="' + escapeHtml(b.body || '') + '" /></div>';
    } else if (b.type === 'shape') {
      var shapeBtns = SHAPE_TYPES.map(function (st) {
        return '<button type="button" class="shape-opt-btn ' + ((b.shape || 'circle') === st ? 'active' : '') + '" data-bshape="' + st + '">' + st + '</button>';
      }).join('');
      bodyFields =
        '<div class="field"><label>shape</label><div class="shape-picker-grid">' + shapeBtns + '</div><input type="hidden" id="bi-shape" value="' + escapeHtml(b.shape || 'circle') + '" /></div>' +
        '<div class="admin-grid-2">' +
        '  <div class="field"><label>fill color</label><input type="color" id="bi-color" value="' + escapeHtml(b.color || '#2b7bf4') + '" style="height:40px;padding:4px;" /></div>' +
        '  <div class="field"><label>border color</label><input type="color" id="bi-stroke" value="' + escapeHtml(b.stroke || '#111111') + '" style="height:40px;padding:4px;" /></div>' +
        '  <div class="field"><label>border width (0–12)</label><input type="number" id="bi-sw" min="0" max="12" value="' + escapeHtml(b.strokeWidth || 0) + '" /></div>' +
        '  <div class="field"><label>size (px)</label><input type="number" id="bi-size" min="60" max="360" value="' + escapeHtml(b.size || 180) + '" /></div>' +
        '</div>' +
        '<div class="admin-grid-2">' +
        '  <div class="field"><label>text inside (optional)</label><input id="bi-text" value="' + escapeHtml(b.text || '') + '" /></div>' +
        '  <div class="field"><label>text color</label><input type="color" id="bi-tcolor" value="' + escapeHtml(b.textColor || '#ffffff') + '" style="height:40px;padding:4px;" /></div>' +
        '</div>';
    } else if (b.type === 'button') {
      bodyFields =
        '<div class="field"><label>button text</label><input id="bi-label" value="' + escapeHtml(b.label || 'click me') + '" /></div>' +
        '<div class="field"><label>link url</label><input id="bi-url" value="' + escapeHtml(b.url || 'contact.html') + '" /></div>';
    } else {
      bodyFields =
        '<div class="field"><label>title</label><input id="bi-title" value="' + escapeHtml(b.title || '') + '" /></div>' +
        '<div class="field"><label>text</label><textarea id="bi-body">' + escapeHtml(b.body || '') + '</textarea></div>' +
        '<div class="admin-grid-2">' +
        '  <div class="field"><label>text color (hex)</label><div class="color-chip-hex-row"><input type="color" id="bi-text-color" value="' + escapeHtml(b.textColor || '#111111') + '" style="width:36px;height:36px;padding:2px;" /><input type="text" class="color-hex-input" id="bi-text-hex" value="' + escapeHtml(b.textColor || '#111111') + '" maxlength="7" /></div></div>' +
        '  <div class="field"><label>box color (hex)</label><div class="color-chip-hex-row"><input type="color" id="bi-bg-color" value="' + escapeHtml(b.bgColor || (b.type === 'quote' ? '#ffe266' : '#ffffff')) + '" style="width:36px;height:36px;padding:2px;" /><input type="text" class="color-hex-input" id="bi-bg-hex" value="' + escapeHtml(b.bgColor || (b.type === 'quote' ? '#ffe266' : '#ffffff')) + '" maxlength="7" /></div></div>' +
        '  <div class="field"><label>reset drag position</label><button type="button" class="pill-btn secondary small" id="bi-reset-pos" style="width:100%;">center / reset</button></div>' +
        '</div>' +
        alignButtonsHtml('bi-align', b.align || 'left', 'text alignment');
    }

    modal.innerHTML =
      '<div class="mac-window inspector-window">' +
      '  <div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="bi-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">edit-' + escapeHtml(b.type) + '.app</div><div></div></div>' +
      '  <form class="form-body" id="bi-form">' + bodyFields +
      animSelectHtml('bi-anim', b.anim) +
      '    <div style="display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '      <div style="display:flex;gap:6px;"><button type="submit" class="pill-btn primary small">save</button><button type="button" class="pill-btn secondary small" id="bi-dup">⧉ duplicate</button></div>' +
      '      <button type="button" class="pill-btn danger small" id="bi-del">delete</button>' +
      '    </div>' +
      '  </form></div>';
    document.body.appendChild(modal);
    bindAlignButtons(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('bi-close').onclick = function () { modal.remove(); };
    var resetPosBtn = document.getElementById('bi-reset-pos');
    if (resetPosBtn) resetPosBtn.onclick = function () {
      var latest = loadData();
      latest.customBlocks[idx].offsetX = 0; latest.customBlocks[idx].offsetY = 0;
      saveData(latest); modal.remove(); rerenderCurrentPage(); showToast('block position reset ✓');
    };
    [['bi-text-color', 'bi-text-hex'], ['bi-bg-color', 'bi-bg-hex']].forEach(function (pair) {
      var pEl = document.getElementById(pair[0]), hEl = document.getElementById(pair[1]);
      if (!pEl || !hEl) return;
      pEl.oninput = function () { hEl.value = pEl.value; };
      hEl.oninput = function () {
        var v = hEl.value.trim(); if (v && v[0] !== '#') v = '#' + v;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) pEl.value = v;
      };
    });
    modal.querySelectorAll('[data-bshape]').forEach(function (sb) {
      sb.onclick = function () {
        modal.querySelectorAll('[data-bshape]').forEach(function (x) { x.classList.remove('active'); });
        sb.classList.add('active');
        document.getElementById('bi-shape').value = sb.getAttribute('data-bshape');
      };
    });
    document.getElementById('bi-dup').onclick = function () {
      var latest = loadData(); duplicateInArray(latest.customBlocks, idx);
      saveData(latest); modal.remove(); rerenderCurrentPage(); showToast('block duplicated ⧉');
    };
    document.getElementById('bi-del').onclick = function () {
      var latest = loadData(); latest.customBlocks.splice(idx, 1);
      saveData(latest); modal.remove(); rerenderCurrentPage(); showToast('block deleted');
    };
    document.getElementById('bi-form').onsubmit = function (e) {
      e.preventDefault();
      var latest = loadData(), target = latest.customBlocks[idx];
      if (target.type === 'video') {
        target.title = document.getElementById('bi-title').value;
        target.videoUrl = document.getElementById('bi-video').value.trim();
        target.body = document.getElementById('bi-body').value;
      } else if (target.type === 'shape') {
        target.shape = document.getElementById('bi-shape').value;
        target.color = document.getElementById('bi-color').value;
        target.stroke = document.getElementById('bi-stroke').value;
        target.strokeWidth = Number(document.getElementById('bi-sw').value) || 0;
        target.size = Number(document.getElementById('bi-size').value) || 180;
        target.text = document.getElementById('bi-text').value;
        target.textColor = document.getElementById('bi-tcolor').value;
      } else if (target.type === 'button') {
        target.label = document.getElementById('bi-label').value;
        target.url = document.getElementById('bi-url').value;
      } else {
        target.title = document.getElementById('bi-title').value;
        target.body = document.getElementById('bi-body').value;
        target.textColor = document.getElementById('bi-text-color').value;
        target.bgColor = document.getElementById('bi-bg-color').value;
        target.align = document.getElementById('bi-align').value;
      }
      target.anim = document.getElementById('bi-anim').value;
      saveData(latest); modal.remove(); rerenderCurrentPage();
    };
  }

  /* ---------- Quick Element Inspector Modal (for Cover Desktop Cards) ---------- */
  function openDesktopInspector(idx) {
    var existing = document.getElementById('ds-inspector-modal');
    if (existing) existing.remove();
    var data = loadData(), item = data.desktopItems[idx];
    if (!item) return;

    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window">' +
      '  <div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="insp-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">edit-element.app</div><div></div></div>' +
      '  <form class="form-body" id="insp-form">' +
      '    <div style="font-weight:700;font-size:16px;">edit cover card (' + escapeHtml(item.type) + ')</div>' +
      '    <div class="field"><label>title / label</label><input id="insp-title" value="' + escapeHtml(item.title || '') + '" /></div>' +
      (item.type === 'sticker' ? '<div class="admin-grid-2"><div class="field"><label>subtitle</label><input id="insp-sub" value="' + escapeHtml(item.subtitle || '') + '" /></div><div class="field"><label>name</label><input id="insp-name" value="' + escapeHtml(item.name || '') + '" /></div></div>' : '') +
      (item.type === 'swatch' ? '<div class="admin-grid-2"><div class="field"><label>subtitle</label><input id="insp-sub" value="' + escapeHtml(item.subtitle || '') + '" /></div><div class="field"><label>swatch color</label><input id="insp-color" type="color" value="' + escapeHtml(item.color || '#2b7bf4') + '" style="height:40px;padding:4px;" /></div></div>' : '') +
      (item.type === 'shape'
        ? '<div class="field"><label>shape</label><div class="shape-picker-grid">' + SHAPE_TYPES.map(function (st) { return '<button type="button" class="shape-opt-btn ' + ((item.shape || 'circle') === st ? 'active' : '') + '" data-dshape="' + st + '">' + st + '</button>'; }).join('') + '</div><input type="hidden" id="insp-shape" value="' + escapeHtml(item.shape || 'circle') + '" /></div>' +
          '<div class="admin-grid-2"><div class="field"><label>fill color</label><input id="insp-color" type="color" value="' + escapeHtml(item.color || '#2b7bf4') + '" style="height:40px;padding:4px;" /></div><div class="field"><label>size (px)</label><input id="insp-size" type="number" min="60" max="280" value="' + escapeHtml(item.size || 120) + '" /></div></div>' +
          '<div class="field"><label>text inside (optional)</label><input id="insp-text" value="' + escapeHtml(item.text || '') + '" /></div>'
        : '') +
      '    <div class="admin-grid-2">' +
      '      <div class="field"><label>click destination link</label><input id="insp-link" value="' + escapeHtml(item.link || '') + '" placeholder="about.html" /></div>' +
      '      <div class="field"><label>tilt rotation (deg)</label><input id="insp-rot" type="number" step="0.5" value="' + escapeHtml(item.rotate || 0) + '" /></div>' +
      '    </div>' +
      '    <div class="field"><label>align on cover canvas</label><div class="align-picker-row">' +
      '      <button type="button" class="align-opt-btn" data-snap="left">⇤ left</button>' +
      '      <button type="button" class="align-opt-btn" data-snap="hcenter">↔ center</button>' +
      '      <button type="button" class="align-opt-btn" data-snap="right">⇥ right</button>' +
      '      <button type="button" class="align-opt-btn" data-snap="top">⤒ top</button>' +
      '      <button type="button" class="align-opt-btn" data-snap="vcenter">↕ middle</button>' +
      '      <button type="button" class="align-opt-btn" data-snap="bottom">⤓ bottom</button>' +
      '    </div></div>' +
      animSelectHtml('insp-anim', item.anim) +
      (item.type === 'window' ? '<div><button type="button" class="pill-btn secondary small" id="insp-img">upload new image</button></div>' : '') +
      '    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '      <div style="display:flex;gap:6px;"><button type="submit" class="pill-btn primary small">save</button><button type="button" class="pill-btn secondary small" id="insp-dup">⧉ duplicate</button></div>' +
      '      <button type="button" class="pill-btn danger small" id="insp-del">delete</button>' +
      '    </div>' +
      '  </form></div>';
    document.body.appendChild(modal);
    modal.querySelectorAll('[data-snap]').forEach(function (sb) {
      sb.onclick = function () {
        var latest = loadData(), t = latest.desktopItems[idx], act = sb.getAttribute('data-snap');
        if (!t) return;
        if (act === 'left') t.x = 3;
        else if (act === 'hcenter') t.x = 42;
        else if (act === 'right') t.x = 76;
        else if (act === 'top') t.y = 6;
        else if (act === 'vcenter') t.y = 36;
        else if (act === 'bottom') t.y = 64;
        saveData(latest); rerenderCurrentPage(); showToast('snapped ' + act + ' ✓');
      };
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('insp-close').onclick = function () { modal.remove(); };
    modal.querySelectorAll('[data-dshape]').forEach(function (sb) {
      sb.onclick = function () {
        modal.querySelectorAll('[data-dshape]').forEach(function (x) { x.classList.remove('active'); });
        sb.classList.add('active');
        document.getElementById('insp-shape').value = sb.getAttribute('data-dshape');
      };
    });
    var imgBtn = document.getElementById('insp-img');
    if (imgBtn) imgBtn.onclick = function () {
      pickAndCompressImage(function (dataUrl, name) {
        var latest = loadData();
        latest.desktopItems[idx].image = dataUrl;
        if (name) latest.desktopItems[idx].title = name;
        saveData(latest); modal.remove(); rerenderCurrentPage();
      });
    };
    document.getElementById('insp-dup').onclick = function () {
      var latest = loadData();
      duplicateInArray(latest.desktopItems, idx, function (copy) {
        copy.x = Math.min(82, (copy.x || 20) + 4); copy.y = Math.min(80, (copy.y || 20) + 4);
      });
      saveData(latest); modal.remove(); rerenderCurrentPage(); showToast('card duplicated ⧉');
    };
    document.getElementById('insp-del').onclick = function () {
      var latest = loadData(); latest.desktopItems.splice(idx, 1);
      saveData(latest); modal.remove(); rerenderCurrentPage(); showToast('card deleted');
    };
    document.getElementById('insp-form').onsubmit = function (e) {
      e.preventDefault();
      var latest = loadData(), target = latest.desktopItems[idx];
      target.title = document.getElementById('insp-title').value;
      target.link = document.getElementById('insp-link').value;
      target.rotate = Number(document.getElementById('insp-rot').value) || 0;
      if (target.type === 'sticker') { target.subtitle = document.getElementById('insp-sub').value; target.name = document.getElementById('insp-name').value; }
      if (target.type === 'swatch') { target.subtitle = document.getElementById('insp-sub').value; target.color = document.getElementById('insp-color').value; }
      if (target.type === 'shape') { target.shape = document.getElementById('insp-shape').value; target.color = document.getElementById('insp-color').value; target.size = Number(document.getElementById('insp-size').value) || 120; target.text = document.getElementById('insp-text').value; }
      target.anim = document.getElementById('insp-anim').value;
      saveData(latest); modal.remove(); rerenderCurrentPage();
    };
  }

  /* ---------- Quick Add Helpers ---------- */
  function quickAddDesktopItem(type) {
    var data = loadData();
    data.desktopItems = data.desktopItems || [];
    var base = { id: 'desk-' + Date.now(), type: type, x: 38 + Math.round(Math.random() * 14), y: 20 + Math.round(Math.random() * 22), rotate: Math.round((Math.random() * 8 - 4) * 2) / 2, link: 'work.html' };
    if (type === 'window') Object.assign(base, { title: 'new-image.png', image: makePlaceholderSvg('new card'), width: 205 });
    else if (type === 'folder') Object.assign(base, { title: 'new folder', link: 'contents.html' });
    else if (type === 'sticker') Object.assign(base, { title: 'HELLO', subtitle: 'note', name: 'new :)', link: 'about.html' });
    else if (type === 'swatch') Object.assign(base, { title: 'swatch', subtitle: 'new color', color: data.site.accentBlue || '#2b7bf4', link: 'contents.html' });
    else if (type === 'shape') Object.assign(base, { title: 'shape', shape: 'star', color: data.site.accentYellow || '#ffe266', stroke: '#111111', strokeWidth: 4, size: 120, text: '', textColor: '#111111', link: '' });
    data.desktopItems.push(base);
    saveData(data); rerenderCurrentPage(); showToast('added ' + type + ' — drag or click ✎ to edit');
  }

  function quickAddTocChapter() {
    var data = loadData();
    data.contents.items = data.contents.items || [];
    var num = String(data.contents.items.length + 1).padStart(2, '0');
    data.contents.items.push({ id: 'toc-' + Date.now(), num: num, title: 'new work', category: 'category', year: String(new Date().getFullYear()), summary: 'click to edit summary', link: 'work.html' });
    saveData(data); rerenderCurrentPage(); showToast('item added ✓');
  }

  function quickAddVideoWork() {
    var data = loadData();
    data.projects = data.projects || [];
    var n = data.projects.length + 1;
    data.projects.unshift({
      id: 'proj-' + Date.now(), slug: 'video-work-' + n, name: 'video showreel', filename: 'showreel-' + n + '.mp4',
      tagline: 'click here to type your video title', summary: 'paste a youtube, vimeo, or direct .mp4 link using the ✎ button.',
      tags: ['video', 'motion', String(new Date().getFullYear())], year: String(new Date().getFullYear()),
      client: 'personal reel', role: 'motion & editing',
      cover: makePlaceholderSvg('video work ' + n), videoUrl: '', gallery: [],
      story: { brief: 'describe the video concept.', made: 'list motion/editing/AI tools used.', outcome: 'share duration, reach or feedback.' }
    });
    saveData(data); rerenderCurrentPage(); openWorkVideoInspector(0);
  }

  function openWorkVideoInspector(idx) {
    var existing = document.getElementById('ds-inspector-modal');
    if (existing) existing.remove();
    var data = loadData(), p = (data.projects || [])[idx];
    if (!p) return;
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="wv-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">work-video.app</div><div></div></div>' +
      '<form class="form-body" id="wv-form">' +
      '  <div style="font-weight:700;font-size:15px;">edit video &amp; alignment for "' + escapeHtml(p.name) + '"</div>' +
      '  <div class="field"><label>youtube, vimeo, or direct .mp4 / .webm url</label><input id="wv-url" value="' + escapeHtml(p.videoUrl || '') + '" placeholder="https://www.youtube.com/watch?v=..." /></div>' +
      '  <div class="field"><label>window filename</label><input id="wv-file" value="' + escapeHtml(p.filename || (p.slug + '.mp4')) + '" /></div>' +
      alignButtonsHtml('wv-align', p.align || 'left', 'card alignment') +
      '  <div style="display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <button type="submit" class="pill-btn primary small">save changes</button>' +
      (p.videoUrl ? '<button type="button" class="pill-btn danger small" id="wv-clear">remove video</button>' : '') +
      '  </div>' +
      '</form></div>';
    document.body.appendChild(modal);
    bindAlignButtons(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('wv-close').onclick = function () { modal.remove(); };
    var clr = document.getElementById('wv-clear');
    if (clr) clr.onclick = function () {
      var d = loadData(); d.projects[idx].videoUrl = '';
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('video removed — showing cover image');
    };
    document.getElementById('wv-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData();
      d.projects[idx].videoUrl = document.getElementById('wv-url').value.trim();
      d.projects[idx].filename = document.getElementById('wv-file').value.trim() || d.projects[idx].filename;
      d.projects[idx].align = document.getElementById('wv-align').value;
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('work updated ✓');
    };
  }

  function quickAddWork() {
    var data = loadData();
    data.projects = data.projects || [];
    var n = data.projects.length + 1;
    data.projects.unshift({
      id: 'proj-' + Date.now(), slug: 'new-work-' + n, name: 'new work', filename: 'work-' + n + '.png',
      tagline: 'click here to type your headline', summary: 'click to write a short two-line summary.',
      tags: ['design', String(new Date().getFullYear())], year: String(new Date().getFullYear()),
      client: 'personal project', role: 'creator',
      cover: makePlaceholderSvg('new work ' + n), gallery: [],
      story: { brief: 'describe the idea.', made: 'describe what you made.', outcome: 'share the result.' }
    });
    saveData(data); rerenderCurrentPage(); showToast('new work added at top ✓');
  }

  function quickAddCustomBlock(type) {
    var data = loadData();
    data.customBlocks = data.customBlocks || [];
    var block = { id: 'cb-' + Date.now(), type: type, title: 'new section title', body: 'click this text in edit mode to write anything you want.', label: 'explore more →', url: 'contact.html', image: makePlaceholderSvg('custom image') };
    if (type === 'quote') block.body = '“a short memorable quote or highlight statement.”';
    if (type === 'callout') { block.title = 'highlight box'; block.body = 'use this card to showcase an announcement, achievement, or personal note.'; }
    if (type === 'video') { block.title = 'showreel.mp4'; block.videoUrl = ''; block.body = 'paste a youtube, vimeo, or .mp4 link using ✎'; }
    if (type === 'shape') { block.shape = 'star'; block.color = data.site.accentYellow || '#ffe266'; block.stroke = '#111111'; block.strokeWidth = 4; block.size = 180; block.text = 'new!'; block.textColor = '#111111'; }
    data.customBlocks.push(block);
    saveData(data); rerenderCurrentPage(); showToast('added ' + type + ' block ✓');
  }

  /* ---------- Bottom Floating Master Dock ---------- */
  function renderMasterDock() {
    var existing = document.getElementById('ds-master-dock');
    if (!isUnlocked() || currentPage() === 'admin') { if (existing) existing.remove(); return; }
    if (!existing) { existing = document.createElement('div'); existing.id = 'ds-master-dock'; existing.className = 'master-dock'; document.body.appendChild(existing); }
    var editOn = isLiveEditOn(), gh = loadGitHubConfig(), ghReady = Boolean(gh.owner && gh.repo && gh.token);
    var curData = loadData();
    var updTs = Date.parse(curData.updatedAt || '') || 0;
    var pubTs = Date.parse(curData.publishedAt || '') || 0;
    var hasUnsaved = updTs > pubTs;
    var saveBtnLabel = ghReady ? (hasUnsaved ? '● ↑ publish' : '↑ publish') : (hasUnsaved ? '● ↓ save data.js' : '↓ save');
    var saveTitle = hasUnsaved
      ? 'Local edits are ONLY in this browser! Save/publish data.js to GitHub so all other devices & browsers match.'
      : 'Export/publish data.js to GitHub Pages';
    existing.innerHTML =
      '<span class="dock-badge">● master</span>' +
      '<button type="button" class="dock-btn ' + (editOn ? 'active' : '') + '" id="dock-toggle-edit">' + (editOn ? '✎ edit ON' : '✎ edit') + '</button>' +
      '<button type="button" class="dock-btn" id="dock-undo" title="Undo (Ctrl+Z)" ' + (undoStack.length ? '' : 'disabled') + '>↩</button>' +
      '<button type="button" class="dock-btn" id="dock-redo" title="Redo (Ctrl+Y)" ' + (redoStack.length ? '' : 'disabled') + '>↪</button>' +
      '<button type="button" class="dock-btn" id="dock-customize">🎨 theme</button>' +
      '<button type="button" class="dock-btn" id="dock-add-block">+ block</button>' +
      '<a class="dock-btn" href="admin.html">⊞ panel</a>' +
      (ghReady
        ? '<button type="button" class="dock-btn save ' + (hasUnsaved ? 'unsaved' : '') + '" id="dock-publish-gh" title="' + escapeHtml(saveTitle) + '">' + saveBtnLabel + '</button>'
        : '<button type="button" class="dock-btn save ' + (hasUnsaved ? 'unsaved' : '') + '" id="dock-export-js" title="' + escapeHtml(saveTitle) + '">' + saveBtnLabel + '</button>') +
      '<button type="button" class="dock-btn" id="dock-lock">🔒</button>';
    document.getElementById('dock-toggle-edit').onclick = function () { setLiveEdit(!isLiveEditOn()); };
    var undoBtn = document.getElementById('dock-undo');
    var redoBtn = document.getElementById('dock-redo');
    // Prevent mousedown from stealing focus before click completes on Undo/Redo!
    undoBtn.onmousedown = function (e) { e.preventDefault(); };
    redoBtn.onmousedown = function (e) { e.preventDefault(); };
    undoBtn.onclick = function () {
      if (document.activeElement && document.activeElement.isContentEditable) document.activeElement.blur();
      performUndo();
    };
    redoBtn.onclick = function () {
      if (document.activeElement && document.activeElement.isContentEditable) document.activeElement.blur();
      performRedo();
    };
    updateDockHistoryButtons();
    document.getElementById('dock-customize').onclick = function () {
      var d = document.getElementById('ds-customize-drawer');
      if (d && d.classList.contains('open')) closeCustomizeDrawer(); else openCustomizeDrawer();
    };
    document.getElementById('dock-add-block').onclick = function () { quickAddCustomBlock('callout'); };
    var pubBtn = document.getElementById('dock-publish-gh');
    if (pubBtn) pubBtn.onclick = async function () {
      pubBtn.textContent = '...';
      try {
        var latest = loadData();
        await publishToGitHub(latest, 'Publish updates from Master Dock');
        latest.publishedAt = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(latest));
        showToast('published to github — all devices update in ~30s ✓');
      } catch (err) { showToast(err.message); }
      finally { renderMasterDock(); }
    };
    var expBtn = document.getElementById('dock-export-js');
    if (expBtn) expBtn.onclick = async function () {
      var latest = loadData();
      await downloadDataJs(latest);
      showToast('upload data.js to GitHub so all browsers/devices match!');
    };
    document.getElementById('dock-lock').onclick = function () { lockSession(); };
  }

  /* ---------- Live Inline Editing Binding ---------- */
  function applyInlineEditAttributes() {
    var editing = isLiveEditOn();
    document.body.classList.toggle('edit-mode', editing);
    ensureRichTextBar();

    document.querySelectorAll('[data-edit]').forEach(function (el) {
      if (editing) {
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('spellcheck', 'false');
        if (!el.__dsBound) {
          el.__dsBound = true;
          // Always paste clean plain text so external HTML tags/styles never break fields
          el.addEventListener('paste', function (e) {
            e.preventDefault();
            var cd = e.clipboardData || window.clipboardData;
            var plain = cd ? cd.getData('text/plain') : '';
            plain = plain.replace(/\r?\n+/g, ' ').trim();
            if (document.queryCommandSupported && document.queryCommandSupported('insertText')) {
              document.execCommand('insertText', false, plain);
            } else {
              var sel = window.getSelection();
              if (sel && sel.rangeCount) {
                sel.deleteFromDocument();
                sel.getRangeAt(0).insertNode(document.createTextNode(plain));
                sel.collapseToEnd();
              }
            }
          });
          el.addEventListener('blur', function () {
            var path = el.getAttribute('data-edit'), data = loadData();
            var val;
            if (isRichTextField(path)) {
              var hasRichTags = /<(b|i|u|span|font|strong|em|mark)\b/i.test(el.innerHTML);
              val = hasRichTags ? sanitizeRichHtml(el.innerHTML) : el.textContent.trim();
            } else {
              val = el.textContent.replace(/\s+/g, ' ').trim();
            }
            setByPath(data, path, val);
            saveData(data);
          });
          el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && el.tagName !== 'P') { e.preventDefault(); el.blur(); } });
          el.addEventListener('click', function (e) { if (isLiveEditOn() && (el.tagName === 'A' || el.closest('a'))) e.preventDefault(); });
        }
      } else { el.removeAttribute('contenteditable'); }
    });

    document.querySelectorAll('[data-edit-img]').forEach(function (img) {
      var wrap = img.closest('.editable-img-wrap') || img.parentElement;
      if (editing && wrap) wrap.classList.add('editable-img-wrap');
      if (!img.__dsImgBound) {
        img.__dsImgBound = true;
        wrap.addEventListener('click', function (e) {
          if (!isLiveEditOn() || e.target.closest('.edit-chip-bar')) return;
          e.preventDefault(); e.stopPropagation();
          var path = img.getAttribute('data-edit-img');
          pickAndCompressImage(function (dataUrl) {
            var data = loadData(); setByPath(data, path, dataUrl);
            if (saveData(data)) { img.src = dataUrl; showToast('image updated ✓'); }
          });
        });
      }
    });
  }

  /* ---------- Floating Rich-Text Selection Toolbar ---------- */
  function ensureRichTextBar() {
    var bar = document.getElementById('ds-richtext-bar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'ds-richtext-bar';
    bar.className = 'ds-richtext-bar';
    bar.innerHTML =
      '<button type="button" class="rt-btn" data-rt="bold" title="Bold (Ctrl+B)"><strong>B</strong></button>' +
      '<button type="button" class="rt-btn" data-rt="italic" title="Italic (Ctrl+I)"><em>I</em></button>' +
      '<button type="button" class="rt-btn" data-rt="underline" title="Underline (Ctrl+U)"><u>U</u></button>' +
      '<span class="rt-sep"></span>' +
      '<button type="button" class="rt-btn" data-rt="size-down" title="Decrease font size">A-</button>' +
      '<button type="button" class="rt-btn" data-rt="size-up" title="Increase font size">A+</button>' +
      '<span class="rt-sep"></span>' +
      '<label class="rt-color-wrap" title="Text color"><span>A</span><input type="color" id="rt-fg" value="#2b7bf4" /></label>' +
      '<label class="rt-color-wrap" title="Highlight color"><span>HL</span><input type="color" id="rt-bg" value="#ffe266" /></label>' +
      '<span class="rt-sep"></span>' +
      '<button type="button" class="rt-btn" data-rt="justifyLeft" title="Align left">←</button>' +
      '<button type="button" class="rt-btn" data-rt="justifyCenter" title="Align center">≡</button>' +
      '<button type="button" class="rt-btn" data-rt="justifyRight" title="Align right">→</button>' +
      '<button type="button" class="rt-btn" data-rt="removeFormat" title="Clear formatting">Tx</button>';
    document.body.appendChild(bar);

    var savedRange = null;
    function saveRange() {
      var sel = window.getSelection();
      if (sel && sel.rangeCount > 0) savedRange = sel.getRangeAt(0).cloneRange();
    }
    function restoreRange() {
      if (!savedRange) return;
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(savedRange);
    }
    function activeEditEl() {
      var sel = window.getSelection();
      if (!sel || !sel.anchorNode) return null;
      var node = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
      return node ? node.closest('[data-edit]') : null;
    }
    function persistRichEl(el) {
      if (!el) return;
      var path = el.getAttribute('data-edit');
      if (!path) return;
      var data = loadData();
      var val = isRichTextField(path) ? sanitizeRichHtml(el.innerHTML) : el.textContent.replace(/\s+/g, ' ').trim();
      setByPath(data, path, val);
      saveData(data, true);
    }

    // Keep text selection alive when clicking toolbar buttons!
    bar.querySelectorAll('button').forEach(function (btn) {
      btn.onmousedown = function (e) { e.preventDefault(); saveRange(); };
      btn.onclick = function () {
        restoreRange();
        var cmd = btn.getAttribute('data-rt');
        var el = activeEditEl();
        if (cmd === 'size-up' || cmd === 'size-down') {
          var target = el || document.querySelector('.hero-title');
          if (target) {
            var curPx = parseFloat(window.getComputedStyle(target).fontSize) || 24;
            var nextPx = Math.max(12, Math.min(110, Math.round(curPx + (cmd === 'size-up' ? 4 : -4))));
            target.style.fontSize = nextPx + 'px';
            if (target.classList.contains('hero-title')) {
              var d = loadData();
              d.site.theme.heroTitleSize = +(nextPx / 16).toFixed(2);
              saveData(d, true);
            }
            showToast('size: ' + nextPx + 'px');
          }
        } else if (cmd === 'justifyLeft' || cmd === 'justifyCenter' || cmd === 'justifyRight') {
          var al = cmd.replace('justify', '').toLowerCase();
          if (el && el.classList.contains('hero-title')) {
            var hd = loadData(); hd.site.theme.heroAlign = al; saveData(hd, true);
            rerenderCurrentPage(); showToast('aligned ' + al + ' ✓');
          } else if (el) {
            el.style.textAlign = al;
            var ePath = el.getAttribute('data-edit');
            if (ePath) {
              var ed = loadData();
              ed.site.theme.elAligns = ed.site.theme.elAligns || {};
              ed.site.theme.elAligns[ePath] = al;
              saveData(ed, true);
            }
            showToast('aligned ' + al + ' ✓');
          }
        } else {
          try { document.execCommand(cmd, false, null); } catch (err) {}
          persistRichEl(el);
        }
        saveRange();
      };
    });

    var fg = document.getElementById('rt-fg');
    var bg = document.getElementById('rt-bg');
    fg.onmousedown = saveRange;
    bg.onmousedown = saveRange;
    fg.oninput = function () {
      restoreRange();
      try { document.execCommand('foreColor', false, fg.value); } catch (err) {}
      persistRichEl(activeEditEl());
    };
    bg.oninput = function () {
      restoreRange();
      try { document.execCommand('hiliteColor', false, bg.value); } catch (err) {
        try { document.execCommand('backColor', false, bg.value); } catch (err2) {}
      }
      persistRichEl(activeEditEl());
    };

    function updateBarPosition(forceForFocus) {
      if (!isLiveEditOn()) { bar.classList.remove('open'); return; }
      var sel = window.getSelection();
      var el = activeEditEl();
      if (!el && document.activeElement && document.activeElement.hasAttribute && document.activeElement.hasAttribute('data-edit')) {
        el = document.activeElement;
      }
      var hasSelection = sel && !sel.isCollapsed && sel.toString().trim().length > 0;
      if (!el) { bar.classList.remove('open'); return; }
      if (!hasSelection && !forceForFocus && document.activeElement !== el) { bar.classList.remove('open'); return; }
      var rect = hasSelection ? sel.getRangeAt(0).getBoundingClientRect() : el.getBoundingClientRect();
      if (!rect || (!rect.width && !rect.height)) { bar.classList.remove('open'); return; }
      if (hasSelection) saveRange();
      bar.classList.add('open');
      var top = Math.max(48, rect.top - bar.offsetHeight - 14);
      var left = Math.max(12, Math.min(window.innerWidth - bar.offsetWidth - 12, rect.left + rect.width / 2 - bar.offsetWidth / 2));
      bar.style.top = top + 'px';
      bar.style.left = left + 'px';
    }

    document.addEventListener('selectionchange', function () { updateBarPosition(false); });
    document.addEventListener('mouseup', function () { setTimeout(function () { updateBarPosition(false); }, 10); });
    document.addEventListener('keyup', function () { setTimeout(function () { updateBarPosition(false); }, 10); });
    document.addEventListener('focusin', function (e) {
      if (e.target && e.target.closest && e.target.closest('[data-edit]')) {
        setTimeout(function () { updateBarPosition(true); }, 20);
      }
    });
    document.addEventListener('mousedown', function (e) {
      if (!e.target.closest('#ds-richtext-bar') && !e.target.closest('[data-edit]')) {
        bar.classList.remove('open');
      }
    });
    return bar;
  }

  /* ---------- Shared HTML Helpers ---------- */
  function windowBar(title) {
    return '<div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">' + escapeHtml(title) + '</div><div></div></div>';
  }

  function chipBar(kind, idx, extraEdit) {
    var alignBtn = (kind === 'project' || kind === 'block')
      ? '<button type="button" class="chip-btn align-cycle" title="Cycle alignment (left / center / right)" data-chip="align" data-kind="' + kind + '" data-idx="' + idx + '">≡</button>'
      : '';
    return '<div class="edit-chip-bar">' +
      (extraEdit ? '<button type="button" class="chip-btn" title="Edit element" data-chip="edit" data-kind="' + kind + '" data-idx="' + idx + '">✎</button>' : '') +
      alignBtn +
      '<button type="button" class="chip-btn" title="Move up" data-chip="up" data-kind="' + kind + '" data-idx="' + idx + '">↑</button>' +
      '<button type="button" class="chip-btn" title="Move down" data-chip="down" data-kind="' + kind + '" data-idx="' + idx + '">↓</button>' +
      '<button type="button" class="chip-btn" title="Duplicate" data-chip="dup" data-kind="' + kind + '" data-idx="' + idx + '">⧉</button>' +
      '<button type="button" class="chip-btn del" title="Delete" data-chip="del" data-kind="' + kind + '" data-idx="' + idx + '">×</button>' +
      '</div>';
  }

  function projectEntryHtml(project, idx) {
    var tags = (project.tags || []).map(function (t) { return '<span class="tag-pill">' + escapeHtml(t) + '</span>'; }).join('');
    var mediaBody = project.videoUrl
      ? '<div class="mac-window">' + windowBar(project.filename || project.slug + '.mp4') + '<div class="video-frame-wrap">' + toVideoEmbedHtml(project.videoUrl) + '</div></div>'
      : '<a class="mac-window project-preview-window" href="project.html?slug=' + encodeURIComponent(project.slug) + '">' + windowBar(project.filename || project.slug + '.png') + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(project.cover) + '" alt="' + escapeHtml(project.name) + '" data-edit-img="projects.' + idx + '.cover" /></div></a>';
    return (
      '<article class="project-entry edit-host" data-align="' + escapeHtml(project.align || 'left') + '">' +
      chipBar('project', idx, true) +
      '  <div class="project-badge-row"><span class="speech-pill" data-edit="projects.' + idx + '.name">' + escapeHtml(project.name) + '</span><span class="waveform" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></span></div>' +
      '  <h3 data-edit="projects.' + idx + '.tagline">' + escapeHtml(project.tagline) + '</h3>' +
      '  <p data-edit="projects.' + idx + '.summary">' + escapeHtml(project.summary) + '</p>' +
      '  <div class="project-meta-row"><div class="tags-group">' + tags + '</div><a class="project-link" href="project.html?slug=' + encodeURIComponent(project.slug) + '">see the work →</a></div>' +
      mediaBody +
      '</article>'
    );
  }

  function customBlocksSectionHtml(data) {
    var blocks = data.customBlocks || [];
    var items = blocks.map(function (b, idx) {
      var inner = '';
      var styleParts = [];
      if (b.offsetX || b.offsetY) styleParts.push('transform:translate(' + (Number(b.offsetX) || 0) + 'px,' + (Number(b.offsetY) || 0) + 'px)');
      if (b.align) styleParts.push('text-align:' + escapeHtml(b.align));
      var blockStyle = styleParts.length ? ' style="' + styleParts.join(';') + ';"' : '';
      var colorStyle = (b.bgColor ? 'background:' + escapeHtml(b.bgColor) + ';' : '') + (b.textColor ? 'color:' + escapeHtml(b.textColor) + ';' : '');
      var innerStyle = colorStyle ? ' style="' + colorStyle + '"' : '';

      if (b.type === 'quote') {
        inner = '<div class="cb-quote"' + innerStyle + ' data-edit="customBlocks.' + idx + '.body">' + escapeHtml(b.body) + '</div>';
      } else if (b.type === 'image') {
        inner = '<div class="mac-window">' + windowBar(b.title || 'image.png') + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(b.image || makePlaceholderSvg('image')) + '" alt="" data-edit-img="customBlocks.' + idx + '.image" /></div></div>';
      } else if (b.type === 'video') {
        inner = '<div class="mac-window">' + windowBar(b.title || 'video.mp4') + '<div class="video-frame-wrap">' + toVideoEmbedHtml(b.videoUrl) + '</div>' + (b.body ? '<div style="padding:12px 18px;font-size:13.5px;color:var(--muted);" data-edit="customBlocks.' + idx + '.body">' + escapeHtml(b.body) + '</div>' : '') + '</div>';
      } else if (b.type === 'shape') {
        inner = '<div class="shape-block-wrap">' + renderShapeSvg(b) + '</div>';
      } else if (b.type === 'reel') {
        var reelList = (data.projects || []).concat(data.projects || []);
        inner = '<div class="work-marquee-wrap" style="border-radius:var(--radius-win);"><div class="work-marquee-track">' +
          reelList.map(function (p) {
            return '<a class="mac-window work-marquee-card" style="width:260px;" href="project.html?slug=' + encodeURIComponent(p.slug) + '">' +
              '<div class="mac-window-body" style="aspect-ratio:16/10;"><img src="' + escapeHtml(p.cover) + '" alt="' + escapeHtml(p.name) + '" /></div></a>';
          }).join('') +
          '</div></div>';
      } else if (b.type === 'button') {
        inner = '<div class="cb-button-wrap"><a class="pill-btn primary" href="' + escapeHtml(b.url || 'contact.html') + '" data-edit="customBlocks.' + idx + '.label">' + escapeHtml(b.label || 'button') + '</a></div>';
      } else if (b.type === 'callout') {
        inner = '<div class="cb-callout"' + innerStyle + '><h3 style="margin:0 0 8px;font-size:22px;letter-spacing:-0.03em;" data-edit="customBlocks.' + idx + '.title">' + escapeHtml(b.title) + '</h3><p style="margin:0;opacity:0.82;line-height:1.6;" data-edit="customBlocks.' + idx + '.body">' + escapeHtml(b.body) + '</p></div>';
      } else {
        inner = '<div class="cb-heading"' + (colorStyle ? ' style="padding:16px 18px;border-radius:12px;' + colorStyle + '"' : '') + '><h3 data-edit="customBlocks.' + idx + '.title">' + escapeHtml(b.title) + '</h3><p style="opacity:0.82;" data-edit="customBlocks.' + idx + '.body">' + escapeHtml(b.body) + '</p></div>';
      }
      var dragChip = '<span class="chip-btn drag-move-chip" data-block-drag="' + idx + '" title="Drag to move this box">⠿ move</span>';
      var bar = chipBar('block', idx, true).replace('<div class="edit-chip-bar">', '<div class="edit-chip-bar">' + dragChip);
      return '<div class="custom-block edit-host' + elAnimClass(b) + '" data-block-idx="' + idx + '"' + blockStyle + '>' + bar + inner + '</div>';
    }).join('');

    return (
      '<section class="section" id="custom-blocks" style="' + (blocks.length ? '' : 'padding:28px 0;') + '">' +
      '  <div class="container">' +
      (blocks.length ? '<div class="custom-blocks-wrap">' + items + '</div>' : '') +
      '    <div class="edit-add-row">' +
      '      <span style="font-size:12px;color:var(--muted);font-weight:500;">+ add element:</span>' +
      '      <button type="button" class="add-pill" data-add-block="heading">+ text</button>' +
      '      <button type="button" class="add-pill" data-add-block="callout">+ card</button>' +
      '      <button type="button" class="add-pill" data-add-block="quote">+ quote</button>' +
      '      <button type="button" class="add-pill" data-add-block="image">+ image</button>' +
      '      <button type="button" class="add-pill" data-add-block="video">+ video</button>' +
      '      <button type="button" class="add-pill" data-add-block="shape">+ shape</button>' +
      '      <button type="button" class="add-pill" data-add-block="reel">+ work reel</button>' +
      '      <button type="button" class="add-pill" data-add-block="button">+ button</button>' +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  function contentsFinderHtml(data) {
    var toc = data.contents || { heading: 'table of contents', intro: '', statusText: '', noteText: '', items: [] };
    var rows = (toc.items || []).map(function (item, idx) {
      return (
        '<tr class="toc-row" data-toc-link="' + escapeHtml(item.link || '#') + '" style="cursor:pointer;">' +
        '  <td style="font-family:var(--mono);font-size:12.5px;color:var(--blue);font-weight:600;width:54px;" data-edit="contents.items.' + idx + '.num">' + escapeHtml(item.num || String(idx + 1).padStart(2, '0')) + '</td>' +
        '  <td><div class="finder-name-cell"><span class="folder-graphic mini" aria-hidden="true"></span><span data-edit="contents.items.' + idx + '.title">' + escapeHtml(item.title) + '</span></div></td>' +
        '  <td class="finder-muted" data-edit="contents.items.' + idx + '.category">' + escapeHtml(item.category || '') + '</td>' +
        '  <td class="finder-muted" style="white-space:nowrap;" data-edit="contents.items.' + idx + '.year">' + escapeHtml(item.year || '') + '</td>' +
        '  <td style="text-align:right;white-space:nowrap;">' +
        '    <a class="project-link" href="' + escapeHtml(item.link || '#') + '">open →</a>' +
        '    <span class="inline-row-actions">' +
        '      <button type="button" class="chip-btn light" title="Move up" data-chip="up" data-kind="toc" data-idx="' + idx + '">↑</button>' +
        '      <button type="button" class="chip-btn light" title="Move down" data-chip="down" data-kind="toc" data-idx="' + idx + '">↓</button>' +
        '      <button type="button" class="chip-btn light" title="Duplicate" data-chip="dup" data-kind="toc" data-idx="' + idx + '">⧉</button>' +
        '      <button type="button" class="chip-btn light del" title="Delete" data-chip="del" data-kind="toc" data-idx="' + idx + '">×</button>' +
        '    </span>' +
        '  </td>' +
        '</tr>'
      );
    }).join('');

    return (
      '<div class="mac-window finder-window">' +
      windowBar('table-of-contents — ' + (toc.items || []).length + ' works') +
      '  <table class="finder-table"><thead><tr><th>#</th><th>work</th><th>category</th><th>year</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '  <div class="finder-footer"><span data-edit="contents.statusText">' + escapeHtml(toc.statusText) + '</span><span data-edit="contents.noteText">' + escapeHtml(toc.noteText) + '</span></div>' +
      '</div>' +
      '<div class="edit-add-row" style="max-width:820px;">' +
      '  <button type="button" class="add-pill" data-quick="add-toc">+ add work row</button>' +
      '  <button type="button" class="add-pill" data-quick="sync-toc">↻ auto-fill from works</button>' +
      '</div>'
    );
  }

  function bindInteractiveControls(scope) {
    // TOC row navigation
    scope.querySelectorAll('.toc-row').forEach(function (row) {
      row.addEventListener('click', function (e) {
        if (isLiveEditOn() || e.target.closest('a') || e.target.closest('button')) return;
        var target = row.getAttribute('data-toc-link');
        if (target && target !== '#') window.location.href = target;
      });
    });

    // Chip bar actions (Edit / Up / Down / Duplicate / Delete)
    scope.querySelectorAll('[data-chip]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var action = btn.getAttribute('data-chip');
        var kind = btn.getAttribute('data-kind');
        var idx = Number(btn.getAttribute('data-idx'));
        var data = loadData();

        if (kind === 'desktop' && action === 'edit') { openDesktopInspector(idx); return; }
        if (kind === 'block' && action === 'edit') { openBlockInspector(idx); return; }
        if (kind === 'cta' && action === 'edit') { openCtaInspector(idx); return; }
        if (kind === 'social' && action === 'edit') { openSocialInspector(idx); return; }
        if (kind === 'project' && action === 'edit') { openWorkVideoInspector(idx); return; }
        if (action === 'align') {
          var order = ['left', 'center', 'right'];
          var targetArr = kind === 'project' ? data.projects : (kind === 'block' ? data.customBlocks : null);
          if (targetArr && targetArr[idx]) {
            var nextAl = order[(order.indexOf(targetArr[idx].align || 'left') + 1) % order.length];
            targetArr[idx].align = nextAl;
            saveData(data); rerenderCurrentPage(); showToast('aligned ' + nextAl + ' ✓');
          }
          return;
        }

        var map = {
          desktop: { arr: data.desktopItems, custom: function (c) { c.x = Math.min(82, (c.x || 20) + 4); c.y = Math.min(80, (c.y || 20) + 4); } },
          toc: { arr: data.contents.items, custom: function (c) { c.num = String(data.contents.items.length + 1).padStart(2, '0'); c.title = c.title + ' (copy)'; } },
          project: { arr: data.projects, custom: function (c) { c.name = c.name + ' copy'; c.slug = slugify(c.slug + '-copy-' + Math.floor(Math.random() * 99)); } },
          block: { arr: data.customBlocks },
          cta: { arr: data.contact.ctaButtons },
          social: { arr: data.contact.socialLinks },
          para: { arr: data.about.paragraphs },
          skill: { arr: data.about.skills },
          exp: { arr: data.about.experience }
        };
        var entry = map[kind];
        if (!entry || !Array.isArray(entry.arr)) return;

        if (action === 'dup') { duplicateInArray(entry.arr, idx, entry.custom); showToast('duplicated ⧉'); }
        else if (action === 'up') moveInArray(entry.arr, idx, -1);
        else if (action === 'down') moveInArray(entry.arr, idx, 1);
        else if (action === 'del') { entry.arr.splice(idx, 1); showToast('deleted'); }

        saveData(data, true);
        rerenderCurrentPage();
      });
    });

    // Quick Add triggers
    scope.querySelectorAll('[data-add-desk]').forEach(function (b) { b.onclick = function () { quickAddDesktopItem(b.getAttribute('data-add-desk')); }; });
    scope.querySelectorAll('[data-add-block]').forEach(function (b) { b.onclick = function () { quickAddCustomBlock(b.getAttribute('data-add-block')); }; });
    scope.querySelectorAll('[data-quick]').forEach(function (b) {
      b.onclick = function () {
        var q = b.getAttribute('data-quick'), data = loadData();
        if (q === 'add-toc') quickAddTocChapter();
        else if (q === 'add-work') quickAddWork();
        else if (q === 'add-video-work') quickAddVideoWork();
        else if (q === 'add-para') { data.about.paragraphs.push('click here to write a new paragraph.'); saveData(data); rerenderCurrentPage(); }
        else if (q === 'add-skill') { data.about.skills.push('new skill'); saveData(data); rerenderCurrentPage(); }
        else if (q === 'add-exp') { data.about.experience.push({ role: 'new role', place: 'company / school', period: '2026' }); saveData(data); rerenderCurrentPage(); }
        else if (q === 'edit-cta-section') openCtaSectionInspector();
        else if (q === 'add-cta') { data.contact.ctaButtons = data.contact.ctaButtons || []; data.contact.ctaButtons.push({ id: 'cta-' + Date.now(), label: 'new button', url: 'https://example.com', style: 'secondary' }); saveData(data); rerenderCurrentPage(); openCtaInspector(data.contact.ctaButtons.length - 1); }
        else if (q === 'add-social') { data.contact.socialLinks = data.contact.socialLinks || []; data.contact.socialLinks.push({ id: 'soc-' + Date.now(), platform: 'instagram', label: 'Instagram', url: 'https://instagram.com' }); saveData(data); rerenderCurrentPage(); openSocialInspector(data.contact.socialLinks.length - 1); }
        else if (q === 'sync-toc') {
          var built = (data.projects || []).map(function (p, i) {
            return { id: 'toc-' + p.slug, num: String(i + 1).padStart(2, '0'), title: p.name, category: (p.tags || []).slice(0, 2).join(' · '), year: p.year || '', summary: p.tagline || '', link: 'project.html?slug=' + p.slug };
          });
          data.contents.items = built; data.contents.statusText = built.length + ' works · synced from works';
          saveData(data); rerenderCurrentPage(); showToast('table of contents synced (works only) ✓');
        }
      };
    });
  }

  var SOCIAL_ICONS = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    behance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18V6h5a3 3 0 0 1 0 6H3zm0-6h6a3 3 0 0 1 0 6H3m11-4h7m-7 3a3.5 3.5 0 0 0 6.5 1.5A3.5 3.5 0 0 0 14 15zm0 0h7"/><line x1="15" y1="8" x2="20" y2="8"/></svg>',
    dribbble: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,6 12,13 2,6"/></svg>',
    website: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
  };

  function openCtaInspector(idx) {
    var existing = document.getElementById('ds-inspector-modal');
    if (existing) existing.remove();
    var data = loadData();
    data.contact.ctaButtons = data.contact.ctaButtons || [];
    var b = data.contact.ctaButtons[idx];
    if (!b) return;
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="cta-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">edit-cta-button.app</div><div></div></div>' +
      '<form class="form-body" id="cta-form">' +
      '  <div class="field"><label>button text</label><input id="ci-label" value="' + escapeHtml(b.label) + '" required /></div>' +
      '  <div class="field"><label>link url (https://..., mailto:..., or page.html)</label><input id="ci-url" value="' + escapeHtml(b.url) + '" required /></div>' +
      '  <div class="field"><label>button style</label><select id="ci-style"><option value="primary" ' + (b.style === 'primary' ? 'selected' : '') + '>primary (accent color)</option><option value="secondary" ' + (b.style !== 'primary' ? 'selected' : '') + '>secondary (white card)</option></select></div>' +
      animSelectHtml('ci-anim', b.anim) +
      '  <div style="display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <div style="display:flex;gap:6px;"><button type="submit" class="pill-btn primary small">save</button><button type="button" class="pill-btn secondary small" id="ci-dup">⧉ duplicate</button></div>' +
      '    <button type="button" class="pill-btn danger small" id="ci-del">delete</button>' +
      '  </div>' +
      '</form></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('cta-close').onclick = function () { modal.remove(); };
    document.getElementById('ci-dup').onclick = function () { var d = loadData(); duplicateInArray(d.contact.ctaButtons, idx); saveData(d); modal.remove(); rerenderCurrentPage(); showToast('cta button duplicated ⧉'); };
    document.getElementById('ci-del').onclick = function () { var d = loadData(); d.contact.ctaButtons.splice(idx, 1); saveData(d); modal.remove(); rerenderCurrentPage(); };
    document.getElementById('cta-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData(), t = d.contact.ctaButtons[idx];
      t.label = document.getElementById('ci-label').value.trim();
      t.url = document.getElementById('ci-url').value.trim();
      t.style = document.getElementById('ci-style').value;
      t.anim = document.getElementById('ci-anim').value;
      saveData(d); modal.remove(); rerenderCurrentPage();
    };
  }

  function openSocialInspector(idx) {
    var existing = document.getElementById('ds-inspector-modal');
    if (existing) existing.remove();
    var data = loadData();
    data.contact.socialLinks = data.contact.socialLinks || [];
    var s = data.contact.socialLinks[idx];
    if (!s) return;
    var opts = Object.keys(SOCIAL_ICONS).map(function (k) { return '<option value="' + k + '" ' + (s.platform === k ? 'selected' : '') + '>' + k + '</option>'; }).join('');
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="soc-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">edit-social-icon.app</div><div></div></div>' +
      '<form class="form-body" id="soc-form">' +
      '  <div class="field"><label>social platform icon</label><select id="si-plat">' + opts + '</select></div>' +
      '  <div class="field"><label>label (leave blank for icon only)</label><input id="si-label" value="' + escapeHtml(s.label || '') + '" /></div>' +
      '  <div class="field"><label>profile link url</label><input id="si-url" value="' + escapeHtml(s.url || '') + '" placeholder="https://instagram.com/yourname" required /></div>' +
      animSelectHtml('si-anim', s.anim) +
      '  <div style="display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <div style="display:flex;gap:6px;"><button type="submit" class="pill-btn primary small">save</button><button type="button" class="pill-btn secondary small" id="si-dup">⧉ duplicate</button></div>' +
      '    <button type="button" class="pill-btn danger small" id="si-del">delete</button>' +
      '  </div>' +
      '</form></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('soc-close').onclick = function () { modal.remove(); };
    document.getElementById('si-dup').onclick = function () { var d = loadData(); duplicateInArray(d.contact.socialLinks, idx); saveData(d); modal.remove(); rerenderCurrentPage(); showToast('social icon duplicated ⧉'); };
    document.getElementById('si-del').onclick = function () { var d = loadData(); d.contact.socialLinks.splice(idx, 1); saveData(d); modal.remove(); rerenderCurrentPage(); };
    document.getElementById('soc-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData(), t = d.contact.socialLinks[idx];
      t.platform = document.getElementById('si-plat').value;
      t.label = document.getElementById('si-label').value.trim();
      t.url = document.getElementById('si-url').value.trim();
      t.anim = document.getElementById('si-anim').value;
      saveData(d); modal.remove(); rerenderCurrentPage();
    };
  }

  function openCtaSectionInspector() {
    var existing = document.getElementById('ds-inspector-modal');
    if (existing) existing.remove();
    var data = loadData(), c = data.contact, s = data.site;
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="cs-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">customize-cta-section.app</div><div></div></div>' +
      '<form class="form-body" id="cs-form">' +
      '  <div class="field"><label>top badge text (leave blank to hide)</label><input id="cs-eyebrow" value="' + escapeHtml(c.ctaEyebrow || '') + '" /></div>' +
      '  <div class="admin-grid-2" style="grid-template-columns:1fr 1fr 1fr;">' +
      '    <div class="field"><label>prefix</label><input id="cs-pre" value="' + escapeHtml(c.headlinePrefix || '') + '" /></div>' +
      '    <div class="field"><label>highlight</label><input id="cs-hi" value="' + escapeHtml(c.highlightWord || '') + '" /></div>' +
      '    <div class="field"><label>suffix</label><input id="cs-suf" value="' + escapeHtml(c.headlineSuffix || '') + '" /></div>' +
      '  </div>' +
      '  <div class="field"><label>intro text</label><textarea id="cs-intro" style="min-height:66px;">' + escapeHtml(c.intro || '') + '</textarea></div>' +
      alignButtonsHtml('cs-align', c.align || 'center', 'cta section alignment') +
      '  <div class="admin-grid-2">' +
      '    <div class="field"><label>highlight bg (hex)</label><div class="color-chip-hex-row"><input type="color" id="cs-hbg-p" value="' + escapeHtml(c.highlightBg || s.accentYellow || '#ffe266') + '" style="width:32px;height:32px;padding:1px;" /><input class="color-hex-input" id="cs-hbg-h" value="' + escapeHtml(c.highlightBg || s.accentYellow || '#ffe266') + '" maxlength="7" /></div></div>' +
      '    <div class="field"><label>highlight text (hex)</label><div class="color-chip-hex-row"><input type="color" id="cs-htxt-p" value="' + escapeHtml(c.highlightText || '#111111') + '" style="width:32px;height:32px;padding:1px;" /><input class="color-hex-input" id="cs-htxt-h" value="' + escapeHtml(c.highlightText || '#111111') + '" maxlength="7" /></div></div>' +
      '    <div class="field"><label>section bg (hex)</label><div class="color-chip-hex-row"><input type="color" id="cs-sbg-p" value="' + escapeHtml(c.sectionBg || (s.theme && s.theme.bg) || '#f3f3f1') + '" style="width:32px;height:32px;padding:1px;" /><input class="color-hex-input" id="cs-sbg-h" value="' + escapeHtml(c.sectionBg || (s.theme && s.theme.bg) || '#f3f3f1') + '" maxlength="7" /></div></div>' +
      '    <div class="field"><label>show bottom info line</label><select id="cs-show-meta"><option value="1" ' + (c.showMeta !== false ? 'selected' : '') + '>show</option><option value="0" ' + (c.showMeta === false ? 'selected' : '') + '>hide</option></select></div>' +
      '  </div>' +
      '  <div class="admin-grid-2" style="grid-template-columns:1fr 1fr 1fr;">' +
      '    <div class="field"><label>info 1</label><input id="cs-loc" value="' + escapeHtml(s.location || '') + '" /></div>' +
      '    <div class="field"><label>info 2</label><input id="cs-wt" value="' + escapeHtml(s.workType || '') + '" /></div>' +
      '    <div class="field"><label>info 3</label><input id="cs-rt" value="' + escapeHtml(s.replyTime || '') + '" /></div>' +
      '  </div>' +
      '  <div style="display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <button type="submit" class="pill-btn primary small">save cta section</button>' +
      '    <button type="button" class="pill-btn secondary small" id="cs-reset-col">reset colors</button>' +
      '  </div>' +
      '</form></div>';
    document.body.appendChild(modal);
    bindAlignButtons(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('cs-close').onclick = function () { modal.remove(); };
    [['cs-hbg-p', 'cs-hbg-h'], ['cs-htxt-p', 'cs-htxt-h'], ['cs-sbg-p', 'cs-sbg-h']].forEach(function (pair) {
      var pEl = document.getElementById(pair[0]), hEl = document.getElementById(pair[1]);
      pEl.oninput = function () { hEl.value = pEl.value; };
      hEl.oninput = function () { var v = hEl.value.trim(); if (v && v[0] !== '#') v = '#' + v; if (/^#[0-9a-fA-F]{6}$/.test(v)) pEl.value = v; };
    });
    document.getElementById('cs-reset-col').onclick = function () {
      var d = loadData(); d.contact.highlightBg = ''; d.contact.highlightText = ''; d.contact.sectionBg = '';
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('cta colors reset ✓');
    };
    document.getElementById('cs-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData();
      d.contact.ctaEyebrow = document.getElementById('cs-eyebrow').value.trim();
      d.contact.headlinePrefix = document.getElementById('cs-pre').value;
      d.contact.highlightWord = document.getElementById('cs-hi').value;
      d.contact.headlineSuffix = document.getElementById('cs-suf').value;
      d.contact.intro = document.getElementById('cs-intro').value;
      d.contact.align = document.getElementById('cs-align').value;
      d.contact.highlightBg = document.getElementById('cs-hbg-p').value;
      d.contact.highlightText = document.getElementById('cs-htxt-p').value;
      d.contact.sectionBg = document.getElementById('cs-sbg-p').value;
      d.contact.showMeta = document.getElementById('cs-show-meta').value === '1';
      d.site.location = document.getElementById('cs-loc').value;
      d.site.workType = document.getElementById('cs-wt').value;
      d.site.replyTime = document.getElementById('cs-rt').value;
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('cta section updated ✓');
    };
  }

  function contactCtaHtml(data, includeForm) {
    var c = data.contact, s = data.site;
    var ctaList = Array.isArray(c.ctaButtons) && c.ctaButtons.length ? c.ctaButtons : [
      { id: 'cta-fallback-1', label: s.email, url: 'mailto:' + s.email, style: 'primary' },
      { id: 'cta-fallback-2', label: 'open contact page →', url: 'contact.html', style: 'secondary' }
    ];
    var socialList = Array.isArray(c.socialLinks) ? c.socialLinks : [];

    var ctaHtml = ctaList.map(function (btn, idx) {
      var targetAttr = /^https?:/i.test(btn.url || '') ? ' target="_blank" rel="noopener"' : '';
      return '<span class="cta-btn-host edit-host">' + chipBar('cta', idx, true) +
        '<a class="pill-btn ' + (btn.style === 'primary' ? 'primary' : 'secondary') + elAnimClass(btn) + '" href="' + escapeHtml(btn.url || '#') + '"' + targetAttr + ' data-edit="contact.ctaButtons.' + idx + '.label">' + escapeHtml(btn.label) + '</a></span>';
    }).join('');

    var socialHtml = socialList.map(function (soc, idx) {
      var iconSvg = SOCIAL_ICONS[soc.platform] || SOCIAL_ICONS.website;
      var targetAttr = /^https?:/i.test(soc.url || '') ? ' target="_blank" rel="noopener"' : '';
      return '<span class="social-icon-host edit-host">' + chipBar('social', idx, true) +
        '<a class="social-icon-link' + elAnimClass(soc) + '" href="' + escapeHtml(soc.url || '#') + '"' + targetAttr + ' title="' + escapeHtml(soc.label || soc.platform) + '" aria-label="' + escapeHtml(soc.label || soc.platform) + '">' + iconSvg + (soc.label ? '<span>' + escapeHtml(soc.label) + '</span>' : '') + '</a></span>';
    }).join('');

    var formHtml = includeForm
      ? '<div class="mac-window contact-form-window">' + windowBar('new-message.mail') +
        '  <form class="form-body" id="contact-form">' +
        '    <div class="admin-grid-2"><div class="field"><label for="cf-name">your name</label><input id="cf-name" type="text" placeholder="jane doe" required /></div><div class="field"><label for="cf-email">email</label><input id="cf-email" type="email" placeholder="jane@email.com" required /></div></div>' +
        '    <div class="field"><label for="cf-subject">subject</label><input id="cf-subject" type="text" placeholder="hello / collaboration" required /></div>' +
        '    <div class="field"><label for="cf-message">message</label><textarea id="cf-message" placeholder="write your message here..." required></textarea></div>' +
        '    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;"><button type="submit" class="pill-btn primary">save message locally</button><a class="pill-btn secondary small" href="mailto:' + escapeHtml(s.email) + '">or open email app ↗</a></div>' +
        '    <p id="cf-status" class="success-text" style="display:none;"></p>' +
        '  </form></div>'
      : '';

    var secBgStyle = c.sectionBg ? ' style="background-color:' + escapeHtml(c.sectionBg) + ';"' : '';
    var hiStyle = (c.highlightBg || c.highlightText)
      ? ' style="' + (c.highlightBg ? 'background:' + escapeHtml(c.highlightBg) + ';border-color:' + escapeHtml(c.highlightBg) + ';' : '') + (c.highlightText ? 'color:' + escapeHtml(c.highlightText) + ';' : '') + '"'
      : '';
    var metaRowHtml = c.showMeta === false ? '' :
      '    <div class="contact-meta"><span data-edit="site.location">' + escapeHtml(s.location) + '</span><span>·</span><span data-edit="site.workType">' + escapeHtml(s.workType) + '</span><span>·</span><span data-edit="site.replyTime">' + escapeHtml(s.replyTime) + '</span></div>';

    return (
      '<section class="contact-section dot-grid" id="contact" data-align="' + escapeHtml(c.align || 'center') + '"' + secBgStyle + '>' +
      buildBgWorksMotion(data, 'cta') +
      '<div class="container">' +
      (c.ctaEyebrow ? '    <div style="margin-bottom:14px;"><span class="speech-pill" data-edit="contact.ctaEyebrow">' + escapeHtml(c.ctaEyebrow) + '</span></div>' : '') +
      '    <h2 class="contact-headline"><span data-edit="contact.headlinePrefix">' + escapeHtml(c.headlinePrefix) + '</span> <span class="yellow-highlight"' + hiStyle + ' data-edit="contact.highlightWord">' + escapeHtml(c.highlightWord) + '</span> <span data-edit="contact.headlineSuffix">' + escapeHtml(c.headlineSuffix) + '</span></h2>' +
      '    <p class="contact-intro" data-edit="contact.intro">' + escapeHtml(c.intro) + '</p>' +
      '    <div class="btn-row">' + ctaHtml + '</div>' +
      (socialHtml ? '    <div class="social-icons-row">' + socialHtml + '</div>' : '') +
      '    <div class="edit-add-row" style="max-width:600px;"><button type="button" class="add-pill" data-quick="edit-cta-section">✎ customize cta</button><button type="button" class="add-pill" data-quick="add-cta">+ add cta button</button><button type="button" class="add-pill" data-quick="add-social">+ add social icon</button></div>' +
      metaRowHtml +
      formHtml + '</div></section>'
    );
  }

  /* ---------- Draggable Hero Artifacts ---------- */
  function attachDragHandlers(canvas) {
    if (!canvas) return;
    canvas.querySelectorAll('.desktop-item').forEach(function (el) {
      var dragging = false, moved = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
      el.addEventListener('pointerdown', function (e) {
        if (e.target.closest('.edit-chip-bar') || (isLiveEditOn() && e.target.closest('img'))) return;
        dragging = true; moved = false;
        el.setPointerCapture(e.pointerId);
        var rect = el.getBoundingClientRect(), parentRect = canvas.getBoundingClientRect();
        startX = e.clientX; startY = e.clientY; origLeft = rect.left - parentRect.left; origTop = rect.top - parentRect.top;
        el.style.zIndex = '40';
      });
      el.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX, dy = e.clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
        var parentRect = canvas.getBoundingClientRect();
        var newX = Math.max(0, Math.min(parentRect.width - el.offsetWidth, origLeft + dx));
        var newY = Math.max(0, Math.min(parentRect.height - el.offsetHeight, origTop + dy));
        el.style.left = ((newX / parentRect.width) * 100).toFixed(2) + '%';
        el.style.top = ((newY / parentRect.height) * 100).toFixed(2) + '%';
      });
      el.addEventListener('pointerup', function (e) {
        if (!dragging) return;
        dragging = false; el.releasePointerCapture(e.pointerId);
        var idx = Number(el.getAttribute('data-desk-idx'));
        if (moved && isUnlocked()) {
          var data = loadData();
          if (data.desktopItems[idx]) { data.desktopItems[idx].x = parseFloat(el.style.left) || 0; data.desktopItems[idx].y = parseFloat(el.style.top) || 0; saveData(data, true); showToast('position saved ✓'); }
        }
        if (!moved) {
          if (isLiveEditOn()) openDesktopInspector(idx);
          else { var link = el.getAttribute('data-link'); if (link) window.location.href = link; }
        }
      });
    });
  }

  /* ---------- Page Renderers ---------- */
  function renderWorksCollectionHtml(list, allProjects, layout) {
    var mode = layout || 'stack';
    if (mode === 'folder-grid') {
      var folders = list.map(function (p) {
        var idx = allProjects.indexOf(p);
        return '<div class="edit-host">' + chipBar('project', idx, false) +
          '<a class="work-folder-card" href="project.html?slug=' + encodeURIComponent(p.slug) + '">' +
          '  <div class="work-folder-stack"><div class="work-folder-peek"><img src="' + escapeHtml(p.cover) + '" alt="' + escapeHtml(p.name) + '" /></div><div class="work-folder-front"></div></div>' +
          '  <strong data-edit="projects.' + idx + '.name">' + escapeHtml(p.name) + '</strong>' +
          '  <small>' + escapeHtml((p.tags || []).slice(0, 2).join(' · ')) + (p.year ? ' · ' + escapeHtml(p.year) : '') + '</small>' +
          '</a></div>';
      }).join('');
      return '<div class="work-folder-grid">' + (folders || '<p style="text-align:center;color:var(--muted);">no works match.</p>') + '</div>';
    }
    if (mode === 'marquee' && list.length) {
      var doubled = list.concat(list);
      var track = doubled.map(function (p) {
        return '<a class="mac-window work-marquee-card" href="project.html?slug=' + encodeURIComponent(p.slug) + '">' +
          windowBar(p.filename || p.slug + '.png') +
          '<div class="mac-window-body" style="aspect-ratio:16/10;"><img src="' + escapeHtml(p.cover) + '" alt="' + escapeHtml(p.name) + '" /></div>' +
          '<div style="padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:8px;"><strong>' + escapeHtml(p.name) + '</strong><span class="tag-pill">' + escapeHtml(p.year || '') + '</span></div>' +
          '</a>';
      }).join('');
      return '<div class="work-marquee-wrap"><div class="work-marquee-track">' + track + '</div></div>';
    }
    var entries = list.map(function (p) { return projectEntryHtml(p, allProjects.indexOf(p)); }).join('');
    if (mode === 'carousel') {
      return '<div class="work-carousel-shell">' +
        '<div class="project-list layout-carousel" id="work-carousel-track">' + (entries || '<p style="text-align:center;color:var(--muted);">no works match.</p>') + '</div>' +
        '<div class="carousel-nav-row"><button type="button" class="carousel-arrow-btn" id="car-prev" aria-label="Previous work">‹</button><button type="button" class="carousel-arrow-btn" id="car-next" aria-label="Next work">›</button></div>' +
        '</div>';
    }
    return '<div class="project-list">' + (entries || '<p style="text-align:center;color:var(--muted);">no works match.</p>') + '</div>';
  }

  function bindCarouselControls(scope) {
    var track = scope.querySelector('#work-carousel-track');
    var prev = scope.querySelector('#car-prev');
    var next = scope.querySelector('#car-next');
    if (!track || !prev || !next) return;
    prev.onclick = function () { track.scrollBy({ left: -Math.round(track.clientWidth * 0.78), behavior: 'smooth' }); };
    next.onclick = function () { track.scrollBy({ left: Math.round(track.clientWidth * 0.78), behavior: 'smooth' }); };
  }

  function renderHome(data) {
    var s = data.site, root = document.getElementById('page-root');
    var itemsHtml = (data.desktopItems || []).map(function (item, idx) {
      var style = 'left:' + item.x + '%; top:' + item.y + '%; transform:rotate(' + (item.rotate || 0) + 'deg);';
      var bar = chipBar('desktop', idx, true);
      if (item.type === 'window') return '<div class="desktop-item" data-desk-idx="' + idx + '" data-link="' + escapeHtml(item.link) + '" style="' + style + ' width:' + (item.width || 210) + 'px;">' + bar + '<div class="mac-window' + elAnimClass(item) + '">' + windowBar(item.title) + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.title) + '" data-edit-img="desktopItems.' + idx + '.image" draggable="false" /></div></div></div>';
      if (item.type === 'folder') return '<div class="desktop-item" data-desk-idx="' + idx + '" data-link="' + escapeHtml(item.link) + '" style="' + style + '">' + bar + '<div class="mac-folder' + elAnimClass(item) + '"><div class="folder-graphic"></div><span class="folder-label">' + escapeHtml(item.title) + '</span></div></div>';
      if (item.type === 'sticker') return '<div class="desktop-item" data-desk-idx="' + idx + '" data-link="' + escapeHtml(item.link) + '" style="' + style + '">' + bar + '<div class="sticker-card' + elAnimClass(item) + '"><div class="sticker-top"><strong>' + escapeHtml(item.title) + '</strong><span>' + escapeHtml(item.subtitle) + '</span></div><div class="sticker-body">' + escapeHtml(item.name) + '</div></div></div>';
      if (item.type === 'swatch') return '<div class="desktop-item" data-desk-idx="' + idx + '" data-link="' + escapeHtml(item.link) + '" style="' + style + '">' + bar + '<div class="swatch-card' + elAnimClass(item) + '"><div class="swatch-color" style="background:' + escapeHtml(item.color || '#2b7bf4') + ';"></div><strong>' + escapeHtml(item.title) + '</strong><span>' + escapeHtml(item.subtitle) + '</span></div></div>';
      if (item.type === 'shape') return '<div class="desktop-item" data-desk-idx="' + idx + '" data-link="' + escapeHtml(item.link) + '" style="' + style + '">' + bar + '<div class="' + elAnimClass(item).trim() + '">' + renderShapeSvg(item) + '</div></div>';
      return '';
    }).join('');

    var heroOff = s.heroOffset || { x: 0, y: 0 };
    var ht = (s && s.theme) || {};
    var heroAlign = ht.heroAlign || 'center';
    var heroCenterStyles = [];
    if (heroOff.x || heroOff.y) heroCenterStyles.push('transform:translate(' + (Number(heroOff.x) || 0) + 'px,' + (Number(heroOff.y) || 0) + 'px)');
    heroCenterStyles.push('text-align:' + heroAlign);
    var heroCenterStyle = ' style="' + heroCenterStyles.join(';') + ';"';
    var heroTitleStyle = ' style="' + (ht.heroTitleSize ? 'font-size:' + ht.heroTitleSize + 'rem;' : '') + (ht.heroTitleColor ? 'color:' + escapeHtml(ht.heroTitleColor) + ';' : '') + '"';
    var heroSubAlign = heroAlign === 'left' ? ' style="margin-left:0;"' : (heroAlign === 'right' ? ' style="margin-right:0;"' : '');
    var heroBtnAlign = heroAlign === 'left' ? ' style="justify-content:flex-start;"' : (heroAlign === 'right' ? ' style="justify-content:flex-end;"' : '');
    var hidden = s.heroHidden || {};
    var offsets = s.heroOffsets || {};
    function pieceStyle(key) {
      var o = offsets[key] || { x: 0, y: 0 };
      return (o.x || o.y) ? ' style="transform:translate(' + (Number(o.x) || 0) + 'px,' + (Number(o.y) || 0) + 'px);"' : '';
    }
    function pieceBar(key, label) {
      return '<div class="hero-piece-bar">' +
        '<button type="button" class="chip-btn hero-piece-drag" data-hpiece-drag="' + key + '" title="Drag ' + label + '">⠿ ' + label + '</button>' +
        '<button type="button" class="chip-btn del" data-hpiece-del="' + key + '" title="Remove ' + label + '">×</button>' +
        '</div>';
    }
    var richTitle = /<(b|i|u|span|font|strong|em|mark)\b/i.test(String(s.brand || '')) ? sanitizeRichHtml(s.brand) : escapeHtml(s.brand);
    var richSub = /<(b|i|u|span|font|strong|em|mark)\b/i.test(String(s.heroSubtitle || '')) ? sanitizeRichHtml(s.heroSubtitle) : escapeHtml(s.heroSubtitle);
    var heroPiecesHtml =
      (!hidden.role ? '<div class="hero-piece" data-hpiece="role"' + pieceStyle('role') + '>' + pieceBar('role', 'badge') + '<span class="figma-role-pill" data-edit="site.role">' + escapeHtml(s.role) + '</span></div>' : '') +
      (!hidden.title ? '<div class="hero-piece" data-hpiece="title"' + pieceStyle('title') + '>' + pieceBar('title', 'title') + '<div class="figma-selection"><span class="figma-handle tl"></span><span class="figma-handle tr"></span><span class="figma-handle bl"></span><span class="figma-handle br"></span><h1 class="hero-title" data-edit="site.brand"' + heroTitleStyle + '>' + richTitle + '</h1></div></div>' : '') +
      (!hidden.cursor ? '<div class="hero-piece" data-hpiece="cursor"' + pieceStyle('cursor') + '>' + pieceBar('cursor', 'tag') + '<span class="figma-cursor-badge"><svg width="16" height="16" viewBox="0 0 24 24" fill="#111" stroke="#fff" stroke-width="1.5"><path d="M5 3l14 8-6 2-3 6z"/></svg><span class="figma-cursor-label" data-edit="site.cursorLabel">' + escapeHtml(s.cursorLabel) + '</span></span></div>' : '') +
      (!hidden.subtitle ? '<div class="hero-piece" data-hpiece="subtitle"' + pieceStyle('subtitle') + '>' + pieceBar('subtitle', 'text') + '<p class="hero-subtitle" data-edit="site.heroSubtitle"' + heroSubAlign + '>' + richSub + '</p></div>' : '');

    var hiddenKeys = ['role', 'title', 'cursor', 'subtitle'].filter(function (k) { return hidden[k]; });
    var restoreBtns = hiddenKeys.map(function (k) {
      return '<button type="button" class="add-pill hero-restore-btn" data-hpiece-restore="' + k + '">+ ' + k + '</button>';
    }).join('');

    var workLayout = (data.site.theme && data.site.theme.workLayout) || 'stack';
    var worksMarkup = renderWorksCollectionHtml(data.projects || [], data.projects || [], workLayout);
    root.innerHTML =
      '<section class="hero-canvas dot-grid" id="top">' +
      buildBgWorksMotion(data, 'cover') +
      '  <div class="hero-edit-bar"><span style="font-size:11.5px;color:var(--muted);font-weight:600;">add:</span><button type="button" class="add-pill" data-add-desk="window">+ window</button><button type="button" class="add-pill" data-add-desk="folder">+ folder</button><button type="button" class="add-pill" data-add-desk="sticker">+ sticker</button><button type="button" class="add-pill" data-add-desk="swatch">+ swatch</button><button type="button" class="add-pill" data-add-desk="shape">+ shape</button>' + restoreBtns + '</div>' +
      itemsHtml +
      '  <div class="hero-center" id="hero-center-box"' + heroCenterStyle + '>' +
      heroPiecesHtml +
      '  </div>' +
      '  <div class="mobile-hero-collage">' +
      (data.desktopItems || []).filter(function (x) { return x.type === 'window'; }).slice(0, 4).map(function (w) {
        return '<a class="mac-window" href="' + escapeHtml(w.link || '#') + '">' + windowBar(w.title) + '<div class="mac-window-body" style="aspect-ratio:4/3;"><img src="' + escapeHtml(w.image) + '" alt="' + escapeHtml(w.title) + '" /></div></a>';
      }).join('') +
      '  </div>' +
      '</section>' +
      '<section class="section" id="about" style="position:relative;overflow:hidden;">' + buildBgWorksMotion(data, 'about') + '<div class="container" style="position:relative;z-index:2;"><div class="about-grid">' +
      '  <div class="mac-window portrait-card">' + windowBar(data.about.photoFilename || 'photo-booth-001.jpg') + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(data.about.photo) + '" alt="portrait" data-edit-img="about.photo" /></div></div>' +
      '  <div class="about-copy"><span class="speech-pill" style="margin-bottom:14px;" data-edit="about.badge">' + escapeHtml(data.about.badge || 'about me') + '</span><h2 data-edit="about.heading">' + escapeHtml(data.about.heading) + '</h2><p data-edit="about.paragraphs.0">' + escapeHtml((data.about.paragraphs || [])[0] || '') + '</p><p data-edit="about.paragraphs.1">' + escapeHtml((data.about.paragraphs || [])[1] || '') + '</p><div style="margin-top:18px;"><a class="project-link" href="about.html">read full about me &amp; timeline →</a></div></div>' +
      '</div></div></section>' +
      '<section class="section" id="contents" style="position:relative;overflow:hidden;">' + buildBgWorksMotion(data, 'contents') + '<div class="container" style="position:relative;z-index:2;"><div class="section-header"><span class="speech-pill" style="margin-bottom:14px;" data-edit="contents.badge">' + escapeHtml(data.contents.badge || 'index · works') + '</span><h2 data-edit="contents.heading">' + escapeHtml(data.contents.heading) + '</h2><p data-edit="contents.intro">' + escapeHtml(data.contents.intro) + '</p></div>' + contentsFinderHtml(data) + '<div style="text-align:center;margin-top:26px;"><a class="project-link" href="contents.html">open full contents page →</a></div></div></section>' +
      '<section class="section" id="work" style="position:relative;overflow:hidden;">' + buildBgWorksMotion(data, 'work') + '<div class="container" style="position:relative;z-index:2;"><div class="section-header"><span class="speech-pill" style="margin-bottom:14px;" data-edit="worksPage.badge">' + escapeHtml((data.worksPage && data.worksPage.badge) || 'archive · works') + '</span><h2 data-edit="worksPage.heading">' + escapeHtml((data.worksPage && data.worksPage.heading) || 'selected works') + '</h2><p data-edit="worksPage.subtitle">' + escapeHtml((data.worksPage && data.worksPage.subtitle) || 'hover any work in edit mode to duplicate, reorder, edit or delete.') + '</p></div>' + worksMarkup + '<div class="edit-add-row" style="max-width:780px;"><button type="button" class="add-pill" data-quick="add-work">+ add new work</button><button type="button" class="add-pill" data-quick="add-video-work">+ add video work</button></div><div style="text-align:center;margin-top:34px;"><a class="pill-btn secondary" href="work.html">view all works →</a></div></div></section>' +
      customBlocksSectionHtml(data) +
      contactCtaHtml(data, false);

    attachDragHandlers(root.querySelector('.hero-canvas'));
    bindHeroPieceControls(root);
    bindCustomBlockDrags(root);
    bindCarouselControls(root);
    bindInteractiveControls(root);
  }

  function bindHeroPieceControls(scope) {
    scope.querySelectorAll('[data-hpiece-del]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        var key = btn.getAttribute('data-hpiece-del'), data = loadData();
        data.site.heroHidden = data.site.heroHidden || {};
        data.site.heroHidden[key] = true;
        saveData(data, true); rerenderCurrentPage(); showToast('removed ' + key + ' (use + ' + key + ' to restore)');
      };
    });
    scope.querySelectorAll('[data-hpiece-restore]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        var key = btn.getAttribute('data-hpiece-restore'), data = loadData();
        data.site.heroHidden = data.site.heroHidden || {};
        delete data.site.heroHidden[key];
        saveData(data, true); rerenderCurrentPage(); showToast('restored ' + key + ' ✓');
      };
    });
    scope.querySelectorAll('[data-hpiece-drag]').forEach(function (handle) {
      var key = handle.getAttribute('data-hpiece-drag');
      var piece = handle.closest('.hero-piece');
      if (!piece) return;
      var dragging = false, startX = 0, startY = 0, baseX = 0, baseY = 0;
      handle.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        var data = loadData(), off = (data.site.heroOffsets && data.site.heroOffsets[key]) || { x: 0, y: 0 };
        dragging = true; startX = e.clientX; startY = e.clientY;
        baseX = Number(off.x) || 0; baseY = Number(off.y) || 0;
        handle.setPointerCapture(e.pointerId);
      });
      handle.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var nx = Math.round(baseX + (e.clientX - startX));
        var ny = Math.round(baseY + (e.clientY - startY));
        piece.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
      });
      handle.addEventListener('pointerup', function (e) {
        if (!dragging) return;
        dragging = false; handle.releasePointerCapture(e.pointerId);
        var data = loadData();
        data.site.heroOffsets = data.site.heroOffsets || {};
        data.site.heroOffsets[key] = { x: Math.round(baseX + (e.clientX - startX)), y: Math.round(baseY + (e.clientY - startY)) };
        saveData(data, true); showToast(key + ' moved ✓');
      });
    });
  }

  function bindHeroCenterDrag() {
    var handle = document.getElementById('hero-move-handle');
    var box = document.getElementById('hero-center-box');
    if (!handle || !box) return;
    var dragging = false, startX = 0, startY = 0, baseX = 0, baseY = 0;
    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      var data = loadData(), off = data.site.heroOffset || { x: 0, y: 0 };
      dragging = true; startX = e.clientX; startY = e.clientY;
      baseX = Number(off.x) || 0; baseY = Number(off.y) || 0;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var nx = Math.round(baseX + (e.clientX - startX));
      var ny = Math.round(baseY + (e.clientY - startY));
      box.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
    });
    handle.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false; handle.releasePointerCapture(e.pointerId);
      var nx = Math.round(baseX + (e.clientX - startX));
      var ny = Math.round(baseY + (e.clientY - startY));
      var data = loadData();
      data.site.heroOffset = { x: nx, y: ny };
      saveData(data, true);
      showToast('title box moved ✓');
    });
  }

  function bindCustomBlockDrags(scope) {
    scope.querySelectorAll('[data-block-drag]').forEach(function (handle) {
      var idx = Number(handle.getAttribute('data-block-drag'));
      var block = handle.closest('.custom-block');
      if (!block) return;
      var dragging = false, startX = 0, startY = 0, baseX = 0, baseY = 0;
      handle.addEventListener('pointerdown', function (e) {
        e.preventDefault(); e.stopPropagation();
        var data = loadData(), b = data.customBlocks[idx] || {};
        dragging = true; startX = e.clientX; startY = e.clientY;
        baseX = Number(b.offsetX) || 0; baseY = Number(b.offsetY) || 0;
        block.classList.add('is-dragging');
        handle.setPointerCapture(e.pointerId);
      });
      handle.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var nx = Math.round(baseX + (e.clientX - startX));
        var ny = Math.round(baseY + (e.clientY - startY));
        block.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
      });
      handle.addEventListener('pointerup', function (e) {
        if (!dragging) return;
        dragging = false; block.classList.remove('is-dragging');
        handle.releasePointerCapture(e.pointerId);
        var data = loadData();
        if (data.customBlocks[idx]) {
          data.customBlocks[idx].offsetX = Math.round(baseX + (e.clientX - startX));
          data.customBlocks[idx].offsetY = Math.round(baseY + (e.clientY - startY));
          saveData(data, true);
          showToast('text box moved ✓');
        }
      });
    });
  }

  function renderAbout(data) {
    var root = document.getElementById('page-root'), a = data.about;
    var paragraphs = (a.paragraphs || []).map(function (p, i) { return '<div class="edit-host">' + chipBar('para', i, false) + '<p data-edit="about.paragraphs.' + i + '">' + escapeHtml(p) + '</p></div>'; }).join('');
    var skills = (a.skills || []).map(function (s, i) { return '<span class="tag-pill skill-edit-pill"><span data-edit="about.skills.' + i + '">' + escapeHtml(s) + '</span><button type="button" class="skill-mini-x" title="Duplicate" data-chip="dup" data-kind="skill" data-idx="' + i + '">⧉</button><button type="button" class="skill-mini-x" title="Delete" data-chip="del" data-kind="skill" data-idx="' + i + '">×</button></span>'; }).join('');
    var expRows = (a.experience || []).map(function (ex, i) {
      return '<tr><td><div class="finder-name-cell"><span class="folder-graphic mini"></span><span data-edit="about.experience.' + i + '.role">' + escapeHtml(ex.role) + '</span></div></td><td class="finder-muted" data-edit="about.experience.' + i + '.place">' + escapeHtml(ex.place) + '</td><td class="finder-muted" style="white-space:nowrap;" data-edit="about.experience.' + i + '.period">' + escapeHtml(ex.period) + '</td><td style="text-align:right;white-space:nowrap;"><span class="inline-row-actions"><button type="button" class="chip-btn light" data-chip="dup" data-kind="exp" data-idx="' + i + '">⧉</button><button type="button" class="chip-btn light del" data-chip="del" data-kind="exp" data-idx="' + i + '">×</button></span></td></tr>';
    }).join('');

    root.innerHTML =
      '<div class="container" style="padding-bottom:48px;">' +
      '  <div class="page-header"><span class="speech-pill eyebrow" data-edit="about.badge">' + escapeHtml(a.badge || 'about me') + '</span><h1 data-edit="about.pageTitle">' + escapeHtml(a.pageTitle || 'a little bit about me') + '</h1></div>' +
      '  <div class="about-grid" style="margin-bottom:72px;">' +
      '    <div class="mac-window portrait-card">' + windowBar(a.photoFilename || 'photo-booth-001.jpg') + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(a.photo) + '" alt="portrait" data-edit-img="about.photo" /></div></div>' +
      '    <div class="about-copy"><h2 data-edit="about.heading">' + escapeHtml(a.heading) + '</h2>' + paragraphs + '<div class="edit-add-row" style="margin:8px 0 14px;padding:8px;"><button type="button" class="add-pill" data-quick="add-para">+ paragraph</button><button type="button" class="add-pill" data-quick="add-skill">+ skill</button></div><div class="skills-wrap">' + skills + '</div><div style="margin-top:26px;"><a class="pill-btn primary small" href="contents.html">next: table of contents →</a></div></div>' +
      '  </div>' +
      '  <div class="section-header"><h2 data-edit="about.timelineHeading">' + escapeHtml(a.timelineHeading || 'timeline & background') + '</h2><p data-edit="about.timelineSubtitle">' + escapeHtml(a.timelineSubtitle || 'places i’ve learned, designed, and built things.') + '</p></div>' +
      '  <div class="mac-window finder-window">' + windowBar('timeline — ' + (a.experience || []).length + ' items') + '<table class="finder-table"><thead><tr><th>role</th><th>studio / place</th><th>years</th><th></th></tr></thead><tbody>' + expRows + '</tbody></table></div>' +
      '  <div class="edit-add-row" style="max-width:820px;margin-bottom:32px;"><button type="button" class="add-pill" data-quick="add-exp">+ add timeline row</button></div>' +
      '</div>' + contactCtaHtml(data, false);
    bindInteractiveControls(root);
  }

  function renderContents(data) {
    var root = document.getElementById('page-root'), toc = data.contents || { heading: 'table of contents', intro: '', items: [] };
    var chapterCards = (toc.items || []).map(function (item, idx) {
      return '<div class="edit-host">' + chipBar('toc', idx, false) + '<a class="mac-window" href="' + escapeHtml(item.link || '#') + '" style="display:block;">' + windowBar((item.num || String(idx + 1).padStart(2, '0')) + ' — ' + item.title) + '<div style="padding:20px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;"><strong style="font-size:17px;" data-edit="contents.items.' + idx + '.title">' + escapeHtml(item.title) + '</strong><span class="tag-pill" data-edit="contents.items.' + idx + '.year">' + escapeHtml(item.year || '') + '</span></div><p style="margin:0 0 10px;color:var(--muted);font-size:14.5px;" data-edit="contents.items.' + idx + '.summary">' + escapeHtml(item.summary || '') + '</p><div style="font-size:12.5px;color:var(--blue);" data-edit="contents.items.' + idx + '.category">' + escapeHtml(item.category || '') + '</div></div></a></div>';
    }).join('');
    root.innerHTML = '<div class="container" style="padding-bottom:64px;"><div class="page-header"><span class="speech-pill eyebrow" data-edit="contents.pageBadge">' + escapeHtml(toc.pageBadge || 'index · navigation') + '</span><h1 data-edit="contents.heading">' + escapeHtml(toc.heading) + '</h1><p data-edit="contents.intro">' + escapeHtml(toc.intro) + '</p></div>' + contentsFinderHtml(data) + '<div class="gallery-grid" style="margin-top:44px;max-width:820px;">' + chapterCards + '</div><div style="text-align:center;margin-top:42px;"><a class="pill-btn primary small" href="work.html">next: browse works →</a></div></div>' + contactCtaHtml(data, false);
    bindInteractiveControls(root);
  }

  function renderWork(data) {
    var root = document.getElementById('page-root'), allTags = [];
    (data.projects || []).forEach(function (p) { (p.tags || []).forEach(function (t) { if (!/^\d{4}$/.test(t) && allTags.indexOf(t) === -1) allTags.push(t); }); });
    function drawList(activeTag) {
      var filtered = (data.projects || []).filter(function (p) { return activeTag === 'all' || (p.tags || []).indexOf(activeTag) !== -1; });
      var filterHtml = ['all'].concat(allTags).map(function (t) { return '<button type="button" class="filter-btn ' + (t === activeTag ? 'active' : '') + '" data-tag="' + escapeHtml(t) + '">' + escapeHtml(t) + '</button>'; }).join('');
      var workLayout = (data.site.theme && data.site.theme.workLayout) || 'stack';
      var listHtml = renderWorksCollectionHtml(filtered, data.projects || [], workLayout);
      var wp = data.worksPage || {};
      root.innerHTML = '<div class="container" style="padding-bottom:84px;"><div class="page-header"><span class="speech-pill eyebrow" data-edit="worksPage.pageBadge">' + escapeHtml(wp.pageBadge || ('archive · ' + (data.projects || []).length + ' works')) + '</span><h1 data-edit="worksPage.heading">' + escapeHtml(wp.heading || 'selected works') + '</h1><p data-edit="worksPage.pageSubtitle">' + escapeHtml(wp.pageSubtitle || 'browse case studies by category, or edit/duplicate right in place.') + '</p></div><div class="filter-bar">' + filterHtml + '</div><div class="edit-add-row" style="max-width:780px;margin-bottom:28px;"><button type="button" class="add-pill" data-quick="add-work">+ add new work</button><button type="button" class="add-pill" data-quick="add-video-work">+ add video work</button></div>' + listHtml + '</div>' + contactCtaHtml(data, false);
      root.querySelectorAll('.filter-btn').forEach(function (btn) { btn.addEventListener('click', function () { drawList(btn.getAttribute('data-tag')); }); });
      bindCarouselControls(root);
      bindInteractiveControls(root);
      applyInlineEditAttributes();
    }
    drawList('all');
  }

  function renderProject(data) {
    var root = document.getElementById('page-root'), params = new URLSearchParams(window.location.search), slug = params.get('slug');
    var list = data.projects || [], idx = list.findIndex(function (p) { return p.slug === slug; });
    if (idx === -1) idx = 0;
    var project = list[idx];
    if (!project) { root.innerHTML = '<div class="container" style="padding:120px 24px;text-align:center;"><h1>no works yet</h1></div>'; return; }
    var next = list[(idx + 1) % list.length];
    var galleryHtml = (project.gallery || []).map(function (img, gIdx) {
      return '<div class="edit-host"><div class="edit-chip-bar"><button type="button" class="chip-btn" data-gact="dup" data-gidx="' + gIdx + '">⧉</button><button type="button" class="chip-btn del" data-gact="del" data-gidx="' + gIdx + '">×</button></div><div class="editable-img-wrap"><img src="' + escapeHtml(img) + '" alt="gallery ' + (gIdx + 1) + '" data-edit-img="projects.' + idx + '.gallery.' + gIdx + '" /></div></div>';
    }).join('');
    document.title = project.name + ' — ' + data.site.brand;
    root.innerHTML =
      '<div class="container"><div class="case-header"><a class="back-link" href="work.html">← all works</a><div class="project-badge-row"><span class="speech-pill" data-edit="projects.' + idx + '.name">' + escapeHtml(project.name) + '</span><span class="tag-pill" data-edit="projects.' + idx + '.year">' + escapeHtml(project.year) + '</span></div><h1 data-edit="projects.' + idx + '.tagline">' + escapeHtml(project.tagline) + '</h1><p class="case-lead" data-edit="projects.' + idx + '.summary">' + escapeHtml(project.summary) + '</p><div class="case-meta-strip"><div><small>context / client</small><strong data-edit="projects.' + idx + '.client">' + escapeHtml(project.client) + '</strong></div><div><small>role</small><strong data-edit="projects.' + idx + '.role">' + escapeHtml(project.role) + '</strong></div><div><small>year</small><strong data-edit="projects.' + idx + '.year">' + escapeHtml(project.year) + '</strong></div></div></div>' +
      '<div style="max-width:920px;margin:0 auto;"><div class="mac-window">' + windowBar(project.filename || (project.videoUrl ? project.slug + '.mp4' : project.slug + '.jpg')) + (project.videoUrl ? '<div class="video-frame-wrap">' + toVideoEmbedHtml(project.videoUrl) + '</div>' : '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(project.cover) + '" alt="' + escapeHtml(project.name) + '" data-edit-img="projects.' + idx + '.cover" /></div>') + '</div></div>' +
      '<div class="case-story"><span class="story-eyebrow">the story</span><div class="story-block"><h2>the brief</h2><p data-edit="projects.' + idx + '.story.brief">' + escapeHtml((project.story || {}).brief) + '</p></div><div class="story-block"><h2>what i made</h2><p data-edit="projects.' + idx + '.story.made">' + escapeHtml((project.story || {}).made) + '</p></div><div class="story-block"><h2>how it landed</h2><p data-edit="projects.' + idx + '.story.outcome">' + escapeHtml((project.story || {}).outcome) + '</p></div></div>' +
      '<div class="gallery-grid">' + galleryHtml + '</div>' +
      '<div class="edit-add-row" style="max-width:920px;"><button type="button" class="add-pill" id="proj-add-img">+ add gallery image</button></div></div>' +
      (next && list.length > 1 ? '<div class="next-project-box"><small>next work</small><a href="project.html?slug=' + encodeURIComponent(next.slug) + '">' + escapeHtml(next.tagline) + ' →</a></div>' : '');

    document.getElementById('proj-add-img').onclick = function () {
      pickAndCompressImage(function (dataUrl) {
        var latest = loadData(); latest.projects[idx].gallery = latest.projects[idx].gallery || [];
        latest.projects[idx].gallery.push(dataUrl); saveData(latest); rerenderCurrentPage(); showToast('gallery image added ✓');
      });
    };
    root.querySelectorAll('[data-gact]').forEach(function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-gact'), gi = Number(b.getAttribute('data-gidx')), latest = loadData();
        var g = latest.projects[idx].gallery;
        if (act === 'dup') { g.splice(gi + 1, 0, g[gi]); showToast('image duplicated ⧉'); }
        else if (act === 'del') { g.splice(gi, 1); showToast('image removed'); }
        saveData(latest); rerenderCurrentPage();
      };
    });
  }

  function renderContact(data) {
    var root = document.getElementById('page-root');
    root.innerHTML = contactCtaHtml(data, true);
    var form = document.getElementById('contact-form');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var latest = loadData(); latest.messages = latest.messages || [];
      latest.messages.unshift({ id: 'msg-' + Date.now(), name: document.getElementById('cf-name').value.trim(), email: document.getElementById('cf-email').value.trim(), subject: document.getElementById('cf-subject').value.trim(), message: document.getElementById('cf-message').value.trim(), createdAt: new Date().toLocaleString() });
      saveData(latest, true); form.reset();
      var status = document.getElementById('cf-status'); status.textContent = 'message saved locally inside master login → cta & contact.'; status.style.display = 'block';
      showToast('message saved ✓');
    });
    bindInteractiveControls(root);
  }

  function rerenderCurrentPage() {
    var data = loadData();
    applyTheme(data);
    renderChrome();
    var page = currentPage();
    var brand = (data.site && data.site.brand) ? stripHtmlToText(data.site.brand) : 'portfolio';
    var pageTitles = {
      home: brand + ' — portfolio',
      about: 'about — ' + brand,
      contents: 'contents — ' + brand,
      work: 'works — ' + brand,
      contact: 'contact — ' + brand
    };
    if (pageTitles[page]) document.title = pageTitles[page];
    if (data.site && data.site.logoUrl) {
      var fav = document.getElementById('ds-favicon');
      if (!fav) { fav = document.createElement('link'); fav.id = 'ds-favicon'; fav.rel = 'icon'; document.head.appendChild(fav); }
      fav.href = data.site.logoUrl;
    }
    if (page === 'home') renderHome(data);
    else if (page === 'about') renderAbout(data);
    else if (page === 'contents') renderContents(data);
    else if (page === 'work') renderWork(data);
    else if (page === 'project') renderProject(data);
    else if (page === 'contact') renderContact(data);
    applyInlineEditAttributes();
    applyElementAligns(data);
    setupScrollReveals(data);
  }

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      if (isUnlocked()) setLiveEdit(!isLiveEditOn()); else openLoginModal();
      return;
    }
    if (!isUnlocked()) return;
    var active = document.activeElement;
    var inTextField = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
    // Let native Ctrl+Z / Ctrl+Y / Ctrl+X / Ctrl+C / Ctrl+V work inside text inputs & contenteditable boxes!
    if (inTextField) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
      e.preventDefault(); performUndo();
    } else if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'z')) {
      e.preventDefault(); performRedo();
    }
  });

  document.addEventListener('DOMContentLoaded', rerenderCurrentPage);

  /* Expose tiny API for admin.html */
  window.DockfolioStudio = {
    loadData: loadData, saveData: saveData, resetData: resetData, applyTheme: applyTheme,
    performUndo: performUndo, performRedo: performRedo,
    getUndoCount: function () { return readStack(UNDO_KEY).length; },
    getRedoCount: function () { return readStack(REDO_KEY).length; },
    isUnlocked: isUnlocked, unlockSession: unlockSession, lockSession: lockSession,
    setLiveEdit: setLiveEdit, updateMasterPassword: updateMasterPassword,
    downloadDataJs: downloadDataJs, downloadJsonBackup: downloadJsonBackup,
    loadGitHubConfig: loadGitHubConfig, saveGitHubConfig: saveGitHubConfig,
    clearGitHubConfig: clearGitHubConfig, publishToGitHub: publishToGitHub,
    pickAndCompressImage: pickAndCompressImage, showToast: showToast,
    renderChrome: renderChrome, escapeHtml: escapeHtml, slugify: slugify,
    duplicateInArray: duplicateInArray, moveInArray: moveInArray,
    openCustomizeDrawer: openCustomizeDrawer, THEME_PRESETS: THEME_PRESETS,
    SOCIAL_ICONS: SOCIAL_ICONS
  };
})();
