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
    himal: { name: 'himal brand', bg: '#f6f5f1', surface: '#ffffff', ink: '#1e293b', muted: '#64748b', accentBlue: '#0f2138', accentYellow: '#f2ac28' },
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

  function mergeUserContentVault(baseData, vault) {
    var out = deepClone(baseData || {});
    if (!vault || typeof vault !== 'object') return out;
    if (Array.isArray(vault.projects)) out.projects = deepClone(vault.projects);
    if (Array.isArray(vault.templates)) out.templates = deepClone(vault.templates);
    if (vault.aboutOverride && typeof vault.aboutOverride === 'object') {
      out.about = Object.assign({}, out.about || {}, deepClone(vault.aboutOverride));
    }
    if (vault.contactOverride && typeof vault.contactOverride === 'object') {
      out.contact = Object.assign({}, out.contact || {}, deepClone(vault.contactOverride));
    }
    if (vault.vaultUpdatedAt) out.vaultUpdatedAt = vault.vaultUpdatedAt;
    return out;
  }

  function loadData() {
    var baseRaw = mergeUserContentVault(window.DEFAULT_PORTFOLIO_DATA || {}, window.USER_PORTFOLIO_CONTENT || null);
    var fallback = ensureTheme(deepClone(baseRaw));
    if (!Array.isArray(fallback.templates)) fallback.templates = [];
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return fallback;
      // If a newer published data.js OR portfolio-content/projects.js was deployed, prefer it over stale browser cache!
      var pubTs = Math.max(Date.parse(fallback.publishedAt || '') || 0, Date.parse(fallback.vaultUpdatedAt || '') || 0);
      var locTs = Math.max(Date.parse(saved.updatedAt || '') || 0, Date.parse(saved.publishedAt || '') || 0, Date.parse(saved.vaultUpdatedAt || '') || 0);
      if (pubTs > locTs) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback)); } catch (e2) {}
        return fallback;
      }
      return migrateStalePortfolioLabels(ensureTheme(Object.assign({}, fallback, saved, {
        auth: Object.assign({}, fallback.auth, saved.auth || {}),
        site: Object.assign({}, fallback.site, saved.site || {}, {
          theme: Object.assign({}, (fallback.site && fallback.site.theme) || {}, (saved.site && saved.site.theme) || {})
        }),
        about: Object.assign({}, fallback.about, saved.about || {}),
        contents: Object.assign({}, fallback.contents, saved.contents || {}),
        worksPage: Object.assign({}, fallback.worksPage, saved.worksPage || {}),
        contact: Object.assign({}, fallback.contact, saved.contact || {}),
        templates: Array.isArray(saved.templates) ? saved.templates : (fallback.templates || [])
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

  /* ---------- GitHub Config & Overwrite-Safe Publish API ---------- */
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

  function encodeRepoPath(p) {
    return String(p || '')
      .replace(/\\/g, '/')
      .replace(/^\/+|\/+$/g, '')
      .split('/')
      .filter(Boolean)
      .map(encodeURIComponent)
      .join('/');
  }

  function arrayBufferToBase64(buffer) {
    var bytes = new Uint8Array(buffer);
    var chunkSize = 0x8000;
    var binary = '';
    for (var i = 0; i < bytes.length; i += chunkSize) {
      var sub = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, sub);
    }
    return btoa(binary);
  }

  function ghErrorMessage(status, ctx) {
    if (status === 401) return 'github token invalid or expired (401) — check your fine-grained PAT.';
    if (status === 403) return 'github permission denied (403) — grant "Contents: Read and write" to this repo.';
    if (status === 404) return 'github repo, branch, or path not found (404) during ' + ctx + '.';
    return 'github ' + ctx + ' failed (' + status + ').';
  }

  async function uploadFileToGitHub(cfg, rawPath, base64Content, commitMessage) {
    cfg = cfg || loadGitHubConfig();
    if (!cfg.owner || !cfg.repo || !cfg.token) {
      throw new Error('connect your github repo & token first in admin → security & github.');
    }
    var filePath = encodeRepoPath(rawPath);
    if (!filePath) throw new Error('invalid file path for github upload.');
    var branch = (cfg.branch || 'main').trim() || 'main';
    var apiBase = 'https://api.github.com/repos/' + encodeURIComponent(cfg.owner.trim()) + '/' + encodeURIComponent(cfg.repo.trim()) + '/contents/' + filePath;
    var headers = {
      Authorization: 'Bearer ' + cfg.token.trim(),
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    };

    var maxAttempts = 3;
    for (var attempt = 1; attempt <= maxAttempts; attempt++) {
      var sha = null;
      // Always bypass browser/proxy cache so we never send a stale SHA (fixes 409 overwrite errors!)
      var getUrl = apiBase + '?ref=' + encodeURIComponent(branch) + '&_t=' + Date.now() + '_' + attempt;
      var getRes = await fetch(getUrl, { method: 'GET', headers: headers, cache: 'no-store' });
      if (getRes.ok) {
        var meta = await getRes.json();
        sha = meta && meta.sha ? meta.sha : null;
      } else if (getRes.status !== 404) {
        throw new Error(ghErrorMessage(getRes.status, 'lookup'));
      }

      var body = {
        message: commitMessage || ('Update ' + rawPath + ' via Master Studio'),
        content: base64Content,
        branch: branch
      };
      if (sha) body.sha = sha;

      var putRes = await fetch(apiBase, {
        method: 'PUT',
        headers: headers,
        cache: 'no-store',
        body: JSON.stringify(body)
      });

      if (putRes.ok) {
        var out = await putRes.json();
        out._action = sha ? 'updated' : 'created';
        return out;
      }
      // Retry cleanly on SHA mismatch / conflict (409 or 422) after fetching newest SHA
      if ((putRes.status === 409 || putRes.status === 422) && attempt < maxAttempts) {
        await new Promise(function (r) { setTimeout(r, 350 * attempt); });
        continue;
      }
      throw new Error(ghErrorMessage(putRes.status, 'upload'));
    }
  }

  async function publishToGitHub(data, commitMessage) {
    var cfg = loadGitHubConfig();
    var targetPath = (cfg.path || 'data.js').replace(/^\/+/, '');
    var stamp = new Date().toISOString();
    var payload = deepClone(data || loadData());
    payload.schemaVersion = 2;
    payload.publishedAt = stamp;
    payload.updatedAt = stamp;
    var source = '/* dockfolio studio — exported portfolio data */\nwindow.DEFAULT_PORTFOLIO_DATA = ' + JSON.stringify(payload, null, 2) + ';\n';
    var res = await uploadFileToGitHub(cfg, targetPath, utf8ToBase64(source), commitMessage || 'Update portfolio via Master Studio');
    // Keep local browser cache aligned with what was just committed so reloads never show stale state
    try {
      window.DEFAULT_PORTFOLIO_DATA = deepClone(payload);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {}
    return res;
  }

  function getRepoBaseDir(cfg) {
    var p = String((cfg && cfg.path) || 'data.js').replace(/\\/g, '/').replace(/^\/+/, '');
    var idx = p.lastIndexOf('/');
    return idx === -1 ? '' : p.slice(0, idx).replace(/^\/+|\/+$/g, '');
  }

  function buildUserContentJsSource(data) {
    var src = data || loadData();
    var vault = {
      schemaVersion: 1,
      vaultUpdatedAt: new Date().toISOString(),
      projects: Array.isArray(src.projects) ? deepClone(src.projects) : [],
      templates: Array.isArray(src.templates) ? deepClone(src.templates) : [],
      aboutOverride: null,
      contactOverride: null
    };
    return (
      '/* dockfolio studio — separate user content vault (portfolio-content/projects.js) */\n' +
      '/* Keep portfolio-content/ untouched when updating site code files! */\n' +
      'window.USER_PORTFOLIO_CONTENT = ' + JSON.stringify(vault, null, 2) + ';\n'
    );
  }

  async function downloadProjectsVaultJs(data) {
    var source = buildUserContentJsSource(data);
    if (window.showSaveFilePicker) {
      try {
        var handle = await window.showSaveFilePicker({ suggestedName: 'projects.js', types: [{ description: 'JavaScript File', accept: { 'text/javascript': ['.js'] } }] });
        var writable = await handle.createWritable();
        await writable.write(source);
        await writable.close();
        showToast('projects.js saved into vault ✓');
        return;
      } catch (err) { if (err && err.name === 'AbortError') return; }
    }
    triggerDownload(source, 'projects.js', 'text/javascript;charset=utf-8');
    showToast('downloaded projects.js — place inside portfolio-content/ ✓');
  }

  async function publishProjectsVaultToGitHub(data, commitMessage) {
    var cfg = loadGitHubConfig();
    var baseDir = getRepoBaseDir(cfg);
    var vaultPath = (baseDir ? baseDir + '/' : '') + 'portfolio-content/projects.js';
    var stamp = new Date().toISOString();
    var src = deepClone(data || loadData());
    src.vaultUpdatedAt = stamp;
    var vaultObj = {
      schemaVersion: 1,
      vaultUpdatedAt: stamp,
      projects: Array.isArray(src.projects) ? deepClone(src.projects) : [],
      templates: Array.isArray(src.templates) ? deepClone(src.templates) : [],
      aboutOverride: null,
      contactOverride: null
    };
    var source =
      '/* dockfolio studio — separate user content vault (portfolio-content/projects.js) */\n' +
      '/* Keep portfolio-content/ untouched when updating site code files! */\n' +
      'window.USER_PORTFOLIO_CONTENT = ' + JSON.stringify(vaultObj, null, 2) + ';\n';
    var res = await uploadFileToGitHub(cfg, vaultPath, utf8ToBase64(source), commitMessage || 'Rewrite portfolio-content/projects.js via Master Studio');
    try {
      window.USER_PORTFOLIO_CONTENT = deepClone(vaultObj);
      src.updatedAt = stamp;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(src));
    } catch (e) {}
    return res;
  }

  function extractAssignedJson(text, marker) {
    try {
      var idx = String(text || '').indexOf(marker);
      if (idx === -1) return null;
      var eqIdx = text.indexOf('=', idx);
      if (eqIdx === -1) return null;
      var startBrace = text.indexOf('{', eqIdx);
      var endBrace = text.lastIndexOf('}');
      if (startBrace === -1 || endBrace <= startBrace) return null;
      return JSON.parse(text.slice(startBrace, endBrace + 1));
    } catch (e) {
      return null;
    }
  }

  /* ---------- Live Data + Vault Freshness Sync (Defeats GitHub Pages 10-min CDN cache!) ---------- */
  async function syncLiveDataFreshness(force) {
    if (!location || (location.protocol !== 'http:' && location.protocol !== 'https:')) return false;
    if (!force && isUnlocked() && isLiveEditOn()) return false;
    try {
      var tsNow = Date.now();
      var remoteData = null;
      var remoteVault = null;
      try {
        var baseRes = await fetch('data.js?t=' + tsNow, { cache: 'no-store' });
        if (baseRes.ok) remoteData = extractAssignedJson(await baseRes.text(), 'window.DEFAULT_PORTFOLIO_DATA');
      } catch (e1) {}
      try {
        var vaultRes = await fetch('portfolio-content/projects.js?t=' + tsNow, { cache: 'no-store' });
        if (vaultRes.ok) remoteVault = extractAssignedJson(await vaultRes.text(), 'window.USER_PORTFOLIO_CONTENT');
      } catch (e2) {}
      if (!remoteData && !remoteVault) return false;
      var remoteTs = Math.max(
        Date.parse((remoteData && remoteData.publishedAt) || '') || 0,
        Date.parse((remoteVault && remoteVault.vaultUpdatedAt) || '') || 0
      );
      var cur = loadData();
      var localTs = Math.max(
        Date.parse(cur.updatedAt || '') || 0,
        Date.parse(cur.publishedAt || '') || 0,
        Date.parse(cur.vaultUpdatedAt || '') || 0
      );
      if (force || (remoteTs > localTs)) {
        if (remoteData) window.DEFAULT_PORTFOLIO_DATA = remoteData;
        if (remoteVault) window.USER_PORTFOLIO_CONTENT = remoteVault;
        var merged = ensureTheme(mergeUserContentVault(window.DEFAULT_PORTFOLIO_DATA || {}, window.USER_PORTFOLIO_CONTENT || null));
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(merged)); } catch (e) {}
        if (currentPage() !== 'admin') rerenderCurrentPage();
        else applyTheme(merged);
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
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
        '    <button type="button" class="mobile-menu-btn" id="mobile-menu-toggle" aria-label="Menu">menu</button>' +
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
      // Clean v22 default: no pyramid/rainbow staircase unless explicitly selected!
      var fMode = (site.theme && site.theme.rainbowFooter === true && fbg.mode && fbg.mode !== 'steps')
        ? fbg.mode
        : (fbg.mode && fbg.mode !== 'steps' ? fbg.mode : 'none');
      document.body.classList.toggle('footer-bg-none', fMode === 'none');

      var fHeight = Number(fbg.height || 200);
      var fBlur = fbg.blur != null ? Number(fbg.blur) : 22;
      var c1 = fbg.c1 || '#0f2138';
      var c2 = fbg.c2 || '#f26419';
      var c3 = fbg.c3 || '#1d3557';
      var fTextStyle = fbg.textColor ? ' style="color:' + escapeHtml(fbg.textColor) + ';"' : '';
      var footerPadStyle = (fMode === 'none' || fMode === 'image') ? '' : ' style="padding-top:' + Math.max(60, fHeight - 40) + 'px;"';

      var bgMarkup = '';
      if (fMode === 'image' && fbg.imageUrl) {
        bgMarkup = '<div class="footer-banner-wrap"><img src="' + escapeHtml(fbg.imageUrl) + '" alt="footer banner" style="opacity:' + (fbg.opacity != null ? fbg.opacity : 1) + ';" /></div>';
      } else if (fMode !== 'none') {
        var blurPx = fMode === 'solid' ? 0 : fBlur;
        bgMarkup = '<div class="rainbow-glow-wrap" id="footer-bg-click" title="Click to edit footer background"><div class="rainbow-glow-blur-layer" style="height:' + fHeight + 'px;filter:blur(' + blurPx + 'px);">' + renderFooterShapeSvg(fMode, c1, c2, c3) + '</div></div>';
      }

      var uploadZoneHtml =
        '<div class="footer-upload-zone">' +
        '  <div><strong>bottom footer banner / media</strong><small>' + (fbg.imageUrl && fMode === 'image' ? 'custom image active — replace or remove anytime.' : 'upload any banner image, artwork, or graphic here.') + '</small></div>' +
        '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '    <button type="button" class="pill-btn primary small" id="footer-quick-upload">↑ upload image</button>' +
        '    <button type="button" class="pill-btn secondary small" id="footer-bg-edit-btn">✎ customize</button>' +
        (fMode !== 'none' ? '<button type="button" class="pill-btn danger small" id="footer-bg-remove-btn">× remove</button>' : '') +
        '  </div>' +
        '</div>';

      footerHost.innerHTML =
        '<footer class="rainbow-footer"' + footerPadStyle + '>' +
        uploadZoneHtml +
        bgMarkup +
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
      var fQuickUp = document.getElementById('footer-quick-upload');
      if (fQuickUp) fQuickUp.onclick = function () {
        pickAndCompressImage(function (dataUrl) {
          var latest = loadData();
          latest.site.theme.rainbowFooter = true;
          latest.site.theme.footerBg = Object.assign({}, latest.site.theme.footerBg || {}, { mode: 'image', imageUrl: dataUrl, opacity: 1 });
          saveData(latest); applyTheme(latest); renderChrome(); applyInlineEditAttributes(); showToast('footer image uploaded ✓');
        }, 1600);
      };
      var fRemBtn = document.getElementById('footer-bg-remove-btn');
      if (fRemBtn) fRemBtn.onclick = function () {
        var latest = loadData();
        latest.site.theme.rainbowFooter = false;
        latest.site.theme.footerBg = Object.assign({}, latest.site.theme.footerBg || {}, { mode: 'none', imageUrl: '' });
        saveData(latest); applyTheme(latest); renderChrome(); applyInlineEditAttributes(); showToast('footer banner removed ✓');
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

  function toVideoEmbedHtml(rawUrl, autoplayLoop) {
    var url = String(rawUrl || '').trim();
    if (!url) {
      return '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:13px;padding:16px;text-align:center;">click ✎ to paste a youtube, vimeo, or .mp4 video link</div>';
    }
    var ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
      var ytQuery = autoplayLoop ? '?autoplay=1&mute=1&loop=1&playlist=' + ytMatch[1] + '&rel=0&playsinline=1' : '';
      return '<iframe src="https://www.youtube.com/embed/' + ytMatch[1] + ytQuery + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    }
    var vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      var vmQuery = autoplayLoop ? '?autoplay=1&muted=1&loop=1&autopause=0' : '';
      return '<iframe src="https://player.vimeo.com/video/' + vimeoMatch[1] + vmQuery + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    }
    var vidAttrs = autoplayLoop ? ' autoplay muted loop playsinline controls' : ' controls playsinline';
    return '<video src="' + escapeHtml(url) + '"' + vidAttrs + ' style="object-fit:contain;"></video>';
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
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="wv-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">edit-work.app</div><div></div></div>' +
      '<form class="form-body" id="wv-form">' +
      '  <div style="font-weight:700;font-size:15px;">edit video, behance &amp; alignment for "' + escapeHtml(p.name) + '"</div>' +
      '  <div class="field"><label>behance project link (shows "show in behance ↗" button)</label><input id="wv-behance" value="' + escapeHtml(p.behanceUrl || '') + '" placeholder="https://www.behance.net/gallery/..." /></div>' +
      '  <div class="field"><label>youtube, vimeo, or direct .mp4 / .webm url (optional)</label><input id="wv-url" value="' + escapeHtml(p.videoUrl || '') + '" placeholder="https://www.youtube.com/watch?v=..." /></div>' +
      '  <div class="field"><label>window filename</label><input id="wv-file" value="' + escapeHtml(p.filename || (p.slug + '.mp4')) + '" /></div>' +
      alignButtonsHtml('wv-align', p.align || 'left', 'card alignment') +
      '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <button type="submit" class="pill-btn primary small">save changes</button>' +
      '    <div style="display:flex;gap:6px;">' +
      (p.behanceUrl ? '<button type="button" class="pill-btn danger small" id="wv-clear-be">remove behance</button>' : '') +
      (p.videoUrl ? '<button type="button" class="pill-btn danger small" id="wv-clear">remove video</button>' : '') +
      '    </div>' +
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
    var clrBe = document.getElementById('wv-clear-be');
    if (clrBe) clrBe.onclick = function () {
      var d = loadData(); d.projects[idx].behanceUrl = '';
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('behance link removed');
    };
    document.getElementById('wv-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData();
      var beRaw = document.getElementById('wv-behance').value.trim();
      if (beRaw && !/^https?:\/\//i.test(beRaw)) beRaw = 'https://' + beRaw;
      d.projects[idx].behanceUrl = beRaw;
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

  function isVideoSource(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (!s) return false;
    if (s.indexOf('local-vid://') === 0 || s.indexOf('data:video/') === 0) return true;
    if (/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/|vimeo\.com\/)/.test(s)) return true;
    return /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/.test(s);
  }

  function renderUniversalMediaHtml(src, alt, editAttr) {
    var s = String(src || '').trim();
    if (isVideoSource(s)) {
      if (s.indexOf('local-vid://') === 0) {
        var vidId = s.slice('local-vid://'.length);
        return '<div class="video-frame-wrap universal-video-wrap"><video data-local-vid="' + escapeHtml(vidId) + '" controls playsinline muted loop preload="metadata" style="width:100%;height:100%;object-fit:contain;background:#09111f;"></video></div>';
      }
      return '<div class="video-frame-wrap universal-video-wrap">' + toVideoEmbedHtml(s) + '</div>';
    }
    return '<img src="' + escapeHtml(s) + '" alt="' + escapeHtml(alt || '') + '"' + (editAttr ? ' data-edit-img="' + escapeHtml(editAttr) + '"' : '') + ' />';
  }

  /* Persistent IndexedDB Video Store (instant direct-from-device playback offline & online!) */
  var VID_DB = 'dockfolio_videos_v1', VID_STORE = 'videos';
  var localVidUrls = {};
  function openVideoDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
      var req = indexedDB.open(VID_DB, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(VID_STORE)) db.createObjectStore(VID_STORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function saveLocalVideo(file) {
    return file.arrayBuffer().then(function (buf) {
      var ext = String(file.name || '').toLowerCase().split('.').pop();
      var mime = file.type || (ext === 'mov' ? 'video/quicktime' : ext === 'webm' ? 'video/webm' : 'video/mp4');
      var rec = { id: 'vid_' + Date.now() + '_' + Math.floor(Math.random() * 9999), name: file.name, type: mime, size: file.size || buf.byteLength, data: buf };
      return openVideoDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(VID_STORE, 'readwrite');
          tx.objectStore(VID_STORE).put(rec);
          tx.oncomplete = function () { resolve(rec); };
          tx.onerror = function () { reject(tx.error); };
        });
      });
    });
  }
  function hydrateLocalMedia(scope) {
    var root = scope || document;
    var nodes = root.querySelectorAll('video[data-local-vid]');
    if (!nodes.length) return;
    openVideoDb().then(function (db) {
      nodes.forEach(function (el) {
        var id = el.getAttribute('data-local-vid');
        if (!id || el.getAttribute('data-vid-hydrated') === '1') return;
        if (localVidUrls[id]) {
          el.src = localVidUrls[id];
          el.setAttribute('data-vid-hydrated', '1');
          return;
        }
        var tx = db.transaction(VID_STORE, 'readonly');
        var req = tx.objectStore(VID_STORE).get(id);
        req.onsuccess = function () {
          var rec = req.result;
          if (!rec) return;
          var blob = rec.data instanceof ArrayBuffer ? new Blob([rec.data], { type: rec.type || 'video/mp4' }) : rec.blob;
          if (!blob) return;
          var u = URL.createObjectURL(blob);
          localVidUrls[id] = u;
          el.src = u;
          el.setAttribute('data-vid-hydrated', '1');
        };
      });
    }).catch(function () {});
  }

  function pickUniversalMedia(callback) {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,.gif,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v';
    input.onchange = function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var lname = String(file.name || '').toLowerCase();
      var isVid = (file.type && file.type.indexOf('video/') === 0) || /\.(mp4|webm|mov|m4v|ogv)$/.test(lname);
      var isGif = file.type === 'image/gif' || /\.gif$/.test(lname);
      if (isVid) {
        saveLocalVideo(file).then(function (rec) {
          callback('local-vid://' + rec.id, file.name, 'video', file);
        }).catch(function (err) {
          showToast('Could not load video: ' + (err && err.message ? err.message : 'unsupported file'));
        });
        return;
      }
      if (isGif) {
        var gr = new FileReader();
        gr.onload = function (ev) { callback(ev.target.result, file.name, 'gif', file); };
        gr.readAsDataURL(file);
        return;
      }
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var maxW = 1280;
          var scale = Math.min(1, maxW / img.width);
          var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
          var c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          callback(c.toDataURL('image/jpeg', 0.85), file.name, 'image', file);
        };
        img.onerror = function () { callback(ev.target.result, file.name, 'image', file); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function projectEntryHtml(project, idx) {
    var tags = (project.tags || []).map(function (t) { return '<span class="tag-pill">' + escapeHtml(t) + '</span>'; }).join('');
    var hasHeroVid = Boolean(project.videoUrl) || isVideoSource(project.cover);
    var heroSrc = project.videoUrl || project.cover;
    var mediaBody = hasHeroVid
      ? '<div class="mac-window">' + windowBar(project.filename || project.slug + '.mp4') + renderUniversalMediaHtml(heroSrc, project.name, '') + '</div>'
      : '<a class="mac-window project-preview-window" href="project.html?slug=' + encodeURIComponent(project.slug) + '">' + windowBar(project.filename || project.slug + '.png') + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(project.cover) + '" alt="' + escapeHtml(project.name) + '" data-edit-img="projects.' + idx + '.cover" /></div><span class="work-hover-pill">view case study ↗</span></a>';
    var behanceBtn = project.behanceUrl
      ? '<a class="behance-pill-link" href="' + escapeHtml(project.behanceUrl) + '" target="_blank" rel="noopener"><span class="be-mark">Bē</span>show in Behance ↗</a>'
      : '';
    return (
      '<article class="project-entry edit-host" data-align="' + escapeHtml(project.align || 'left') + '">' +
      chipBar('project', idx, true) +
      '  <div class="project-badge-row"><span class="speech-pill" data-edit="projects.' + idx + '.name">' + escapeHtml(project.name) + '</span><span class="waveform" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></span></div>' +
      '  <h3 data-edit="projects.' + idx + '.tagline">' + escapeHtml(project.tagline) + '</h3>' +
      '  <p data-edit="projects.' + idx + '.summary">' + escapeHtml(project.summary) + '</p>' +
      '  <div class="project-meta-row"><div class="tags-group">' + tags + '</div><div class="project-links-row">' + behanceBtn + '<a class="project-link" href="project.html?slug=' + encodeURIComponent(project.slug) + '">see the work →</a></div></div>' +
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
          exp: { arr: data.about.experience },
          edu: { arr: data.about.education }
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
        else if (q === 'add-exp') { data.about.experience.push({ role: 'New Role', place: 'Company', period: '2026' }); saveData(data); rerenderCurrentPage(); showToast('experience row added'); }
        else if (q === 'add-edu') { data.about.education = data.about.education || []; data.about.education.push({ role: 'New Qualification', place: 'Institute', period: '2026' }); saveData(data); rerenderCurrentPage(); showToast('education row added'); }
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
      '    <div class="contact-meta"><span data-edit="site.location">' + escapeHtml(s.location) + '</span><span>·</span><span data-edit="site.workType">' + escapeHtml(s.workType) + '</span><span>·</span><span data-edit="site.replyTime">' + escapeHtml(s.replyTime) + '</span>' +
      (s.email ? '<span>·</span><button type="button" class="copy-email-chip" data-copy-email="' + escapeHtml(s.email) + '">⧉ copy email</button>' : '') +
      '</div>';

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
  function renderFanHtml(items, prefix) {
    if (!items.length) return '<p style="text-align:center;color:var(--muted);">no works match.</p>';
    var cards = items.map(function (it, i) {
      var media = it.isVideo
        ? '<video src="' + escapeHtml(it.src) + '" muted loop playsinline preload="metadata"></video>'
        : '<img src="' + escapeHtml(it.src) + '" alt="' + escapeHtml(it.title) + '" loading="lazy" />';
      return '<div class="fan-card" data-fan-idx="' + i + '" data-fan-href="' + escapeHtml(it.href || '') + '">' +
        media +
        '<div class="fan-card__play">▶</div>' +
        '<div class="fan-card__label"><span>' + escapeHtml(it.cat || 'WORK') + '</span><strong>' + escapeHtml(it.title) + '</strong></div>' +
        '</div>';
    }).join('');
    return '<div class="fan-stage" data-fan-root="' + prefix + '">' +
      '<div class="fan-viewport">' + cards + '</div>' +
      '<div class="fan-controls">' +
        '<button type="button" class="fan-circle-btn" data-fan-prev aria-label="Previous">←</button>' +
        '<div class="fan-caption"><span data-fan-cat></span><strong data-fan-title></strong></div>' +
        '<button type="button" class="fan-circle-btn" data-fan-next aria-label="Next">→</button>' +
      '</div></div>';
  }

  function bindFanControls(scope) {
    scope.querySelectorAll('[data-fan-root]').forEach(function (stage) {
      var cards = Array.prototype.slice.call(stage.querySelectorAll('.fan-card'));
      if (!cards.length) return;
      var idx = Math.floor(cards.length / 2);
      var catEl = stage.querySelector('[data-fan-cat]');
      var titEl = stage.querySelector('[data-fan-title]');
      function update() {
        var total = cards.length;
        var spread = window.innerWidth < 680 ? 110 : 168;
        cards.forEach(function (c, i) {
          var diff = i - idx;
          if (diff > total / 2) diff -= total;
          if (diff < -total / 2) diff += total;
          var abs = Math.abs(diff);
          c.style.transform = 'translate3d(' + (diff * spread) + 'px,' + (abs * 14) + 'px,' + (-abs * 100) + 'px) rotateY(' + (-diff * 15) + 'deg) scale(' + Math.max(0.68, 1.02 - abs * 0.11) + ')';
          c.style.zIndex = String(20 - abs);
          c.style.opacity = abs > 3 ? '0' : String(Math.max(0.32, 1 - abs * 0.22));
          c.classList.toggle('is-active', diff === 0);
          var v = c.querySelector('video');
          if (v) { if (diff === 0) v.play().catch(function () {}); else v.pause(); }
        });
        var active = cards[idx];
        if (active && catEl) catEl.textContent = (active.querySelector('span') || {}).textContent || '';
        if (active && titEl) titEl.textContent = (active.querySelector('strong') || {}).textContent || '';
      }
      cards.forEach(function (c, i) {
        c.onclick = function () {
          if (i === idx) {
            var href = c.getAttribute('data-fan-href');
            if (href) { window.location.href = href; return; }
            var img = c.querySelector('img');
            if (img) openLightbox(img.src, img.alt);
          } else { idx = i; update(); }
        };
      });
      var prev = stage.querySelector('[data-fan-prev]');
      var next = stage.querySelector('[data-fan-next]');
      if (prev) prev.onclick = function () { idx = (idx - 1 + cards.length) % cards.length; update(); };
      if (next) next.onclick = function () { idx = (idx + 1) % cards.length; update(); };
      update();
    });
  }

  function renderDualMarqueeHtml(items) {
    if (!items.length) return '<p style="text-align:center;color:var(--muted);">no works match.</p>';
    function row(arr) {
      var doubled = arr.concat(arr);
      return doubled.map(function (it) {
        var tag = it.href ? 'a' : 'div';
        var hrefAttr = it.href ? ' href="' + escapeHtml(it.href) + '"' : '';
        var media = it.isVideo
          ? '<video src="' + escapeHtml(it.src) + '" muted loop autoplay playsinline preload="metadata"></video>'
          : '<img src="' + escapeHtml(it.src) + '" alt="' + escapeHtml(it.title || '') + '" loading="lazy" />';
        return '<' + tag + ' class="dmq-card"' + hrefAttr + '>' + media + (it.title ? '<span class="dmq-card__cap">' + escapeHtml(it.title) + '</span>' : '') + '</' + tag + '>';
      }).join('');
    }
    var mid = Math.max(1, Math.ceil(items.length / 2));
    var r1 = items.slice(0, mid);
    var r2 = items.slice(mid).length ? items.slice(mid) : items;
    return '<div class="dual-marquee-wrap" data-dmq-root>' +
      '<div class="dual-mq-row">' + row(r1) + '</div>' +
      '<div class="dual-mq-row is-reverse">' + row(r2) + '</div>' +
      '<div class="dmq-controls"><button type="button" class="fan-circle-btn" data-dmq-toggle aria-label="Pause or play marquee" style="width:34px;height:34px;font-size:12px;">❚❚</button><span>Hover to pause · Click any item to inspect</span></div>' +
      '</div>';
  }

  function bindDualMarqueeControls(scope) {
    scope.querySelectorAll('[data-dmq-root]').forEach(function (wrap) {
      var btn = wrap.querySelector('[data-dmq-toggle]');
      if (btn) btn.onclick = function () {
        var paused = wrap.classList.toggle('paused');
        btn.textContent = paused ? '▶' : '❚❚';
      };
    });
    scope.querySelectorAll('.jitter-card video').forEach(function (vid) {
      var card = vid.closest('.jitter-card');
      if (!card) return;
      card.addEventListener('mouseenter', function () { vid.play().catch(function () {}); });
      card.addEventListener('mouseleave', function () { vid.pause(); });
    });
  }

  function renderWorksCollectionHtml(list, allProjects, layout) {
    var mode = layout || 'stack';
    if (mode === 'fan') {
      return renderFanHtml(list.map(function (p) {
        return { src: p.videoUrl || p.cover, isVideo: Boolean(p.videoUrl) || isVideoSource(p.cover), title: p.name, cat: p.category || ((p.tags || [])[0] || p.year || 'WORK'), href: 'project.html?slug=' + encodeURIComponent(p.slug) };
      }), 'works');
    }
    if (mode === 'marquee' && list.length) {
      return renderDualMarqueeHtml(list.map(function (p) {
        return { src: p.videoUrl || p.cover, isVideo: Boolean(p.videoUrl) || isVideoSource(p.cover), title: p.name, href: 'project.html?slug=' + encodeURIComponent(p.slug) };
      }));
    }
    if (mode === 'jitter') {
      var jCards = list.map(function (p) {
        var src = p.videoUrl || p.cover;
        var isVid = Boolean(p.videoUrl) || isVideoSource(p.cover);
        var media = isVid && !/youtube|vimeo/i.test(src)
          ? '<video src="' + escapeHtml(src) + '" muted loop playsinline preload="metadata"></video>'
          : '<img src="' + escapeHtml(p.cover) + '" alt="' + escapeHtml(p.name) + '" loading="lazy" />';
        return '<a class="jitter-card" href="project.html?slug=' + encodeURIComponent(p.slug) + '">' +
          '<div class="jitter-mat">' + media + '</div>' +
          '<div class="jitter-meta"><strong>' + escapeHtml(p.name) + '</strong><span>' + escapeHtml(p.category || (p.tags || []).slice(0, 2).join(' · ') || p.year || '') + '</span></div>' +
          '</a>';
      }).join('');
      return '<div class="jitter-grid">' + (jCards || '<p style="text-align:center;color:var(--muted);">no works match.</p>') + '</div>';
    }
    if (mode === 'masonry') {
      var mCards = list.map(function (p) {
        var src = p.videoUrl || p.cover;
        var isVid = Boolean(p.videoUrl) || isVideoSource(p.cover);
        var media = isVid && !/youtube|vimeo/i.test(src)
          ? '<video src="' + escapeHtml(src) + '" muted loop autoplay playsinline preload="metadata"></video>'
          : '<img src="' + escapeHtml(p.cover) + '" alt="' + escapeHtml(p.name) + '" loading="lazy" />';
        return '<a class="masonry-card" href="project.html?slug=' + encodeURIComponent(p.slug) + '">' +
          media +
          '<div class="masonry-card__foot"><strong>' + escapeHtml(p.name) + '</strong><small>' + escapeHtml(p.category || p.year || '') + '</small></div>' +
          '</a>';
      }).join('');
      return '<div class="masonry-media-grid">' + (mCards || '<p style="text-align:center;color:var(--muted);">no works match.</p>') + '</div>';
    }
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
    var heroBadgeText = escapeHtml(s.role || 'visual designer');
    var heroSubRoleText = escapeHtml(s.subRole || 'Video Editor & Graphic Designer');
    var heroTitleText = stripHtmlToText(s.brand || 'HIMAL OAD');
    var heroSubHtml = /<(b|i|u|span|font|strong|em|mark)\b/i.test(String(s.heroSubtitle || '')) ? sanitizeRichHtml(s.heroSubtitle) : escapeHtml(s.heroSubtitle);
    var waveBars = '';
    for (var wb = 0; wb < 44; wb++) {
      var wh = 22 + Math.round(Math.abs(Math.sin(wb * 0.72)) * 68);
      waveBars += '<i style="height:' + wh + '%;"></i>';
    }
    root.innerHTML =
      '<section class="hero-canvas editor-hero" id="top" data-lut="default">' +
      '  <div class="nle-scan-beam" id="nle-scan-beam" aria-hidden="true"></div>' +
      '  <div class="ed-cursor-glow" id="ed-cursor-glow" aria-hidden="true"></div>' +
      '  <span class="vf-corner vf-tl"></span><span class="vf-corner vf-tr"></span><span class="vf-corner vf-bl"></span><span class="vf-corner vf-br"></span>' +
      '  <div class="vf-rec-bar"><span><span class="vf-rec-dot"></span>Pr · PROGRAM MONITOR · 24 FPS</span><span id="vf-live-res">1920×1080 · LUT: STANDARD</span></div>' +
      '  <div class="ed-3d-layer ed-layer-tools" data-px="1.2" aria-hidden="true">' +
      '    <span class="ed-tool-chip" style="background:#00005b;">Ae</span>' +
      '    <span class="ed-tool-chip" style="background:#00005b;">Pr</span>' +
      '    <span class="ed-tool-chip" style="background:#330000;">Ai</span>' +
      '    <span class="ed-tool-chip" style="background:#001e36;">Ps</span>' +
      '  </div>' +
      '  <div class="ed-3d-layer ed-layer-color" data-px="-1.1" aria-hidden="true">' +
      '    <div>COLOR PALETTE</div>' +
      '    <div class="ed-swatch-strip"><span style="background:#0f2138"></span><span style="background:#f2ac28"></span><span style="background:#f6f5f1"></span><span style="background:#64748b"></span></div>' +
      '  </div>' +
      '  <div class="ed-3d-layer ed-layer-kf" data-px="0.9" aria-hidden="true"><span class="ed-kf-diamond"></span><span>KEYFRAME · EASE</span></div>' +
      '  <div class="editor-center" id="hero-center-box">' +
      (!hidden.role ? '    <div class="hero-piece" data-hpiece="role"' + pieceStyle('role') + '>' + pieceBar('role', 'badge') + '<span class="cinema-role-pill"><span class="pulse-dot"></span><span data-edit="site.role">' + heroBadgeText + '</span></span></div>' : '') +
      (!hidden.title ? '    <div class="hero-piece" data-hpiece="title"' + pieceStyle('title') + '>' + pieceBar('title', 'title') + '<div class="editor-title-box ed-box-host"><span class="ed-transform-frame" aria-hidden="true"><span class="eh tl"></span><span class="eh tr"></span><span class="eh bl"></span><span class="eh br"></span><span class="ed-mouse-cursor"><svg viewBox="0 0 24 24" fill="#f6f5f1" stroke="#0f2138" stroke-width="1.6" stroke-linejoin="round"><path d="M5 3l14 9.5-6.2 1.2L9.5 20 5 3Z"/></svg><i class="ed-click-ring"></i></span></span><h1 class="editor-hero-title" data-edit="site.brand">' + escapeHtml(heroTitleText) + '</h1></div></div>' : '') +
      '    <div class="editor-subrole" data-edit="site.subRole">' + heroSubRoleText + '</div>' +
      (!hidden.subtitle ? '    <div class="hero-piece" data-hpiece="subtitle"' + pieceStyle('subtitle') + '>' + pieceBar('subtitle', 'text') + '<p class="editor-hero-sub" data-edit="site.heroSubtitle">' + heroSubHtml + '</p></div>' : '') +
      '    <div class="editor-hero-actions">' +
      '      <a class="editor-cta-primary" href="#showreel">▶ watch showreel</a>' +
      '      <a class="editor-cta-ghost" href="work.html">explore works →</a>' +
      '    </div>' +
      '  </div>' +
      '  <div class="nle-timeline-deck" aria-label="Interactive video editing timeline">' +
      '    <div class="nle-toolbar">' +
      '      <div class="nle-transport">' +
      '        <button type="button" class="nle-play-btn" id="nle-play-btn">❚❚ PAUSE</button>' +
      '        <span class="nle-timecode" id="nle-timecode">00:00:04:12</span>' +
      '        <div class="nle-audio-bar">' +
      '          <button type="button" class="nle-audio-pill" id="nle-audio-pill" title="Play / pause background music">♪ music</button>' +
      '          <button type="button" class="nle-song-upload" id="nle-next-song" title="Next song in playlist" hidden>⏭</button>' +
      '        </div>' +
      '      </div>' +
      '      <div class="nle-lut-group">' +
      '        <button type="button" class="nle-lut-btn active" data-lut-btn="default">Standard</button>' +
      '        <button type="button" class="nle-lut-btn" data-lut-btn="amber">Amber LUT</button>' +
      '        <button type="button" class="nle-lut-btn" data-lut-btn="noir">Noir</button>' +
      '        <button type="button" class="nle-lut-btn" data-lut-btn="cyber">Cyber</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="nle-tracks" id="nle-tracks">' +
      '      <div class="nle-playhead" id="nle-playhead"></div>' +
      '      <div class="nle-ruler"><span style="color:#9999ff;font-weight:800;">Pr · SEQ</span><div class="nle-ruler-ticks"><span>00:00</span><span>00:03</span><span>00:06</span><span>00:09</span><span>00:12</span><span>00:15</span></div></div>' +
      '      <div class="nle-track nle-track-pr"><span class="nle-track-lbl-pr">FX <em>👁</em></span><div class="nle-track-lane"><span class="nle-clip fx" style="width:28%;margin-left:18%;">Lumetri · Amber LUT</span><span class="nle-clip fx" style="width:26%;margin-left:12%;">AI Enhance · Runway</span></div></div>' +
      '      <div class="nle-track nle-track-pr"><span class="nle-track-lbl-pr">V2 <em>👁</em></span><div class="nle-track-lane"><span class="nle-clip v2" style="width:32%;margin-left:6%;">Title · HIMAL OAD</span><span class="nle-clip v2" style="width:30%;margin-left:14%;">Motion Logo · Ae</span></div></div>' +
      '      <div class="nle-track nle-track-pr"><span class="nle-track-lbl-pr">V1 <em>👁</em></span><div class="nle-track-lane"><span class="nle-clip v1" style="width:42%;">Commercial_Edit_01.mp4</span><span class="nle-clip v1" style="width:55%;">Brand_Showcase_4K.mp4</span></div></div>' +
      '      <div class="nle-track nle-track-pr"><span class="nle-track-lbl-pr">A1 <em>♪</em></span><div class="nle-track-lane"><div class="nle-wave-bars" id="nle-wave-bars">' + waveBars + '</div></div></div>' +
      '      <audio id="nle-intro-audio" preload="auto"></audio>' +
      '    </div>' +
      '  </div>' +
      '</section>' +
      renderShowreelSection(data) +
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
    bindShowreelControls(root);
    bind3dTilt(root);
    initEditorHero(root);
    bindInteractiveControls(root);
  }

  var nleTimer = null;
  function initEditorHero(scope) {
    if (nleTimer) { clearInterval(nleTimer); nleTimer = null; }
    var hero = scope.querySelector('.editor-hero');
    var tracks = scope.querySelector('#nle-tracks');
    var playhead = scope.querySelector('#nle-playhead');
    var playBtn = scope.querySelector('#nle-play-btn');
    var timeEl = scope.querySelector('#nle-timecode');
    var waveWrap = scope.querySelector('#nle-wave-bars');
    var resEl = scope.querySelector('#vf-live-res');
    var audioBtn = scope.querySelector('#nle-audio-pill');
    var audioEl = scope.querySelector('#nle-intro-audio');
    var songPickBtn = scope.querySelector('#nle-song-pick');
    var nextSongBtn = scope.querySelector('#nle-next-song');
    var songFileIn = scope.querySelector('#nle-song-file');
    var musicCfg = (loadData().site && loadData().site.music) || {};
    var defaultSynthEnabled = musicCfg.defaultSynthEnabled !== false;
    var audioWanted = musicCfg.autoplay !== false, userPaused = !audioWanted, fadeTimer = null, synthCtx = null, synthGain = null, synthLoop = null;
    var hasCustomTrack = false;
    var playlist = [], trackIdx = 0;

    function updateAudioUi(isPlaying, blocked) {
      if (!audioBtn) return;
      audioBtn.classList.toggle('playing', !!isPlaying);
      audioBtn.classList.toggle('needs-tap', !!blocked && !isPlaying);
      audioBtn.textContent = isPlaying ? '❚❚ music' : (blocked ? '♪ tap sound' : '♪ music');
      audioBtn.title = isPlaying ? 'Pause music' : (blocked ? 'Browser blocked autoplay — tap anywhere to start music!' : 'Play music');
    }

    function loadTrackAt(idx, autoStart) {
      if (!playlist.length || !audioEl) return;
      trackIdx = ((idx % playlist.length) + playlist.length) % playlist.length;
      var item = playlist[trackIdx];
      hasCustomTrack = true;
      stopSynthAmbient();
      if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
      audioEl.src = item.url;
      audioEl.volume = 0.85;
      var shortName = (item.name || 'Track').replace(/\.[^.]+$/, '');
      if (shortName.length > 11) shortName = shortName.slice(0, 11) + '…';
      if (songPickBtn) songPickBtn.textContent = (playlist.length > 1 ? (trackIdx + 1) + '/' + playlist.length + ' ' : '') + shortName + ' +';
      if (nextSongBtn) nextSongBtn.hidden = playlist.length < 2;
      if (autoStart) {
        audioWanted = true;
        userPaused = false;
        syncAudioPlayback(true);
      }
    }

    function audioMimeFromName(name, fallback) {
      var ext = String(name || '').toLowerCase().split('.').pop();
      if (ext === 'mp3') return 'audio/mpeg';
      if (ext === 'wav') return 'audio/wav';
      if (ext === 'm4a' || ext === 'aac' || ext === 'mp4') return 'audio/mp4';
      if (ext === 'ogg' || ext === 'opus') return 'audio/ogg';
      if (ext === 'flac') return 'audio/flac';
      return fallback || 'audio/mpeg';
    }

    function hydrateSavedPlaylist(autoStart) {
      var siteMusic = (loadData().site && loadData().site.music) || {};
      var hosted = Array.isArray(siteMusic.urls) ? siteMusic.urls : [];
      loadMusicTracks().then(function (idbTracks) {
        var combined = [];
        idbTracks.forEach(function (t) {
          if (!t) return;
          var mime = audioMimeFromName(t.name, t.type);
          if (t.data instanceof ArrayBuffer) {
            combined.push({ id: t.id, name: t.name, url: URL.createObjectURL(new Blob([t.data], { type: mime })), local: true });
          } else if (t.blob instanceof Blob) {
            combined.push({ id: t.id, name: t.name, url: URL.createObjectURL(new Blob([t.blob], { type: mime })), local: true });
          }
        });
        hosted.forEach(function (h) {
          if (h && h.url) combined.push({ name: h.name || h.url.split('/').pop(), url: h.url, local: false });
        });
        playlist = combined;
        if (playlist.length) {
          loadTrackAt(0, autoStart && !userPaused && audioWanted);
        } else if (autoStart && !userPaused && audioWanted) {
          tryAutoplayNow();
        }
      }).catch(function () {
        if (autoStart && !userPaused && audioWanted) tryAutoplayNow();
      });
    }

    if (songPickBtn && songFileIn && audioEl) {
      songPickBtn.addEventListener('click', function (e) { e.stopPropagation(); songFileIn.click(); });
      songFileIn.addEventListener('change', function () {
        var files = songFileIn.files ? Array.prototype.slice.call(songFileIn.files) : [];
        if (!files.length) return;
        songFileIn.value = '';
        addMusicFiles(files).then(function (saved) {
          var firstNewIdx = playlist.length;
          saved.forEach(function (t) {
            playlist.push({ id: t.id, name: t.name, url: URL.createObjectURL(t.blob), local: true });
          });
          loadTrackAt(firstNewIdx, true);
          showToast('Saved ' + saved.length + ' song(s) to playlist — also visible in Master Studio → music!');
        }).catch(function () {
          var firstNewIdx = playlist.length;
          files.forEach(function (f) {
            playlist.push({ name: f.name, url: URL.createObjectURL(f) });
          });
          loadTrackAt(firstNewIdx, true);
        });
      });
      audioEl.addEventListener('error', function () {
        if (playlist.length > 1) {
          showToast('Skipped unreadable track — playing next song.');
          loadTrackAt(trackIdx + 1, audioWanted && !userPaused);
        } else {
          hasCustomTrack = false;
          showToast('Audio file could not play — try MP3 or WAV format.');
        }
      });
      audioEl.addEventListener('ended', function () {
        if (playlist.length > 1 && audioWanted && !userPaused) {
          loadTrackAt(trackIdx + 1, true);
        } else if (playlist.length === 1 && audioWanted && !userPaused) {
          audioEl.currentTime = 0; audioEl.play().catch(function () {});
        }
      });
    }
    if (nextSongBtn) {
      nextSongBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (playlist.length > 1) loadTrackAt(trackIdx + 1, true);
      });
    }

    function startSynthAmbient() {
      if (!defaultSynthEnabled) return false;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        if (!synthCtx) synthCtx = new AC();
        if (!synthGain) {
          synthGain = synthCtx.createGain();
          synthGain.gain.value = 0.001;
          var masterLp = synthCtx.createBiquadFilter();
          masterLp.type = 'lowpass';
          masterLp.frequency.value = 2400;
          synthGain.connect(masterLp);
          masterLp.connect(synthCtx.destination);
        }
        function beginLoop() {
          if (synthLoop) clearInterval(synthLoop);
          // Warm, clearly audible cinematic-rock studio groove (E-minor / C / G / D progression)
          var roots = [82.41, 82.41, 130.81, 98.0, 146.83, 146.83, 110.0, 123.47];
          var arpNotes = [329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 246.94, 329.63];
          var step = 0;
          function playStep() {
            if (!synthCtx || !synthGain || synthCtx.state !== 'running') return;
            var now = synthCtx.currentTime;
            var root = roots[step % roots.length];
            // 1. Punchy warm bass / power-fifth hit
            var bass = synthCtx.createOscillator();
            var bg = synthCtx.createGain();
            bass.type = 'sawtooth';
            bass.frequency.setValueAtTime(root, now);
            bg.gain.setValueAtTime(0.001, now);
            bg.gain.linearRampToValueAtTime(0.26, now + 0.025);
            bg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
            bass.connect(bg); bg.connect(synthGain);
            bass.start(now); bass.stop(now + 0.46);
            // 2. Fifth harmonic body
            var fifth = synthCtx.createOscillator();
            var fg = synthCtx.createGain();
            fifth.type = 'triangle';
            fifth.frequency.setValueAtTime(root * 1.5, now);
            fg.gain.setValueAtTime(0.001, now);
            fg.gain.linearRampToValueAtTime(0.16, now + 0.03);
            fg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
            fifth.connect(fg); fg.connect(synthGain);
            fifth.start(now); fifth.stop(now + 0.45);
            // 3. Crisp rhythmic melodic pluck
            var lead = synthCtx.createOscillator();
            var lg = synthCtx.createGain();
            lead.type = 'triangle';
            lead.frequency.setValueAtTime(arpNotes[step % arpNotes.length], now);
            lg.gain.setValueAtTime(0.001, now);
            lg.gain.linearRampToValueAtTime(0.18, now + 0.012);
            lg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            lead.connect(lg); lg.connect(synthGain);
            lead.start(now); lead.stop(now + 0.30);
            step++;
          }
          synthGain.gain.cancelScheduledValues(synthCtx.currentTime);
          synthGain.gain.setTargetAtTime(0.65, synthCtx.currentTime, 0.08);
          playStep();
          synthLoop = setInterval(playStep, 420);
          updateAudioUi(true);
          cleanupUnlock();
        }
        if (synthCtx.state === 'suspended') {
          updateAudioUi(false, true);
          synthCtx.resume().then(function () {
            if (!userPaused && audioWanted && playing && !heroOut) beginLoop();
          }).catch(function () { updateAudioUi(false, true); });
        } else {
          beginLoop();
        }
        return true;
      } catch (err) { return false; }
    }
    function stopSynthAmbient() {
      if (synthLoop) { clearInterval(synthLoop); synthLoop = null; }
      if (synthCtx && synthGain) {
        try { synthGain.gain.setTargetAtTime(0.0001, synthCtx.currentTime, 0.18); } catch (e) {}
      }
    }

    function hardStopAudio() {
      if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
      if (synthLoop) { clearInterval(synthLoop); synthLoop = null; }
      if (synthCtx && synthGain) {
        try { synthGain.gain.cancelScheduledValues(synthCtx.currentTime); synthGain.gain.setTargetAtTime(0.0001, synthCtx.currentTime, 0.05); } catch (e) {}
      }
      if (audioEl && !audioEl.paused) {
        try { audioEl.pause(); } catch (e) {}
      }
      updateAudioUi(false);
    }

    function fadeAudioTo(targetVol, pauseOnZero, durationMs) {
      if (synthGain && synthCtx && !hasCustomTrack) {
        try { synthGain.gain.setTargetAtTime(targetVol > 0 ? 0.65 : 0.0001, synthCtx.currentTime, 0.22); } catch (e) {}
        if (pauseOnZero && targetVol <= 0.01) {
          setTimeout(function () { stopSynthAmbient(); updateAudioUi(false); }, Math.min(450, durationMs || 450));
        }
        return;
      }
      if (!audioEl) return;
      if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
      var start = audioEl.volume;
      var dur = durationMs || (targetVol > start ? 1100 : 850);
      var stepMs = 28;
      var steps = Math.max(8, Math.round(dur / stepMs));
      var i = 0;
      fadeTimer = setInterval(function () {
        i++;
        var p = Math.min(1, i / steps);
        // Smooth ease-in-out sine curve so volume rises and falls cinematically
        var eased = 0.5 - Math.cos(p * Math.PI) / 2;
        audioEl.volume = Math.max(0, Math.min(1, start + (targetVol - start) * eased));
        if (i >= steps) {
          clearInterval(fadeTimer); fadeTimer = null;
          if (pauseOnZero && targetVol <= 0.01 && !audioEl.paused) {
            audioEl.pause();
            updateAudioUi(false);
          }
        }
      }, stepMs);
    }
    function syncAudioPlayback(shouldPlay) {
      if (!audioWanted) return;
      if (shouldPlay) {
        if (hasCustomTrack) {
          if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
          // Start silent and fade in smoothly so music never blasts suddenly!
          if (audioEl.paused) audioEl.volume = 0;
          var targetVolNow = computeScrollVolume();
          var pr = audioEl.play();
          if (pr && typeof pr.then === 'function') {
            pr.then(function () {
              updateAudioUi(true);
              cleanupUnlock();
              fadeAudioTo(targetVolNow, false, 1100);
            }).catch(function () {
              updateAudioUi(false, true);
            });
          } else {
            updateAudioUi(true);
            fadeAudioTo(targetVolNow, false, 1100);
          }
        } else {
          if (startSynthAmbient()) {
            updateAudioUi(!!(synthCtx && synthCtx.state === 'running'));
          } else {
            audioWanted = false;
            updateAudioUi(false);
          }
        }
      } else {
        fadeAudioTo(0, true, 850);
      }
    }
    if (audioBtn && audioEl) {
      audioBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (audioWanted && audioBtn.classList.contains('playing')) {
          audioWanted = false;
          userPaused = true;
          fadeAudioTo(0, true);
          return;
        }
        audioWanted = true;
        userPaused = false;
        syncAudioPlayback(true);
      });
    }
    if (!hero || !tracks || !playhead) return;

    var pos = 18, playing = true, scrubbing = false;
    function formatTC(pct) {
      var totalFrames = Math.round((pct / 100) * 24 * 15); // 15s reel @ 24fps
      var f = totalFrames % 24, sec = Math.floor(totalFrames / 24) % 60;
      return '00:00:' + String(sec).padStart(2, '0') + ':' + String(f).padStart(2, '0');
    }
    function renderPos() {
      playhead.style.left = Math.max(0, Math.min(100, pos)).toFixed(2) + '%';
      var beam = document.getElementById('nle-scan-beam');
      if (beam) beam.style.left = Math.max(0, Math.min(100, pos)).toFixed(2) + '%';
      if (timeEl) timeEl.textContent = formatTC(pos);
      if (waveWrap) {
        var bars = waveWrap.children;
        for (var i = 0; i < bars.length; i++) {
          var dist = Math.abs((i / bars.length) * 100 - pos);
          bars[i].style.background = dist < 4 ? '#f2ac28' : '#22c55e';
          if (playing) bars[i].style.height = (20 + Math.round(Math.abs(Math.sin(i * 0.65 + pos * 0.16)) * 70)) + '%';
        }
      }
    }
    nleTimer = setInterval(function () {
      if (!document.body.contains(playhead)) { clearInterval(nleTimer); nleTimer = null; return; }
      if (!playing || scrubbing) return;
      pos = (pos + 0.45) % 100;
      renderPos();
    }, 65);
    renderPos();

    // Subtle mouse-tracking studio spotlight glow + smooth 3D layer parallax on desktop hero (v63)
    var glowEl = hero.querySelector('#ed-cursor-glow');
    var pxLayers = hero.querySelectorAll('.ed-3d-layer[data-px]');
    if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var mx = e.clientX - r.left, my = e.clientY - r.top;
        if (glowEl) {
          glowEl.style.opacity = '1';
          glowEl.style.transform = 'translate(' + (mx - 190).toFixed(0) + 'px,' + (my - 190).toFixed(0) + 'px)';
        }
        var nx = (mx / Math.max(1, r.width)) - 0.5;
        var ny = (my / Math.max(1, r.height)) - 0.5;
        pxLayers.forEach(function (el) {
          var depth = Number(el.getAttribute('data-px')) || 0.8;
          el.style.transform = 'translate3d(' + (-nx * 18 * depth).toFixed(1) + 'px,' + (-ny * 14 * depth).toFixed(1) + 'px,0)';
        });
      });
      hero.addEventListener('pointerleave', function () {
        if (glowEl) glowEl.style.opacity = '0';
        pxLayers.forEach(function (el) { el.style.transform = ''; });
      });
    }
    if (playBtn) playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? '❚❚ PAUSE' : '▶ PLAY';
      if (!playing) { userPaused = true; fadeAudioTo(0, true); }
      else { userPaused = false; audioWanted = true; syncAudioPlayback(true); }
    };

    // Autoplay A1 music on landing page load (with clean first-gesture unlock if browser blocks unmuted autoplay)
    function tryAutoplayNow() {
      if (userPaused || !audioWanted || !playing || heroOut) return;
      if (hasCustomTrack) {
        syncAudioPlayback(true);
      } else if (defaultSynthEnabled && startSynthAmbient() && synthCtx) {
        updateAudioUi(synthCtx.state === 'running');
      } else if (!defaultSynthEnabled) {
        audioWanted = false;
        updateAudioUi(false);
      }
    }
    function unlockOnFirstGesture(e) {
      if (e && e.target && e.target.closest && (e.target.closest('#nle-audio-pill') || e.target.closest('#nle-play-btn') || e.target.closest('#nle-song-pick') || e.target.closest('#nle-next-song'))) return;
      if (userPaused || !audioWanted || !playing || heroOut) return;
      if (hasCustomTrack) {
        if (audioEl.paused) syncAudioPlayback(true);
        else cleanupUnlock();
      } else {
        if (!defaultSynthEnabled) { cleanupUnlock(); return; }
        if (synthCtx && synthCtx.state === 'running' && synthLoop) { cleanupUnlock(); return; }
        startSynthAmbient();
      }
    }
    function cleanupUnlock() {
      ['pointerdown', 'click', 'keydown', 'touchstart', 'touchend'].forEach(function (ev) {
        document.removeEventListener(ev, unlockOnFirstGesture, true);
      });
    }
    ['pointerdown', 'click', 'keydown', 'touchstart', 'touchend'].forEach(function (ev) {
      document.addEventListener(ev, unlockOnFirstGesture, { capture: true, passive: true });
    });
    hydrateSavedPlaylist(true);

    // Smooth scroll-linked volume fade: gently fades out as you scroll down & fades in as you scroll back up!
    var heroOut = false;
    function computeScrollVolume() {
      if (!document.body.contains(hero)) return 0;
      var rect = hero.getBoundingClientRect();
      var startFadeBottom = Math.max(420, rect.height * 0.78);
      var stopBottom = 180;
      if (rect.bottom >= startFadeBottom) return 0.85;
      if (rect.bottom <= stopBottom) return 0;
      var ratio = (rect.bottom - stopBottom) / Math.max(1, startFadeBottom - stopBottom);
      return Math.max(0, Math.min(0.85, Math.pow(ratio, 1.5) * 0.85));
    }
    window.addEventListener('scroll', function () {
      if (!document.body.contains(hero)) return;
      var rect = hero.getBoundingClientRect();
      var offHero = rect.bottom < 180;
      if (offHero !== heroOut) {
        heroOut = offHero;
        if (offHero) {
          fadeAudioTo(0, true, 850);
        } else if (playing && audioWanted && !userPaused) {
          if (playlist.length > 1) {
            loadTrackAt(trackIdx + 1, true);
          } else {
            syncAudioPlayback(true);
          }
        }
        return;
      }
      // Continuously duck volume smoothly while scrolling through the hero zone
      if (!offHero && playing && audioWanted && !userPaused && !fadeTimer) {
        var sv = computeScrollVolume();
        if (hasCustomTrack && audioEl && !audioEl.paused) {
          audioEl.volume = sv;
        } else if (synthGain && synthCtx && !hasCustomTrack) {
          try { synthGain.gain.setTargetAtTime(sv > 0.01 ? (sv / 0.85) * 0.65 : 0.0001, synthCtx.currentTime, 0.12); } catch (e) {}
        }
      }
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) hardStopAudio();
      else if (!heroOut && playing && audioWanted && !userPaused) syncAudioPlayback(true);
    });
    window.addEventListener('pagehide', hardStopAudio);
    window.addEventListener('beforeunload', hardStopAudio);

    function scrubAt(clientX) {
      var r = tracks.getBoundingClientRect();
      var laneLeft = r.left + 44;
      pos = Math.max(0, Math.min(100, ((clientX - laneLeft) / Math.max(1, r.width - 44)) * 100));
      renderPos();
    }
    tracks.addEventListener('pointerdown', function (e) { scrubbing = true; scrubAt(e.clientX); });
    window.addEventListener('pointermove', function (e) {
      if (scrubbing) scrubAt(e.clientX);
      var hr = hero.getBoundingClientRect();
      var dx = ((e.clientX - hr.left) / Math.max(1, hr.width) - 0.5) * 18;
      var dy = ((e.clientY - hr.top) / Math.max(1, hr.height) - 0.5) * 14;
      hero.querySelectorAll('.ed-3d-layer').forEach(function (el) {
        var mult = Number(el.getAttribute('data-px')) || 1;
        el.style.transform = 'translate3d(' + (dx * mult).toFixed(1) + 'px,' + (dy * mult).toFixed(1) + 'px,0) rotateY(' + (dx * 0.45).toFixed(1) + 'deg)';
      });
    });
    window.addEventListener('pointerup', function () { scrubbing = false; });

    scope.querySelectorAll('[data-lut-btn]').forEach(function (btn) {
      btn.onclick = function () {
        var lut = btn.getAttribute('data-lut-btn');
        hero.setAttribute('data-lut', lut);
        scope.querySelectorAll('[data-lut-btn]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        if (resEl) resEl.textContent = '1920×1080 · LUT: ' + lut.toUpperCase();
      };
    });
  }

  var hero3dRaf = null;
  function initHero3dPlayground(scope) {
    if (hero3dRaf) { cancelAnimationFrame(hero3dRaf); hero3dRaf = null; }
    var canvas = scope.querySelector('#hero-3d-canvas');
    var hero = scope.querySelector('.cinema-3d-hero');
    if (!canvas || !hero) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      var r = hero.getBoundingClientRect();
      w = Math.max(300, r.width); h = Math.max(400, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    // Build real 3D Icosahedron (crystal sculpture) vertices & edges
    var phi = (1 + Math.sqrt(5)) / 2;
    var rawV = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ].map(function (v) {
      var len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
      return [v[0] / len, v[1] / len, v[2] / len];
    });
    var edges = [];
    for (var i = 0; i < rawV.length; i++) {
      for (var j = i + 1; j < rawV.length; j++) {
        var dx = rawV[i][0] - rawV[j][0], dy = rawV[i][1] - rawV[j][1], dz = rawV[i][2] - rawV[j][2];
        if (Math.sqrt(dx * dx + dy * dy + dz * dz) < 1.15) edges.push([i, j]);
      }
    }

    // Orbiting 3D particles
    var dots = [];
    for (var k = 0; k < 110; k++) {
      var ang = Math.random() * Math.PI * 2;
      var elev = (Math.random() - 0.5) * Math.PI;
      var rad = 1.25 + Math.random() * 1.45;
      dots.push({
        baseAng: ang, elev: elev, rad: rad,
        speed: 0.002 + Math.random() * 0.005,
        size: 1.4 + Math.random() * 2.8,
        amber: k % 4 === 0
      });
    }

    var sparks = [];
    var rings = [];
    var sparkCount = 0;
    var mode = 'crystal';
    var rotX = -0.32, rotY = 0.45, velX = 0, velY = 0.0045;
    var targetMX = 0, targetMY = 0, mx = 0, my = 0;
    var dragging = false, lastX = 0, lastY = 0, moved = false;

    function addSparkBurst(x, y, count) {
      sparkCount++;
      var sc = document.getElementById('cinema-spark-count');
      if (sc) sc.textContent = sparkCount + (sparkCount === 1 ? ' spark' : ' sparks');
      rings.push({ x: x, y: y, r: 8, maxR: 110 + Math.random() * 50, a: 0.85 });
      for (var s = 0; s < (count || 22); s++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 1.8 + Math.random() * 5.2;
        sparks.push({
          x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 1, decay: 0.016 + Math.random() * 0.018,
          r: 1.6 + Math.random() * 2.8,
          color: s % 3 === 0 ? '#ffffff' : (s % 2 === 0 ? '#f2ac28' : '#38bdf8')
        });
      }
    }

    hero.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button, a, [data-edit], .hero-piece-bar')) return;
      dragging = true; moved = false; lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      targetMX = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 0.5;
      targetMY = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 0.35;
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      velY = dx * 0.008; velX = dy * 0.008;
      rotY += velY; rotX += velX;
      lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('pointerup', function (e) {
      if (!dragging) return;
      dragging = false;
      if (!moved && !e.target.closest('button, a, [data-edit]')) {
        var r = hero.getBoundingClientRect();
        addSparkBurst(e.clientX - r.left, e.clientY - r.top, 26);
      }
    });

    scope.querySelectorAll('[data-3d-mode]').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        var m = btn.getAttribute('data-3d-mode');
        if (m === 'burst') { addSparkBurst(w / 2, h / 2, 42); return; }
        if (m === 'reset') { rotX = -0.32; rotY = 0.45; velX = 0; velY = 0.0045; sparkCount = 0; var sc = document.getElementById('cinema-spark-count'); if (sc) sc.textContent = '0 sparks'; return; }
        mode = m;
        scope.querySelectorAll('[data-3d-mode]').forEach(function (b) {
          var bm = b.getAttribute('data-3d-mode');
          if (bm === 'crystal' || bm === 'orbit') b.classList.toggle('active', bm === m);
        });
      };
    });

    function proj(x, y, z, scale) {
      var cy = Math.cos(rotY + mx), sy = Math.sin(rotY + mx);
      var cx = Math.cos(rotX + my), sx = Math.sin(rotX + my);
      var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
      var y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      var fov = 4.2;
      var p = fov / (fov + z2);
      return { x: w / 2 + x1 * scale * p, y: h / 2 + y2 * scale * p, z: z2, p: p };
    }

    function frame() {
      if (!document.body.contains(canvas)) { window.removeEventListener('resize', resize); return; }
      ctx.clearRect(0, 0, w, h);
      mx += (targetMX - mx) * 0.06;
      my += (targetMY - my) * 0.06;
      if (!dragging) {
        rotY += velY;
        rotX += velX;
        velY += (0.0045 - velY) * 0.03;
        velX *= 0.94;
      }

      var scale = Math.min(w, h) * (mode === 'orbit' ? 0.34 : 0.3);

      // Orbiting 3D constellation dots
      for (var k = 0; k < dots.length; k++) {
        var dt = dots[k];
        dt.baseAng += dt.speed * (mode === 'orbit' ? 1.8 : 1);
        var rad = dt.rad * (mode === 'orbit' ? 1.08 : 0.92);
        var x = Math.cos(dt.baseAng) * Math.cos(dt.elev) * rad;
        var y = Math.sin(dt.elev) * rad * 0.72;
        var z = Math.sin(dt.baseAng) * Math.cos(dt.elev) * rad;
        var pr = proj(x, y, z, scale);
        var alpha = Math.max(0.12, Math.min(0.95, 0.55 - pr.z * 0.28));
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, Math.max(0.8, dt.size * pr.p), 0, 6.283);
        ctx.fillStyle = dt.amber ? 'rgba(242,172,40,' + alpha + ')' : 'rgba(226,232,240,' + (alpha * 0.7) + ')';
        ctx.fill();
      }

      // 3D Wireframe Crystal Icosahedron (front & back depth-shaded edges!)
      if (mode === 'crystal') {
        var pv = rawV.map(function (v) { return proj(v[0], v[1], v[2], scale * 1.12); });
        for (var eIdx = 0; eIdx < edges.length; eIdx++) {
          var a = pv[edges[eIdx][0]], b = pv[edges[eIdx][1]];
          var avgZ = (a.z + b.z) * 0.5;
          var ea = Math.max(0.08, Math.min(0.75, 0.42 - avgZ * 0.32));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.lineWidth = avgZ < 0 ? 1.6 : 0.85;
          ctx.strokeStyle = avgZ < 0 ? 'rgba(242,172,40,' + ea + ')' : 'rgba(148,163,184,' + (ea * 0.65) + ')';
          ctx.stroke();
        }
        // Glowing crystal vertices
        for (var vIdx = 0; vIdx < pv.length; vIdx++) {
          var pt = pv[vIdx];
          var va = Math.max(0.2, Math.min(1, 0.75 - pt.z * 0.45));
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.z < 0 ? 3.8 * pt.p : 2.2 * pt.p, 0, 6.283);
          ctx.fillStyle = pt.z < 0 ? 'rgba(255,222,128,' + va + ')' : 'rgba(226,232,240,' + (va * 0.6) + ')';
          ctx.fill();
        }
      }

      // Expanding click rings
      for (var ri = rings.length - 1; ri >= 0; ri--) {
        var rg = rings[ri];
        rg.r += 3.8; rg.a -= 0.025;
        if (rg.a <= 0) { rings.splice(ri, 1); continue; }
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, 6.283);
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(242,172,40,' + rg.a + ')';
        ctx.stroke();
      }

      // Spark particles
      for (var si = sparks.length - 1; si >= 0; si--) {
        var sp = sparks[si];
        sp.x += sp.vx; sp.y += sp.vy; sp.vx *= 0.96; sp.vy = sp.vy * 0.96 + 0.06;
        sp.life -= sp.decay;
        if (sp.life <= 0) { sparks.splice(si, 1); continue; }
        ctx.globalAlpha = Math.max(0, sp.life);
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, 6.283);
        ctx.fillStyle = sp.color;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      hero3dRaf = requestAnimationFrame(frame);
    }
    hero3dRaf = requestAnimationFrame(frame);
  }

  function bind3dTilt(scope) {
    var targets = scope.querySelectorAll('.showreel-shell .mac-window, .project-preview-window');
    targets.forEach(function (card) {
      if (card.__dsTiltBound) return;
      card.__dsTiltBound = true;
      card.addEventListener('mousemove', function (e) {
        if (isLiveEditOn()) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(1000px) rotateY(' + (px * 6).toFixed(2) + 'deg) rotateX(' + (-py * 5).toFixed(2) + 'deg) translateY(-4px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  function renderShowreelSection(data) {
    var sr = (data.site && data.site.showreel) || {};
    if (sr.hidden) {
      return isLiveEditOn()
        ? '<section class="showreel-section"><div class="container" style="text-align:center;"><div class="edit-add-row" style="max-width:460px;"><button type="button" class="add-pill" id="sr-restore-btn">+ show featured showreel on home</button></div></div></section>'
        : '';
    }
    var mediaInner = sr.videoUrl
      ? '<div class="video-frame-wrap">' + toVideoEmbedHtml(sr.videoUrl, sr.autoplayLoop !== false) + '</div>'
      : '<div class="showreel-poster" id="sr-poster-click">' +
          (sr.posterUrl ? '<img src="' + escapeHtml(sr.posterUrl) + '" alt="showreel preview" />' : '') +
          '<button type="button" class="showreel-play-btn" aria-label="Add or play showreel">▶</button>' +
          '<span class="showreel-caption">' + escapeHtml(sr.caption || 'featured video showreel · click to add your reel link') + '</span>' +
        '</div>';
    return (
      '<section class="showreel-section" id="showreel">' +
      '  <div class="container">' +
      '    <div class="section-header" style="margin-bottom:28px;">' +
      '      <span class="speech-pill" style="margin-bottom:12px;" data-edit="site.showreel.badge">' + escapeHtml(sr.badge || 'featured reel · 2026') + '</span>' +
      '      <h2 data-edit="site.showreel.heading">' + escapeHtml(sr.heading || 'watch my showreel') + '</h2>' +
      '      <p data-edit="site.showreel.subtitle">' + escapeHtml(sr.subtitle || 'a quick 30–60 second highlight of my best motion, editing & design work.') + '</p>' +
      '    </div>' +
      '    <div class="showreel-shell">' +
      '      <div class="mac-window">' +
               windowBar(sr.filename || 'showreel-2026.mp4') +
               mediaInner +
      '      </div>' +
      '      <div class="edit-add-row" style="max-width:520px;">' +
      '        <button type="button" class="add-pill" id="sr-edit-btn">✎ edit showreel video / poster</button>' +
      '        <button type="button" class="add-pill" id="sr-hide-btn">hide section</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  function openShowreelInspector() {
    var existing = document.getElementById('ds-inspector-modal');
    if (existing) existing.remove();
    var data = loadData(), sr = (data.site && data.site.showreel) || {};
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="sr-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">edit-showreel.app</div><div></div></div>' +
      '<form class="form-body" id="sr-form">' +
      '  <div class="field"><label>showreel video url (youtube, vimeo, or .mp4)</label><input id="sr-url" value="' + escapeHtml(sr.videoUrl || '') + '" placeholder="https://www.youtube.com/watch?v=..." /></div>' +
      '  <div class="field"><label>window filename</label><input id="sr-file" value="' + escapeHtml(sr.filename || 'showreel-2026.mp4') + '" /></div>' +
      '  <div class="field"><label>poster caption (shown before video URL is added)</label><input id="sr-cap" value="' + escapeHtml(sr.caption || 'featured video showreel · 2026') + '" /></div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="pill-btn secondary small" id="sr-up-poster">↑ upload poster thumbnail</button>' +
      (sr.posterUrl ? '<button type="button" class="pill-btn danger small" id="sr-del-poster">remove poster</button>' : '') +
      '  </div>' +
      '  <div style="display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <button type="submit" class="pill-btn primary small">save showreel</button>' +
      (sr.videoUrl ? '<button type="button" class="pill-btn danger small" id="sr-clear-vid">remove video</button>' : '') +
      '  </div>' +
      '</form></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('sr-close').onclick = function () { modal.remove(); };
    document.getElementById('sr-up-poster').onclick = function () {
      pickAndCompressImage(function (dataUrl) {
        var d = loadData(); d.site.showreel = Object.assign({}, d.site.showreel || {}, { posterUrl: dataUrl });
        saveData(d); modal.remove(); rerenderCurrentPage(); showToast('showreel poster updated ✓');
      }, 1280);
    };
    var delP = document.getElementById('sr-del-poster');
    if (delP) delP.onclick = function () {
      var d = loadData(); d.site.showreel = Object.assign({}, d.site.showreel || {}, { posterUrl: '' });
      saveData(d); modal.remove(); rerenderCurrentPage();
    };
    var clrV = document.getElementById('sr-clear-vid');
    if (clrV) clrV.onclick = function () {
      var d = loadData(); d.site.showreel = Object.assign({}, d.site.showreel || {}, { videoUrl: '' });
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('video removed');
    };
    document.getElementById('sr-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData();
      d.site.showreel = Object.assign({}, d.site.showreel || {}, {
        videoUrl: document.getElementById('sr-url').value.trim(),
        filename: document.getElementById('sr-file').value.trim() || 'showreel-2026.mp4',
        caption: document.getElementById('sr-cap').value.trim(),
        hidden: false
      });
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('showreel saved ✓');
    };
  }

  function bindShowreelControls(scope) {
    var editBtn = scope.querySelector('#sr-edit-btn');
    if (editBtn) editBtn.onclick = openShowreelInspector;
    var poster = scope.querySelector('#sr-poster-click');
    if (poster) poster.onclick = function () {
      if (isUnlocked()) openShowreelInspector();
      else {
        var w = scope.querySelector('#work');
        if (w) w.scrollIntoView({ behavior: 'smooth' });
      }
    };
    var hideBtn = scope.querySelector('#sr-hide-btn');
    if (hideBtn) hideBtn.onclick = function () {
      var d = loadData(); d.site.showreel = Object.assign({}, d.site.showreel || {}, { hidden: true });
      saveData(d); rerenderCurrentPage(); showToast('showreel hidden (re-enable anytime)');
    };
    var resBtn = scope.querySelector('#sr-restore-btn');
    if (resBtn) resBtn.onclick = function () {
      var d = loadData(); d.site.showreel = Object.assign({}, d.site.showreel || {}, { hidden: false });
      saveData(d); rerenderCurrentPage(); showToast('showreel visible ✓');
    };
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
    var swNameRe = /\b(after effects|premiere pro|illustrator|photoshop|indesign|canva|chatgpt|gemini|runway ml|runway|heygen)\b/i;
    var aiSkillRe = /\b(ai|agentic|prompt|llm|generative|automation|intelligent)\b/i;
    function skillBadge3d(label, isAi) {
      var low = String(label || '').toLowerCase();
      // 1. Official authentic Adobe / Design software mini 3D tiles
      var apps = {
        'after effects': { c: 'Ae', top: '#1818a0', bot: '#000046', fg: '#b5b5ff', r: '#9999ff' },
        'premiere pro':  { c: 'Pr', top: '#2b1270', bot: '#0a0038', fg: '#f09cff', r: '#d86aff' },
        'illustrator':   { c: 'Ai', top: '#591a00', bot: '#290400', fg: '#ffb340', r: '#ff9a00' },
        'photoshop':     { c: 'Ps', top: '#003a6b', bot: '#001528', fg: '#5bc0ff', r: '#31a8ff' },
        'indesign':      { c: 'Id', top: '#7a0638', bot: '#380015', fg: '#ff6690', r: '#ff3366' },
        'canva':         { c: 'Ca', top: '#00c4cc', bot: '#7d2ae8', fg: '#ffffff', r: '#7ceef0' }
      };
      for (var k in apps) {
        if (low.indexOf(k) >= 0) {
          var a = apps[k];
          return '<i class="sk-mini-app" style="--ma-top:' + a.top + ';--ma-bot:' + a.bot + ';--ma-fg:' + a.fg + ';--ma-r:' + a.r + ';" aria-hidden="true">' + a.c + '</i>';
        }
      }
      // 2. Named AI tools — crisp official geometric marks in cohesive brand theme
      var svg = '';
      if (low.indexOf('chatgpt') >= 0) {
        // Authentic OpenAI 6-petal swirl logo mark
        svg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.52 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07ZM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5Zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.09 4.79 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.86L13.1 8.36l2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.66Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08L8.7 5.46a.8.8 0 0 0-.39.68v6.72Zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z"/></svg>';
      } else if (low.indexOf('gemini') >= 0) {
        // Authentic Google Gemini 4-point star
        svg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1C12.8 7.1 16.9 11.2 23 12c-6.1.8-10.2 4.9-11 11-.8-6.1-4.9-10.2-11-11 6.1-.8 10.2-4.9 11-11Z"/></svg>';
      } else if (low.indexOf('agentic') >= 0) {
        svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5.5" r="2.5"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M10.8 7.7 6.8 15.8M13.2 7.7l4 8.1M8 18h8"/></svg>';
      } else if (low.indexOf('runway') >= 0) {
        // Authentic bold geometric Runway mark
        svg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h8.2c3.5 0 5.8 2 5.8 5.2 0 2.4-1.3 4.2-3.5 4.8L19.4 20h-4l-3.4-5.4H8.6V20H5V4Zm3.6 3.1v4.4h4.3c1.6 0 2.5-.8 2.5-2.2s-.9-2.2-2.5-2.2H8.6Z"/></svg>';
      } else if (low.indexOf('heygen') >= 0) {
        // Authentic HeyGen dual play/avatar badge
        svg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4.5a2 2 0 0 1 3-1.7l11 6.5a2 2 0 0 1 0 3.4l-11 6.5A2 2 0 0 1 5 17.5v-13Z" fill-opacity="0.9"/><circle cx="18.5" cy="5.5" r="2.4"/></svg>';
      } else if (isAi && low.indexOf('video') >= 0) {
        svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2.5"/><path d="m16 10 5-3v10l-5-3"/><path d="m9.5 9.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" fill="currentColor" stroke="none"/></svg>';
      } else if (isAi && low.indexOf('image') >= 0) {
        svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 5"/><circle cx="16.5" cy="8.5" r="1.4" fill="currentColor" stroke="none"/></svg>';
      } else if (isAi) {
        svg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.8 4.8 4.7 8.7 9.5 9.5-4.8.8-8.7 4.7-9.5 9.5-.8-4.8-4.7-8.7-9.5-9.5 4.8-.8 8.7-4.7 9.5-9.5Z"/></svg>';
      } else if (low.indexOf('video') >= 0) {
        svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.2v5.6L15 12Z" fill="currentColor" stroke="none"/></svg>';
      } else if (low.indexOf('motion') >= 0 || low.indexOf('vfx') >= 0) {
        svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17 12 7l4 5 4-6"/><circle cx="4" cy="17" r="1.6" fill="currentColor"/><circle cx="12" cy="7" r="1.6" fill="currentColor"/><circle cx="20" cy="6" r="1.6" fill="currentColor"/></svg>';
      } else if (low.indexOf('infographic') >= 0) {
        svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M6 20v-7M12 20V5M18 20v-10"/></svg>';
      } else if (low.indexOf('graphic') >= 0) {
        svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19l7-7 3 3-7 7-3-3Z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z"/><circle cx="11" cy="11" r="1.5"/></svg>';
      } else {
        svg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="1.8"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="10" width="8" height="11" rx="1.8"/><rect x="3" y="13" width="8" height="8" rx="1.8"/></svg>';
      }
      return '<i class="sk-brand-3d' + (isAi ? ' is-ai' : '') + '" aria-hidden="true">' + svg + '</i>';
    }
    var handSkillsHtml = [], aiSkillsHtml = [];
    (a.skills || []).forEach(function (s, i) {
      var low = String(s || '').toLowerCase().trim();
      // Keep software names strictly in the Software dock, never duplicated inside Skills!
      if (swNameRe.test(low) && !isLiveEditOn()) return;
      var isAi = aiSkillRe.test(low);
      var chip = '<span class="mac-skill-chip with-icon skill-edit-pill ' + (isAi ? 'ai-chip' : '') + '" data-skill-filter="' + escapeHtml(s) + '" title="View matching works">' + skillBadge3d(low, isAi) + '<span data-edit="about.skills.' + i + '">' + escapeHtml(s) + '</span><button type="button" class="skill-mini-x" title="Duplicate" data-chip="dup" data-kind="skill" data-idx="' + i + '">⧉</button><button type="button" class="skill-mini-x" title="Delete" data-chip="del" data-kind="skill" data-idx="' + i + '">×</button></span>';
      if (isAi) aiSkillsHtml.push(chip); else handSkillsHtml.push(chip);
    });
    var expRows = (a.experience || []).map(function (ex, i) {
      return '<div class="cv-exp-item">' +
        '<span class="inline-row-actions"><button type="button" class="chip-btn light" data-chip="dup" data-kind="exp" data-idx="' + i + '">⧉</button><button type="button" class="chip-btn light del" data-chip="del" data-kind="exp" data-idx="' + i + '">×</button></span>' +
        '<h3 data-edit="about.experience.' + i + '.role">' + escapeHtml(ex.role) + '</h3>' +
        '<div class="cv-exp-meta"><span data-edit="about.experience.' + i + '.place">' + escapeHtml(ex.place) + '</span> · <span data-edit="about.experience.' + i + '.period">' + escapeHtml(ex.period) + '</span></div>' +
        (ex.note || isLiveEditOn() ? '<p data-edit="about.experience.' + i + '.note">' + escapeHtml(ex.note || 'add a short summary of your role.') + '</p>' : '') +
      '</div>';
    }).join('');
    var eduList = Array.isArray(a.education) ? a.education : [];
    var eduRows = eduList.map(function (ed, i) {
      return '<div class="cv-edu-item">' +
        '<span class="inline-row-actions"><button type="button" class="chip-btn light" data-chip="dup" data-kind="edu" data-idx="' + i + '">⧉</button><button type="button" class="chip-btn light del" data-chip="del" data-kind="edu" data-idx="' + i + '">×</button></span>' +
        '<h4 data-edit="about.education.' + i + '.role">' + escapeHtml(ed.role) + '</h4>' +
        '<div class="cv-edu-school" data-edit="about.education.' + i + '.place">' + escapeHtml(ed.place) + '</div>' +
        '<div class="cv-edu-yr" data-edit="about.education.' + i + '.period">' + escapeHtml(ed.period) + '</div>' +
      '</div>';
    }).join('');

    var swList = [
      { code: 'Ae', name: 'After Effects', top: '#1818a0', bot: '#000046', edge: '#050529', fg: '#b5b5ff', ring: '#9999FF' },
      { code: 'Pr', name: 'Premiere Pro', top: '#2b1270', bot: '#0a0038', edge: '#090024', fg: '#f09cff', ring: '#d86aff' },
      { code: 'Ai', name: 'Illustrator', top: '#591a00', bot: '#290400', edge: '#1a0200', fg: '#ffb340', ring: '#FF9A00' },
      { code: 'Ps', name: 'Photoshop', top: '#003a6b', bot: '#001528', edge: '#000d1a', fg: '#5bc0ff', ring: '#31A8FF' },
      { code: 'Id', name: 'InDesign', top: '#7a0638', bot: '#380015', edge: '#24000d', fg: '#ff6690', ring: '#FF3366' },
      { code: 'Ca', name: 'Canva', top: '#00d2d3', bot: '#7d2ae8', edge: '#441191', fg: '#FFFFFF', ring: '#7ceef0' }
    ];
    var aiSwList = [
      {
        name: 'ChatGPT', top: '#10a37f', bot: '#0a6c54', edge: '#064636', fg: '#ffffff', ring: '#6ee7b7',
        svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 4.98 4.18a5.98 5.98 0 0 0-4 2.9 6.05 6.05 0 0 0 .74 7.1 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.52 2.9A5.98 5.98 0 0 0 13.26 24a6.06 6.06 0 0 0 5.77-4.21 5.99 5.99 0 0 0 4-2.9 6.06 6.06 0 0 0-.75-7.07ZM13.26 22.43a4.48 4.48 0 0 1-2.88-1.04l.14-.08 4.78-2.76a.8.8 0 0 0 .39-.68v-6.74l2.02 1.17a.07.07 0 0 1 .04.05v5.58a4.5 4.5 0 0 1-4.49 4.5Zm-9.66-4.13a4.47 4.47 0 0 1-.54-3.01l.14.09 4.79 2.76a.77.77 0 0 0 .78 0l5.84-3.37v2.33a.08.08 0 0 1-.03.06L9.74 19.95a4.5 4.5 0 0 1-6.14-1.65ZM2.34 7.9a4.49 4.49 0 0 1 2.37-1.97V11.6a.77.77 0 0 0 .39.68l5.81 3.35-2.02 1.17a.08.08 0 0 1-.07 0l-4.83-2.79A4.5 4.5 0 0 1 2.34 7.9Zm16.6 3.86L13.1 8.36l2.02-1.16a.08.08 0 0 1 .07 0l4.83 2.79a4.49 4.49 0 0 1-.68 8.1v-5.67a.79.79 0 0 0-.4-.66Zm2.01-3.02-.14-.09-4.77-2.78a.78.78 0 0 0-.79 0L9.41 9.23V6.9a.07.07 0 0 1 .03-.06l4.83-2.79a4.5 4.5 0 0 1 6.68 4.66ZM8.31 12.86l-2.02-1.16a.08.08 0 0 1-.04-.06V6.07a4.5 4.5 0 0 1 7.38-3.45l-.14.08L8.7 5.46a.8.8 0 0 0-.39.68v6.72Zm1.1-2.37 2.6-1.5 2.6 1.5v3l-2.6 1.5-2.6-1.5v-3Z"/></svg>'
      },
      {
        name: 'Gemini', top: '#4e8cff', bot: '#7b5cff', edge: '#2e1d7a', fg: '#ffffff', ring: '#bfdbfe',
        svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1C12.8 7.1 16.9 11.2 23 12c-6.1.8-10.2 4.9-11 11-.8-6.1-4.9-10.2-11-11 6.1-.8 10.2-4.9 11-11Z"/></svg>'
      },
      {
        name: 'Runway ML', top: '#1e293b', bot: '#090d16', edge: '#000000', fg: '#f8fafc', ring: '#94a3b8',
        svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h8.2c3.5 0 5.8 2 5.8 5.2 0 2.4-1.3 4.2-3.5 4.8L19.4 20h-4l-3.4-5.4H8.6V20H5V4Zm3.6 3.1v4.4h4.3c1.6 0 2.5-.8 2.5-2.2s-.9-2.2-2.5-2.2H8.6Z"/></svg>'
      },
      {
        name: 'HeyGen', top: '#7c3aed', bot: '#3b0764', edge: '#21033b', fg: '#ffffff', ring: '#c4b5fd',
        svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4.5a2 2 0 0 1 3-1.7l11 6.5a2 2 0 0 1 0 3.4l-11 6.5A2 2 0 0 1 5 17.5v-13Z" fill-opacity="0.94"/><circle cx="18.5" cy="5.5" r="2.4"/></svg>'
      }
    ];
    var customCreative = Array.isArray(a.customCreativeApps) ? a.customCreativeApps : [];
    var customAi = Array.isArray(a.customAiApps) ? a.customAiApps : [];
    var swHtml = swList.map(function (sw) {
      return '<div class="sw-tile-3d" style="--sw-top:' + sw.top + ';--sw-bot:' + sw.bot + ';--sw-edge:' + sw.edge + ';--sw-fg:' + sw.fg + ';--sw-ring:' + sw.ring + ';">' +
        '<div class="sw-cube-3d' + (sw.code === 'Ca' ? ' is-canva' : '') + '"><b>' + sw.code + '</b><i class="sw-gloss"></i></div>' +
        '<span>' + escapeHtml(sw.name) + '</span>' +
      '</div>';
    }).concat(customCreative.map(function (sw, ci) {
      return '<div class="sw-tile-3d sw-custom-host" style="--sw-top:#1b3658;--sw-bot:#0f2138;--sw-edge:#07111e;--sw-fg:#f2ac28;--sw-ring:#f2ac28;">' +
        '<button type="button" class="sw-del-x" data-del-sw="creative" data-idx="' + ci + '" title="Remove ' + escapeHtml(sw.name) + '">×</button>' +
        '<div class="sw-cube-3d"><b>' + escapeHtml((sw.code || sw.name.slice(0, 2)).slice(0, 2)) + '</b><i class="sw-gloss"></i></div>' +
        '<span>' + escapeHtml(sw.name) + '</span>' +
      '</div>';
    })).join('');
    var aiSwHtml = aiSwList.map(function (sw) {
      return '<div class="sw-tile-3d" style="--sw-top:' + sw.top + ';--sw-bot:' + sw.bot + ';--sw-edge:' + sw.edge + ';--sw-fg:' + sw.fg + ';--sw-ring:' + sw.ring + ';">' +
        '<div class="sw-cube-3d is-svg-app">' + sw.svg + '<i class="sw-gloss"></i></div>' +
        '<span>' + escapeHtml(sw.name) + '</span>' +
      '</div>';
    }).concat(customAi.map(function (sw, ci) {
      return '<div class="sw-tile-3d sw-custom-host" style="--sw-top:#334155;--sw-bot:#0f172a;--sw-edge:#020617;--sw-fg:#f2ac28;--sw-ring:#f2ac28;">' +
        '<button type="button" class="sw-del-x" data-del-sw="ai" data-idx="' + ci + '" title="Remove ' + escapeHtml(sw.name) + '">×</button>' +
        '<div class="sw-cube-3d"><b>' + escapeHtml((sw.code || sw.name.slice(0, 2)).slice(0, 2)) + '</b><i class="sw-gloss"></i></div>' +
        '<span>' + escapeHtml(sw.name) + '</span>' +
      '</div>';
    })).join('');

    var lang3dImgs = {
      marathi: { src: 'lang-3d-modak.png?v=54', hint: 'Modak' },
      hindi:   { src: 'lang-3d-lotus.png?v=54', hint: 'Lotus' },
      nepali:  { src: 'lang-3d-everest.png?v=54', hint: 'Mount Everest' },
      english: { src: 'lang-3d-globe.png?v=54', hint: 'Global' }
    };
    var langList = Array.isArray(a.languages) && a.languages.length ? a.languages : [
      { native: 'मराठी', name: 'Marathi', key: 'marathi' },
      { native: 'हिंदी', name: 'Hindi', key: 'hindi' },
      { native: 'नेपाली', name: 'Nepali', key: 'nepali' },
      { native: 'English', name: 'English', key: 'english' }
    ];
    var langHtml = langList.map(function (lg) {
      var lowName = String(lg.name || '').toLowerCase();
      var k = lg.key || (lowName.indexOf('marathi') >= 0 ? 'marathi' : lowName.indexOf('hindi') >= 0 ? 'hindi' : lowName.indexOf('nepali') >= 0 ? 'nepali' : 'english');
      var pureLabel = k === 'marathi' ? 'Marathi' : k === 'hindi' ? 'Hindi' : k === 'nepali' ? 'Nepali' : 'English';
      var item = lang3dImgs[k] || lang3dImgs.english;
      return '<div class="lang-compact-3d lang-mono-card lang-native-' + k + '" title="' + item.hint + '">' +
        '<span class="lang-real3d-wrap" aria-hidden="true"><img src="' + item.src + '" alt="' + item.hint + ' 3D icon" /></span>' +
        '<div class="lang-compact-txt">' +
          '<strong>' + escapeHtml(lg.native) + '</strong>' +
          '<small>' + pureLabel + '</small>' +
        '</div>' +
      '</div>';
    }).join('');

    var socialList = (data.contact && Array.isArray(data.contact.socialLinks)) ? data.contact.socialLinks : [];
    var aboutSocialsHtml = socialList.map(function (soc, idx) {
      var iconSvg = SOCIAL_ICONS[soc.platform] || SOCIAL_ICONS.website;
      var targetAttr = /^https?:/i.test(soc.url || '') ? ' target="_blank" rel="noopener"' : '';
      return '<span class="social-icon-host edit-host">' + chipBar('social', idx, true) +
        '<a class="social-icon-link' + elAnimClass(soc) + '" href="' + escapeHtml(soc.url || '#') + '"' + targetAttr + ' title="' + escapeHtml(soc.label || soc.platform) + '">' + iconSvg + (soc.label ? '<span>' + escapeHtml(soc.label) + '</span>' : '') + '</a></span>';
    }).join('');

    root.innerHTML =
      '<div class="container" style="padding-bottom:48px;">' +
      '  <div class="page-header"><span class="speech-pill eyebrow" data-edit="about.badge">' + escapeHtml(a.badge || 'about me') + '</span><h1 data-edit="about.pageTitle">' + escapeHtml(a.pageTitle || 'a little bit about me') + '</h1></div>' +
      '  <div class="about-grid" style="margin-bottom:68px;">' +
      '    <div class="mac-window portrait-card">' + windowBar(a.photoFilename || 'himal-oad.jpg') + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(a.photo) + '" alt="portrait" data-edit-img="about.photo" /></div></div>' +
      '    <div class="about-copy">' +
      '      <h2 data-edit="about.heading">' + escapeHtml(a.heading) + '</h2>' +
             paragraphs +
      '      <div class="edit-add-row" style="margin:8px 0 14px;padding:8px;"><button type="button" class="add-pill" data-quick="add-para">+ paragraph</button></div>' +
      '      <div class="about-social-panel">' +
      '        <small>connect &amp; social profiles</small>' +
      '        <div class="social-icons-row">' + aboutSocialsHtml + '</div>' +
      '        <div class="edit-add-row" style="margin-top:10px;padding:8px;"><button type="button" class="add-pill" data-quick="add-social">+ add social profile</button></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <section class="about-open-section">' +
      '    <div class="about-open-head"><h2>Work Experience</h2><small>1.5 years · roles &amp; freelancing</small></div>' +
           expRows +
      '    <div class="edit-add-row" style="max-width:960px;"><button type="button" class="add-pill" data-quick="add-exp">+ add experience</button></div>' +
      '  </section>' +
      '  <section class="about-open-section">' +
      '    <div class="about-open-head"><h2>Education &amp; Certifications</h2><small>' + eduList.length + ' credentials</small></div>' +
      '    <div class="cv-edu-grid">' + eduRows + '</div>' +
      '    <div class="edit-add-row" style="max-width:960px;"><button type="button" class="add-pill" data-quick="add-edu">+ add education</button></div>' +
      '  </section>' +
      '  <section class="about-open-section">' +
      '    <div class="about-open-head"><h2>Software</h2><small>creative suite &amp; AI apps</small></div>' +
      '    <div class="sw-docks-split">' +
      '      <div class="sw-dock-group"><div class="sw-dock-head-row"><small class="sw-dock-lbl">Creative &amp; Editing Suite</small><button type="button" class="mini-add-inline" id="btn-add-creative-app">+ add app</button></div><div class="mac-software-dock mac-dock-3d">' + swHtml + '</div></div>' +
      '      <div class="sw-dock-group"><div class="sw-dock-head-row"><small class="sw-dock-lbl">AI Applications</small><button type="button" class="mini-add-inline" id="btn-add-ai-app">+ add AI app</button></div><div class="mac-software-dock mac-dock-3d ai-dock-3d">' + aiSwHtml + '</div></div>' +
      '    </div>' +
      '  </section>' +
      '  <section class="about-open-section">' +
      '    <div class="about-open-head"><h2>Skills</h2><small>hands-on craft vs AI workflows</small></div>' +
      '    <div class="skills-cat-grid">' +
      '      <div class="skills-cat-box skills-3d-box">' +
      '        <div class="skills-cat-title"><span class="sk-head-3d hand-head" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M3 10.5h18M8 6l2.5 4.5M14 6l2.5 4.5"/><path d="M10.5 13.5v4l3.5-2Z" fill="#f2ac28" stroke="none"/></svg><i class="sw-gloss"></i></span> Hands-On Creative Skills</div>' +
      '        <div class="skill-cat-list">' + handSkillsHtml.join('') + '<button type="button" class="sk-add-chip" id="btn-add-hand-skill">+ add skill</button></div>' +
      '      </div>' +
      '      <div class="skills-cat-box skills-3d-box ai-cat-navy">' +
      '        <div class="skills-cat-title"><span class="sk-head-3d ai-head" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.9 5.2 4.3 8.6 9.5 9.5-5.2.9-8.6 4.3-9.5 9.5-.9-5.2-4.3-8.6-9.5-9.5 5.2-.9 8.6-4.3 9.5-9.5Z"/></svg><i class="sw-gloss"></i></span> AI &amp; Intelligent Tools</div>' +
      '        <div class="skill-cat-list">' + aiSkillsHtml.join('') + '<button type="button" class="sk-add-chip is-ai" id="btn-add-ai-skill">+ add AI skill</button></div>' +
      '      </div>' +
      '    </div>' +
      '  </section>' +
      '  <section class="about-open-section" style="margin-bottom:24px;">' +
      '    <div class="about-open-head"><h2>Languages</h2><small>heritage &amp; diversity</small></div>' +
      '    <div class="lang-4-row">' + langHtml + '</div>' +
      '  </section>' +
      '</div>' + contactCtaHtml(data, false);
    root.querySelectorAll('[data-about-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        var which = tab.getAttribute('data-about-tab');
        root.querySelectorAll('[data-about-tab]').forEach(function (t) { t.classList.toggle('active', t === tab); });
        var pe = document.getElementById('about-panel-exp'), pd = document.getElementById('about-panel-edu');
        if (pe) pe.hidden = which !== 'exp';
        if (pd) pd.hidden = which !== 'edu';
      });
    });
    bindInteractiveControls(root);
    root.querySelectorAll('[data-skill-filter]').forEach(function (pill) {
      pill.addEventListener('click', function (e) {
        if (isLiveEditOn() || e.target.closest('button')) return;
        var q = (pill.getAttribute('data-skill-filter') || '').trim();
        window.location.href = q ? 'work.html?tag=' + encodeURIComponent(q) : 'work.html';
      });
    });
    // Quick Add-More buttons inside Software Docks & Skills Category Cards (v45)
    function addCustomApp(isAiApp) {
      var name = (prompt(isAiApp ? 'New AI application name (e.g. Kling AI, Midjourney):' : 'New creative software name (e.g. DaVinci Resolve, Figma):') || '').trim();
      if (!name) return;
      var code = (prompt('Short 2-letter icon code:', name.replace(/[^A-Za-z]/g, '').slice(0, 2)) || name.slice(0, 2)).trim().slice(0, 2);
      var d = loadData();
      if (!d.about) d.about = {};
      var key = isAiApp ? 'customAiApps' : 'customCreativeApps';
      if (!Array.isArray(d.about[key])) d.about[key] = [];
      d.about[key].push({ name: name, code: code });
      saveData(d);
      renderAbout(d);
      showToast('Added "' + name + '" to Software!');
    }
    var btnCre = document.getElementById('btn-add-creative-app');
    if (btnCre) btnCre.addEventListener('click', function () { addCustomApp(false); });
    var btnAiA = document.getElementById('btn-add-ai-app');
    if (btnAiA) btnAiA.addEventListener('click', function () { addCustomApp(true); });
    root.querySelectorAll('[data-del-sw]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var key = btn.getAttribute('data-del-sw') === 'ai' ? 'customAiApps' : 'customCreativeApps';
        var idx = Number(btn.getAttribute('data-idx'));
        var d = loadData();
        if (d.about && Array.isArray(d.about[key])) {
          d.about[key].splice(idx, 1);
          saveData(d);
          renderAbout(d);
        }
      });
    });
    function addCatSkill(isAiSkill) {
      var val = (prompt(isAiSkill ? 'New AI skill / workflow (e.g. AI Voice Cloning, Prompt Engineering):' : 'New hands-on skill (e.g. Color Grading, Storyboarding):') || '').trim();
      if (!val) return;
      if (isAiSkill && !/\b(ai|agentic|prompt|llm|generative|automation|intelligent)\b/i.test(val)) val = 'AI ' + val;
      var d = loadData();
      if (!d.about) d.about = {};
      if (!Array.isArray(d.about.skills)) d.about.skills = [];
      d.about.skills.push(val);
      saveData(d);
      renderAbout(d);
      showToast('Added skill "' + val + '"!');
    }
    var btnHs = document.getElementById('btn-add-hand-skill');
    if (btnHs) btnHs.addEventListener('click', function () { addCatSkill(false); });
    var btnAs = document.getElementById('btn-add-ai-skill');
    if (btnAs) btnAs.addEventListener('click', function () { addCatSkill(true); });
  }

  function renderContents(data) {
    var root = document.getElementById('page-root'), toc = data.contents || { heading: 'table of contents', intro: '', items: [] };
    var chapterCards = (toc.items || []).map(function (item, idx) {
      return '<div class="edit-host">' + chipBar('toc', idx, false) + '<a class="mac-window" href="' + escapeHtml(item.link || '#') + '" style="display:block;">' + windowBar((item.num || String(idx + 1).padStart(2, '0')) + ' — ' + item.title) + '<div style="padding:20px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;"><strong style="font-size:17px;" data-edit="contents.items.' + idx + '.title">' + escapeHtml(item.title) + '</strong><span class="tag-pill" data-edit="contents.items.' + idx + '.year">' + escapeHtml(item.year || '') + '</span></div><p style="margin:0 0 10px;color:var(--muted);font-size:14.5px;" data-edit="contents.items.' + idx + '.summary">' + escapeHtml(item.summary || '') + '</p><div style="font-size:12.5px;color:var(--blue);" data-edit="contents.items.' + idx + '.category">' + escapeHtml(item.category || '') + '</div></div></a></div>';
    }).join('');
    root.innerHTML = '<div class="container" style="padding-bottom:64px;"><div class="page-header"><span class="speech-pill eyebrow" data-edit="contents.pageBadge">' + escapeHtml(toc.pageBadge || 'index · navigation') + '</span><h1 data-edit="contents.heading">' + escapeHtml(toc.heading) + '</h1><p data-edit="contents.intro">' + escapeHtml(toc.intro) + '</p></div>' + contentsFinderHtml(data) + '<div class="gallery-grid" style="margin-top:44px;max-width:820px;">' + chapterCards + '</div><div style="text-align:center;margin-top:42px;"><a class="pill-btn primary small" href="work.html">next: browse works →</a></div></div>' + contactCtaHtml(data, false);
    bindInteractiveControls(root);
  }

  function projectMatchesCategory(p, cat) {
    if (!cat || cat === 'all') return true;
    var cl = String(cat).toLowerCase().trim();
    if (String(p.category || '').toLowerCase().trim() === cl) return true;
    return (p.tags || []).some(function (t) { return String(t || '').toLowerCase().trim() === cl; });
  }

  function renderWork(data) {
    var root = document.getElementById('page-root');
    var defaultCats = ['Video Editing', 'Graphic Design', 'Motion Graphics', 'AI Visuals', 'Brand Identity'];
    function getCategories(d) {
      var wp = d.worksPage || {};
      var cats = Array.isArray(wp.categories) && wp.categories.length ? wp.categories.slice() : defaultCats.slice();
      (d.projects || []).forEach(function (p) {
        if (p.category && cats.every(function (c) { return c.toLowerCase() !== String(p.category).toLowerCase(); })) cats.push(p.category);
        (p.tags || []).forEach(function (t) {
          if (!/^\d{4}$/.test(t) && cats.every(function (c) { return c.toLowerCase() !== String(t).toLowerCase(); })) cats.push(t);
        });
      });
      return cats;
    }
    var allCats = getCategories(data);
    function drawList(activeCat) {
      var curData = loadData();
      allCats = getCategories(curData);
      var projects = curData.projects || [];
      var filtered = projects.filter(function (p) { return projectMatchesCategory(p, activeCat); });
      var filterHtml = ['all'].concat(allCats).map(function (t) {
        var count = projects.filter(function (p) { return projectMatchesCategory(p, t); }).length;
        var isDel = t !== 'all' && isLiveEditOn() && Array.isArray((curData.worksPage || {}).categories) && (curData.worksPage.categories || []).indexOf(t) !== -1;
        return '<span class="filter-chip-wrap">' +
          '<button type="button" class="filter-btn ' + (t.toLowerCase() === String(activeCat).toLowerCase() ? 'active' : '') + '" data-tag="' + escapeHtml(t) + '">' +
          escapeHtml(t === 'all' ? 'All' : t) + ' <span class="filter-count">' + count + '</span></button>' +
          (isDel ? '<button type="button" class="filter-del" data-del-cat="' + escapeHtml(t) + '" title="Remove tab">×</button>' : '') +
          '</span>';
      }).join('') + (isLiveEditOn() ? '<button type="button" class="filter-btn filter-add-btn" id="work-add-cat-btn">+ category tab</button>' : '');
      var workLayout = (curData.site.theme && curData.site.theme.workLayout) || 'stack';
      var tplModes = [
        ['stack', 'Stack'],
        ['fan', '3D Fan'],
        ['marquee', 'Dual Marquee'],
        ['jitter', 'Jitter Grid'],
        ['masonry', 'Masonry'],
        ['carousel', 'Carousel']
      ];
      var tplSwitchHtml = '<div class="template-switcher-bar"><span class="template-switcher-lbl">View</span>' +
        tplModes.map(function (m) {
          return '<button type="button" class="tpl-switch-btn ' + (workLayout === m[0] ? 'active' : '') + '" data-work-tpl="' + m[0] + '">' + m[1] + '</button>';
        }).join('') + '</div>';
      var listHtml = filtered.length
        ? renderWorksCollectionHtml(filtered, projects, workLayout)
        : '<div style="text-align:center;padding:56px 20px;border:1px dashed var(--line-strong);border-radius:16px;color:var(--muted);max-width:680px;margin:0 auto;">no projects in <strong>' + escapeHtml(activeCat) + '</strong> yet — add one in edit mode or inside <strong>admin.html → ▣ works</strong>.</div>';
      var wp = curData.worksPage || {};
      root.innerHTML = '<div class="container" style="padding-bottom:84px;"><div class="page-header"><span class="speech-pill eyebrow" data-edit="worksPage.pageBadge">' + escapeHtml(wp.pageBadge || ('archive · ' + projects.length + ' works')) + '</span><h1 data-edit="worksPage.heading">' + escapeHtml(wp.heading || 'selected works') + '</h1><p data-edit="worksPage.pageSubtitle">' + escapeHtml(wp.pageSubtitle || 'browse case studies by category, or edit/duplicate right in place.') + '</p></div><div class="filter-bar">' + filterHtml + '</div>' + tplSwitchHtml + '<div class="edit-add-row" style="max-width:780px;margin-bottom:28px;"><button type="button" class="add-pill" data-quick="add-work">+ add new work</button><button type="button" class="add-pill" data-quick="add-video-work">+ add video work</button></div>' + listHtml + '</div>' + contactCtaHtml(curData, false);
      root.querySelectorAll('[data-work-tpl]').forEach(function (btn) {
        btn.onclick = function () {
          var nextMode = btn.getAttribute('data-work-tpl');
          var d = loadData();
          d.site = d.site || {};
          d.site.theme = d.site.theme || {};
          d.site.theme.workLayout = nextMode;
          saveData(d);
          drawList(activeCat);
          showToast('template switched to ' + btn.textContent + ' ✓');
        };
      });
      root.querySelectorAll('.filter-btn[data-tag]').forEach(function (btn) { btn.addEventListener('click', function () { drawList(btn.getAttribute('data-tag')); }); });
      root.querySelectorAll('[data-del-cat]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var target = btn.getAttribute('data-del-cat');
          var latest = loadData();
          latest.worksPage = latest.worksPage || {};
          latest.worksPage.categories = (latest.worksPage.categories || defaultCats.slice()).filter(function (c) { return c !== target; });
          saveData(latest); showToast('removed tab "' + target + '"'); drawList('all');
        });
      });
      var addCatBtn = document.getElementById('work-add-cat-btn');
      if (addCatBtn) {
        addCatBtn.onclick = function () {
          var name = prompt('New work category tab name (e.g. Reels, Commercials, Thumbnails, Posters):');
          if (!name || !name.trim()) return;
          var latest = loadData();
          latest.worksPage = latest.worksPage || {};
          latest.worksPage.categories = Array.isArray(latest.worksPage.categories) && latest.worksPage.categories.length ? latest.worksPage.categories.slice() : defaultCats.slice();
          if (latest.worksPage.categories.indexOf(name.trim()) === -1) latest.worksPage.categories.push(name.trim());
          saveData(latest); showToast('added tab "' + name.trim() + '" ✓'); drawList(name.trim());
        };
      }
      bindCarouselControls(root);
      bindFanControls(root);
      bindDualMarqueeControls(root);
      bindInteractiveControls(root);
      applyInlineEditAttributes();
      hydrateLocalMedia(root);
    }
    var urlTag = (new URLSearchParams(window.location.search).get('tag') || '').toLowerCase().trim();
    var initialTag = 'all';
    if (urlTag) {
      var match = allCats.find(function (t) {
        var tl = t.toLowerCase();
        return tl === urlTag || urlTag.indexOf(tl) !== -1 || tl.indexOf(urlTag) !== -1;
      });
      if (match) initialTag = match;
    }
    drawList(initialTag);
  }

  function renderProject(data) {
    var root = document.getElementById('page-root'), params = new URLSearchParams(window.location.search), slug = params.get('slug');
    var list = data.projects || [], idx = list.findIndex(function (p) { return p.slug === slug; });
    if (idx === -1) idx = 0;
    var project = list[idx];
    if (!project) { root.innerHTML = '<div class="container" style="padding:120px 24px;text-align:center;"><h1>no works yet</h1></div>'; return; }
    var next = list[(idx + 1) % list.length];
    var galleryHtml = (project.gallery || []).map(function (mediaSrc, gIdx) {
      var isVid = isVideoSource(mediaSrc);
      var inner = isVid
        ? renderUniversalMediaHtml(mediaSrc, 'media ' + (gIdx + 1), '')
        : '<div class="editable-img-wrap">' + renderUniversalMediaHtml(mediaSrc, 'gallery ' + (gIdx + 1), 'projects.' + idx + '.gallery.' + gIdx) + '</div>';
      return '<div class="edit-host' + (isVid ? ' gallery-video-card' : '') + '"><div class="edit-chip-bar"><button type="button" class="chip-btn" data-gact="dup" data-gidx="' + gIdx + '">⧉</button><button type="button" class="chip-btn del" data-gact="del" data-gidx="' + gIdx + '">×</button></div>' + inner + '</div>';
    }).join('');
    var videosList = Array.isArray(project.videos) ? project.videos : [];
    var videosHtml = videosList.map(function (v, vIdx) {
      var vUrl = typeof v === 'string' ? v : (v && v.url) || '';
      var vTitle = typeof v === 'object' && v && v.title ? v.title : ('Video ' + (vIdx + 1));
      return '<div class="edit-host" style="margin-top:20px;"><div class="edit-chip-bar"><button type="button" class="chip-btn" data-vact="edit" data-vidx="' + vIdx + '" title="Edit video URL">✎</button><button type="button" class="chip-btn del" data-vact="del" data-vidx="' + vIdx + '" title="Remove video">×</button></div><div class="mac-window">' + windowBar(vTitle) + '<div class="video-frame-wrap">' + toVideoEmbedHtml(vUrl) + '</div></div></div>';
    }).join('');
    var linksList = Array.isArray(project.links) ? project.links : [];
    var linksHtml = linksList.map(function (lk, lIdx) {
      return '<span class="edit-host" style="display:inline-flex;align-items:center;gap:4px;"><a class="behance-pill-link" href="' + escapeHtml(lk.url || '#') + '" target="_blank" rel="noopener">' + escapeHtml(lk.label || 'Open Link') + ' ↗</a><button type="button" class="chip-btn del" style="position:static;" data-lact="del" data-lidx="' + lIdx + '" title="Remove link">×</button></span>';
    }).join('');
    document.title = project.name + ' — ' + data.site.brand;
    var caseBehance = (project.behanceUrl || linksHtml)
      ? '<div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;">' +
        (project.behanceUrl ? '<a class="behance-pill-link" href="' + escapeHtml(project.behanceUrl) + '" target="_blank" rel="noopener"><span class="be-mark">Bē</span>show in Behance ↗</a>' : '') +
        linksHtml +
        '</div>'
      : '';
    var reviewObj = project.review && project.review.quote ? project.review : null;
    var reviewHtml = reviewObj
      ? '<div class="case-review-card"><div class="case-review-stars">' + '★★★★★'.slice(0, Math.max(1, Math.min(5, Number(reviewObj.rating) || 5))) + '</div><p class="case-review-quote">“' + escapeHtml(reviewObj.quote) + '”</p><div class="case-review-author"><strong>' + escapeHtml(reviewObj.author || 'Client') + '</strong>' + (reviewObj.role ? ' · ' + escapeHtml(reviewObj.role) : '') + '</div></div>'
      : '';
    var pTpl = project.showcaseTemplate || 'behance';
    var galleryWrapHtml = '';
    if ((project.gallery || []).length) {
      if (pTpl === 'fan') {
        galleryWrapHtml = renderFanHtml((project.gallery || []).map(function (m, gi) {
          return { src: m, isVideo: isVideoSource(m), title: 'Frame ' + (gi + 1), cat: project.name };
        }), 'proj-' + idx);
      } else if (pTpl === 'marquee') {
        galleryWrapHtml = renderDualMarqueeHtml((project.gallery || []).map(function (m, gi) {
          return { src: m, isVideo: isVideoSource(m), title: 'Slide ' + (gi + 1) };
        }));
      } else if (pTpl === 'masonry') {
        galleryWrapHtml = '<div class="masonry-media-grid">' + (project.gallery || []).map(function (m, gi) {
          return '<div class="masonry-card">' + renderUniversalMediaHtml(m, 'media ' + (gi + 1), '') + '</div>';
        }).join('') + '</div>';
      } else {
        galleryWrapHtml = '<div class="gallery-grid">' + galleryHtml + '</div>';
      }
    }
    var pTplBar = '<div class="template-switcher-bar" style="margin:24px auto 12px;"><span class="template-switcher-lbl">Template</span>' +
      [['behance', 'Behance Stack'], ['fan', '3D Fan'], ['marquee', 'Dual Marquee'], ['masonry', 'Masonry']].map(function (tm) {
        return '<button type="button" class="tpl-switch-btn ' + (pTpl === tm[0] ? 'active' : '') + '" data-proj-tpl="' + tm[0] + '">' + tm[1] + '</button>';
      }).join('') + '</div>';
    root.innerHTML =
      '<div class="container"><div class="case-header"><a class="back-link" href="work.html">← all works</a><div class="project-badge-row"><span class="speech-pill" data-edit="projects.' + idx + '.name">' + escapeHtml(project.name) + '</span><span class="tag-pill" data-edit="projects.' + idx + '.year">' + escapeHtml(project.year) + '</span></div><h1 data-edit="projects.' + idx + '.tagline">' + escapeHtml(project.tagline) + '</h1><p class="case-lead" data-edit="projects.' + idx + '.summary">' + escapeHtml(project.summary) + '</p><div class="case-meta-strip"><div><small>context / client</small><strong data-edit="projects.' + idx + '.client">' + escapeHtml(project.client) + '</strong></div><div><small>role</small><strong data-edit="projects.' + idx + '.role">' + escapeHtml(project.role) + '</strong></div><div><small>year</small><strong data-edit="projects.' + idx + '.year">' + escapeHtml(project.year) + '</strong></div></div>' + caseBehance + '</div>' +
      '<div style="max-width:920px;margin:0 auto;"><div class="mac-window">' + windowBar(project.filename || (project.videoUrl || isVideoSource(project.cover) ? project.slug + '.mp4' : project.slug + '.jpg')) + ((project.videoUrl || isVideoSource(project.cover)) ? renderUniversalMediaHtml(project.videoUrl || project.cover, project.name, '') : '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(project.cover) + '" alt="' + escapeHtml(project.name) + '" data-edit-img="projects.' + idx + '.cover" /></div>') + '</div>' +
      '<div class="edit-add-row" style="margin-top:10px;max-width:920px;"><button type="button" class="add-pill" id="proj-hero-vid-btn">✎ ' + (project.videoUrl ? 'change / remove hero video url' : 'set hero video url') + '</button></div></div>' +
      '<div class="case-story"><span class="story-eyebrow">the story</span><div class="story-block"><h2>the brief</h2><p data-edit="projects.' + idx + '.story.brief">' + escapeHtml((project.story || {}).brief) + '</p></div><div class="story-block"><h2>what i made</h2><p data-edit="projects.' + idx + '.story.made">' + escapeHtml((project.story || {}).made) + '</p></div><div class="story-block"><h2>how it landed</h2><p data-edit="projects.' + idx + '.story.outcome">' + escapeHtml((project.story || {}).outcome) + '</p></div></div>' +
      reviewHtml +
      (videosHtml ? '<div style="max-width:920px;margin:28px auto 0;">' + videosHtml + '</div>' : '') +
      pTplBar +
      galleryWrapHtml +
      '<div class="edit-add-row" style="max-width:920px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">' +
      '  <button type="button" class="add-pill" id="proj-add-img">+ add media (img / gif / mp4 / mov)</button>' +
      '  <button type="button" class="add-pill" id="proj-add-vid-url">+ add video url</button>' +
      '  <button type="button" class="add-pill" id="proj-upload-vid">↑ upload video from device</button>' +
      '  <button type="button" class="add-pill" id="proj-add-link">+ add link / url</button>' +
      '</div></div>' +
      (next && list.length > 1 ? '<div class="next-project-box"><small>next work</small><a href="project.html?slug=' + encodeURIComponent(next.slug) + '">' + escapeHtml(next.tagline) + ' →</a></div>' : '');

    document.getElementById('proj-add-img').onclick = function () {
      pickUniversalMedia(function (mediaSrc, fname, kind) {
        var latest = loadData(); latest.projects[idx].gallery = latest.projects[idx].gallery || [];
        latest.projects[idx].gallery.push(mediaSrc);
        saveData(latest); rerenderCurrentPage();
        showToast((kind === 'video' ? 'video' : kind === 'gif' ? 'GIF' : 'image') + ' added from device (' + (fname || 'media') + ') ✓');
      });
    };
    document.getElementById('proj-hero-vid-btn').onclick = function () {
      var latest = loadData();
      var cur = latest.projects[idx].videoUrl || '';
      var val = prompt('Paste YouTube, Vimeo, .mp4 URL, or portfolio-content/videos/file.mp4 (leave blank to show cover image):', cur);
      if (val === null) return;
      latest.projects[idx].videoUrl = val.trim();
      saveData(latest); rerenderCurrentPage(); showToast(val.trim() ? 'hero video updated ✓' : 'reverted to cover image');
    };
    document.getElementById('proj-add-vid-url').onclick = function () {
      var vUrl = prompt('Paste video URL (YouTube, Vimeo, .mp4, or portfolio-content/videos/reel.mp4):', '');
      if (!vUrl || !vUrl.trim()) return;
      var vTitle = prompt('Short video label (optional):', 'Project Video');
      var latest = loadData();
      latest.projects[idx].videos = Array.isArray(latest.projects[idx].videos) ? latest.projects[idx].videos : [];
      latest.projects[idx].videos.push({ url: vUrl.trim(), title: (vTitle || 'Project Video').trim() });
      saveData(latest); rerenderCurrentPage(); showToast('video url added ✓');
    };
    document.getElementById('proj-upload-vid').onclick = function () {
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v';
      inp.onchange = async function () {
        var file = inp.files && inp.files[0];
        if (!file) return;
        var cfgV = loadGitHubConfig();
        var ghReadyV = Boolean(cfgV.owner && cfgV.repo && cfgV.token);
        var btnV = document.getElementById('proj-upload-vid');
        if (btnV) { btnV.disabled = true; btnV.textContent = 'saving video...'; }
        // If GitHub connected AND <= 25 MB, upload directly to portfolio-content/videos/ for ALL visitors!
        if (ghReadyV && file.size <= 25 * 1024 * 1024) {
          var safeName = file.name.replace(/[^A-Za-z0-9._-]+/g, '-');
          var baseDir = getRepoBaseDir(cfgV);
          var relRef = 'portfolio-content/videos/' + safeName;
          var repoTarget = (baseDir ? baseDir + '/' : '') + relRef;
          try {
            var buf = await file.arrayBuffer();
            var b64 = arrayBufferToBase64(buf);
            await uploadFileToGitHub(cfgV, repoTarget, b64, 'Upload project video ' + safeName);
            var latestG = loadData();
            latestG.projects[idx].videos = Array.isArray(latestG.projects[idx].videos) ? latestG.projects[idx].videos : [];
            latestG.projects[idx].videos.push({ url: relRef, title: file.name.replace(/\.[^.]+$/, '') });
            saveData(latestG);
            await publishProjectsVaultToGitHub(latestG, 'Add video ' + relRef + ' to projects.js');
            rerenderCurrentPage();
            showToast('video uploaded to GitHub (' + relRef + ') ✓');
            return;
          } catch (err) {
            showToast('GitHub upload failed, saving locally: ' + err.message);
          }
        }
        // Offline / no GitHub / > 25 MB fallback: save directly in device IndexedDB so it plays immediately!
        try {
          var rec = await saveLocalVideo(file);
          var latestL = loadData();
          latestL.projects[idx].videos = Array.isArray(latestL.projects[idx].videos) ? latestL.projects[idx].videos : [];
          latestL.projects[idx].videos.push({ url: 'local-vid://' + rec.id, title: file.name.replace(/\.[^.]+$/, '') });
          saveData(latestL);
          rerenderCurrentPage();
          showToast(file.size > 25 * 1024 * 1024 ? 'saved locally (>25MB — link YouTube/Vimeo for web visitors)' : 'video added from device ✓ (connect GitHub to sync live)');
        } catch (err2) {
          showToast(err2.message || 'Could not save video from device');
          if (btnV) { btnV.disabled = false; btnV.textContent = '↑ upload video from device'; }
        }
      };
      inp.click();
    };
    document.getElementById('proj-add-link').onclick = function () {
      var lUrl = prompt('Paste external link URL (Behance, Drive, Instagram Reel, YouTube, website):', 'https://');
      if (!lUrl || !lUrl.trim() || lUrl.trim() === 'https://') return;
      var lLabel = prompt('Button label (e.g. Watch Full Reel, Behance, Google Drive):', 'View Project');
      var latest = loadData();
      latest.projects[idx].links = Array.isArray(latest.projects[idx].links) ? latest.projects[idx].links : [];
      latest.projects[idx].links.push({ label: (lLabel || 'Open Link').trim(), url: lUrl.trim() });
      saveData(latest); rerenderCurrentPage(); showToast('link added ✓');
    };
    root.querySelectorAll('[data-vact]').forEach(function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-vact'), vi = Number(b.getAttribute('data-vidx')), latest = loadData();
        var vs = Array.isArray(latest.projects[idx].videos) ? latest.projects[idx].videos : [];
        if (act === 'del') { vs.splice(vi, 1); showToast('video removed'); }
        else if (act === 'edit' && vs[vi]) {
          var curObj = typeof vs[vi] === 'string' ? { url: vs[vi], title: 'Video ' + (vi + 1) } : vs[vi];
          var nu = prompt('Update video URL:', curObj.url || '');
          if (nu === null) return;
          var nt = prompt('Update video label:', curObj.title || '');
          vs[vi] = { url: nu.trim(), title: (nt || curObj.title || 'Project Video').trim() };
          showToast('video updated ✓');
        }
        latest.projects[idx].videos = vs;
        saveData(latest); rerenderCurrentPage();
      };
    });
    root.querySelectorAll('[data-lact="del"]').forEach(function (b) {
      b.onclick = function () {
        var li = Number(b.getAttribute('data-lidx')), latest = loadData();
        if (Array.isArray(latest.projects[idx].links)) latest.projects[idx].links.splice(li, 1);
        saveData(latest); rerenderCurrentPage(); showToast('link removed');
      };
    });
    root.querySelectorAll('[data-gact]').forEach(function (b) {
      b.onclick = function () {
        var act = b.getAttribute('data-gact'), gi = Number(b.getAttribute('data-gidx')), latest = loadData();
        var g = latest.projects[idx].gallery;
        if (act === 'dup') { g.splice(gi + 1, 0, g[gi]); showToast('image duplicated ⧉'); }
        else if (act === 'del') { g.splice(gi, 1); showToast('image removed'); }
        saveData(latest); rerenderCurrentPage();
      };
    });
    // Fullscreen gallery lightbox in visitor mode
    root.querySelectorAll('[data-proj-tpl]').forEach(function (btn) {
      btn.onclick = function () {
        var mode = btn.getAttribute('data-proj-tpl');
        var latest = loadData();
        if (latest.projects[idx]) latest.projects[idx].showcaseTemplate = mode;
        saveData(latest);
        rerenderCurrentPage();
        showToast('case study template: ' + btn.textContent + ' ✓');
      };
    });
    root.querySelectorAll('.gallery-grid img').forEach(function (img) {
      img.addEventListener('click', function () {
        if (isLiveEditOn()) return;
        openLightbox(img.src, img.alt);
      });
    });
    bindFanControls(root);
    bindDualMarqueeControls(root);
    hydrateLocalMedia(root);
  }

  function openLightbox(src, alt) {
    var old = document.getElementById('ds-lightbox');
    if (old) old.remove();
    var box = document.createElement('div');
    box.id = 'ds-lightbox';
    box.className = 'ds-lightbox';
    box.innerHTML = '<button type="button" class="ds-lightbox-close" aria-label="Close">×</button><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt || '') + '" />';
    function close() { box.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('ds-lightbox-close')) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
  }

  var scrollProgBound = false;
  function ensureScrollProgressBar() {
    var bar = document.getElementById('ds-scroll-progress');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ds-scroll-progress';
      bar.className = 'ds-scroll-progress';
      document.body.appendChild(bar);
    }
    function update() {
      var docH = document.documentElement.scrollHeight - window.innerHeight;
      var pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      bar.style.width = pct + '%';
    }
    if (!scrollProgBound) {
      scrollProgBound = true;
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update, { passive: true });
    }
    update();
  }

  document.addEventListener('click', function (e) {
    var cp = e.target && e.target.closest ? e.target.closest('[data-copy-email]') : null;
    if (!cp) return;
    var email = cp.getAttribute('data-copy-email') || '';
    if (!email) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () { showToast('email copied: ' + email + ' ✓'); }).catch(function () { showToast(email); });
    } else {
      showToast(email);
    }
  });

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
    ensureScrollProgressBar();
    ensureMiniAvatar(page);
  }

  /* Living Walking Mini-Himal 3D Tour Guide (walks along the page with page-specific props!) */
  var buddyTimer = null;
  function ensureMiniAvatar(page) {
    if (page === 'admin') return;
    if (buddyTimer) { clearInterval(buddyTimer); buddyTimer = null; }
    if (sessionStorage.getItem('ds_buddy_hidden') === '1') return;
    var old = document.getElementById('himal-buddy');
    if (old) old.remove();

    var propSvgs = {
      wave: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.8 4.6 4.4 8.2 9 9-4.6.8-8.2 4.4-9 9-.8-4.6-4.4-8.2-9-9 4.6-.8 8.2-4.4 9-9Z"/></svg>',
      cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2.5" fill="currentColor" fill-opacity="0.16"/><path d="m16 10 5-3v10l-5-3"/><circle cx="7.5" cy="10" r="1.4" fill="#f2ac28" stroke="none"/></svg>',
      laptop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="2" fill="currentColor" fill-opacity="0.16"/><path d="M2 18.5h20"/><path d="M8.5 10.5h7"/></svg>',
      phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5" fill="currentColor" fill-opacity="0.16"/><circle cx="12" cy="18" r="1" fill="#f2ac28" stroke="none"/><path d="M10.5 6h3"/></svg>'
    };
    var propLabels = {
      wave: 'HI',
      cam: 'REC',
      laptop: 'PRO',
      phone: 'CALL'
    };

    var tourStops = {
      home: [
        { x: 84, prop: 'cam', title: 'I’m Himal', sub: 'Scroll down ↓' },
        { x: 84, prop: 'cam', title: 'Showreel', sub: 'Hit play ▶' },
        { x: 84, prop: 'laptop', title: 'Tap a work', sub: 'Case studies' },
        { x: 84, prop: 'phone', title: 'Let’s talk!', sub: 'Open for work' }
      ],
      about: [
        { x: 84, prop: 'laptop', title: 'That’s me!', sub: '1.5 yrs exp' },
        { x: 84, prop: 'laptop', title: 'My toolkit', sub: '3D apps' },
        { x: 84, prop: 'wave', title: 'Say hi!', sub: 'Let’s connect' }
      ],
      contents: [
        { x: 84, prop: 'cam', title: 'My index', sub: 'Pick a section' },
        { x: 84, prop: 'wave', title: 'Explore ↓', sub: 'Works & bio' }
      ],
      work: [
        { x: 84, prop: 'laptop', title: 'My works', sub: 'Explore ↓' },
        { x: 84, prop: 'cam', title: 'Tap a work', sub: 'Case studies' }
      ],
      project: [
        { x: 84, prop: 'cam', title: 'BTS media', sub: 'Img · GIF · Vid' },
        { x: 84, prop: 'laptop', title: 'Next work →', sub: 'Keep scrolling' }
      ],
      contact: [
        { x: 84, prop: 'phone', title: 'Say hi!', sub: 'Fast reply' },
        { x: 84, prop: 'wave', title: '2026 open', sub: 'Let’s create' }
      ]
    };

    var propImgMap = {
      wave: 'avatar-himal.png?v=48',
      cam: 'avatar-himal-cam.png?v=48',
      laptop: 'avatar-himal-laptop.png?v=48',
      phone: 'avatar-himal-phone.png?v=48'
    };

    var stops = tourStops[page] || tourStops.home;
    var stopIdx = 0;
    var lastVisitAt = 0, leaveTimer = null, nextRandomTimer = null;

    var wrap = document.createElement('aside');
    wrap.id = 'himal-buddy';
    wrap.className = 'himal-buddy buddy-walker align-right';
    wrap.style.left = 'auto';
    wrap.style.right = '-140px'; // enter smoothly from the RIGHT side of your screen!
    wrap.style.top = (Math.max(460, window.innerHeight - 175)) + 'px';
    wrap.setAttribute('aria-label', 'Himal living tour guide');
    wrap.innerHTML =
      '<div class="hb-bubble" id="hb-bubble">' +
        '<button type="button" class="hb-close" id="hb-close" title="Hide guide" aria-label="Hide guide">×</button>' +
        '<strong id="hb-title">' + escapeHtml(stops[0].title) + '</strong>' +
        '<span id="hb-sub">' + escapeHtml(stops[0].sub) + '</span>' +
      '</div>' +
      '<button type="button" class="hb-fig" id="hb-fig" title="Click Himal!">' +
        '<img id="hb-img" src="' + (propImgMap[stops[0].prop] || propImgMap.wave) + '" alt="Himal 3D character" />' +
        '<i class="hb-shadow" aria-hidden="true"></i>' +
      '</button>';
    document.body.appendChild(wrap);

    var titleEl = wrap.querySelector('#hb-title');
    var subEl = wrap.querySelector('#hb-sub');
    var fig = wrap.querySelector('#hb-fig');
    var imgEl = wrap.querySelector('#hb-img');
    var closeBtn = wrap.querySelector('#hb-close');
    var quietTimer = null, walkDoneTimer = null;

    // Dynamic section-tracking companion: physically travels from section to section & visits active forms!
    var sectionScrollTimer = null;
    var activeSectionEl = null;

    function buildSectionCue(el, fallbackStop) {
      if (!el) return fallbackStop;
      var cls = String(el.className || '').toLowerCase();
      var txt = String(el.textContent || '').toLowerCase().slice(0, 260);
      if (el.tagName === 'FORM' || cls.indexOf('contact-form') !== -1 || el.querySelector('form')) {
        return { prop: 'phone', title: 'Say hi!', sub: 'Fast reply' };
      }
      if (cls.indexOf('editor-hero') !== -1) {
        return { prop: 'cam', title: 'I’m Himal', sub: 'Scroll down ↓' };
      }
      if (txt.indexOf('table of contents') !== -1 || cls.indexOf('toc') !== -1) {
        return { prop: 'cam', title: 'My index', sub: 'Pick a section' };
      }
      if (cls.indexOf('showreel') !== -1 || txt.indexOf('showreel') !== -1) {
        return { prop: 'cam', title: 'Showreel', sub: 'Hit play ▶' };
      }
      if (txt.indexOf('creative & editing suite') !== -1 || txt.indexOf('software') !== -1 || cls.indexOf('dock') !== -1) {
        return { prop: 'laptop', title: 'My toolkit', sub: '3D apps' };
      }
      if (cls.indexOf('about') !== -1 || txt.indexOf('1.5 years') !== -1) {
        return { prop: 'laptop', title: 'That’s me!', sub: '1.5 yrs exp' };
      }
      if (cls.indexOf('page-header') !== -1) {
        return { prop: 'wave', title: page === 'work' ? 'My works' : (page === 'contents' ? 'Index' : 'Hi there!'), sub: 'Explore ↓' };
      }
      if (cls.indexOf('project-entry') !== -1 || cls.indexOf('works') !== -1 || txt.indexOf('selected works') !== -1) {
        return { prop: 'laptop', title: 'Tap a work', sub: 'Case studies' };
      }
      if (cls.indexOf('case-story') !== -1 || cls.indexOf('gallery-grid') !== -1) {
        return { prop: 'cam', title: 'BTS media', sub: 'Img · GIF · Vid' };
      }
      if (cls.indexOf('cta') !== -1 || txt.indexOf('let’s connect') !== -1 || txt.indexOf('say hello') !== -1) {
        return { prop: 'phone', title: 'Let’s talk!', sub: 'Open for work' };
      }
      return fallbackStop;
    }

    function collectSectionTargets() {
      // Exact hand-picked blank-space anchors per page (no top-overlap on About!)
      var sel;
      if (page === 'home') {
        sel = '.editor-hero, .showreel-section, .ai-dock-3d, .toc-section, section, .project-entry, .cta-band';
      } else if (page === 'about') {
        sel = '.about-portrait-wrap, .ai-dock-3d, .skills-section, .cta-band';
      } else if (page === 'work' || page === 'contents') {
        sel = '.page-header, .cta-band, .next-project-box, footer';
      } else if (page === 'contact') {
        sel = '.page-header, form.contact-form, .cta-band';
      } else {
        sel = '.page-header, .case-story, .gallery-grid, .cta-band, .mac-window';
      }
      var raw = Array.prototype.slice.call(document.querySelectorAll(sel));
      var filtered = raw.filter(function (el) {
        if (!el || el.closest('#himal-buddy') || el.closest('header')) return false;
        if (page === 'about' && el.classList && el.classList.contains('page-header')) return false; // skip About top!
        var r = el.getBoundingClientRect();
        return r.height >= 90 && r.width >= 180;
      });
      if (!filtered.length) {
        var mainEl = document.getElementById('page-root');
        if (mainEl) filtered.push(mainEl);
      }
      return filtered;
    }

    function computeBuddyTopForEl(targetEl) {
      var maxDoc = Math.max(460, document.documentElement.scrollHeight - 190);
      var viewMid = window.scrollY + Math.max(360, window.innerHeight - 185);
      if (!targetEl) return Math.min(maxDoc, viewMid);
      var r = targetEl.getBoundingClientRect();
      var elTop = window.scrollY + r.top;
      var elBottom = elTop + r.height;
      // Place Himal comfortably inside the visible lower-right zone of that active section
      var preferred = Math.min(elBottom - 165, Math.max(elTop + 40, viewMid));
      return Math.max(180, Math.min(maxDoc, preferred));
    }

    var walkSwapTimer = null;
    var visitCount = 0;

    function resolveExactSpot(targetEl, forceSide) {
      var vw = window.innerWidth;
      var sy = window.scrollY;
      var figW = 96, figH = 118;

      // 1. Cover Hero on Home — always bottom-right blank corner
      if (targetEl && targetEl.classList && targetEl.classList.contains('editor-hero')) {
        return {
          mode: 'right',
          pos: Math.max(18, vw >= 1200 ? 28 : 18),
          top: computeBuddyTopForEl(targetEl),
          side: 'right'
        };
      }

      // 2. Software / AI Applications Dock — stand in the BIG open blank area to the RIGHT of .ai-dock-3d!
      if (targetEl) {
        var aiDock = targetEl.classList && targetEl.classList.contains('ai-dock-3d')
          ? targetEl
          : targetEl.querySelector('.ai-dock-3d');
        if (aiDock) {
          var dr = aiDock.getBoundingClientRect();
          if (vw - dr.right >= figW + 44) {
            return {
              mode: 'left',
              pos: Math.round(dr.right + 42),
              top: Math.round(sy + dr.bottom - figH - 18),
              side: 'left'
            };
          }
        }
      }

      // 3. Languages section — NEVER stand on top of Marathi/Hindi/Nepali/English cards!
      if (targetEl && ((targetEl.querySelector && targetEl.querySelector('.lang-4-row')) || (targetEl.classList && targetEl.classList.contains('lang-4-row')))) {
        // Skip Languages card row so all 4 language cards stay 100% clean and uncovered!
        return null;
      }

      // 4. Project card (.project-entry like kuro tea) — stand neatly in the open strip to the RIGHT of the tags/link, ABOVE the macOS artwork window!
      if (targetEl && targetEl.classList && targetEl.classList.contains('project-entry')) {
        var macWin = targetEl.querySelector('.mac-window');
        var pr = targetEl.getBoundingClientRect();
        if (macWin) {
          var mr = macWin.getBoundingClientRect();
          // If outer side margin outside the macOS window is wide enough, stand cleanly outside it!
          if (vw - mr.right >= figW + 32) {
            return {
              mode: 'right',
              pos: Math.max(14, Math.round((vw - mr.right - figW) / 2)),
              top: Math.round(sy + mr.top + 36),
              side: 'right'
            };
          }
          // Otherwise, stand in the open blank cream space on the right side of the project header row (above the artwork window!)
          if (mr.top - pr.top >= 110) {
            return {
              mode: 'right',
              pos: Math.max(18, Math.round(vw - mr.right + 12)),
              top: Math.round(sy + mr.top - figH - 36),
              side: 'right'
            };
          }
        }
        return null;
      }

      // 5. About portrait / Page header / CTA / Form — stand cleanly on the open right/left edge
      var r = targetEl ? targetEl.getBoundingClientRect() : null;
      var innerW = r ? r.width : vw;
      var side = forceSide || (visitCount % 2 === 0 ? 'right' : 'left');
      // Only show on non-hero sections when genuinely clear side space OR open CTA/header space exists
      var isOpenZone = targetEl && (
        targetEl.classList.contains('page-header') ||
        targetEl.classList.contains('cta-band') ||
        targetEl.tagName === 'FORM' ||
        targetEl.classList.contains('contact-form') ||
        (targetEl.textContent || '').toLowerCase().indexOf('say hello') !== -1 ||
        (targetEl.textContent || '').toLowerCase().indexOf('let’s connect') !== -1
      );
      if (!isOpenZone && r && (vw - r.right) < figW + 18 && r.left < figW + 18 && innerW > vw * 0.85) {
        return null;
      }
      var restInset = vw >= 1200 ? 28 : 18;
      if (isOpenZone) {
        return {
          mode: side,
          pos: restInset,
          top: targetEl.classList.contains('cta-band') && r
            ? Math.round(sy + r.top + 28)
            : computeBuddyTopForEl(targetEl),
          side: side
        };
      }
      if (r && (vw - r.right) >= figW + 18) {
        return { mode: 'right', pos: Math.max(14, Math.round((vw - r.right - figW) / 2)), top: computeBuddyTopForEl(targetEl), side: 'right' };
      }
      if (r && r.left >= figW + 18) {
        return { mode: 'left', pos: Math.max(14, Math.round((r.left - figW) / 2)), top: computeBuddyTopForEl(targetEl), side: 'left' };
      }
      return null;
    }

    function walkVisit(stop, targetEl, forceSide) {
      if (isLiveEditOn() || !document.body.contains(wrap)) return;
      var isInitialHero = lastVisitAt === 0;
      if (!isInitialHero && (Date.now() - lastVisitAt) < 900) return;

      clearTimeout(leaveTimer);
      clearTimeout(nextRandomTimer);
      clearTimeout(walkSwapTimer);
      clearTimeout(walkDoneTimer);
      clearTimeout(quietTimer);

      var spot = resolveExactSpot(targetEl, forceSide);
      if (!spot) {
        wrap.style.transition = 'opacity 0.2s ease';
        wrap.style.opacity = '0';
        wrap.classList.remove('is-in', 'is-walking');
        return;
      }

      var side = spot.side;
      var restInsetPx = spot.pos;
      var entryOffPx = spot.mode === 'left' && spot.pos > 160 ? (spot.pos - 54) : -108;
      var nextTop = spot.top;
      var wasVisible = wrap.classList.contains('is-in');

      lastVisitAt = Date.now();
      visitCount++;

      function enterFromSide() {
        if (!document.body.contains(wrap)) return;
        if (imgEl && propImgMap[stop.prop]) {
          imgEl.onerror = function () { imgEl.onerror = null; imgEl.src = propImgMap.wave; };
          imgEl.src = propImgMap[stop.prop];
        }
        if (titleEl) titleEl.textContent = stop.title;
        if (subEl) subEl.textContent = stop.sub;

        wrap.classList.remove('is-poised', 'do-hop', 'bubble-quiet', 'align-right', 'align-left', 'face-left');
        wrap.classList.add(side === 'right' ? 'align-right' : 'align-left');
        if (side === 'right') wrap.classList.add('face-left');
        wrap.style.transform = '';
        wrap.style.transformOrigin = '';

        wrap.style.transition = 'none';
        wrap.style.top = nextTop + 'px';
        if (spot.mode === 'right') {
          wrap.style.left = 'auto';
          wrap.style.right = entryOffPx + 'px';
        } else {
          wrap.style.right = 'auto';
          wrap.style.left = entryOffPx + 'px';
        }
        wrap.style.opacity = '0';
        void wrap.offsetWidth;

        wrap.classList.add('is-in', 'is-walking');
        wrap.style.transition = (spot.mode === 'right' ? 'right' : 'left') + ' 0.72s cubic-bezier(0.22, 0.85, 0.36, 1), opacity 0.22s ease';
        wrap.style.opacity = '1';
        if (spot.mode === 'right') wrap.style.right = restInsetPx + 'px';
        else wrap.style.left = restInsetPx + 'px';

        walkDoneTimer = setTimeout(function () {
          wrap.classList.remove('is-walking');
          wrap.classList.add('is-poised');
        }, 760);
        quietTimer = setTimeout(function () {
          wrap.classList.add('bubble-quiet');
        }, 2600);
      }

      if (wasVisible) {
        wrap.style.transition = 'opacity 0.16s ease';
        wrap.style.opacity = '0';
        walkSwapTimer = setTimeout(enterFromSide, 170);
      } else {
        enterFromSide();
      }
    }

    function visitVisibleSection() {
      if (isLiveEditOn() || !document.body.contains(wrap)) return;
      var targets = collectSectionTargets();
      if (!targets.length) return;
      var anchorY = window.innerHeight * 0.48;
      var best = null, bestDist = Infinity;
      targets.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 80 || r.top > window.innerHeight - 60) return;
        var center = (Math.max(0, r.top) + Math.min(window.innerHeight, r.bottom)) / 2;
        var d = Math.abs(center - anchorY);
        if (d < bestDist) { bestDist = d; best = el; }
      });
      if (!best || best === activeSectionEl) return;
      activeSectionEl = best;
      var cue = buildSectionCue(best, stops[stopIdx % stops.length]);
      stopIdx = (stopIdx + 1) % stops.length;
      // Cover hero on Home ALWAYS uses the viewer's RIGHT side!
      var forced = (page === 'home' && best.classList && best.classList.contains('editor-hero')) ? 'right' : undefined;
      walkVisit(cue, best, forced);
    }

    function walkOff() {}
    function scheduleNextSurprise() {}

    // Visit sections naturally after visitor pauses 2–3s on inner pages (cover hero appears promptly in ~0.25s!)
    var idleTimer = null, isHere = false;
    function randomPauseMs() {
      return 1900 + Math.floor(Math.random() * 900); // 1.9s – 2.8s natural pause
    }
    window.addEventListener('scroll', function () {
      if (!document.body.contains(wrap) || isLiveEditOn()) return;
      clearTimeout(sectionScrollTimer);
      sectionScrollTimer = setTimeout(visitVisibleSection, randomPauseMs());
    }, { passive: true });
    window.addEventListener('resize', function () {
      if (!document.body.contains(wrap) || isLiveEditOn()) return;
      activeSectionEl = null;
      clearTimeout(sectionScrollTimer);
      sectionScrollTimer = setTimeout(visitVisibleSection, 500);
    }, { passive: true });

    document.addEventListener('focusin', function (e) {
      if (!document.body.contains(wrap) || isLiveEditOn()) return;
      var t = e.target;
      if (!t || (t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA' && t.tagName !== 'SELECT')) return;
      var formEl = t.closest('form') || t;
      if (formEl === activeSectionEl) return;
      activeSectionEl = formEl;
      walkVisit({ prop: 'phone', title: 'Right beside you!', sub: 'Filling this form? I reply fast!' }, formEl, 'right');
    }, true);

    setTimeout(function () {
      if (isLiveEditOn() || !document.body.contains(wrap)) return;
      isHere = true;
      var targets = collectSectionTargets();
      activeSectionEl = targets[0] || null;
      walkVisit(buildSectionCue(activeSectionEl, stops[0]), activeSectionEl, 'right');
      stopIdx = 1 % stops.length;
    }, page === 'home' ? 250 : randomPauseMs());

    fig.addEventListener('click', function () {
      isHere = true;
      walkVisit(stops[stopIdx]);
      stopIdx = (stopIdx + 1) % stops.length;
    });

    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      clearTimeout(idleTimer);
      if (buddyTimer) { clearInterval(buddyTimer); buddyTimer = null; }
      clearTimeout(quietTimer);
      clearTimeout(walkDoneTimer);
      clearTimeout(leaveTimer);
      clearTimeout(nextRandomTimer);
      sessionStorage.setItem('ds_buddy_hidden', '1');
      wrap.classList.remove('is-in');
      setTimeout(function () { wrap.remove(); }, 320);
    });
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

  document.addEventListener('DOMContentLoaded', function () {
    rerenderCurrentPage();
    setTimeout(function () { syncLiveDataFreshness(false); }, 600);
  });

  /* Persistent IndexedDB Music Store (shared between Home & Master Studio!) */
  var MUSIC_DB = 'dockfolio_music_v1', MUSIC_STORE = 'tracks';
  function openMusicDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
      var req = indexedDB.open(MUSIC_DB, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(MUSIC_STORE)) db.createObjectStore(MUSIC_STORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function loadMusicTracks() {
    return openMusicDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(MUSIC_STORE, 'readonly');
        var req = tx.objectStore(MUSIC_STORE).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }
  function addMusicFiles(fileList) {
    var arr = Array.prototype.slice.call(fileList || []);
    return Promise.all(arr.map(function (f) {
      return f.arrayBuffer().then(function (buf) {
        var ext = String(f.name || '').toLowerCase().split('.').pop();
        var mime = f.type || (ext === 'wav' ? 'audio/wav' : ext === 'm4a' ? 'audio/mp4' : ext === 'ogg' ? 'audio/ogg' : 'audio/mpeg');
        return { name: f.name, type: mime, size: f.size || buf.byteLength, data: buf, blob: new Blob([buf], { type: mime }) };
      });
    })).then(function (items) {
      return openMusicDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(MUSIC_STORE, 'readwrite');
          var st = tx.objectStore(MUSIC_STORE);
          var saved = [];
          items.forEach(function (it, i) {
            var rec = { id: 'trk_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 9999), name: it.name, type: it.type, size: it.size, data: it.data };
            st.put(rec);
            saved.push({ id: rec.id, name: rec.name, type: rec.type, size: rec.size, blob: it.blob });
          });
          tx.oncomplete = function () { resolve(saved); };
          tx.onerror = function () { reject(tx.error); };
        });
      });
    });
  }
  function removeMusicTrack(id) {
    return openMusicDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(MUSIC_STORE, 'readwrite');
        tx.objectStore(MUSIC_STORE).delete(id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  /* Expose tiny API for admin.html */
  window.DockfolioStudio = {
    loadData: loadData, saveData: saveData, resetData: resetData, applyTheme: applyTheme,
    loadMusicTracks: loadMusicTracks, addMusicFiles: addMusicFiles, removeMusicTrack: removeMusicTrack,
    performUndo: performUndo, performRedo: performRedo,
    getUndoCount: function () { return readStack(UNDO_KEY).length; },
    getRedoCount: function () { return readStack(REDO_KEY).length; },
    isUnlocked: isUnlocked, unlockSession: unlockSession, lockSession: lockSession,
    setLiveEdit: setLiveEdit, updateMasterPassword: updateMasterPassword,
    downloadDataJs: downloadDataJs, downloadJsonBackup: downloadJsonBackup,
    loadGitHubConfig: loadGitHubConfig, saveGitHubConfig: saveGitHubConfig,
    clearGitHubConfig: clearGitHubConfig, publishToGitHub: publishToGitHub,
    uploadFileToGitHub: uploadFileToGitHub, syncLiveDataFreshness: syncLiveDataFreshness,
    arrayBufferToBase64: arrayBufferToBase64, getRepoBaseDir: getRepoBaseDir,
    buildUserContentJsSource: buildUserContentJsSource,
    downloadProjectsVaultJs: downloadProjectsVaultJs,
    publishProjectsVaultToGitHub: publishProjectsVaultToGitHub,
    triggerDownload: triggerDownload,
    pickAndCompressImage: pickAndCompressImage, pickUniversalMedia: pickUniversalMedia,
    isVideoSource: isVideoSource, saveLocalVideo: saveLocalVideo, hydrateLocalMedia: hydrateLocalMedia,
    showToast: showToast,
    renderChrome: renderChrome, escapeHtml: escapeHtml, slugify: slugify,
    duplicateInArray: duplicateInArray, moveInArray: moveInArray,
    openCustomizeDrawer: openCustomizeDrawer, THEME_PRESETS: THEME_PRESETS,
    SOCIAL_ICONS: SOCIAL_ICONS
  };
})();
