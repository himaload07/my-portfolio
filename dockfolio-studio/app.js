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
    himal: { name: 'himal brand', bg: '#f6f5f1', surface: '#ffffff', ink: '#0f2138', muted: '#516072', accentBlue: '#0f2138', accentYellow: '#f2ac28' }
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
    { id: 'hybrid', label: 'sections' },
    { id: 'fan', label: '3D fan' },
    { id: 'marquee', label: 'marquee' },
    { id: 'jitter', label: 'jitter grid' },
    { id: 'masonry', label: 'masonry' },
    { id: 'carousel', label: 'carousel' },
    { id: 'folder-grid', label: 'folders' },
    { id: 'stack', label: 'stack' }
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
    var defaults = { preset: 'himal', bg: '#f6f5f1', surface: '#ffffff', ink: '#0f2138', muted: '#516072', accentBlue: '#0f2138', accentYellow: '#f2ac28', fontFamily: 'sans', radius: 14, dotGrid: true, rainbowFooter: false, footerBg: { mode: 'none' } };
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
    if (data.about && Array.isArray(data.about.experience)) {
      data.about.experience.forEach(function (ex) {
        var pl = String((ex && ex.place) || '').toLowerCase();
        var rl = String((ex && ex.role) || '').toLowerCase();
        var pe = String((ex && ex.period) || '').trim().toLowerCase();
        if (pl.indexOf('collabnify') !== -1 && (pe === 'present' || pe === 'ongoing' || pe !== 'aug 2026 — dec 2026')) {
          ex.period = 'Aug 2026 — Dec 2026';
          if (typeof ex.note === 'string') ex.note = ex.note.replace(/^Currently working at Collabnify\s*—\s*/i, 'Worked at Collabnify — ');
          changed = true;
        }
        if ((pl.indexOf('freelance') !== -1 || rl.indexOf('freelance') !== -1) && (pe === 'ongoing' || pe === 'present')) {
          ex.period = 'Aug 2023 — Present';
          changed = true;
        }
        if ((pl.indexOf('maciej') !== -1 || pl.indexOf('march india') !== -1 || rl.indexOf('junior graphic') !== -1) && pe !== 'feb 2025 — jul 2026') {
          ex.period = 'Feb 2025 — Jul 2026';
          changed = true;
        }
      });
    }
    if (data.contact && Array.isArray(data.contact.socialLinks) && data.contact._socialsV108 && !data.contact._socialsV109) {
      var hasPlat = {};
      data.contact.socialLinks.forEach(function (s) { hasPlat[String((s && s.platform) || '').toLowerCase()] = true; });
      if (!hasPlat.instagram) data.contact.socialLinks.splice(2, 0, { id: 'soc-5', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/' });
      if (!hasPlat.youtube) data.contact.socialLinks.splice(3, 0, { id: 'soc-6', platform: 'youtube', label: 'YouTube', url: 'https://youtube.com/' });
      data.contact.socialLinks.forEach(function (s) {
        if (String((s && s.platform) || '').toLowerCase() === 'email' && s.label === 'Gmail') s.label = 'Email';
      });
      data.contact._socialsV109 = true;
      changed = true;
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
    // Keep only user-requested themes: monsoon (rain), sankranti, navratri, diwali (and himal default)
    if (data.site && data.site.theme) {
      var removedPresets = ['dockfolio', 'warm', 'lavender', 'forest', 'ocean', 'rose', 'solar', 'midnight', 'neon', 'mono', 'eid', 'festive-night', 'night', 'halloween', 'snow', 'holi', 'ganeshotsav', 'dussehra', 'janmashtami', 'rakhi', 'shivratri', 'gudipadwa', 'ramnavami', 'sunny', 'christmas', 'autumn'];
      var keepEff = ['none', 'rain', 'sankranti', 'navratri', 'diwali'];
      var curPreset = String(data.site.theme.preset || '').toLowerCase();
      if (keepEff.indexOf(String(data.site.theme.effect || 'none').toLowerCase()) === -1) {
        data.site.theme.effect = 'none';
        changed = true;
      }
      if (removedPresets.indexOf(curPreset) !== -1 || curPreset.indexOf('cp-') === 0 || String(data.site.theme.accentBlue || '').toLowerCase() === '#2b7bf4') {
        data.site.theme.preset = 'himal';
        data.site.theme.bg = '#f6f5f1';
        data.site.theme.surface = '#ffffff';
        data.site.theme.ink = '#0f2138';
        data.site.theme.muted = '#516072';
        data.site.theme.accentBlue = '#0f2138';
        data.site.theme.accentYellow = '#f2ac28';
        data.site.accentBlue = '#0f2138';
        data.site.accentYellow = '#f2ac28';
        changed = true;
      }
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
      // NEVER wipe the owner's edits while signed into Master Studio (isUnlocked)!
      var pubTs = Math.max(Date.parse(fallback.publishedAt || '') || 0, Date.parse(fallback.vaultUpdatedAt || '') || 0);
      var locTs = Math.max(Date.parse(saved.updatedAt || '') || 0, Date.parse(saved.publishedAt || '') || 0, Date.parse(saved.vaultUpdatedAt || '') || 0);
      if (!isUnlocked() && pubTs > locTs && pubTs <= Date.now() + 60000) {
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
    root.style.setProperty('--bg', t.bg || '#f6f5f1');
    root.style.setProperty('--surface', t.surface || '#ffffff');
    var isDark = (t.preset === 'diwali' || t.effect === 'diwali' || t.preset === 'shivratri' || t.effect === 'shivratri' || t.bg === '#181226' || t.bg === '#0f172a' || t.bg === '#111318' || t.bg === '#0c0d10' || t.bg === '#16111c');
    root.style.setProperty('--surface-soft', isDark ? 'rgba(255,255,255,0.08)' : '#f9f9f7');
    root.style.setProperty('--ink', t.ink || '#0f2138');
    root.style.setProperty('--muted', t.muted || '#516072');
    root.style.setProperty('--blue', t.accentBlue || data.site.accentBlue || '#0f2138');
    root.style.setProperty('--yellow', t.accentYellow || data.site.accentYellow || '#f2ac28');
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
    { id: 'none', label: 'himal default', icon: '○', palette: { bg: '#f6f5f1', surface: '#ffffff', ink: '#0f2138', muted: '#516072', accentBlue: '#0f2138', accentYellow: '#f2ac28' } },
    { id: 'rain', label: 'monsoon', icon: '🌧', palette: { bg: '#eef3f8', surface: '#ffffff', ink: '#0f2138', muted: '#4c5f73', accentBlue: '#0f2138', accentYellow: '#f2ac28' } },
    { id: 'sankranti', label: 'sankranti', icon: '🪁', palette: { bg: '#eef6fc', surface: '#ffffff', ink: '#0f2138', muted: '#455a70', accentBlue: '#0284c7', accentYellow: '#f2ac28' } },
    { id: 'navratri', label: 'navratri', icon: '🔱', palette: { bg: '#fdf4f2', surface: '#ffffff', ink: '#0f2138', muted: '#5c4b4b', accentBlue: '#b91c1c', accentYellow: '#f2ac28' } },
    { id: 'diwali', label: 'diwali', icon: '🪔', palette: { bg: '#181226', surface: '#251c38', ink: '#fff8e1', muted: '#e5d5b7', accentBlue: '#f2ac28', accentYellow: '#f2ac28' } }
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
    if (eff === 'ganeshotsav' || eff === 'navratri' || eff === 'dussehra' || eff === 'ramnavami' || eff === 'gudipadwa' || eff === 'rakhi') {
      var toran = document.createElement('div');
      toran.id = 'ds-fest-lights'; toran.className = 'fx-toran-bar';
      var units = '';
      var isGan = eff === 'ganeshotsav';
      for (var ti = 0; ti < 12; ti++) {
        var fc = isGan ? (ti % 2 === 0 ? '#f97316' : '#facc15') : (ti % 2 === 0 ? '#dc2626' : '#f59e0b');
        units += '<span class="fx-toran-drop"><i class="fx-leaf"></i><b class="fx-marigold" style="background:' + fc + ';"></b>' + (isGan ? '<u class="fx-bell"></u>' : '') + '</span>';
      }
      toran.innerHTML = '<div class="fx-toran-string"></div>' + units;
      document.body.appendChild(toran);
    }
    if (eff === 'shivratri') {
      var moon = document.createElement('div');
      moon.id = 'ds-sun-glow'; moon.className = 'fx-moon-crescent';
      document.body.appendChild(moon);
    }

    var canvas = document.createElement('canvas');
    canvas.id = 'ds-ambient-fx';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    var count = eff === 'rain' ? 95 : (eff === 'snow' || eff === 'christmas' ? 65 : (eff === 'sankranti' ? 18 : 34));
    var holiColors = ['#ec4899', '#facc15', '#06b6d4', '#a855f7', '#fb923c', '#22c55e'];
    var autumnColors = ['#ea580c', '#f59e0b', '#b45309', '#dc2626'];
    var petalColors = ['#f97316', '#f59e0b', '#dc2626', '#fbbf24'];
    var kiteColors = ['#f2ac28', '#ef4444', '#0284c7', '#16a34a', '#9333ea'];
    var parts = [];
    for (var i = 0; i < count; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: eff === 'sankranti' ? 8 + Math.random() * 8 : (eff === 'holi' ? 4 + Math.random() * 7 : (eff === 'autumn' || eff === 'navratri' || eff === 'ganeshotsav' || eff === 'dussehra' || eff === 'ramnavami' || eff === 'rakhi' ? 4.5 + Math.random() * 4.5 : 1.5 + Math.random() * 3.5)),
        vx: eff === 'rain' ? -2.2 : (eff === 'sankranti' ? 0.65 + Math.random() * 0.55 : (Math.random() - 0.5) * 0.9),
        vy: eff === 'rain' ? 9 + Math.random() * 7 : (eff === 'diwali' || eff === 'holi' || eff === 'sunny' || eff === 'sankranti' ? -(0.3 + Math.random() * 0.65) : 0.55 + Math.random() * 1.15),
        a: Math.random() * 6.28,
        color: eff === 'holi' ? holiColors[i % holiColors.length] : (eff === 'autumn' ? autumnColors[i % autumnColors.length] : (eff === 'sankranti' ? kiteColors[i % kiteColors.length] : (eff === 'navratri' || eff === 'ganeshotsav' || eff === 'dussehra' || eff === 'ramnavami' || eff === 'rakhi' || eff === 'gudipadwa' ? petalColors[i % petalColors.length] : '#fff')))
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
        } else if (eff === 'autumn' || eff === 'navratri' || eff === 'ganeshotsav' || eff === 'dussehra' || eff === 'ramnavami' || eff === 'rakhi' || eff === 'gudipadwa') {
          ctx.translate(p.x, p.y); ctx.rotate(p.a);
          ctx.globalAlpha = 0.58;
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.52, 0, 0, 6.28); ctx.fill();
        } else if (eff === 'sankranti') {
          ctx.translate(p.x, p.y); ctx.rotate(Math.sin(p.a) * 0.25);
          ctx.globalAlpha = 0.55;
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.78, 0); ctx.lineTo(0, p.r); ctx.lineTo(-p.r * 0.78, 0); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(15,33,56,0.35)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(0, p.r); ctx.quadraticCurveTo(p.r * 0.5, p.r * 1.5, -p.r * 0.3, p.r * 2.1); ctx.stroke();
        } else if (eff === 'janmashtami' || eff === 'shivratri') {
          ctx.fillStyle = eff === 'shivratri'
            ? 'rgba(191, 219, 254, ' + (0.28 + 0.6 * Math.abs(Math.sin(p.a))) + ')'
            : 'rgba(242, 172, 40, ' + (0.28 + 0.55 * Math.abs(Math.sin(p.a))) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.85, 0, 6.28); ctx.fill();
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
    if (!force && isUnlocked()) return false;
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
    var _prevBody = drawer.querySelector('.drawer-body');
    var _savedDrScroll = _prevBody ? _prevBody.scrollTop : 0;
    var data = loadData(), t = data.site.theme;
    var fontBtns = Object.keys(FONT_STACKS).map(function (fk) {
      return '<button type="button" class="font-btn ' + (t.fontFamily === fk ? 'active' : '') + '" data-font="' + fk + '" style="font-family:' + FONT_STACKS[fk] + ';">' + fk + '</button>';
    }).join('');
    requestAnimationFrame(function () {
      var _nb = drawer.querySelector('.drawer-body');
      if (_nb && _savedDrScroll > 0) _nb.scrollTop = _savedDrScroll;
    });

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
      '  <div class="drawer-group"><label>seasons &amp; festivals (4 + default)</label>' +
      '    <div class="fx-grid">' + AMBIENT_THEMES.map(function (am) {
        return '<button type="button" class="fx-btn ' + ((t.effect || 'none') === am.id ? 'active' : '') + '" data-effect="' + am.id + '"><span>' + am.icon + '</span><span>' + escapeHtml(am.label) + '</span></button>';
      }).join('') + '</div>' +
      '    <label class="toggle-row" style="text-transform:none;font-size:12px;font-weight:500;color:var(--muted);margin-top:4px;"><span>also change brand colors</span><input type="checkbox" id="drawer-fx-colors" /></label>' +
      '  </div>' +
      '  <div class="drawer-group"><label>himal brand color (locked default)</label>' +
      '    <button type="button" class="preset-btn ' + ((t.preset || 'himal') === 'himal' ? 'active' : '') + '" data-preset="himal" style="width:100%;justify-content:center;">' +
      '      <span class="preset-dots"><span style="background:#f6f5f1;"></span><span style="background:#0f2138;"></span><span style="background:#f2ac28;"></span></span>' +
      '      himal brand (#0f2138 · #f2ac28)' +
      '    </button>' +
      '  </div>' +
      '  <div class="drawer-group"><label>text &amp; frame colors only</label>' +
      '    <div class="color-row">' +
      [
        { key: 'ink', label: 'text' },
        { key: 'muted', label: 'muted text' },
        { key: 'surface', label: 'card frame' },
        { key: 'accentBlue', label: 'navy / accent' },
        { key: 'accentYellow', label: 'amber highlight' }
      ].map(function (c) {
        var val = t[c.key] || '#0f2138';
        return '<div class="color-chip-hex"><span>' + c.label + '</span><div class="color-chip-hex-row">' +
          '<input type="color" data-tcolor="' + c.key + '" value="' + escapeHtml(val) + '"/>' +
          '<input type="text" class="color-hex-input" data-thex="' + c.key + '" value="' + escapeHtml(val) + '" maxlength="7" placeholder="#000000"/>' +
          '</div></div>';
      }).join('') +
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
      (function () {
        var onProj = currentPage() === 'project';
        var curSlug = onProj ? new URLSearchParams(window.location.search).get('slug') : '';
        var pList = data.projects || [];
        var pIdx = onProj ? Math.max(0, pList.findIndex(function (x) { return x.slug === curSlug; })) : -1;
        var curProj = pIdx >= 0 ? pList[pIdx] : null;
        var activeTpl = onProj && curProj ? (curProj.showcaseTemplate || 'behance') : (t.workLayout || 'hybrid');
        var tplCards = [
          { id: 'oracle', label: 'oracle cards', icon: '🔮' },
          { id: 'showreel', label: 'showreel fx', icon: '🎬' },
          { id: 'wipe', label: 'vector wipe', icon: '✦' },
          { id: 'shutter', label: 'split shutter', icon: '◧' },
          { id: 'orbit', label: 'swirl orbit', icon: '◎' },
          { id: 'bento', label: 'bento grid', icon: '⊞' },
          { id: 'filmstrip', label: 'filmstrip', icon: '🎞' },
          { id: 'polaroid', label: 'polaroid deck', icon: '📷' },
          { id: 'split', label: 'editorial split', icon: '◫' },
          { id: 'jitter', label: 'swiss grid', icon: '▦' },
          { id: 'fan', label: '3D fan', icon: '🂠' },
          { id: 'marquee', label: 'dual marquee', icon: '⇄' },
          { id: 'masonry', label: 'masonry', icon: '▥' },
          { id: 'carousel', label: 'carousel', icon: '▤' },
          { id: 'folder-grid', label: 'folders', icon: '📁' },
          { id: 'brandboard', label: 'brand board', icon: '◈' },
          { id: 'mockups', label: '3d mockups', icon: '▣' },
          { id: 'hybrid', label: onProj ? 'behance scroll' : 'sections', icon: '☰' }
        ];
        var secList = onProj && curProj
          ? (Array.isArray(curProj.sections) ? curProj.sections : [])
          : getShowcaseSections(data);
        var heading = onProj && curProj
          ? '+ add new template section inside "' + escapeHtml(curProj.name || 'folder') + '"'
          : 'works showcase templates (all 18)';
        var secHeading = onProj && curProj
          ? 'sections inside "' + escapeHtml(curProj.name || 'this folder') + '"'
          : 'showcase sections (add / remove)';
        return '<div class="drawer-group"><label>' + heading + '</label>' +
          '  <div class="tpl-mini-grid">' + tplCards.map(function (wl) {
            var isActive = activeTpl === wl.id || (onProj && activeTpl === 'behance' && wl.id === 'hybrid');
            return '<button type="button" class="tpl-mini-btn ' + (isActive ? 'active' : '') + '" data-wlayout="' + wl.id + '"><span class="tpl-mini-ic">' + wl.icon + '</span><span>' + wl.label + '</span></button>';
          }).join('') + '</div>' +
          '  <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">' +
          '    <button type="button" class="pill-btn secondary small" id="dr-sec-add" style="flex:1;">+ add section' + (onProj ? ' here' : '') + '</button>' +
          (!onProj ? '    <button type="button" class="pill-btn secondary small" id="dr-sec-reset" style="flex:1;">↻ reset</button>' : '') +
          '  </div>' +
          '</div>' +
          '<div class="drawer-group"><label>' + secHeading + '</label>' +
          (secList.length
            ? secList.map(function (sc, si) {
                return '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 0;font-size:12px;color:var(--ink);">' +
                  '<span style="font-weight:600;">' + escapeHtml(sc.title || ('Section ' + (si + 1))) + ' <small style="color:var(--muted);font-weight:500;">(' + escapeHtml(sc.template || 'jitter') + ')</small></span>' +
                  '<button type="button" data-dr-sec-del="' + si + '" style="border:0;background:#fee2e2;color:#b91c1c;border-radius:6px;padding:2px 7px;font-size:11px;cursor:pointer;">×</button>' +
                '</div>';
              }).join('')
            : '<div style="font-size:11.5px;color:var(--muted);padding:4px 0;">no extra sections yet — click <strong>+ add section' + (onProj ? ' here' : '') + '</strong> above!</div>') +
          '</div>';
      })() +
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
      '      <button type="button" class="add-pill" id="dr-add-video-work">+ video work</button>' +
      '      <button type="button" class="add-pill" id="dr-add-video">+ video block</button>' +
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
        showToast(eff === 'none' ? 'himal default restored ✓' : 'fx: ' + (meta ? meta.label : eff) + ' ✨');
      };
    });
    drawer.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.onclick = function () {
        var p = THEME_PRESETS.himal, latest = loadData();
        latest.site.theme = Object.assign({}, latest.site.theme, p, { preset: 'himal', effect: 'none' });
        latest.site.accentBlue = p.accentBlue; latest.site.accentYellow = p.accentYellow;
        saveData(latest, true); applyTheme(latest); populateCustomizeDrawer(); showToast('restored himal brand (#0f2138 · #f2ac28) ✓');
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
    function getActiveProjIdx(d) {
      if (currentPage() !== 'project') return -1;
      var sl = new URLSearchParams(window.location.search).get('slug');
      var i = (d.projects || []).findIndex(function (x) { return x.slug === sl; });
      return i >= 0 ? i : 0;
    }
    drawer.querySelectorAll('[data-wlayout]').forEach(function (btn) {
      btn.onclick = function () {
        var wl = btn.getAttribute('data-wlayout'), latest = loadData();
        var pi = getActiveProjIdx(latest);
        if (pi >= 0 && latest.projects && latest.projects[pi]) {
          var tplNice = wl === 'hybrid' ? 'behance scroll' : wl;
          latest.projects[pi].sections = Array.isArray(latest.projects[pi].sections) ? latest.projects[pi].sections : [];
          latest.projects[pi].sections.push({
            id: 'psec-' + Date.now(),
            title: tplNice.charAt(0).toUpperCase() + tplNice.slice(1) + ' Section',
            template: wl === 'hybrid' ? 'jitter' : wl,
            note: 'Upload photos, GIFs or videos directly into this new section.',
            items: []
          });
          saveData(latest); populateCustomizeDrawer(); rerenderCurrentPage();
          var addedSec = document.querySelector('[data-psec-idx="' + (latest.projects[pi].sections.length - 1) + '"]');
          if (addedSec && addedSec.scrollIntoView) addedSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
          showToast('added blank "' + tplNice + '" section — upload your media inside it ✓');
        } else {
          latest.site.theme.workLayout = wl;
          saveData(latest, true); populateCustomizeDrawer(); rerenderCurrentPage();
          showToast('works template: ' + wl + ' ✓');
        }
      };
    });
    var drSecAdd = document.getElementById('dr-sec-add');
    if (drSecAdd) drSecAdd.onclick = function () {
      var latest = loadData();
      var pi = getActiveProjIdx(latest);
      if (pi >= 0 && latest.projects && latest.projects[pi]) {
        closeCustomizeDrawer();
        openAddProjectSectionModal(pi);
        return;
      }
      var nm = prompt('New showcase section title (e.g. Reels, Jitter Grid, Brand Posters):', 'Featured Showcase');
      if (!nm) return;
      latest.worksPage = latest.worksPage || {};
      if (!Array.isArray(latest.worksPage.sections)) latest.worksPage.sections = deepClone(DEFAULT_SHOWCASE_SECTIONS);
      latest.worksPage.sections.push({ id: 'sec-' + Date.now(), tag: 'CUSTOM SHOWCASE', title: nm.trim(), subtitle: 'Edit template & content source directly in live edit mode.', source: 'all', template: 'jitter', theme: 'navy', enabled: true });
      latest.site.theme.workLayout = 'hybrid';
      saveData(latest); populateCustomizeDrawer(); rerenderCurrentPage(); showToast('added section "' + nm.trim() + '" ✓');
    };
    var drSecReset = document.getElementById('dr-sec-reset');
    if (drSecReset) drSecReset.onclick = function () {
      var latest = loadData();
      latest.worksPage = latest.worksPage || {};
      latest.worksPage.sections = deepClone(DEFAULT_SHOWCASE_SECTIONS);
      latest.site.theme.workLayout = 'hybrid';
      saveData(latest); populateCustomizeDrawer(); rerenderCurrentPage(); showToast('default sections restored ✓');
    };
    drawer.querySelectorAll('[data-dr-sec-del]').forEach(function (b) {
      b.onclick = function () {
        var si = Number(b.getAttribute('data-dr-sec-del'));
        var latest = loadData();
        var pi = getActiveProjIdx(latest);
        if (pi >= 0 && latest.projects && latest.projects[pi]) {
          latest.projects[pi].sections = Array.isArray(latest.projects[pi].sections) ? latest.projects[pi].sections : [];
          latest.projects[pi].sections.splice(si, 1);
          saveData(latest); populateCustomizeDrawer(); rerenderCurrentPage(); showToast('section removed from project');
          return;
        }
        latest.worksPage = latest.worksPage || {};
        if (!Array.isArray(latest.worksPage.sections)) latest.worksPage.sections = deepClone(DEFAULT_SHOWCASE_SECTIONS);
        latest.worksPage.sections.splice(si, 1);
        saveData(latest); populateCustomizeDrawer(); rerenderCurrentPage(); showToast('section removed');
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
    var drAddVidWork = document.getElementById('dr-add-video-work');
    if (drAddVidWork) drAddVidWork.onclick = function () { closeCustomizeDrawer(); quickAddVideoWork(); };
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
    document.body.classList.add('drawer-open');
  }
  function closeCustomizeDrawer() {
    var d = document.getElementById('ds-customize-drawer');
    if (d) d.classList.remove('open');
    document.body.classList.remove('drawer-open');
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
    if (url.indexOf('local-vid://') === 0) {
      return '<video data-local-vid="' + escapeHtml(url.slice('local-vid://'.length)) + '"' + vidAttrs + ' style="width:100%;height:100%;object-fit:contain;"></video>';
    }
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
        '<div class="field"><label>youtube, vimeo, .mp4 url OR upload from device</label><div style="display:flex;gap:6px;align-items:center;"><input id="bi-video" value="' + escapeHtml(b.videoUrl || '') + '" placeholder="https://www.youtube.com/watch?v=... or device video" style="flex:1;" /><button type="button" class="pill-btn secondary small" id="bi-local-vid">↑ device</button></div></div>' +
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
    var biLocalVid = document.getElementById('bi-local-vid');
    if (biLocalVid) biLocalVid.onclick = function () {
      var vp = document.createElement('input');
      vp.type = 'file'; vp.accept = 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v';
      vp.onchange = async function () {
        var vf = vp.files && vp.files[0]; if (!vf) return;
        biLocalVid.disabled = true; biLocalVid.textContent = '...';
        try {
          var rec = await saveLocalVideo(vf);
          document.getElementById('bi-video').value = 'local-vid://' + rec.id;
          var ti = document.getElementById('bi-title'); if (ti) ti.value = vf.name;
          showToast('video attached from device (' + vf.name + ') ✓');
        } catch (err) {
          showToast('Video error: ' + (err && err.message || 'try MP4/WebM/MOV'));
        } finally { biLocalVid.disabled = false; biLocalVid.textContent = '↑ device'; }
      };
      vp.click();
    };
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
    var cats = getChapterCategories(data);
    var curCat = p.category || '';
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="wv-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">edit-work.app</div><div></div></div>' +
      '<form class="form-body" id="wv-form">' +
      '  <div style="font-weight:700;font-size:15px;">edit work settings for "' + escapeHtml(p.name) + '"</div>' +
      '  <div class="field"><label>chapter / category (Table of Contents)</label><select id="wv-cat"><option value="">— Unassigned —</option>' +
      cats.map(function (c) { return '<option value="' + escapeHtml(c) + '"' + (curCat.toLowerCase() === c.toLowerCase() ? ' selected' : '') + '>' + escapeHtml(c) + '</option>'; }).join('') + '</select></div>' +
      '  <div class="field"><label>showcase group</label><select id="wv-placement">' +
      [['auto', 'Auto (detect from media)'], ['photos', 'Creative Photos & Posters'], ['videos', 'Videos & Reels Showcase'], ['archive', 'Normal Archive only (no carousel)']].map(function (pl) {
        return '<option value="' + pl[0] + '"' + ((p.showcaseGroup || 'auto') === pl[0] ? ' selected' : '') + '>' + pl[1] + '</option>';
      }).join('') + '</select></div>' +
      '  <div class="field"><label>behance link or embed url</label><input id="wv-behance" value="' + escapeHtml(p.behanceUrl || '') + '" placeholder="https://www.behance.net/gallery/..." /></div>' +
      '  <div class="field"><label>youtube, vimeo, .mp4 url OR upload from device</label><div style="display:flex;gap:6px;align-items:center;"><input id="wv-url" value="' + escapeHtml(p.videoUrl || '') + '" placeholder="https://youtube.com/... or local device video" style="flex:1;" /><button type="button" class="pill-btn secondary small" id="wv-local-vid">↑ device</button></div></div>' +
      '  <div class="field"><label>video / frame aspect ratio</label><select id="wv-ratio">' +
      [['16:9', '16:9 — Horizontal (YouTube / Landscape)'], ['9:16', '9:16 — Vertical Reel / Shorts'], ['4:5', '4:5 — Instagram Portrait'], ['1:1', '1:1 — Square'], ['4:3', '4:3 — Classic Editorial'], ['21:9', '21:9 — Cinematic Ultrawide'], ['auto', 'Auto / Natural Ratio']].map(function (ar) {
        return '<option value="' + ar[0] + '"' + ((p.aspectRatio || '16:9') === ar[0] ? ' selected' : '') + '>' + ar[1] + '</option>';
      }).join('') + '</select></div>' +
      '  <div class="field"><label>copy embed code (Behance / Figma / Canva / Drive &lt;iframe&gt;)</label><textarea id="wv-embed" style="min-height:50px;font-family:ui-monospace,monospace;font-size:11.5px;" placeholder="&lt;iframe src=&quot;...&quot;&gt;&lt;/iframe&gt;">' + escapeHtml(p.embedCode || '') + '</textarea></div>' +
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
    var wvLocalBtn = document.getElementById('wv-local-vid');
    if (wvLocalBtn) wvLocalBtn.onclick = function () {
      var vp = document.createElement('input');
      vp.type = 'file'; vp.accept = 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v';
      vp.onchange = async function () {
        var vf = vp.files && vp.files[0]; if (!vf) return;
        wvLocalBtn.disabled = true; wvLocalBtn.textContent = '...';
        try {
          var rec = await saveLocalVideo(vf);
          document.getElementById('wv-url').value = 'local-vid://' + rec.id;
          document.getElementById('wv-file').value = vf.name;
          showToast('video attached from device (' + vf.name + ') ✓');
        } catch (err) {
          showToast('Video error: ' + (err && err.message || 'try MP4/WebM/MOV'));
        } finally { wvLocalBtn.disabled = false; wvLocalBtn.textContent = '↑ device'; }
      };
      vp.click();
    };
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
      var wc = document.getElementById('wv-cat'); if (wc) d.projects[idx].category = wc.value;
      var wpSel = document.getElementById('wv-placement'); if (wpSel) d.projects[idx].showcaseGroup = wpSel.value;
      var beRaw = document.getElementById('wv-behance').value.trim();
      if (beRaw && !/^https?:\/\//i.test(beRaw)) beRaw = 'https://' + beRaw;
      d.projects[idx].behanceUrl = beRaw;
      d.projects[idx].videoUrl = document.getElementById('wv-url').value.trim();
      var wr = document.getElementById('wv-ratio'); if (wr) d.projects[idx].aspectRatio = wr.value;
      var we = document.getElementById('wv-embed'); if (we) d.projects[idx].embedCode = we.value.trim();
      d.projects[idx].filename = document.getElementById('wv-file').value.trim() || d.projects[idx].filename;
      d.projects[idx].align = document.getElementById('wv-align').value;
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('work updated ✓');
    };
  }

  function getChapterCategories(d) {
    var wp = (d && d.worksPage) || {};
    if (Array.isArray(wp.categories) && wp.categories.length) return wp.categories.slice();
    var items = (d && d.contents && Array.isArray(d.contents.items)) ? d.contents.items : [];
    if (items.length) return items.map(function (it) { return it.title; }).filter(Boolean);
    return ['AI Product Videos', 'Motion Graphics & Animation', 'UGC & AI Video Content', 'Social Media Creatives & Posters', 'Advertising & Marketing Creatives', 'Brand Aesthetics & Visual Identity', 'Logo Design'];
  }

  function openAddProjectSectionModal(idx) {
    var old = document.getElementById('ds-inspector-modal'); if (old) old.remove();
    var data = loadData(), p = (data.projects || [])[idx];
    if (!p) return;
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="ps-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">add-section.app</div><div></div></div>' +
      '<form class="form-body" id="ps-form">' +
      '  <div style="font-weight:700;font-size:15px;">add showcase section inside "' + escapeHtml(p.name) + '"</div>' +
      '  <div class="field"><label>section title</label><input id="ps-title" placeholder="e.g. Logo Mockups, Reels, Process Grid" value="Featured Showcase" required /></div>' +
      '  <div class="field"><label>section template</label><select id="ps-tpl">' +
      [['oracle', 'Oracle Flip Cards (3D Flip & Story)'], ['showreel', 'Kinetic Showreel (Auto-play FX)'], ['wipe', 'Vector Wipe Reveal'], ['shutter', 'Split Shutter (Hover/Tap)'], ['orbit', 'Swirl Orbit Ring (3D Arc)'], ['jitter', 'Swiss Jitter Grid (3:2)'], ['fan', '3D Fan Carousel'], ['marquee', 'Dual-Row Marquee'], ['masonry', 'Masonry Multi-Ratio Wall'], ['carousel', 'Horizontal Slider Carousel'], ['stack', 'Behance Full-Width Stack'], ['review', 'Client Review / Quote Card'], ['story', 'Text Story / Notes Block']].map(function (o) {
        return '<option value="' + o[0] + '">' + o[1] + '</option>';
      }).join('') + '</select></div>' +
      '  <div class="field"><label>short caption / note (optional)</label><textarea id="ps-note" placeholder="What should visitors notice in this section?"></textarea></div>' +
      '  <div style="display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <button type="submit" class="pill-btn primary small">+ add section inside project</button>' +
      '  </div>' +
      '</form></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('ps-close').onclick = function () { modal.remove(); };
    document.getElementById('ps-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData();
      d.projects[idx].sections = Array.isArray(d.projects[idx].sections) ? d.projects[idx].sections : [];
      d.projects[idx].sections.push({
        id: 'psec-' + Date.now(),
        title: document.getElementById('ps-title').value.trim() || 'Showcase Section',
        template: document.getElementById('ps-tpl').value,
        note: document.getElementById('ps-note').value.trim(),
        items: []
      });
      saveData(d); modal.remove(); rerenderCurrentPage(); showToast('section added inside "' + d.projects[idx].name + '" ✓');
    };
  }

  function quickAddWork(presetCat) {
    var old = document.getElementById('ds-inspector-modal'); if (old) old.remove();
    var data = loadData();
    var cats = getChapterCategories(data);
    var defCat = (presetCat && presetCat !== 'all') ? presetCat : '';
    var modal = document.createElement('div');
    modal.id = 'ds-inspector-modal'; modal.className = 'modal-backdrop open';
    modal.innerHTML =
      '<div class="mac-window inspector-window"><div class="mac-window-bar"><div class="traffic-lights"><span class="tl-red" id="nw-close" style="cursor:pointer"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><div class="window-title">new-work.app</div><div></div></div>' +
      '<form class="form-body" id="nw-form">' +
      '  <div style="font-weight:700;font-size:15px;">add new work (choose category &amp; media type)</div>' +
      '  <div class="field"><label>project title</label><input id="nw-name" placeholder="e.g. Nike Logo Concept, Skincare Reel..." required /></div>' +
      '  <div class="field"><label>category / chapter (from Table of Contents)</label><select id="nw-cat"><option value="">— Choose chapter —</option>' +
      cats.map(function (c) { return '<option value="' + escapeHtml(c) + '"' + (defCat && defCat.toLowerCase() === c.toLowerCase() ? ' selected' : '') + '>' + escapeHtml(c) + '</option>'; }).join('') + '</select></div>' +
      '  <div class="field"><label>work type (not forced to video!)</label><select id="nw-kind">' +
      '<option value="image">Image / Poster / Logo / Graphic</option>' +
      '<option value="video">Video / Reel / Motion</option>' +
      '<option value="pdf">PDF Deck / Presentation</option>' +
      '<option value="behance">Behance / External Project Link</option>' +
      '</select></div>' +
      '  <div class="field"><label>where should it appear?</label><select id="nw-group">' +
      '<option value="archive">Inside its Category only (clean archive — recommended)</option>' +
      '<option value="photos">Creative Photos &amp; Posters Marquee</option>' +
      '<option value="videos">Video &amp; Reel 3D Fan Showcase</option>' +
      '</select></div>' +
      '  <div style="display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--line);padding-top:12px;">' +
      '    <button type="submit" class="pill-btn primary small">create &amp; open work →</button>' +
      '  </div>' +
      '</form></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.remove(); });
    document.getElementById('nw-close').onclick = function () { modal.remove(); };
    document.getElementById('nw-form').onsubmit = function (e) {
      e.preventDefault();
      var d = loadData(); d.projects = d.projects || [];
      var name = document.getElementById('nw-name').value.trim() || ('work ' + (d.projects.length + 1));
      var cat = document.getElementById('nw-cat').value;
      var kind = document.getElementById('nw-kind').value;
      var group = document.getElementById('nw-group').value;
      var slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('work-' + Date.now());
      if (d.projects.some(function (x) { return x.slug === slug; })) slug = slug + '-' + String(Date.now()).slice(-4);
      var ext = kind === 'video' ? '.mp4' : (kind === 'pdf' ? '.pdf' : '.png');
      d.projects.unshift({
        id: 'proj-' + Date.now(), slug: slug, name: name, filename: slug + ext,
        tagline: name, summary: 'Click to edit summary, add media, PDF or story notes.',
        category: cat, showcaseGroup: group, showcaseTemplate: 'jitter',
        tags: cat ? [cat, String(new Date().getFullYear())] : [String(new Date().getFullYear())],
        year: String(new Date().getFullYear()), client: 'personal project', role: kind === 'video' ? 'video editor' : 'designer',
        cover: makePlaceholderSvg(name), videoUrl: '', gallery: [], sections: [],
        story: { brief: 'describe the idea.', made: 'describe what you made.', outcome: 'share the result.' }
      });
      saveData(d); modal.remove();
      showToast('created "' + name + '"' + (cat ? ' in ' + cat : '') + ' ✓');
      if (kind === 'video') openWorkVideoInspector(0);
      else rerenderCurrentPage();
    };
  }

  function currentBlockPageKey() {
    var pg = currentPage();
    if (pg === 'project') {
      var sl = new URLSearchParams(window.location.search).get('slug') || '';
      return sl ? ('project:' + sl) : 'project';
    }
    return pg || 'home';
  }

  function quickAddCustomBlock(type) {
    var data = loadData();
    data.customBlocks = data.customBlocks || [];
    var pageKey = currentBlockPageKey();
    var block = { id: 'cb-' + Date.now(), type: type, targetPage: pageKey, title: 'new section title', body: 'click this text in edit mode to write anything you want.', label: 'explore more →', url: 'contact.html', image: makePlaceholderSvg('custom image') };
    if (type === 'quote') block.body = '“a short memorable quote or highlight statement.”';
    if (type === 'callout') { block.title = 'highlight box'; block.body = 'use this card to showcase an announcement, achievement, or personal note.'; }
    if (type === 'video') { block.title = 'showreel.mp4'; block.videoUrl = ''; block.body = 'paste a youtube, vimeo, or .mp4 link using ✎'; }
    if (type === 'shape') { block.shape = 'star'; block.color = data.site.accentYellow || '#f2ac28'; block.stroke = '#0f2138'; block.strokeWidth = 4; block.size = 180; block.text = 'new!'; block.textColor = '#0f2138'; }
    data.customBlocks.push(block);
    saveData(data); rerenderCurrentPage();
    var added = document.querySelector('[data-block-idx="' + (data.customBlocks.length - 1) + '"]');
    if (added && added.scrollIntoView) added.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('added ' + type + ' block on this page ✓');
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
  function isPdfSource(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (!s) return false;
    return s.indexOf('local-pdf://') === 0 || s.indexOf('data:application/pdf') === 0 || /\.pdf(\?|#|$)/.test(s);
  }
  function isBehanceUrl(raw) {
    return /^https?:\/\/(www\.)?behance\.net\//i.test(String(raw || '').trim());
  }

  /* Persistent IndexedDB PDF Store (preview large PDFs cleanly locally & online!) */
  var PDF_DB = 'dockfolio_pdfs_v1', PDF_STORE = 'pdfs';
  var localPdfUrls = {};
  function openPdfDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('IndexedDB unavailable')); return; }
      var req = indexedDB.open(PDF_DB, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(PDF_STORE)) db.createObjectStore(PDF_STORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function saveLocalPdf(file) {
    return file.arrayBuffer().then(function (buf) {
      var rec = { id: 'pdf_' + Date.now() + '_' + Math.floor(Math.random() * 9999), name: file.name, type: 'application/pdf', size: file.size || buf.byteLength, data: buf };
      return openPdfDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(PDF_STORE, 'readwrite');
          tx.objectStore(PDF_STORE).put(rec);
          tx.oncomplete = function () { resolve(rec); };
          tx.onerror = function () { reject(tx.error); };
        });
      });
    });
  }
  var pdfJsPromise = null;
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfJsPromise) return pdfJsPromise;
    pdfJsPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = function () {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          resolve(window.pdfjsLib);
        } else reject(new Error('pdf.js unavailable'));
      };
      s.onerror = function () { reject(new Error('offline — using built-in PDF viewer')); };
      document.head.appendChild(s);
    });
    return pdfJsPromise;
  }
  function renderPdfViewerHtml(pdfSrc, title) {
    var safeTitle = escapeHtml(title || 'Document.pdf');
    return '<div class="pdf-viewer-shell" data-pdf-src="' + escapeHtml(pdfSrc) + '" data-pdf-mode="carousel">' +
      '<div class="pdf-toolbar"><strong>PDF · ' + safeTitle + '</strong>' +
      '<div class="pdf-tb-btns">' +
        '<button type="button" class="pdf-tb-btn" data-pdf-prev>‹</button>' +
        '<span data-pdf-counter style="color:#fff;font-weight:700;padding:0 4px;">Loading…</span>' +
        '<button type="button" class="pdf-tb-btn" data-pdf-next>›</button>' +
        '<button type="button" class="pdf-tb-btn active" data-pdf-mode-btn="carousel">Carousel</button>' +
        '<button type="button" class="pdf-tb-btn" data-pdf-mode-btn="stack">Behance Scroll</button>' +
      '</div></div>' +
      '<div data-pdf-stage class="pdf-carousel-stage"><em style="color:rgba(255,255,255,0.7);font-size:12.5px;">Rendering PDF preview…</em></div>' +
    '</div>';
  }
  function hydratePdfViewers(scope) {
    var root = scope || document;
    var shells = root.querySelectorAll('.pdf-viewer-shell[data-pdf-src]');
    shells.forEach(function (shell) {
      if (shell.getAttribute('data-pdf-ready') === '1') return;
      shell.setAttribute('data-pdf-ready', '1');
      var rawSrc = shell.getAttribute('data-pdf-src') || '';
      var stage = shell.querySelector('[data-pdf-stage]');
      var counter = shell.querySelector('[data-pdf-counter]');
      var resolveUrl = rawSrc.indexOf('local-pdf://') === 0
        ? openPdfDb().then(function (db) {
            return new Promise(function (resolve, reject) {
              var id = rawSrc.slice('local-pdf://'.length);
              if (localPdfUrls[id]) { resolve(localPdfUrls[id]); return; }
              var req = db.transaction(PDF_STORE, 'readonly').objectStore(PDF_STORE).get(id);
              req.onsuccess = function () {
                if (!req.result || !req.result.data) { reject(new Error('PDF missing locally')); return; }
                var blob = new Blob([req.result.data], { type: 'application/pdf' });
                localPdfUrls[id] = URL.createObjectURL(blob);
                resolve(localPdfUrls[id]);
              };
              req.onerror = function () { reject(req.error); };
            });
          })
        : Promise.resolve(rawSrc);

      resolveUrl.then(function (url) {
        loadPdfJs().then(function (pdfjs) {
          return pdfjs.getDocument(url).promise.then(function (pdfDoc) {
            var numPages = pdfDoc.numPages;
            var curPage = 1;
            var mode = shell.getAttribute('data-pdf-mode') || 'carousel';

            function drawPageInto(pageNo, container, scaleVal) {
              return pdfDoc.getPage(pageNo).then(function (page) {
                var vp = page.getViewport({ scale: scaleVal || 1.35 });
                var canvas = document.createElement('canvas');
                canvas.className = 'pdf-canvas-page';
                canvas.width = vp.width;
                canvas.height = vp.height;
                container.appendChild(canvas);
                return page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
              });
            }
            function render() {
              stage.innerHTML = '';
              if (counter) counter.textContent = mode === 'carousel' ? (String(curPage).padStart(2, '0') + ' / ' + String(numPages).padStart(2, '0')) : (numPages + ' pages');
              shell.querySelectorAll('[data-pdf-mode-btn]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-pdf-mode-btn') === mode); });
              if (mode === 'stack') {
                stage.className = 'pdf-pages-stack';
                var chain = Promise.resolve();
                for (var p = 1; p <= numPages; p++) {
                  (function (pn) { chain = chain.then(function () { return drawPageInto(pn, stage, 1.25); }); })(p);
                }
              } else {
                stage.className = 'pdf-carousel-stage';
                drawPageInto(curPage, stage, 1.4);
              }
            }
            var prev = shell.querySelector('[data-pdf-prev]');
            var next = shell.querySelector('[data-pdf-next]');
            if (prev) prev.onclick = function () { curPage = curPage > 1 ? curPage - 1 : numPages; mode = 'carousel'; render(); };
            if (next) next.onclick = function () { curPage = curPage < numPages ? curPage + 1 : 1; mode = 'carousel'; render(); };
            shell.querySelectorAll('[data-pdf-mode-btn]').forEach(function (b) {
              b.onclick = function () { mode = b.getAttribute('data-pdf-mode-btn'); render(); };
            });
            render();
          });
        }).catch(function () {
          // Graceful offline / CORS fallback: native browser PDF preview
          stage.className = '';
          stage.innerHTML = '<iframe class="pdf-fallback-frame" src="' + escapeHtml(url) + '"></iframe>';
          if (counter) counter.textContent = 'PDF';
        });
      }).catch(function (err) {
        stage.innerHTML = '<div style="padding:18px;color:#fff;font-size:13px;">Could not load PDF: ' + escapeHtml(err && err.message || 'unknown error') + '</div>';
      });
    });
  }
  function extractBehanceEmbedUrl(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    // Full <iframe ... src="..."> embed code pasted from Behance or any platform
    var iframeSrc = s.match(/src\s*=\s*["'](https?:\/\/[^"']+)["']/i);
    if (iframeSrc) s = iframeSrc[1];
    // Already an official Behance embed URL
    if (/behance\.net\/embed\/project\/\d+/i.test(s)) return s;
    // Normal Behance gallery URL -> convert automatically to official embed URL!
    var galMatch = s.match(/behance\.net\/gallery\/(\d+)/i);
    if (galMatch) return 'https://www.behance.net/embed/project/' + galMatch[1] + '?ilo0=1';
    return '';
  }

  function extractSafeIframeSrc(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    var m = s.match(/src\s*=\s*["'](https?:\/\/[^"']+)["']/i);
    if (m) return m[1];
    if (/^https?:\/\//i.test(s)) return s;
    return '';
  }

  function renderBehancePreviewHtml(url, cover, title, summary, customEmbed) {
    var beEmbed = extractBehanceEmbedUrl(customEmbed || '') || extractBehanceEmbedUrl(url || '');
    var rawLink = extractSafeIframeSrc(url || '');
    if (beEmbed) {
      return '<div class="mac-window behance-preview-window">' +
        windowBar('behance-embed — ' + (title || 'project')) +
        '<div class="behance-iframe-wrap">' +
          '<iframe src="' + escapeHtml(beEmbed) + '" scrolling="yes" allowfullscreen lazyload frameborder="0" allow="clipboard-write; fullscreen" refererPolicy="strict-origin-when-cross-origin" title="' + escapeHtml(title || 'Behance Embed') + '"></iframe>' +
        '</div>' +
        '<div class="be-preview-body">' +
          '<div><strong>' + escapeHtml(title || 'Behance Project') + '</strong><p>' + escapeHtml(summary || 'Live embedded Behance preview — click to inspect full-screen on Behance.') + '</p></div>' +
          (rawLink && /^https?:\/\//i.test(rawLink) ? '<a class="pill-btn primary small" href="' + escapeHtml(rawLink) + '" target="_blank" rel="noopener">Open Full Project on Behance ↗</a>' : '') +
        '</div>' +
      '</div>';
    }
    return '<div class="mac-window behance-preview-window">' +
      windowBar('behance-showcase — ' + (title || 'project')) +
      '<div class="be-preview-banner">' +
        (cover ? '<img src="' + escapeHtml(cover) + '" alt="' + escapeHtml(title || 'Behance Project') + '" />' : '') +
        '<span class="be-preview-badge">Bē · Behance Showcase</span>' +
      '</div>' +
      '<div class="be-preview-body">' +
        '<div><strong>' + escapeHtml(title || 'Behance Project Preview') + '</strong><p>' + escapeHtml(summary || 'Paste Behance Copy Embed Code or gallery URL to show a live embedded preview right here.') + '</p></div>' +
        '<a class="pill-btn primary small" href="' + escapeHtml(url) + '" target="_blank" rel="noopener">Open Full Project on Behance ↗</a>' +
      '</div>' +
    '</div>';
  }

  function aspectClass(ratio) {
    var r = String(ratio || '16:9').trim();
    var map = {
      '16:9': 'ratio-16-9',
      '9:16': 'ratio-9-16',
      '4:5': 'ratio-4-5',
      '1:1': 'ratio-1-1',
      '4:3': 'ratio-4-3',
      '21:9': 'ratio-21-9',
      'auto': 'ratio-auto'
    };
    return map[r] || 'ratio-16-9';
  }

  function renderUniversalMediaHtml(src, alt, editAttr, aspectRatio) {
    var s = String(src || '').trim();
    var rc = aspectClass(aspectRatio);
    var isPortrait = rc === 'ratio-9-16' || rc === 'ratio-4-5' || rc === 'ratio-1-1';
    if (isVideoSource(s)) {
      var inner = s.indexOf('local-vid://') === 0
        ? '<video data-local-vid="' + escapeHtml(s.slice('local-vid://'.length)) + '" controls playsinline muted loop preload="metadata" style="width:100%;height:100%;object-fit:contain;background:#09111f;"></video>'
        : toVideoEmbedHtml(s);
      return '<div class="ratio-stage-bg' + (isPortrait ? '' : ' is-wide') + '"><div class="video-frame-wrap universal-video-wrap ' + rc + '">' + inner + '</div></div>';
    }
    return '<img src="' + escapeHtml(s) + '" alt="' + escapeHtml(alt || '') + '"' + (editAttr ? ' data-edit-img="' + escapeHtml(editAttr) + '"' : '') + (aspectRatio && aspectRatio !== 'auto' ? ' style="aspect-ratio:' + escapeHtml(String(aspectRatio).replace(':', '/')) + ';object-fit:cover;width:100%;"' : '') + ' />';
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
  function detectAndApplyVideoRatio(vid) {
    if (!vid || !vid.videoWidth || !vid.videoHeight) return;
    var r = vid.videoWidth / vid.videoHeight;
    var ratioKey = '16:9', cssRatio = '16 / 9', cls = 'ratio-16-9', maxW = '';
    if (r < 0.72) { ratioKey = '9:16'; cssRatio = '9 / 16'; cls = 'ratio-9-16'; maxW = '360px'; }
    else if (r < 0.9) { ratioKey = '4:5'; cssRatio = '4 / 5'; cls = 'ratio-4-5'; maxW = '440px'; }
    else if (r < 1.15) { ratioKey = '1:1'; cssRatio = '1 / 1'; cls = 'ratio-1-1'; maxW = '520px'; }
    else if (r < 1.55) { ratioKey = '4:3'; cssRatio = '4 / 3'; cls = 'ratio-4-3'; maxW = ''; }
    else if (r >= 2.0) { ratioKey = '21:9'; cssRatio = '21 / 9'; cls = 'ratio-21-9'; maxW = ''; }
    var wrap = vid.closest('.universal-video-wrap');
    if (wrap) {
      wrap.classList.remove('ratio-16-9', 'ratio-9-16', 'ratio-4-5', 'ratio-1-1', 'ratio-4-3', 'ratio-21-9', 'ratio-auto');
      wrap.classList.add(cls);
      wrap.style.aspectRatio = cssRatio;
      wrap.style.maxWidth = maxW;
      wrap.style.margin = maxW ? '0 auto' : '';
    }
    var stage = vid.closest('.ratio-stage-bg');
    if (stage) stage.classList.toggle('is-wide', r >= 1.15);
    var mat = vid.closest('.jitter-mat');
    if (mat) { mat.style.aspectRatio = cssRatio; mat.style.maxWidth = maxW ? '100%' : ''; }
    var win = vid.closest('.mac-window');
    if (win) {
      var titleEl = win.querySelector('.window-title');
      if (titleEl && !titleEl.getAttribute('data-ratio-tagged')) {
        titleEl.setAttribute('data-ratio-tagged', '1');
        var curTxt = titleEl.textContent || '';
        if (!/\b(9:16|16:9|4:5|1:1|4:3|21:9)\b/.test(curTxt)) {
          titleEl.textContent = curTxt + ' · ' + ratioKey + (ratioKey === '9:16' ? ' REEL' : '');
        }
      }
    }
    vid.style.objectFit = 'cover';
  }

  function hydrateLocalMedia(scope) {
    var root = scope || document;
    root.querySelectorAll('video').forEach(function (v) {
      if (v.getAttribute('data-ratio-bound') === '1') return;
      v.setAttribute('data-ratio-bound', '1');
      if (v.readyState >= 1) detectAndApplyVideoRatio(v);
      v.addEventListener('loadedmetadata', function () { detectAndApplyVideoRatio(v); });
    });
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
      ? '<div class="mac-window">' + windowBar(project.filename || project.slug + '.mp4') + renderUniversalMediaHtml(heroSrc, project.name, '', project.aspectRatio) + '</div>'
      : '<a class="mac-window project-preview-window" href="project.html?slug=' + encodeURIComponent(project.slug) + '">' + windowBar(project.filename || project.slug + '.png') + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(project.cover) + '" alt="' + escapeHtml(project.name) + '" data-edit-img="projects.' + idx + '.cover"' + (project.aspectRatio && project.aspectRatio !== 'auto' ? ' style="aspect-ratio:' + escapeHtml(String(project.aspectRatio).replace(':', '/')) + ';object-fit:cover;width:100%;"' : '') + ' /></div><span class="work-hover-pill">view case study ↗</span></a>';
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
    var allBlocks = data.customBlocks || [];
    var pageKey = currentBlockPageKey();
    var matched = [];
    allBlocks.forEach(function (b, idx) {
      var owner = b.targetPage || 'home';
      if (owner === pageKey) matched.push({ b: b, idx: idx });
    });
    var items = matched.map(function (entry) {
      var b = entry.b, idx = entry.idx;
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
      '<section class="section" id="custom-blocks" style="' + (matched.length ? '' : 'padding:28px 0;') + '">' +
      '  <div class="container">' +
      (matched.length ? '<div class="custom-blocks-wrap">' + items + '</div>' : '') +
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
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.15" fill="#ffffff" stroke="none"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="#ffffff"><path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.09 8.22C14.27 8.22 13.3 9.22 12.82 9.98V8.5H9.45C9.49 9.45 9.45 19.5 9.45 19.5H12.82V13.36C12.82 13.02 12.85 12.69 12.95 12.45C13.22 11.78 13.84 11.09 14.87 11.09C16.22 11.09 17.06 12.11 17.06 13.61V19.5H20.44V13.02Z"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="#ffffff"><path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.09.68-.22.68-.49v-1.7c-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.56 2.35 1.11 2.92.85.09-.66.35-1.11.64-1.37-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.7.12 2.5.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9v2.82c0 .27.18.59.69.49A10.21 10.21 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24"><path fill="#ffffff" d="M21.8 7.5a2.7 2.7 0 0 0-1.9-1.9C18.2 5.1 12 5.1 12 5.1s-6.2 0-7.9.5A2.7 2.7 0 0 0 2.2 7.5C1.7 9.2 1.7 12 1.7 12s0 2.8.5 4.5a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.9.5 7.9.5s6.2 0 7.9-.5a2.7 2.7 0 0 0 1.9-1.9c.5-1.7.5-4.5.5-4.5s0-2.8-.5-4.5Z"/><polygon fill="#FF0000" points="10,9.2 15.6,12 10,14.8"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="#ffffff"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    behance: '<svg viewBox="0 0 24 24" fill="#ffffff"><text x="12" y="16.2" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11.5" font-weight="800" letter-spacing="-0.4">Bē</text></svg>',
    dribbble: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.56 3.5c4.37 5.5 6.02 8.7 8.03 16.5m2.4-14.2c-3.6 4.1-8.8 5.4-16.5 5.6m19 1.9c-3.4-.9-6.5-.8-8.8 0-2.5.9-4.9 2.7-7.2 6"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="#ffffff"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.86 9.86 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.78 14.08c-.24.68-1.42 1.3-1.96 1.38-.5.07-1.13.1-1.83-.12-.42-.14-.97-.32-1.66-.62-2.92-1.26-4.82-4.2-4.97-4.4-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.14.46.12.63-.07.17-.2.72-.84.91-1.13.2-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z"/></svg>',
    email: '<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M3 7.5V17.5C3 18.33 3.67 19 4.5 19H7V11.2L3 8.2V7.5Z"/><path fill="#34A853" d="M17 19H19.5C20.33 19 21 18.33 21 17.5V7.5L17 11.2V19Z"/><path fill="#FBBC05" d="M17 11.2L21 7.5V6.5C21 5.1 19.45 4.3 18.35 5.12L17 6.13V11.2Z"/><path fill="#EA4335" d="M7 11.2V6.13L12 9.88L17 6.13V11.2L12 14.95L7 11.2Z"/><path fill="#C5221F" d="M3 6.5V7.5L7 11.2V6.13L5.65 5.12C4.55 4.3 3 5.1 3 6.5Z"/></svg>',
    website: '<svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 3.6 9A14 14 0 0 1 12 21a14 14 0 0 1-3.6-9A14 14 0 0 1 12 3z"/></svg>'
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
      var plat = String(soc.platform || 'website').toLowerCase();
      var iconSvg = SOCIAL_ICONS[plat] || SOCIAL_ICONS.website;
      var targetAttr = /^https?:/i.test(soc.url || '') ? ' target="_blank" rel="noopener"' : '';
      return '<span class="social-icon-host edit-host">' + chipBar('social', idx, true) +
        '<a class="social-icon-link soc-3d-pill' + elAnimClass(soc) + '" data-plat="' + escapeHtml(plat) + '" href="' + escapeHtml(soc.url || '#') + '"' + targetAttr + ' title="' + escapeHtml(soc.label || soc.platform) + '" aria-label="' + escapeHtml(soc.label || soc.platform) + '">' +
        '<span class="soc-3d-badge plat-' + escapeHtml(plat) + '">' + iconSvg + '</span>' +
        (soc.label ? '<span class="soc-screen-lbl">' + escapeHtml(soc.label) + '</span>' : '') + '</a></span>';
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
  function motionMediaTag(src, alt, isVid, extraAttrs) {
    var s = String(src || '').trim();
    if (isVid && !/youtube|vimeo/i.test(s)) {
      if (s.indexOf('local-vid://') === 0) {
        return '<video data-local-vid="' + escapeHtml(s.slice('local-vid://'.length)) + '" muted loop playsinline preload="metadata"' + (extraAttrs || '') + '></video>';
      }
      return '<video src="' + escapeHtml(s) + '" muted loop playsinline preload="metadata"' + (extraAttrs || '') + '></video>';
    }
    return '<img src="' + escapeHtml(s) + '" alt="' + escapeHtml(alt || '') + '" loading="lazy"' + (extraAttrs || '') + ' />';
  }

  function renderKineticTemplateHtml(items, tpl, key, headingText) {
    if (!items || !items.length) return '<p style="text-align:center;color:var(--muted);padding:24px;">No media added yet — click <strong>+ add media</strong> below to upload images, GIFs or videos!</p>';
    if (tpl === 'oracle') {
      return '<div class="oracle-deck">' + items.map(function (it, i) {
        var backDesc = it.note || ('Interactive showcase card #' + (i + 1) + ' — hover or click to flip back.');
        return '<div class="oracle-card" style="animation-delay:' + (i * 0.14) + 's;" tabindex="0">' +
          '<div class="oracle-inner">' +
          '  <div class="oracle-front">' + motionMediaTag(it.src, it.title, it.isVideo) + '<div class="oracle-front-cap"><span>' + escapeHtml(it.cat || 'CARD ' + String(i + 1).padStart(2, '0')) + '</span><strong>' + escapeHtml(it.title || 'Project') + '</strong></div></div>' +
          '  <div class="oracle-back"><small>' + escapeHtml(it.cat || 'DETAIL') + '</small><h3>' + escapeHtml(it.title || 'Work') + '</h3><p>' + escapeHtml(backDesc) + '</p>' + (it.href ? '<a class="pill-btn primary small" href="' + escapeHtml(it.href) + '">open work →</a>' : '') + '</div>' +
          '</div></div>';
      }).join('') + '</div>';
    }
    if (tpl === 'showreel') {
      var slides = items.map(function (it, i) {
        return '<div class="srk-slide' + (i === 0 ? ' active' : '') + '" data-srk-idx="' + i + '">' +
          motionMediaTag(it.src, it.title, it.isVideo, ' autoplay') +
          '<div class="srk-overlay"><span class="srk-kicker">' + String(i + 1).padStart(2, '0') + ' / ' + String(items.length).padStart(2, '0') + ' · ' + escapeHtml(it.cat || 'SHOWREEL') + '</span><h3 class="srk-title">' + escapeHtml(it.title || headingText || 'Showreel') + '</h3>' + (it.href ? '<a class="srk-open" href="' + escapeHtml(it.href) + '">view case study →</a>' : '') + '</div>' +
          '</div>';
      }).join('');
      return '<div class="srk-stage" data-srk-root="' + escapeHtml(key || 'srk') + '">' +
        slides +
        '<div class="srk-progress"><i data-srk-bar></i></div>' +
        '<div class="srk-controls"><button type="button" data-srk-prev>‹</button><button type="button" data-srk-toggle>❚❚</button><button type="button" data-srk-next>›</button></div>' +
        '</div>';
    }
    if (tpl === 'wipe') {
      return '<div class="wipe-grid">' + items.map(function (it, i) {
        var tag = it.href ? 'a' : 'div';
        var hrefAttr = it.href ? ' href="' + escapeHtml(it.href) + '"' : '';
        return '<' + tag + ' class="wipe-card" style="animation-delay:' + (i * 0.1) + 's;"' + hrefAttr + '>' +
          '<div class="wipe-frame">' + motionMediaTag(it.src, it.title, it.isVideo) + '<span class="wipe-ribbon"></span></div>' +
          '<div class="wipe-meta"><strong>' + escapeHtml(it.title || ('Clip ' + (i + 1))) + '</strong><span>' + escapeHtml(it.cat || '') + '</span></div>' +
          '</' + tag + '>';
      }).join('') + '</div>';
    }
    if (tpl === 'shutter') {
      return '<div class="shutter-grid">' + items.map(function (it, i) {
        return '<div class="shutter-card" tabindex="0">' +
          '<div class="shutter-media">' + motionMediaTag(it.src, it.title, it.isVideo) + '</div>' +
          '<div class="shutter-leaf is-left"><span>' + String(i + 1).padStart(2, '0') + '</span></div>' +
          '<div class="shutter-leaf is-right"><strong>' + escapeHtml(it.title || 'Hover / Tap') + '</strong></div>' +
          (it.href ? '<a class="shutter-link" href="' + escapeHtml(it.href) + '">open ↗</a>' : '') +
          '</div>';
      }).join('') + '</div>';
    }
    if (tpl === 'orbit') {
      return '<div class="orbit-stage" data-orbit-root="' + escapeHtml(key || 'orb') + '">' +
        '<div class="orbit-ring">' + items.map(function (it, i) {
          return '<div class="orbit-item" data-orb-idx="' + i + '" data-orb-href="' + escapeHtml(it.href || '') + '">' + motionMediaTag(it.src, it.title, it.isVideo) + '<div class="orbit-cap"><strong>' + escapeHtml(it.title || ('Item ' + (i + 1))) + '</strong></div></div>';
        }).join('') + '</div>' +
        '<div class="orbit-nav"><button type="button" data-orb-prev>←</button><span>Click to orbit &amp; focus</span><button type="button" data-orb-next>→</button></div>' +
        '</div>';
    }
    if (tpl === 'bento') {
      return '<div class="bento-showcase-grid">' + items.map(function (it, i) {
        var tag = it.href ? 'a' : 'div';
        var hrefAttr = it.href ? ' href="' + escapeHtml(it.href) + '"' : '';
        return '<' + tag + ' class="bento-tile' + (i === 0 ? ' is-hero' : '') + '"' + hrefAttr + '>' +
          motionMediaTag(it.src, it.title, it.isVideo) +
          '<div class="bento-cap"><span>' + escapeHtml(it.cat || 'WORK') + '</span><strong>' + escapeHtml(it.title || ('Frame ' + (i + 1))) + '</strong></div>' +
          '</' + tag + '>';
      }).join('') + '</div>';
    }
    if (tpl === 'filmstrip') {
      return '<div class="filmstrip-wrap"><div class="filmstrip-track">' + items.concat(items).map(function (it, i) {
        var tag = it.href ? 'a' : 'div';
        var hrefAttr = it.href ? ' href="' + escapeHtml(it.href) + '"' : '';
        return '<' + tag + ' class="filmstrip-frame"' + hrefAttr + '>' + motionMediaTag(it.src, it.title, it.isVideo, ' autoplay') + '<span>' + escapeHtml(it.title || ('Frame ' + (i + 1))) + '</span></' + tag + '>';
      }).join('') + '</div></div>';
    }
    if (tpl === 'polaroid') {
      return '<div class="polaroid-grid">' + items.map(function (it, i) {
        var rot = ((i % 2 === 0 ? -1 : 1) * (1.8 + (i % 3) * 1.1)).toFixed(1);
        var tag = it.href ? 'a' : 'div';
        var hrefAttr = it.href ? ' href="' + escapeHtml(it.href) + '"' : '';
        return '<' + tag + ' class="polaroid-card" style="--p-rot:' + rot + 'deg;"' + hrefAttr + '>' +
          '<div class="polaroid-photo">' + motionMediaTag(it.src, it.title, it.isVideo) + '</div>' +
          '<div class="polaroid-cap">' + escapeHtml(it.title || ('Snapshot ' + (i + 1))) + '</div>' +
          '</' + tag + '>';
      }).join('') + '</div>';
    }
    if (tpl === 'brandboard') {
      return '<div class="brand-board-grid">' + items.map(function (it, i) {
        var mod = i % 3;
        var modeCls = mod === 0 ? 'is-dark' : (mod === 1 ? 'is-light' : 'is-amber');
        return '<div class="brand-board-tile ' + modeCls + '">' +
          '<div class="bb-media">' + motionMediaTag(it.src, it.title, it.isVideo) + '</div>' +
          '<div class="bb-meta"><small>' + (mod === 0 ? 'DARK CONTRAST' : (mod === 1 ? 'CLEAN LIGHT' : 'BRAND ACCENT')) + '</small><strong>' + escapeHtml(it.title || ('Logo ' + (i + 1))) + '</strong></div>' +
          '</div>';
      }).join('') + '</div>';
    }
    if (tpl === 'mockups') {
      return '<div class="mockup-stage-grid">' + items.map(function (it, i) {
        var styleCls = i % 3 === 0 ? 'is-card' : (i % 3 === 1 ? 'is-device' : 'is-poster');
        return '<div class="mockup-wrap"><div class="mockup-shell ' + styleCls + '">' +
          motionMediaTag(it.src, it.title, it.isVideo) +
          '</div><div class="mockup-cap">' + (i % 3 === 0 ? 'Card Mockup' : (i % 3 === 1 ? 'Mobile Mockup' : 'Print Poster')) + ' · ' + escapeHtml(it.title || ('Item ' + (i + 1))) + '</div></div>';
      }).join('') + '</div>';
    }
    if (tpl === 'split') {
      return '<div class="editorial-split-list">' + items.map(function (it, i) {
        return '<div class="editorial-split-row' + (i % 2 === 1 ? ' is-rev' : '') + '">' +
          '<div class="editorial-split-media">' + motionMediaTag(it.src, it.title, it.isVideo) + '</div>' +
          '<div class="editorial-split-copy"><small>' + String(i + 1).padStart(2, '0') + ' · ' + escapeHtml(it.cat || 'SHOWCASE') + '</small><h3>' + escapeHtml(it.title || ('Feature ' + (i + 1))) + '</h3><p>' + escapeHtml(it.note || 'Clean alternating editorial frame.') + '</p>' + (it.href ? '<a class="pill-btn primary small" href="' + escapeHtml(it.href) + '">view work →</a>' : '') + '</div>' +
          '</div>';
      }).join('') + '</div>';
    }
    return '';
  }

  function bindKineticControls(scope) {
    if (!scope) return;
    scope.querySelectorAll('.oracle-card').forEach(function (card) {
      card.onclick = function (e) { if (!e.target.closest('a')) card.classList.toggle('is-flipped'); };
    });
    scope.querySelectorAll('.shutter-card').forEach(function (card) {
      card.onclick = function (e) { if (!e.target.closest('a')) card.classList.toggle('is-open'); };
    });
    scope.querySelectorAll('[data-srk-root]').forEach(function (stage) {
      if (stage._srkTimer) clearInterval(stage._srkTimer);
      var slides = Array.prototype.slice.call(stage.querySelectorAll('.srk-slide'));
      var bar = stage.querySelector('[data-srk-bar]');
      var tog = stage.querySelector('[data-srk-toggle]');
      var cur = 0, playing = true, pct = 0;
      function show(i) {
        cur = (i + slides.length) % slides.length; pct = 0;
        slides.forEach(function (sl, idx) {
          sl.classList.toggle('active', idx === cur);
          var v = sl.querySelector('video');
          if (v) { if (idx === cur) v.play().catch(function () {}); else v.pause(); }
        });
      }
      var prev = stage.querySelector('[data-srk-prev]');
      var next = stage.querySelector('[data-srk-next]');
      if (prev) prev.onclick = function () { show(cur - 1); };
      if (next) next.onclick = function () { show(cur + 1); };
      if (tog) tog.onclick = function () { playing = !playing; tog.textContent = playing ? '❚❚' : '▶'; };
      stage._srkTimer = setInterval(function () {
        if (!document.body.contains(stage)) { clearInterval(stage._srkTimer); return; }
        if (!playing || slides.length < 2) return;
        pct += 4;
        if (bar) bar.style.width = Math.min(100, pct) + '%';
        if (pct >= 100) show(cur + 1);
      }, 180);
    });
    scope.querySelectorAll('[data-orbit-root]').forEach(function (stage) {
      var cards = Array.prototype.slice.call(stage.querySelectorAll('.orbit-item'));
      if (!cards.length) return;
      var cur = 0;
      function layout() {
        var n = cards.length;
        cards.forEach(function (c, i) {
          var ang = ((i - cur) / n) * Math.PI * 2;
          var x = Math.sin(ang) * (window.innerWidth < 680 ? 120 : 230);
          var z = Math.cos(ang) * 140 - 40;
          var scale = Math.max(0.62, 0.72 + (Math.cos(ang) + 1) * 0.16);
          c.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(Math.sin(ang * 2) * 14) + 'px,' + Math.round(z) + 'px) scale(' + scale.toFixed(2) + ')';
          c.style.zIndex = String(Math.round((Math.cos(ang) + 2) * 10));
          c.style.opacity = String(Math.max(0.35, 0.45 + (Math.cos(ang) + 1) * 0.28));
          c.classList.toggle('is-front', i === cur);
          var v = c.querySelector('video');
          if (v) { if (i === cur) v.play().catch(function () {}); else v.pause(); }
        });
      }
      cards.forEach(function (c, i) {
        c.onclick = function () {
          if (i === cur) { var h = c.getAttribute('data-orb-href'); if (h) window.location.href = h; }
          else { cur = i; layout(); }
        };
      });
      var prev = stage.querySelector('[data-orb-prev]');
      var next = stage.querySelector('[data-orb-next]');
      if (prev) prev.onclick = function () { cur = (cur - 1 + cards.length) % cards.length; layout(); };
      if (next) next.onclick = function () { cur = (cur + 1) % cards.length; layout(); };
      layout();
    });
  }

  function renderFanHtml(items, prefix) {
    if (!items.length) return '<p style="text-align:center;color:var(--muted);">no works match.</p>';
    var cards = items.map(function (it, i) {
      var media = motionMediaTag(it.src, it.title, it.isVideo);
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
        var media = motionMediaTag(it.src, it.title || '', it.isVideo, ' autoplay');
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

  var DEFAULT_SHOWCASE_SECTIONS = [
    { id: 'sec-vid', tag: 'VIDEO & REEL SHOWCASE', title: '3D Fan Video Stage', subtitle: 'Dedicated video & motion reel stage — supports 16:9, 9:16 Reels, 4:5, 1:1 & local device uploads.', source: 'videos', template: 'fan', theme: 'navy', enabled: true },
    { id: 'sec-img', tag: 'CREATIVE PHOTOS & POSTERS', title: 'Dual-Row Creative Marquee', subtitle: 'Dedicated showcase for graphics, posters, GIFs & brand creatives — hover to pause.', source: 'photos', template: 'marquee', theme: 'navy', enabled: true },
    { id: 'sec-grid', tag: 'CREATIVE ARCHIVE GRID', title: 'Graphic & Brand Projects', subtitle: 'Jitter-inspired 3:2 grid — every ratio preserved cleanly, click to open.', source: 'all', template: 'jitter', theme: 'cream', enabled: true }
  ];

  function getShowcaseSections(d) {
    var wp = (d && d.worksPage) || {};
    return Array.isArray(wp.sections) ? wp.sections : deepClone(DEFAULT_SHOWCASE_SECTIONS);
  }

  function renderSingleTemplateHtml(pool, allProjects, tpl, key) {
    var mode = tpl || 'jitter';
    if (mode === 'oracle' || mode === 'showreel' || mode === 'wipe' || mode === 'shutter' || mode === 'orbit' || mode === 'bento' || mode === 'filmstrip' || mode === 'polaroid' || mode === 'split' || mode === 'brandboard' || mode === 'mockups') {
      return renderKineticTemplateHtml(pool.map(function (p) {
        return { src: p.videoUrl || p.cover, isVideo: Boolean(p.videoUrl) || isVideoSource(p.cover), title: p.name, cat: p.category || ((p.tags || [])[0] || p.year || 'WORK'), note: p.summary || p.tagline || '', href: 'project.html?slug=' + encodeURIComponent(p.slug) };
      }), mode, key || mode, '');
    }
    if (mode === 'fan') {
      return renderFanHtml(pool.map(function (p) {
        return { src: p.videoUrl || p.cover, isVideo: Boolean(p.videoUrl) || isVideoSource(p.cover), title: p.name, cat: (p.aspectRatio ? p.aspectRatio + ' · ' : '') + (p.category || ((p.tags || [])[0] || p.year || 'WORK')), href: 'project.html?slug=' + encodeURIComponent(p.slug) };
      }), key || 'sec-fan');
    }
    if (mode === 'marquee') {
      return renderDualMarqueeHtml(pool.map(function (p) {
        return { src: p.videoUrl || p.cover, isVideo: Boolean(p.videoUrl) || isVideoSource(p.cover), title: p.name, href: 'project.html?slug=' + encodeURIComponent(p.slug) };
      }));
    }
    if (mode === 'jitter') {
      var jCards = pool.map(function (p) {
        var ratioCss = p.aspectRatio && p.aspectRatio !== 'auto' ? String(p.aspectRatio).replace(':', '/') : '3 / 2';
        var src = p.videoUrl || p.cover;
        var isVid = Boolean(p.videoUrl) || isVideoSource(p.cover);
        var media = isVid && !/youtube|vimeo/i.test(src)
          ? (src.indexOf('local-vid://') === 0
              ? '<video data-local-vid="' + escapeHtml(src.slice('local-vid://'.length)) + '" muted loop playsinline preload="metadata"></video>'
              : '<video src="' + escapeHtml(src) + '" muted loop playsinline preload="metadata"></video>')
          : '<img src="' + escapeHtml(p.cover) + '" alt="' + escapeHtml(p.name) + '" loading="lazy" />';
        return '<a class="hs-archive-card jitter-card" href="project.html?slug=' + encodeURIComponent(p.slug) + '">' +
          '<div class="hs-archive-media" style="aspect-ratio:' + escapeHtml(ratioCss) + ';">' + media + '</div>' +
          '<div class="hs-archive-body"><div><small>' + escapeHtml(p.category || (p.tags || []).slice(0, 2).join(' · ') || p.year || 'WORK') + (p.aspectRatio ? ' · ' + escapeHtml(p.aspectRatio) : '') + '</small><strong>' + escapeHtml(p.name) + '</strong></div><span class="hs-archive-arrow">↗</span></div>' +
          '</a>';
      }).join('');
      return '<div class="jitter-grid" style="max-width:100%;">' + (jCards || '<p style="text-align:center;color:var(--muted);">no works yet.</p>') + '</div>';
    }
    if (mode === 'masonry') {
      var mCards = pool.map(function (p) {
        var src = p.videoUrl || p.cover;
        var isVid = Boolean(p.videoUrl) || isVideoSource(p.cover);
        var media = isVid && !/youtube|vimeo/i.test(src)
          ? '<video src="' + escapeHtml(src) + '" muted loop autoplay playsinline preload="metadata"></video>'
          : '<img src="' + escapeHtml(p.cover) + '" alt="' + escapeHtml(p.name) + '" loading="lazy" />';
        return '<a class="masonry-card" href="project.html?slug=' + encodeURIComponent(p.slug) + '">' + media + '<div class="masonry-card__foot"><strong>' + escapeHtml(p.name) + '</strong><small>' + escapeHtml(p.category || p.year || '') + '</small></div></a>';
      }).join('');
      return '<div class="masonry-media-grid">' + (mCards || '<p style="text-align:center;color:var(--muted);">no works yet.</p>') + '</div>';
    }
    if (mode === 'folder-grid') {
      var folders = pool.map(function (p) {
        var idx = allProjects.indexOf(p);
        return '<div class="edit-host">' + chipBar('project', idx, false) +
          '<a class="work-folder-card" href="project.html?slug=' + encodeURIComponent(p.slug) + '">' +
          '  <div class="work-folder-stack"><div class="work-folder-peek"><img src="' + escapeHtml(p.cover) + '" alt="' + escapeHtml(p.name) + '" /></div><div class="work-folder-front"></div></div>' +
          '  <strong>' + escapeHtml(p.name) + '</strong>' +
          '  <small>' + escapeHtml((p.tags || []).slice(0, 2).join(' · ')) + (p.year ? ' · ' + escapeHtml(p.year) : '') + '</small>' +
          '</a></div>';
      }).join('');
      return '<div class="work-folder-grid">' + folders + '</div>';
    }
    if (mode === 'carousel') {
      var cEntries = pool.map(function (p) { return projectEntryHtml(p, allProjects.indexOf(p)); }).join('');
      return '<div class="work-carousel-shell"><div class="project-list layout-carousel" id="work-carousel-track">' + cEntries + '</div><div class="carousel-nav-row"><button type="button" class="carousel-arrow-btn" id="car-prev" aria-label="Previous work">‹</button><button type="button" class="carousel-arrow-btn" id="car-next" aria-label="Next work">›</button></div></div>';
    }
    return '<div class="project-list">' + pool.map(function (p) { return projectEntryHtml(p, allProjects.indexOf(p)); }).join('') + '</div>';
  }

  function renderWorksCollectionHtml(list, allProjects, layout) {
    var mode = layout || 'hybrid';
    if (mode === 'oracle' || mode === 'showreel' || mode === 'wipe' || mode === 'shutter' || mode === 'orbit' || mode === 'bento' || mode === 'filmstrip' || mode === 'polaroid' || mode === 'split' || mode === 'brandboard' || mode === 'mockups') {
      return renderKineticTemplateHtml(list.map(function (p) {
        return { src: p.videoUrl || p.cover, isVideo: Boolean(p.videoUrl) || isVideoSource(p.cover), title: p.name, cat: p.category || ((p.tags || [])[0] || p.year || 'WORK'), note: p.summary || p.tagline || '', href: 'project.html?slug=' + encodeURIComponent(p.slug) };
      }), mode, 'works-' + mode, 'Showreel');
    }
    if (mode === 'hybrid') {
      function isVideoProj(p) {
        if (p.showcaseGroup === 'videos') return true;
        if (p.showcaseGroup === 'photos' || p.showcaseGroup === 'archive') return false;
        var cat = String(p.category || '').toLowerCase();
        var tags = (p.tags || []).join(' ').toLowerCase();
        return Boolean(p.videoUrl) || isVideoSource(p.cover) || /video|reel|motion|edit/.test(cat) || /video|reel|motion/.test(tags);
      }
      function isPhotoProj(p) {
        if (p.showcaseGroup === 'photos') return true;
        if (p.showcaseGroup === 'videos' || p.showcaseGroup === 'archive') return false;
        return !isVideoProj(p);
      }
      var curD = loadData();
      // Continuous Alternating Curved Chapter Sheets (exact match to himal-portfolio reference screenshots!)
      if (currentPage() === 'work' && (!window.__dsActiveWorkCat || window.__dsActiveWorkCat === 'all')) {
        var chList = getChapterCategories(curD);
        var tocItems = (curD.contents && Array.isArray(curD.contents.items)) ? curD.contents.items : [];
        var chTpls = (curD.worksPage && curD.worksPage.chapterTemplates) || {};
        var chWords = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'];
        var chOpts = [['stage', 'Featured Stage (Tabs)'], ['reels', '4-Col Vertical Reels'], ['brandboard', 'Brand Identity Board'], ['mockups', '3D Mockup Stage'], ['fan', '3D Fan'], ['marquee', 'Dual Marquee'], ['bento', 'Bento Spotlight'], ['filmstrip', 'Filmstrip'], ['polaroid', 'Polaroid Deck'], ['split', 'Editorial Split'], ['oracle', 'Oracle Flip'], ['showreel', 'Showreel FX'], ['wipe', 'Vector Wipe'], ['shutter', 'Split Shutter'], ['orbit', 'Swirl Orbit'], ['jitter', 'Swiss Grid'], ['masonry', 'Masonry'], ['carousel', 'Carousel'], ['stack', 'Classic Stack']];
        function splitEditorialTitle(raw) {
          var s = String(raw || '').trim();
          var ampIdx = s.indexOf('&');
          if (ampIdx > 0) return '<strong>' + escapeHtml(s.slice(0, ampIdx).trim()) + '</strong> <em>' + escapeHtml(s.slice(ampIdx).trim()) + '</em>';
          var parts = s.split(/\s+/);
          if (parts.length >= 3) {
            var cut = Math.ceil(parts.length / 2);
            return '<strong>' + escapeHtml(parts.slice(0, cut).join(' ')) + '</strong> <em>' + escapeHtml(parts.slice(cut).join(' ')) + '</em>';
          }
          if (parts.length === 2) return '<strong>' + escapeHtml(parts[0]) + '</strong> <em>' + escapeHtml(parts[1]) + '</em>';
          return '<strong>' + escapeHtml(s) + '</strong>';
        }
        var sheetBlocks = chList.map(function (chName, ci) {
          var num = String(ci + 1).padStart(2, '0');
          var chWord = 'CHAPTER ' + (chWords[ci] || num);
          var tocMatch = tocItems.find(function (it) { return String(it.title || '').toLowerCase() === String(chName || '').toLowerCase(); }) || {};
          var chSub = tocMatch.summary || 'Curated works, videos, reels & brand visuals inside this chapter.';
          var chPool = list.filter(function (p) { return projectMatchesCategory(p, chName); });
          var defaultTpl = (ci % 2 === 1) ? 'stage' : (ci === 2 ? 'reels' : (ci === 0 ? 'fan' : 'bento'));
          var chTpl = chTpls[chName] || defaultTpl;
          var selHtml = chOpts.map(function (o) { return '<option value="' + o[0] + '"' + (chTpl === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
          var isNavy = (ci % 2 === 1);
          var bodyHtml = '';
          if (!chPool.length) {
            bodyHtml = '<div class="cs-empty-stage"><span>No works in <strong>' + escapeHtml(chName) + '</strong> yet — add your first project to fill this chapter.</span><button type="button" class="pill-btn primary small" data-ch-add="' + escapeHtml(chName) + '">+ add ' + escapeHtml(chName) + ' work</button></div>';
          } else if (chTpl === 'stage') {
            var activeP = chPool[0];
            var pills = chPool.map(function (pr, pi) {
              return '<button type="button" class="cs-stage-pill' + (pi === 0 ? ' active' : '') + '" data-stage-pick="' + ci + '" data-stage-idx="' + pi + '">' + escapeHtml(pr.name) + '</button>';
            }).join('');
            var frames = chPool.map(function (pr, pi) {
              var src = pr.videoUrl || pr.cover;
              var isVid = Boolean(pr.videoUrl) || isVideoSource(pr.cover);
              return '<a class="cs-stage-slide' + (pi === 0 ? ' active' : '') + '" href="project.html?slug=' + encodeURIComponent(pr.slug) + '" data-stage-slide="' + ci + '-' + pi + '" data-stage-title="' + escapeHtml(pr.tagline || pr.name) + '" data-stage-cat="' + escapeHtml(pr.category || chName) + '">' +
                (isVid ? motionMediaTag(src, pr.name, true, ' controls') : '<img src="' + escapeHtml(pr.cover) + '" alt="' + escapeHtml(pr.name) + '" loading="lazy" />') +
                '</a>';
            }).join('');
            bodyHtml = '<div class="cs-nested-stage" data-stage-root="' + ci + '">' +
              '  <div class="cs-stage-topbar">' +
              '    <div class="cs-stage-label"><i class="cs-stage-dot"></i><span data-stage-cat-lbl>' + escapeHtml(activeP.category || chName) + '</span><b>·</b><strong data-stage-title-lbl>' + escapeHtml(activeP.tagline || activeP.name) + '</strong></div>' +
              '    <div class="cs-stage-pills">' + pills + '</div>' +
              '  </div>' +
              '  <div class="cs-stage-frame">' + frames + '</div>' +
              '</div>';
          } else if (chTpl === 'reels') {
            bodyHtml = '<div class="cs-reels-grid">' + chPool.map(function (pr) {
              var src = pr.videoUrl || pr.cover;
              var isVid = Boolean(pr.videoUrl) || isVideoSource(pr.cover);
              return '<a class="cs-reel-card" href="project.html?slug=' + encodeURIComponent(pr.slug) + '">' +
                (isVid ? motionMediaTag(src, pr.name, true) : '<img src="' + escapeHtml(pr.cover) + '" alt="' + escapeHtml(pr.name) + '" loading="lazy" />') +
                '<span class="cs-reel-dur">' + escapeHtml(pr.duration || pr.year || 'REEL') + '</span>' +
                '<span class="cs-reel-play" aria-hidden="true">▶</span>' +
                '<div class="cs-reel-cap"><strong>' + escapeHtml(pr.name) + '</strong></div>' +
                '</a>';
            }).join('') + '</div>';
          } else {
            bodyHtml = renderSingleTemplateHtml(chPool, allProjects, chTpl, 'ch-' + ci);
          }
          var winSlug = num + '-' + String(chName || 'chapter').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.app';
          return '<section class="cs-chapter-sheet cs-mac-win ' + (isNavy ? 'is-navy' : 'is-cream') + '" id="ch-sheet-' + num + '">' +
            '  <div class="cs-mac-titlebar">' +
            '    <div class="traffic-lights"><span class="tl-red"></span><span class="tl-yellow"></span><span class="tl-green"></span></div>' +
            '    <a class="cs-mac-filename" href="work.html?tag=' + encodeURIComponent(chName) + '">' + escapeHtml(winSlug) + '</a>' +
            '    <div class="cs-sheet-tools">' +
            '      <select data-ch-tpl="' + escapeHtml(chName) + '" title="Switch chapter template">' + selHtml + '</select>' +
            '      <button type="button" class="ch-add-btn" data-ch-add="' + escapeHtml(chName) + '">+ add work</button>' +
            '    </div>' +
            '  </div>' +
            '  <div class="cs-sheet-inner">' +
            '    <div class="cs-sheet-head">' +
            '      <div class="cs-head-left">' +
            '        <div class="cs-kicker"><span class="cs-num">' + num + '</span><span class="cs-pill">' + chWord + '</span></div>' +
            '        <h2 class="cs-title">' + splitEditorialTitle(chName) + '</h2>' +
            '      </div>' +
            '      <p class="cs-sub">' + escapeHtml(chSub) + '</p>' +
            '    </div>' +
            '    <div class="cs-sheet-content">' + bodyHtml + '</div>' +
            '  </div>' +
            '</section>';
        }).join('');
        return '<div class="cs-chapters-flow">' + sheetBlocks + '</div>';
      }
      var sections = getShowcaseSections(curD);
      var visibleIdx = 0;
      var blocks = sections.map(function (sec, si) {
        if (sec.enabled === false) return '';
        visibleIdx++;
        var num = String(visibleIdx).padStart(2, '0');
        var vList = list.filter(isVideoProj);
        var pList = list.filter(isPhotoProj);
        var pool = sec.source === 'videos' ? vList
          : sec.source === 'photos' ? pList
          : list;
        var isMarq = sec.template === 'marquee';
        var isNavy = sec.theme !== 'cream';
        var tplOpts = [['marquee', 'Dual Marquee'], ['fan', '3D Fan'], ['bento', 'Bento Spotlight'], ['filmstrip', 'Filmstrip'], ['polaroid', 'Polaroid Deck'], ['split', 'Editorial Split'], ['oracle', 'Oracle Flip'], ['showreel', 'Showreel FX'], ['wipe', 'Vector Wipe'], ['shutter', 'Split Shutter'], ['orbit', 'Swirl Orbit'], ['jitter', 'Jitter Grid'], ['masonry', 'Masonry'], ['carousel', 'Carousel'], ['folder-grid', 'macOS Folders'], ['stack', 'Classic Stack']]
          .map(function (o) { return '<option value="' + o[0] + '"' + (sec.template === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
        var srcOpts = [['videos', 'Videos & Reels'], ['photos', 'Photos & Posters'], ['all', 'All Projects']]
          .map(function (o) { return '<option value="' + o[0] + '"' + (sec.source === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
        var thOpts = [['navy', 'Navy Card'], ['cream', 'Clean Light']]
          .map(function (o) { return '<option value="' + o[0] + '"' + ((sec.theme || 'navy') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
        var liveBar = '<div class="hs-live-bar" data-sec-idx="' + si + '">' +
          '<select data-sec-tpl="' + si + '" title="Change template">' + tplOpts + '</select>' +
          '<select data-sec-src="' + si + '" title="Change content source">' + srcOpts + '</select>' +
          '<select data-sec-thm="' + si + '" title="Card theme">' + thOpts + '</select>' +
          '<button type="button" data-sec-act="up" data-sec-idx="' + si + '" title="Move up">↑</button>' +
          '<button type="button" data-sec-act="down" data-sec-idx="' + si + '" title="Move down">↓</button>' +
          '<button type="button" data-sec-act="rename" data-sec-idx="' + si + '" title="Edit title/subtitle">✎ title</button>' +
          '<button type="button" class="hs-del-btn" data-sec-act="del" data-sec-idx="' + si + '" title="Remove section">× remove</button>' +
          '</div>';
        return '<section class="' + (isNavy ? 'hs-navy-stage' : 'hs-cream-stage') + '"' + (isMarq ? ' style="padding-left:0;padding-right:0;overflow:hidden;"' : '') + '>' +
          '<div style="' + (isMarq ? 'padding:0 26px;' : '') + '">' + liveBar +
          '<div class="hs-section-head"><div><div class="hs-ch-tag"><b>' + num + '</b> ' + escapeHtml(sec.tag || 'SHOWCASE') + '</div><h2 class="hs-title">' + escapeHtml(sec.title || 'Showcase Section') + '</h2></div><p class="hs-sub">' + escapeHtml(sec.subtitle || '') + '</p></div></div>' +
          renderSingleTemplateHtml(pool, allProjects, sec.template, 'sec-' + si) +
        '</section>';
      }).join('');
      return '<div class="hybrid-showcase-stack">' + blocks +
        '<div class="hs-add-sec-wrap"><button type="button" class="add-pill" id="hs-add-section-btn">+ add showcase section</button></div>' +
      '</div>';
    }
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
      buildBgWorksMotion(data, 'cover') +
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
      '        <span class="nle-lut-btn active" style="cursor:default;">Standard</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="nle-tracks" id="nle-tracks">' +
      '      <div class="nle-playhead" id="nle-playhead"></div>' +
      '      <div class="nle-ruler"><span style="color:#9999ff;font-weight:800;">Pr · SEQ</span><div class="nle-ruler-ticks"><span>00:00</span><span>00:03</span><span>00:06</span><span>00:09</span><span>00:12</span><span>00:15</span></div></div>' +
      '      <div class="nle-track nle-track-pr"><span class="nle-track-lbl-pr">FX <em>👁</em></span><div class="nle-track-lane"><span class="nle-clip fx" style="width:28%;margin-left:18%;">Motion Speed Ramp</span><span class="nle-clip fx" style="width:26%;margin-left:12%;">AI Enhance · Runway</span></div></div>' +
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
    bindFanControls(root);
    bindDualMarqueeControls(root);
    bindShowcaseLiveControls(root, function () { rerenderCurrentPage(); });
    bindShowreelControls(root);
    bind3dTilt(root);
    initEditorHero(root);
    bindInteractiveControls(root);
    hydrateLocalMedia(root);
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

    hero.setAttribute('data-lut', 'default');
    if (resEl) resEl.textContent = '1920×1080 · STANDARD';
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
      '  <div class="field"><label>showreel video url (youtube, vimeo, .mp4) OR upload from device</label><div style="display:flex;gap:6px;align-items:center;"><input id="sr-url" value="' + escapeHtml(sr.videoUrl || '') + '" placeholder="https://www.youtube.com/watch?v=... or device video" style="flex:1;" /><button type="button" class="pill-btn secondary small" id="sr-local-vid">↑ device</button></div></div>' +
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
    var srLocalVid = document.getElementById('sr-local-vid');
    if (srLocalVid) srLocalVid.onclick = function () {
      var vp = document.createElement('input');
      vp.type = 'file'; vp.accept = 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v';
      vp.onchange = async function () {
        var vf = vp.files && vp.files[0]; if (!vf) return;
        srLocalVid.disabled = true; srLocalVid.textContent = '...';
        try {
          var rec = await saveLocalVideo(vf);
          document.getElementById('sr-url').value = 'local-vid://' + rec.id;
          var sf = document.getElementById('sr-file'); if (sf) sf.value = vf.name;
          showToast('showreel attached from device (' + vf.name + ') ✓');
        } catch (err) {
          showToast('Video error: ' + (err && err.message || 'try MP4/WebM/MOV'));
        } finally { srLocalVid.disabled = false; srLocalVid.textContent = '↑ device'; }
      };
      vp.click();
    };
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

  function downloadAboutAsCv(d) {
    var s = (d && d.site) || {};
    var a = (d && d.about) || {};
    var brand = stripHtmlToText(s.brand || 'HIMAL OAD');
    var role = stripHtmlToText(s.subRole || s.role || 'Video Editor & Graphic Designer');
    var email = s.email || '';
    var loc = s.location || '';
    var expHtml = (a.experience || []).map(function (ex) {
      return '<div class="cv-item"><div class="cv-row"><strong>' + escapeHtml(ex.role || '') + '</strong><span>' + escapeHtml(ex.period || '') + '</span></div><div class="cv-place">' + escapeHtml(ex.place || '') + '</div>' + (ex.note ? '<p>' + escapeHtml(ex.note) + '</p>' : '') + '</div>';
    }).join('');
    var eduHtml = (a.education || []).map(function (ed) {
      return '<div class="cv-item"><div class="cv-row"><strong>' + escapeHtml(ed.role || '') + '</strong><span>' + escapeHtml(ed.period || '') + '</span></div><div class="cv-place">' + escapeHtml(ed.place || '') + '</div>' + (ed.note ? '<p>' + escapeHtml(ed.note) + '</p>' : '') + '</div>';
    }).join('');
    var parasHtml = (a.paragraphs || []).map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; }).join('');
    var skillsHtml = (a.skills || []).map(function (sk) { return '<span class="cv-chip">' + escapeHtml(sk) + '</span>'; }).join('');
    var langsHtml = ['Hindi', 'English', 'Marathi', 'Gujarati'].map(function (l) { return '<span class="cv-chip">' + l + '</span>'; }).join('');
    var photoTag = a.photo ? '<img class="cv-photo" src="' + escapeHtml(a.photo) + '" alt="' + escapeHtml(brand) + '" />' : '';
    var cvDoc = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + escapeHtml(brand) + ' — CV</title>' +
      '<style>' +
      '*{box-sizing:border-box}body{margin:0;background:#eef1f5;font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f2138;padding:24px}' +
      '.cv-sheet{max-width:794px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 18px 44px rgba(15,33,56,.12)}' +
      '.cv-head{display:flex;align-items:center;justify-content:space-between;gap:20px;background:#0f2138;color:#fff;padding:28px 34px;border-bottom:5px solid #f2ac28}' +
      '.cv-head h1{margin:0 0 4px;font-size:28px;letter-spacing:-.02em}.cv-role{color:#f2ac28;font-weight:700;font-size:13px;letter-spacing:.08em;text-transform:uppercase}' +
      '.cv-meta{margin-top:10px;font-size:12.5px;color:#dbeafe;display:flex;flex-wrap:wrap;gap:14px}' +
      '.cv-photo{width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid #f2ac28;flex-shrink:0}' +
      '.cv-body{padding:26px 34px 32px}.cv-sec{margin-bottom:20px}' +
      '.cv-sec h2{margin:0 0 10px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#0f2138;border-bottom:2px solid #f2ac28;padding-bottom:4px;display:inline-block}' +
      '.cv-sec p{margin:0 0 8px;font-size:13px;line-height:1.58;color:#334155}' +
      '.cv-item{margin-bottom:12px}.cv-row{display:flex;justify-content:space-between;gap:12px;font-size:13.5px}.cv-row span{color:#b45309;font-weight:700;font-size:12px;white-space:nowrap}' +
      '.cv-place{font-size:12.5px;color:#516072;font-weight:600;margin:2px 0 4px}' +
      '.cv-chips{display:flex;flex-wrap:wrap;gap:6px}.cv-chip{padding:4px 10px;border-radius:999px;background:#f6f5f1;border:1px solid rgba(15,33,56,.14);font-size:11.5px;font-weight:600;color:#0f2138}' +
      '.cv-toolbar{max-width:794px;margin:0 auto 12px;display:flex;justify-content:flex-end;gap:8px}' +
      '.cv-btn{padding:8px 16px;border-radius:999px;border:0;background:#0f2138;color:#fff;font-weight:700;font-size:13px;cursor:pointer}' +
      '.cv-btn.amber{background:#f2ac28;color:#0f2138}' +
      '@media print{body{background:#fff;padding:0}.cv-toolbar{display:none}.cv-sheet{box-shadow:none;border-radius:0}}' +
      '</style></head><body>' +
      '<div class="cv-toolbar"><button class="cv-btn amber" onclick="window.print()">↓ Save as PDF / Print</button></div>' +
      '<article class="cv-sheet">' +
      '<header class="cv-head"><div><h1>' + escapeHtml(brand) + '</h1><div class="cv-role">' + escapeHtml(role) + '</div><div class="cv-meta">' + (email ? '<span>✉ ' + escapeHtml(email) + '</span>' : '') + (loc ? '<span>📍 ' + escapeHtml(loc) + '</span>' : '') + '</div></div>' + photoTag + '</header>' +
      '<div class="cv-body">' +
      (parasHtml ? '<section class="cv-sec"><h2>Profile</h2>' + parasHtml + '</section>' : '') +
      (expHtml ? '<section class="cv-sec"><h2>Work Experience</h2>' + expHtml + '</section>' : '') +
      (eduHtml ? '<section class="cv-sec"><h2>Education &amp; Certifications</h2>' + eduHtml + '</section>' : '') +
      (skillsHtml ? '<section class="cv-sec"><h2>Skills &amp; Tools</h2><div class="cv-chips">' + skillsHtml + '</div></section>' : '') +
      '<section class="cv-sec"><h2>Languages</h2><div class="cv-chips">' + langsHtml + '</div></section>' +
      '</div></article></body></html>';
    var w = window.open('', '_blank', 'width=900,height=780');
    if (w && w.document) {
      w.document.open(); w.document.write(cvDoc); w.document.close();
      w.focus();
      setTimeout(function () { try { w.print(); } catch (e) {} }, 450);
      showToast('CV ready — choose "Save as PDF" ✓');
    } else {
      triggerDownload(cvDoc, (brand.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'portfolio') + '-cv.html', 'text/html');
      showToast('CV downloaded as HTML (open & print to PDF) ✓');
    }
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

    root.innerHTML =
      '<section style="position:relative;overflow:hidden;">' + buildBgWorksMotion(data, 'about') +
      '<div class="container" style="padding-bottom:48px;position:relative;z-index:2;">' +
      '  <div class="page-header about-head-with-cv"><div class="about-cv-corner"><button type="button" class="pill-btn primary small" id="about-download-cv">↓ Download CV</button></div><span class="speech-pill eyebrow" data-edit="about.badge">' + escapeHtml(a.badge || 'about me') + '</span><h1 data-edit="about.pageTitle">' + escapeHtml(a.pageTitle || 'a little bit about me') + '</h1></div>' +
      '  <div class="about-grid" style="margin-bottom:68px;">' +
      '    <div class="mac-window portrait-card">' + windowBar(a.photoFilename || 'himal-oad.jpg') + '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(a.photo) + '" alt="portrait" data-edit-img="about.photo" /></div></div>' +
      '    <div class="about-copy">' +
      '      <h2 data-edit="about.heading">' + escapeHtml(a.heading) + '</h2>' +
             paragraphs +
      '      <div class="edit-add-row" style="margin:8px 0 14px;padding:8px;"><button type="button" class="add-pill" data-quick="add-para">+ paragraph</button></div>' +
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
      '</div></section>' + customBlocksSectionHtml(data) + contactCtaHtml(data, false);
    var dlCvBtn = document.getElementById('about-download-cv');
    if (dlCvBtn) dlCvBtn.addEventListener('click', function () {
      if (a.customCvUrl) {
        var link = document.createElement('a');
        link.href = a.customCvUrl;
        link.download = a.customCvName || 'Himal-Oad-CV.pdf';
        if (/^https?:/i.test(a.customCvUrl) && a.customCvUrl.indexOf(window.location.origin) !== 0) {
          link.target = '_blank';
          link.rel = 'noopener';
        }
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast('Downloading ' + (a.customCvName || 'CV PDF') + ' ✓');
        return;
      }
      showToast('No CV PDF uploaded yet — upload yours in Master Studio → About Me.');
    });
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
    root.innerHTML = '<section style="position:relative;overflow:hidden;">' + buildBgWorksMotion(data, 'contents') + '<div class="container" style="padding-bottom:64px;position:relative;z-index:2;"><div class="page-header"><span class="speech-pill eyebrow" data-edit="contents.pageBadge">' + escapeHtml(toc.pageBadge || 'index · navigation') + '</span><h1 data-edit="contents.heading">' + escapeHtml(toc.heading) + '</h1><p data-edit="contents.intro">' + escapeHtml(toc.intro) + '</p></div>' + contentsFinderHtml(data) + '<div class="gallery-grid" style="margin-top:44px;max-width:820px;">' + chapterCards + '</div><div style="text-align:center;margin-top:42px;"><a class="pill-btn primary small" href="work.html">next: browse works →</a></div></div></section>' + customBlocksSectionHtml(data) + contactCtaHtml(data, false);
    bindInteractiveControls(root);
  }

  function projectMatchesCategory(p, cat) {
    if (!cat || cat === 'all') return true;
    var cl = String(cat).toLowerCase().trim();
    var pCat = String(p.category || '').toLowerCase().trim();
    if (pCat && (pCat === cl || pCat.indexOf(cl) !== -1 || cl.indexOf(pCat) !== -1)) return true;
    return (p.tags || []).some(function (t) {
      var tl = String(t || '').toLowerCase().trim();
      return tl === cl;
    });
  }

  function bindShowcaseLiveControls(scope, onRefresh) {
    function ensureSecs(d) {
      d.worksPage = d.worksPage || {};
      if (!Array.isArray(d.worksPage.sections)) d.worksPage.sections = deepClone(DEFAULT_SHOWCASE_SECTIONS);
      return d.worksPage.sections;
    }
    scope.querySelectorAll('[data-sec-tpl]').forEach(function (sel) {
      sel.onchange = function () {
        var si = Number(sel.getAttribute('data-sec-tpl'));
        var d = loadData(), arr = ensureSecs(d);
        if (arr[si]) { arr[si].template = sel.value; saveData(d); showToast('template updated ✓'); if (onRefresh) onRefresh(); }
      };
    });
    scope.querySelectorAll('[data-sec-src]').forEach(function (sel) {
      sel.onchange = function () {
        var si = Number(sel.getAttribute('data-sec-src'));
        var d = loadData(), arr = ensureSecs(d);
        if (arr[si]) { arr[si].source = sel.value; saveData(d); showToast('source updated ✓'); if (onRefresh) onRefresh(); }
      };
    });
    scope.querySelectorAll('[data-sec-thm]').forEach(function (sel) {
      sel.onchange = function () {
        var si = Number(sel.getAttribute('data-sec-thm'));
        var d = loadData(), arr = ensureSecs(d);
        if (arr[si]) { arr[si].theme = sel.value; saveData(d); if (onRefresh) onRefresh(); }
      };
    });
    scope.querySelectorAll('[data-sec-act]').forEach(function (btn) {
      btn.onclick = function () {
        var act = btn.getAttribute('data-sec-act');
        var si = Number(btn.getAttribute('data-sec-idx'));
        var d = loadData(), arr = ensureSecs(d);
        if (!arr[si]) return;
        if (act === 'del') {
          if (!confirm('Remove section "' + (arr[si].title || 'Section') + '"?')) return;
          arr.splice(si, 1); saveData(d); showToast('section removed'); if (onRefresh) onRefresh();
        } else if (act === 'up' && si > 0) {
          var t1 = arr[si - 1]; arr[si - 1] = arr[si]; arr[si] = t1; saveData(d); if (onRefresh) onRefresh();
        } else if (act === 'down' && si < arr.length - 1) {
          var t2 = arr[si + 1]; arr[si + 1] = arr[si]; arr[si] = t2; saveData(d); if (onRefresh) onRefresh();
        } else if (act === 'rename') {
          var nt = prompt('Section title:', arr[si].title || '');
          if (nt === null) return;
          var ntag = prompt('Small badge tag:', arr[si].tag || '');
          var nsub = prompt('Short subtitle:', arr[si].subtitle || '');
          arr[si].title = nt.trim() || arr[si].title;
          if (ntag !== null) arr[si].tag = ntag.trim();
          if (nsub !== null) arr[si].subtitle = nsub.trim();
          saveData(d); showToast('section updated ✓'); if (onRefresh) onRefresh();
        }
      };
    });
    var addBtn = scope.querySelector('#hs-add-section-btn');
    if (addBtn) {
      addBtn.onclick = function () {
        var d = loadData(), arr = ensureSecs(d);
        var title = prompt('New showcase section title (e.g. Reels, Brand Identity, Jitter Gallery):', 'Featured Showcase');
        if (!title) return;
        arr.push({ id: 'sec-' + Date.now(), tag: 'CUSTOM SHOWCASE', title: title.trim(), subtitle: 'Edit template, source & theme directly above in live edit mode.', source: 'all', template: 'jitter', theme: 'navy', enabled: true });
        saveData(d); showToast('new section added ✓'); if (onRefresh) onRefresh();
      };
    }
  }

  function renderWork(data) {
    var root = document.getElementById('page-root');
    var defaultCats = ['AI Product Videos', 'Motion Graphics & Animation', 'UGC & AI Video Content', 'Social Media Creatives & Posters', 'Advertising & Marketing Creatives', 'Brand Aesthetics & Visual Identity', 'Logo Design'];
    function getCategories(d) {
      return getChapterCategories(d);
    }
    var allCats = getCategories(data);
    function drawList(activeCat) {
      window.__dsActiveWorkCat = activeCat || 'all';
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
      var workLayout = activeCat && activeCat !== 'all'
        ? ((curData.site.theme && curData.site.theme.workLayout && curData.site.theme.workLayout !== 'hybrid') ? curData.site.theme.workLayout : 'jitter')
        : ((curData.site.theme && curData.site.theme.workLayout) || 'hybrid');
      var listHtml = '';
      if (activeCat && activeCat !== 'all') {
        var catSlug = String(activeCat).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.app';
        var catIdx = Math.max(0, allCats.indexOf(activeCat));
        var catNum = String(catIdx + 1).padStart(2, '0');
        var isCatNavy = (catIdx % 2 === 1);
        var innerCat = filtered.length
          ? renderWorksCollectionHtml(filtered, projects, workLayout)
          : '<div class="cs-empty-stage"><span>No works in <strong>' + escapeHtml(activeCat) + '</strong> yet — add your first project directly into this chapter.</span><button type="button" class="pill-btn primary small" id="work-empty-add">+ add ' + escapeHtml(activeCat) + ' work</button></div>';
        listHtml = '<div class="cs-chapters-flow"><section class="cs-chapter-sheet cs-mac-win ' + (isCatNavy ? 'is-navy' : 'is-cream') + '" style="position:relative;top:auto;margin-top:6px;">' +
          '<div class="cs-mac-titlebar"><div class="traffic-lights"><span class="tl-red"></span><span class="tl-yellow"></span><span class="tl-green"></span></div><span class="cs-mac-filename">' + catNum + '-' + escapeHtml(catSlug) + '</span><div class="cs-sheet-tools"><button type="button" class="ch-add-btn" id="work-cat-add-top">+ add work</button></div></div>' +
          '<div class="cs-sheet-inner"><div class="cs-sheet-head"><div class="cs-head-left"><div class="cs-kicker"><span class="cs-num">' + catNum + '</span><span class="cs-pill">CHAPTER ' + catNum + '</span></div><h2 class="cs-title"><strong>' + escapeHtml(activeCat) + '</strong></h2></div><p class="cs-sub">Filtered macOS chapter window — only works inside this category appear here.</p></div>' +
          '<div class="cs-sheet-content">' + innerCat + '</div></div></section></div>';
      } else {
        listHtml = filtered.length
          ? renderWorksCollectionHtml(filtered, projects, workLayout)
          : '<div class="cs-empty-stage"><span>No works yet.</span><button type="button" class="pill-btn primary small" id="work-empty-add">+ add work</button></div>';
      }
      var wp = curData.worksPage || {};
      root.innerHTML = '<section style="position:relative;overflow:visible;">' + buildBgWorksMotion(curData, 'work') + '<div class="container" style="padding-bottom:84px;position:relative;z-index:2;max-width:1280px;"><div class="page-header"><span class="speech-pill eyebrow" data-edit="worksPage.pageBadge">' + escapeHtml(activeCat && activeCat !== 'all' ? ('chapter · ' + activeCat) : (wp.pageBadge || ('archive · ' + projects.length + ' works'))) + '</span><h1 data-edit="worksPage.heading">' + escapeHtml(activeCat && activeCat !== 'all' ? activeCat : (wp.heading || 'selected works')) + '</h1><p data-edit="worksPage.pageSubtitle">' + escapeHtml(wp.pageSubtitle || 'browse videos, reels, creatives, PDF decks & case studies by chapter.') + '</p></div><div class="filter-bar">' + filterHtml + '</div><div class="edit-add-row" style="max-width:780px;margin-bottom:28px;"><button type="button" class="add-pill" id="work-add-ctx">+ add new work</button><button type="button" class="add-pill" data-quick="add-video-work">+ add video work</button></div>' + listHtml + '</div></section>' + customBlocksSectionHtml(curData) + contactCtaHtml(curData, false);
      var catAddTop = document.getElementById('work-cat-add-top');
      if (catAddTop) catAddTop.onclick = function () { quickAddWork(activeCat); };
      var emptyAdd = document.getElementById('work-empty-add');
      if (emptyAdd) emptyAdd.onclick = function () { quickAddWork(activeCat); };
      var ctxAdd = document.getElementById('work-add-ctx');
      if (ctxAdd) ctxAdd.onclick = function () { quickAddWork(activeCat); };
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
      bindKineticControls(root);
      bindCarouselControls(root);
      bindFanControls(root);
      bindDualMarqueeControls(root);
      bindShowcaseLiveControls(root, function () { drawList(activeCat); });
      root.querySelectorAll('[data-stage-pick]').forEach(function (pill) {
        pill.onclick = function () {
          var ci = pill.getAttribute('data-stage-pick');
          var pi = pill.getAttribute('data-stage-idx');
          var stg = root.querySelector('[data-stage-root="' + ci + '"]');
          if (!stg) return;
          stg.querySelectorAll('.cs-stage-pill').forEach(function (x) { x.classList.toggle('active', x === pill); });
          stg.querySelectorAll('.cs-stage-slide').forEach(function (sl) {
            var match = sl.getAttribute('data-stage-slide') === (ci + '-' + pi);
            sl.classList.toggle('active', match);
            if (match) {
              var cl = stg.querySelector('[data-stage-cat-lbl]');
              var tl = stg.querySelector('[data-stage-title-lbl]');
              if (cl) cl.textContent = sl.getAttribute('data-stage-cat') || '';
              if (tl) tl.textContent = sl.getAttribute('data-stage-title') || '';
            }
          });
        };
      });
      root.querySelectorAll('[data-ch-tpl]').forEach(function (sel) {
        sel.onchange = function () {
          var ch = sel.getAttribute('data-ch-tpl'), d = loadData();
          d.worksPage = d.worksPage || {};
          d.worksPage.chapterTemplates = d.worksPage.chapterTemplates || {};
          d.worksPage.chapterTemplates[ch] = sel.value;
          saveData(d); drawList(activeCat); showToast('folder "' + ch + '" → ' + sel.value + ' ✓');
        };
      });
      root.querySelectorAll('[data-ch-add]').forEach(function (btn) {
        btn.onclick = function () { quickAddWork(btn.getAttribute('data-ch-add')); };
      });
      bindInteractiveControls(root);
      applyInlineEditAttributes();
      hydrateLocalMedia(root);
    }
    var urlTag = (new URLSearchParams(window.location.search).get('tag') || '').toLowerCase().trim();
    var initialTag = window.__dsActiveWorkCat && (window.__dsActiveWorkCat === 'all' || allCats.indexOf(window.__dsActiveWorkCat) !== -1) ? window.__dsActiveWorkCat : 'all';
    if (urlTag && !window.__dsActiveWorkCat) {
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
      var vRatio = (typeof v === 'object' && v && v.ratio) ? v.ratio : (project.aspectRatio || '16:9');
      var vNote = (typeof v === 'object' && v && v.note) ? v.note : '';
      return '<div class="edit-host" style="margin-top:24px;"><div class="edit-chip-bar"><button type="button" class="chip-btn" data-vact="edit" data-vidx="' + vIdx + '" title="Edit video URL, ratio & note">✎</button><button type="button" class="chip-btn del" data-vact="del" data-vidx="' + vIdx + '" title="Remove video">×</button></div><div class="mac-window">' + windowBar(vTitle + ' · ' + vRatio) + renderUniversalMediaHtml(vUrl, vTitle, '', vRatio) + (vNote ? '<div class="video-note-box"><strong>Why &amp; what I made:</strong> ' + escapeHtml(vNote) + '</div>' : '') + '</div></div>';
    }).join('');
    var pdfHtml = project.pdfUrl
      ? '<div style="max-width:920px;margin:28px auto 0;"><div class="mac-window">' + windowBar((project.name || 'project') + '.pdf') + renderPdfViewerHtml(project.pdfUrl, project.name + '.pdf') + '</div></div>'
      : '';
    var behanceRichHtml = (project.behanceUrl || project.embedCode)
      ? (extractBehanceEmbedUrl(project.embedCode || project.behanceUrl || '') || (project.behanceUrl && isBehanceUrl(project.behanceUrl))
          ? renderBehancePreviewHtml(project.behanceUrl || '', project.cover, project.name + ' — Behance Preview', project.summary, project.embedCode || '')
          : (extractSafeIframeSrc(project.embedCode || '')
              ? '<div class="mac-window behance-preview-window">' + windowBar('embed-preview — ' + (project.name || 'project')) + '<div class="behance-iframe-wrap"><iframe src="' + escapeHtml(extractSafeIframeSrc(project.embedCode)) + '" scrolling="yes" allowfullscreen frameborder="0" title="' + escapeHtml(project.name || 'Embed') + '"></iframe></div></div>'
              : ''))
      : '';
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
    var mediaPool = (project.gallery || []).slice();
    (project.videos || []).forEach(function (v) {
      var vu = typeof v === 'string' ? v : (v && v.url);
      if (vu && mediaPool.indexOf(vu) === -1) mediaPool.push(vu);
    });
    if (!mediaPool.length && (project.videoUrl || project.cover)) mediaPool.push(project.videoUrl || project.cover);
    var galleryWrapHtml = '';
    if (pTpl === 'oracle' || pTpl === 'showreel' || pTpl === 'wipe' || pTpl === 'shutter' || pTpl === 'orbit' || pTpl === 'bento' || pTpl === 'filmstrip' || pTpl === 'polaroid' || pTpl === 'split' || pTpl === 'brandboard' || pTpl === 'mockups') {
      galleryWrapHtml = '<div style="max-width:980px;margin:28px auto 0;">' + renderKineticTemplateHtml(mediaPool.map(function (m, gi) {
        return { src: m, isVideo: isVideoSource(m), title: (project.name || 'Frame') + ' · ' + (gi + 1), cat: project.category || 'FRAME', note: (project.story && project.story.made) || project.summary || '' };
      }), pTpl, 'proj-' + idx, project.name) + '</div>';
    } else if (pTpl === 'fan') {
      galleryWrapHtml = renderFanHtml(mediaPool.map(function (m, gi) {
        return { src: m, isVideo: isVideoSource(m), title: 'Frame ' + (gi + 1), cat: project.name };
      }), 'proj-' + idx);
    } else if (pTpl === 'marquee') {
      galleryWrapHtml = renderDualMarqueeHtml(mediaPool.map(function (m, gi) {
        return { src: m, isVideo: isVideoSource(m), title: 'Slide ' + (gi + 1) };
      }));
    } else if (pTpl === 'jitter') {
      galleryWrapHtml = '<div class="jitter-grid" style="max-width:980px;margin:28px auto 0;">' + mediaPool.map(function (m, gi) {
        return '<div class="jitter-card"><div class="jitter-mat" style="aspect-ratio:3/2;">' + renderUniversalMediaHtml(m, 'frame ' + (gi + 1), '') + '</div><div class="jitter-meta"><strong>Frame ' + (gi + 1) + '</strong><span>' + escapeHtml(project.name) + '</span></div></div>';
      }).join('') + '</div>';
    } else if (pTpl === 'masonry') {
      galleryWrapHtml = '<div class="masonry-media-grid" style="max-width:980px;margin:28px auto 0;">' + mediaPool.map(function (m, gi) {
        return '<div class="masonry-card">' + renderUniversalMediaHtml(m, 'media ' + (gi + 1), '') + '</div>';
      }).join('') + '</div>';
    } else if (pTpl === 'carousel') {
      galleryWrapHtml = '<div class="work-carousel-shell" style="max-width:980px;margin:28px auto 0;"><div class="project-list layout-carousel" id="work-carousel-track">' + mediaPool.map(function (m, gi) {
        return '<div class="mac-window" style="min-width:min(84vw,680px);flex-shrink:0;">' + windowBar('slide-' + (gi + 1)) + renderUniversalMediaHtml(m, 'slide ' + (gi + 1), '') + '</div>';
      }).join('') + '</div><div class="carousel-nav-row"><button type="button" class="carousel-arrow-btn" id="car-prev" aria-label="Previous">‹</button><button type="button" class="carousel-arrow-btn" id="car-next" aria-label="Next">›</button></div></div>';
    } else if (pTpl === 'folder-grid') {
      galleryWrapHtml = '<div class="work-folder-grid" style="max-width:980px;margin:28px auto 0;">' + mediaPool.map(function (m, gi) {
        return '<div class="work-folder-card"><div class="work-folder-stack"><div class="work-folder-peek">' + renderUniversalMediaHtml(m, 'file ' + (gi + 1), '') + '</div><div class="work-folder-front"></div></div><strong>Frame ' + (gi + 1) + '</strong><small>' + escapeHtml(project.name) + '</small></div>';
      }).join('') + '</div>';
    } else if ((project.gallery || []).length) {
      galleryWrapHtml = '<div class="gallery-grid">' + galleryHtml + '</div>';
    }
    var pSecs = Array.isArray(project.sections) ? project.sections : [];
    var pSecsHtml = pSecs.map(function (sc, si) {
      var tpl = sc.template || 'jitter';
      var secPool = (Array.isArray(sc.items) && sc.items.length)
        ? sc.items.map(function (x, xi) {
            if (typeof x === 'string') return { src: x, isVideo: isVideoSource(x), title: (sc.title || 'Item') + ' ' + (xi + 1), cat: project.name };
            return { src: x.url || x.src || '', isVideo: isVideoSource(x.url || x.src || ''), title: x.title || ((sc.title || 'Item') + ' ' + (xi + 1)), cat: project.name, note: x.note || '' };
          })
        : [];
      var tplSelectOpts = [['brandboard', 'Brand Board'], ['mockups', '3D Mockups'], ['oracle', 'Oracle Flip'], ['showreel', 'Showreel FX'], ['wipe', 'Vector Wipe'], ['shutter', 'Split Shutter'], ['orbit', 'Swirl Orbit'], ['bento', 'Bento Spotlight'], ['filmstrip', 'Filmstrip'], ['polaroid', 'Polaroid Deck'], ['split', 'Editorial Split'], ['jitter', 'Swiss Grid'], ['fan', '3D Fan'], ['marquee', 'Dual Marquee'], ['masonry', 'Masonry'], ['carousel', 'Carousel'], ['review', 'Review Quote'], ['story', 'Story Text']]
        .map(function (o) { return '<option value="' + o[0] + '"' + (tpl === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
      var inner = '';
      if (tpl === 'review') inner = '<div class="case-review-card" style="margin:0 auto;"><p class="case-review-quote">“' + escapeHtml(sc.note || 'Add a client quote or reflection here.') + '”</p></div>';
      else if (tpl === 'story') inner = '<div class="story-block" style="max-width:740px;margin:0 auto;"><p>' + escapeHtml(sc.note || 'Write your process note or breakdown here.') + '</p></div>';
      else if (!secPool.length) {
        inner = '<div style="text-align:center;padding:38px 20px;border:2px dashed rgba(15,33,56,0.22);border-radius:14px;background:rgba(246,245,241,0.7);">' +
          '<div style="font-size:14px;font-weight:700;color:#0f2138;margin-bottom:6px;">Blank ' + escapeHtml(tpl.toUpperCase()) + ' template ready!</div>' +
          '<p style="font-size:12.5px;color:#516072;margin:0 0 14px;">Your existing project media is untouched. Upload photos, GIFs or 9:16 / 16:9 videos directly into this section:</p>' +
          '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
          '  <button type="button" class="pill-btn primary small" data-psec-add-media="' + si + '">↑ upload img / gif / video</button>' +
          '  <button type="button" class="pill-btn secondary small" data-psec-add-url="' + si + '">+ paste video / image url</button>' +
          '</div></div>';
      }
      else if (tpl === 'oracle' || tpl === 'showreel' || tpl === 'wipe' || tpl === 'shutter' || tpl === 'orbit' || tpl === 'bento' || tpl === 'filmstrip' || tpl === 'polaroid' || tpl === 'split' || tpl === 'brandboard' || tpl === 'mockups') inner = renderKineticTemplateHtml(secPool, tpl, 'psec-' + idx + '-' + si, sc.title);
      else if (tpl === 'fan') inner = renderFanHtml(secPool, 'psec-' + idx + '-' + si);
      else if (tpl === 'marquee') inner = renderDualMarqueeHtml(secPool);
      else if (tpl === 'masonry') inner = '<div class="masonry-media-grid">' + secPool.map(function (m, gi) { return '<div class="masonry-card">' + renderUniversalMediaHtml(m.src, 'media ' + (gi + 1), '') + '</div>'; }).join('') + '</div>';
      else if (tpl === 'carousel') inner = '<div class="work-carousel-shell"><div class="project-list layout-carousel" id="work-carousel-track">' + secPool.map(function (m, gi) { return '<div class="mac-window" style="min-width:min(80vw,560px);flex-shrink:0;">' + windowBar(m.title) + renderUniversalMediaHtml(m.src, m.title, '') + '</div>'; }).join('') + '</div></div>';
      else inner = '<div class="jitter-grid">' + secPool.map(function (m, gi) { return '<div class="jitter-card"><div class="jitter-mat" style="aspect-ratio:3/2;">' + renderUniversalMediaHtml(m.src, 'frame ' + (gi + 1), '') + '</div><div class="jitter-meta"><strong>' + escapeHtml(m.title) + '</strong><span>' + escapeHtml(project.name) + '</span></div></div>'; }).join('') + '</div>';
      return '<section class="hs-cream-stage" data-psec-idx="' + si + '" style="max-width:980px;margin:28px auto 0;">' +
        '<div class="hs-live-bar">' +
        '  <select data-psec-tpl="' + si + '" title="Switch this section template">' + tplSelectOpts + '</select>' +
        '  <button type="button" data-psec-add-media="' + si + '">↑ upload media</button>' +
        '  <button type="button" data-psec-add-url="' + si + '">+ url</button>' +
        '  <button type="button" class="hs-del-btn" data-psec-del="' + si + '">× remove</button>' +
        '</div>' +
        '<div class="hs-section-head"><div><div class="hs-ch-tag"><b>' + String(si + 1).padStart(2, '0') + '</b> ' + escapeHtml(tpl.toUpperCase()) + '</div><h2 class="hs-title">' + escapeHtml(sc.title || 'Showcase Section') + '</h2></div>' + (sc.note && tpl !== 'review' && tpl !== 'story' ? '<p class="hs-sub">' + escapeHtml(sc.note) + '</p>' : '') + '</div>' +
        inner +
        '</section>';
    }).join('');
    root.innerHTML =
      '<div class="container"><div class="case-header"><a class="back-link" href="work.html">← all works</a><div class="project-badge-row"><span class="speech-pill" data-edit="projects.' + idx + '.name">' + escapeHtml(project.name) + '</span><span class="tag-pill" data-edit="projects.' + idx + '.year">' + escapeHtml(project.year) + '</span></div><h1 data-edit="projects.' + idx + '.tagline">' + escapeHtml(project.tagline) + '</h1><p class="case-lead" data-edit="projects.' + idx + '.summary">' + escapeHtml(project.summary) + '</p><div class="case-meta-strip"><div><small>context / client</small><strong data-edit="projects.' + idx + '.client">' + escapeHtml(project.client) + '</strong></div><div><small>role</small><strong data-edit="projects.' + idx + '.role">' + escapeHtml(project.role) + '</strong></div><div><small>year</small><strong data-edit="projects.' + idx + '.year">' + escapeHtml(project.year) + '</strong></div></div>' + caseBehance + '</div>' +
      '<div style="max-width:920px;margin:0 auto;"><div class="mac-window">' + windowBar(project.filename || (project.videoUrl || isVideoSource(project.cover) ? project.slug + '.mp4' : project.slug + '.jpg')) + ((project.videoUrl || isVideoSource(project.cover)) ? renderUniversalMediaHtml(project.videoUrl || project.cover, project.name, '', project.aspectRatio) : '<div class="mac-window-body editable-img-wrap"><img src="' + escapeHtml(project.cover) + '" alt="' + escapeHtml(project.name) + '" data-edit-img="projects.' + idx + '.cover" /></div>') + '</div>' +
      '<div class="edit-add-row" style="margin-top:10px;max-width:920px;"><button type="button" class="add-pill" id="proj-hero-vid-btn">✎ ' + (project.videoUrl ? 'change / remove hero video url' : 'set hero video url') + '</button></div></div>' +
      '<div class="case-story"><span class="story-eyebrow">the story</span><div class="story-block"><h2>the brief</h2><p data-edit="projects.' + idx + '.story.brief">' + escapeHtml((project.story || {}).brief) + '</p></div><div class="story-block"><h2>what i made</h2><p data-edit="projects.' + idx + '.story.made">' + escapeHtml((project.story || {}).made) + '</p></div><div class="story-block"><h2>how it landed</h2><p data-edit="projects.' + idx + '.story.outcome">' + escapeHtml((project.story || {}).outcome) + '</p></div></div>' +
      reviewHtml +
      pdfHtml +
      behanceRichHtml +
      (videosHtml ? '<div style="max-width:920px;margin:28px auto 0;">' + videosHtml + '</div>' : '') +
      galleryWrapHtml +
      pSecsHtml +
      '<div class="edit-add-row" style="max-width:920px;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">' +
      '  <button type="button" class="add-pill" id="proj-add-section">+ add showcase section here</button>' +
      '  <button type="button" class="add-pill" id="proj-add-img">+ add media (img / gif / mp4 / mov)</button>' +
      '  <button type="button" class="add-pill" id="proj-add-vid-url">+ add video url</button>' +
      '  <button type="button" class="add-pill" id="proj-upload-vid">↑ upload video from device</button>' +
      '  <button type="button" class="add-pill" id="proj-upload-pdf">↑ upload PDF deck (.pdf)</button>' +
      '  <button type="button" class="add-pill" id="proj-add-link">+ add link / url</button>' +
      '</div></div>' +
      customBlocksSectionHtml(data) +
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
      var vRatio = prompt('Frame ratio? Type: 16:9 (horizontal), 9:16 (reel/vertical), 4:5 (portrait), 1:1 (square), 4:3, or 21:9', project.aspectRatio || '16:9');
      var vNote = prompt('What did you make & why? (short note shown under this video):', '');
      var latest = loadData();
      latest.projects[idx].videos = Array.isArray(latest.projects[idx].videos) ? latest.projects[idx].videos : [];
      latest.projects[idx].videos.push({ url: vUrl.trim(), title: (vTitle || 'Project Video').trim(), ratio: (vRatio || '16:9').trim(), note: (vNote || '').trim() });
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
    var pdfUpBtn = document.getElementById('proj-upload-pdf');
    if (pdfUpBtn) {
      pdfUpBtn.onclick = function () {
        var inp = document.createElement('input');
        inp.type = 'file';
        inp.accept = 'application/pdf,.pdf';
        inp.onchange = async function () {
          var file = inp.files && inp.files[0];
          if (!file) return;
          var cfgP = loadGitHubConfig();
          var ghOkP = Boolean(cfgP.owner && cfgP.repo && cfgP.token);
          pdfUpBtn.disabled = true; pdfUpBtn.textContent = 'saving PDF...';
          if (ghOkP && file.size <= 25 * 1024 * 1024) {
            var safeName = file.name.replace(/[^A-Za-z0-9._-]+/g, '-');
            var baseDir = getRepoBaseDir(cfgP);
            var relRef = 'portfolio-content/docs/' + safeName;
            var repoTarget = (baseDir ? baseDir + '/' : '') + relRef;
            try {
              var buf = await file.arrayBuffer();
              var b64 = arrayBufferToBase64(buf);
              await uploadFileToGitHub(cfgP, repoTarget, b64, 'Upload PDF deck ' + safeName);
              var latestP = loadData();
              latestP.projects[idx].pdfUrl = relRef;
              saveData(latestP);
              await publishProjectsVaultToGitHub(latestP, 'Link PDF ' + relRef + ' in projects.js');
              rerenderCurrentPage(); showToast('PDF uploaded & live (' + relRef + ') ✓');
              return;
            } catch (err) {
              showToast('GitHub upload failed, saving locally: ' + err.message);
            }
          }
          try {
            var recP = await saveLocalPdf(file);
            var latestL = loadData();
            latestL.projects[idx].pdfUrl = 'local-pdf://' + recP.id;
            saveData(latestL); rerenderCurrentPage();
            showToast(file.size > 25 * 1024 * 1024 ? 'PDF saved locally (>25MB — host on Drive/URL for web)' : 'PDF preview added from device ✓');
          } catch (e2) {
            showToast(e2.message || 'Could not load PDF');
            pdfUpBtn.disabled = false; pdfUpBtn.textContent = '↑ upload PDF deck (.pdf)';
          }
        };
        inp.click();
      };
    }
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
    root.querySelectorAll('.gallery-grid img').forEach(function (img) {
      img.addEventListener('click', function () {
        if (isLiveEditOn()) return;
        openLightbox(img.src, img.alt);
      });
    });
    var projAddSecBtn = document.getElementById('proj-add-section');
    if (projAddSecBtn) projAddSecBtn.onclick = function () { openAddProjectSectionModal(idx); };
    root.querySelectorAll('[data-psec-tpl]').forEach(function (sel) {
      sel.onchange = function () {
        var si = Number(sel.getAttribute('data-psec-tpl')), d = loadData();
        if (d.projects[idx].sections && d.projects[idx].sections[si]) {
          d.projects[idx].sections[si].template = sel.value;
          saveData(d); rerenderCurrentPage(); showToast('section switched to ' + sel.value + ' ✓');
        }
      };
    });
    root.querySelectorAll('[data-psec-add-media]').forEach(function (b) {
      b.onclick = function () {
        var si = Number(b.getAttribute('data-psec-add-media'));
        pickUniversalMedia(function (mediaSrc, fname, kind) {
          var d = loadData();
          if (!d.projects[idx].sections || !d.projects[idx].sections[si]) return;
          d.projects[idx].sections[si].items = Array.isArray(d.projects[idx].sections[si].items) ? d.projects[idx].sections[si].items : [];
          d.projects[idx].sections[si].items.push({ url: mediaSrc, title: (fname || kind).replace(/\.[^.]+$/, '') });
          saveData(d); rerenderCurrentPage(); showToast('added ' + kind + ' directly into section ✓');
        });
      };
    });
    root.querySelectorAll('[data-psec-add-url]').forEach(function (b) {
      b.onclick = function () {
        var si = Number(b.getAttribute('data-psec-add-url'));
        var u = prompt('Paste video / image / GIF URL (YouTube, Vimeo, .mp4, .png):', '');
        if (!u || !u.trim()) return;
        var ti = prompt('Short label (optional):', 'Clip');
        var d = loadData();
        if (!d.projects[idx].sections || !d.projects[idx].sections[si]) return;
        d.projects[idx].sections[si].items = Array.isArray(d.projects[idx].sections[si].items) ? d.projects[idx].sections[si].items : [];
        d.projects[idx].sections[si].items.push({ url: u.trim(), title: (ti || 'Clip').trim() });
        saveData(d); rerenderCurrentPage(); showToast('media URL added to section ✓');
      };
    });
    root.querySelectorAll('[data-psec-del]').forEach(function (b) {
      b.onclick = function () {
        var si = Number(b.getAttribute('data-psec-del')), d = loadData();
        if (Array.isArray(d.projects[idx].sections)) d.projects[idx].sections.splice(si, 1);
        saveData(d); rerenderCurrentPage(); showToast('section removed');
      };
    });
    bindKineticControls(root);
    bindCarouselControls(root);
    bindFanControls(root);
    bindDualMarqueeControls(root);
    hydrateLocalMedia(root);
    hydratePdfViewers(root);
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
    root.innerHTML = contactCtaHtml(data, true) + customBlocksSectionHtml(data);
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
    var keepScrollY = window.scrollY || window.pageYOffset || 0;
    var drBody = document.querySelector('#ds-customize-drawer .drawer-body');
    var keepDrawerScroll = drBody ? drBody.scrollTop : 0;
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
    bindKineticControls(document.getElementById('page-root') || document);
    bindCustomBlockDrags(document.getElementById('page-root') || document);
    hydrateLocalMedia(document.getElementById('page-root') || document);
    requestAnimationFrame(function () {
      window.scrollTo({ top: keepScrollY, behavior: 'instant' });
      var drBody2 = document.querySelector('#ds-customize-drawer .drawer-body');
      if (drBody2 && keepDrawerScroll) drBody2.scrollTop = keepDrawerScroll;
    });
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

    var editorPowers = [
      { id: 'cut', title: '✂ RAZOR CUT', sub: 'Frame sliced!' },
      { id: 'speed', title: '⚡ SPEED RAMP', sub: '2x → 0.5x!' },
      { id: 'motion', title: '🎬 MOTION SWISH', sub: 'Whip zoom!' },
      { id: 'keyframe', title: '◆ KEYFRAME SNAP', sub: 'Ease in/out!' }
    ];
    var epIdx = 0;

    function playPowerSfx(id) {
      try {
        var AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return;
        window.__hbAudioCtx = window.__hbAudioCtx || new AudioCtor();
        var ctx = window.__hbAudioCtx;
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
        var now = ctx.currentTime;

        if (id === 'cut') {
          // Crisp scissor / razor snick (short highpass noise burst + metallic ping)
          var len = Math.floor(ctx.sampleRate * 0.14);
          var buf = ctx.createBuffer(1, len, ctx.sampleRate);
          var ch = buf.getChannelData(0);
          for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
          var src = ctx.createBufferSource(); src.buffer = buf;
          var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
          var gn = ctx.createGain(); gn.gain.setValueAtTime(0.32, now); gn.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
          src.connect(hp); hp.connect(gn); gn.connect(ctx.destination); src.start(now);

          var osc = ctx.createOscillator(); osc.type = 'triangle';
          osc.frequency.setValueAtTime(2200, now); osc.frequency.exponentialRampToValueAtTime(420, now + 0.11);
          var og = ctx.createGain(); og.gain.setValueAtTime(0.16, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
          osc.connect(og); og.connect(ctx.destination); osc.start(now); osc.stop(now + 0.12);
        } else if (id === 'speed') {
          // Energetic speed-ramp sweep whoosh
          var o2 = ctx.createOscillator(); o2.type = 'sawtooth';
          o2.frequency.setValueAtTime(160, now);
          o2.frequency.exponentialRampToValueAtTime(880, now + 0.22);
          o2.frequency.exponentialRampToValueAtTime(180, now + 0.5);
          var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
          var g2 = ctx.createGain(); g2.gain.setValueAtTime(0.001, now); g2.gain.linearRampToValueAtTime(0.14, now + 0.12); g2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
          o2.connect(lp); lp.connect(g2); g2.connect(ctx.destination); o2.start(now); o2.stop(now + 0.52);
        } else if (id === 'motion') {
          // Smooth camera whip-pan swish (bandpass noise sweep)
          var len3 = Math.floor(ctx.sampleRate * 0.42);
          var buf3 = ctx.createBuffer(1, len3, ctx.sampleRate);
          var ch3 = buf3.getChannelData(0);
          for (var j = 0; j < len3; j++) ch3[j] = (Math.random() * 2 - 1);
          var src3 = ctx.createBufferSource(); src3.buffer = buf3;
          var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 2.2;
          bp.frequency.setValueAtTime(320, now);
          bp.frequency.exponentialRampToValueAtTime(2400, now + 0.18);
          bp.frequency.exponentialRampToValueAtTime(280, now + 0.42);
          var g3 = ctx.createGain(); g3.gain.setValueAtTime(0.001, now); g3.gain.linearRampToValueAtTime(0.26, now + 0.15); g3.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
          src3.connect(bp); bp.connect(g3); g3.connect(ctx.destination); src3.start(now);
        } else if (id === 'keyframe') {
          // Bright dual-tone UI keyframe snap chime
          [880, 1320].forEach(function (freq, k) {
            var ok = ctx.createOscillator(); ok.type = 'sine';
            ok.frequency.setValueAtTime(freq, now + k * 0.065);
            var gk = ctx.createGain(); gk.gain.setValueAtTime(0.15, now + k * 0.065);
            gk.gain.exponentialRampToValueAtTime(0.001, now + k * 0.065 + 0.22);
            ok.connect(gk); gk.connect(ctx.destination); ok.start(now + k * 0.065); ok.stop(now + k * 0.065 + 0.24);
          });
        }
      } catch (e) {}
    }

    function triggerEditorPower(pwr) {
      isHere = true;
      playPowerSfx(pwr.id);
      var bub = wrap.querySelector('#hb-bubble');
      if (bub) bub.classList.add('is-quiet');

      var rect = fig.getBoundingClientRect();
      var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;

      if (pwr.id === 'cut') {
        var slash = document.createElement('div');
        slash.className = 'hb-fx-cut';
        document.body.appendChild(slash);
        document.body.classList.remove('hb-shake');
        void document.body.offsetWidth;
        document.body.classList.add('hb-shake');
        setTimeout(function () { slash.remove(); document.body.classList.remove('hb-shake'); }, 650);
      } else if (pwr.id === 'speed') {
        var lines = document.createElement('div');
        lines.className = 'hb-fx-speed';
        for (var li = 0; li < 12; li++) {
          var ln = document.createElement('i');
          ln.style.top = (6 + li * 8) + '%';
          ln.style.animationDelay = (li * 0.03) + 's';
          ln.style.background = li % 2 === 0 ? '#f2ac28' : '#38bdf8';
          lines.appendChild(ln);
        }
        document.body.appendChild(lines);
        fig.classList.remove('hb-dash'); void fig.offsetWidth; fig.classList.add('hb-dash');
        setTimeout(function () { lines.remove(); fig.classList.remove('hb-dash'); }, 800);
      } else if (pwr.id === 'motion') {
        document.body.classList.remove('hb-swish');
        void document.body.offsetWidth;
        document.body.classList.add('hb-swish');
        setTimeout(function () { document.body.classList.remove('hb-swish'); }, 700);
      } else if (pwr.id === 'keyframe') {
        var dirs = [[-64, -64], [64, -64], [-64, 64], [64, 64]];
        dirs.forEach(function (d) {
          var kf = document.createElement('span');
          kf.className = 'hb-fx-kf';
          kf.style.left = cx + 'px'; kf.style.top = cy + 'px';
          kf.style.setProperty('--dx', d[0] + 'px');
          kf.style.setProperty('--dy', d[1] + 'px');
          document.body.appendChild(kf);
          setTimeout(function () { kf.remove(); }, 760);
        });
      }
      clearTimeout(quietTimer);
      quietTimer = setTimeout(function () { if (bub) bub.classList.add('is-quiet'); }, 2200);
    }

    fig.addEventListener('click', function (e) {
      e.stopPropagation();
      var nextIdx = Math.floor(Math.random() * editorPowers.length);
      if (editorPowers.length > 1 && nextIdx === epIdx) nextIdx = (nextIdx + 1) % editorPowers.length;
      epIdx = nextIdx;
      triggerEditorPower(editorPowers[epIdx]);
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
    saveLocalPdf: saveLocalPdf, hydratePdfViewers: hydratePdfViewers, isPdfSource: isPdfSource,
    showToast: showToast,
    renderChrome: renderChrome, escapeHtml: escapeHtml, slugify: slugify,
    duplicateInArray: duplicateInArray, moveInArray: moveInArray,
    openCustomizeDrawer: openCustomizeDrawer, THEME_PRESETS: THEME_PRESETS,
    SOCIAL_ICONS: SOCIAL_ICONS
  };
})();
