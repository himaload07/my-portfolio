/* ============================================================================
   dockfolio studio — master login, pure portfolio CMS & GitHub publish panel
   ========================================================================== */

(function () {
  var DS = window.DockfolioStudio;
  var esc = DS.escapeHtml;
  var activeTab = 'cover';

  function renderAdmin() {
    var root = document.getElementById('admin-root');
    if (!root) return;
    if (!DS.isUnlocked()) {
      renderLoginGate(root);
      return;
    }
    var data = DS.loadData();
    var msgCount = (data.messages || []).length;
    var gh = DS.loadGitHubConfig();
    var ghReady = Boolean(gh.owner && gh.repo && gh.token);

    root.innerHTML =
      '<div class="admin-shell">' +
      '  <div class="page-header" style="padding:28px 0 24px;text-align:left;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;">' +
      '    <div>' +
      '      <span class="speech-pill">master studio · unlocked</span>' +
      '      <h1 style="margin:10px 0 4px;font-size:2rem;">manage your portfolio</h1>' +
      '      <p style="font-size:14px;">cover → about me → table of contents → works → cta / contact.</p>' +
      '    </div>' +
      '    <div style="display:flex;flex-wrap:wrap;gap:8px;">' +
      '      <a class="pill-btn secondary small" href="index.html">live edit cover ↗</a>' +
      (ghReady
        ? '<button type="button" class="pill-btn primary small" id="adm-publish-gh">↑ publish to github</button>'
        : '<button type="button" class="pill-btn primary small" id="adm-save-js">↓ save data.js</button>') +
      '      <button type="button" class="pill-btn danger small" id="adm-lock-btn">🔒 lock</button>' +
      '    </div>' +
      '  </div>' +
      (data.auth && data.auth.isDefault
        ? '<div class="notice-box"><strong>heads up:</strong> you are using the default starter password (<code>demo1234</code>). change it under <strong>security &amp; github</strong>, then publish/save <code>data.js</code>.</div>'
        : '') +
      '  <div class="mac-window">' +
      '    <div class="mac-window-bar">' +
      '      <div class="traffic-lights"><span class="tl-red"></span><span class="tl-yellow"></span><span class="tl-green"></span></div>' +
      '      <div class="window-title">master-studio — ' + esc(activeTab) + '</div>' +
      '      <div></div>' +
      '    </div>' +
      '    <div class="admin-layout">' +
      '      <aside class="admin-sidebar">' +
      tabBtn('cover', '⌂ cover / home') +
      tabBtn('about', '☺ about me') +
      tabBtn('contents', '☰ contents (' + ((data.contents && data.contents.items) || []).length + ')') +
      tabBtn('projects', '▣ works (' + (data.projects || []).length + ')') +
      tabBtn('contact', '✉ cta & contact (' + msgCount + ')') +
      tabBtn('music', '♪ music & audio') +
      tabBtn('security', '⇄ security & github') +
      '      </aside>' +
      '      <section class="admin-content" id="admin-tab-body"></section>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var pubTop = document.getElementById('adm-publish-gh');
    if (pubTop) {
      pubTop.onclick = async function () {
        pubTop.textContent = 'publishing...';
        try {
          await DS.publishToGitHub(DS.loadData(), 'Publish portfolio update via Master Studio');
          DS.showToast('published to github — pages will update in ~30s ✓');
        } catch (err) {
          DS.showToast(err.message);
        } finally {
          pubTop.textContent = '↑ publish to github';
        }
      };
    }
    var saveTop = document.getElementById('adm-save-js');
    if (saveTop) saveTop.onclick = function () { DS.downloadDataJs(DS.loadData()); };
    document.getElementById('adm-lock-btn').onclick = function () { DS.lockSession(); renderAdmin(); };
    root.querySelectorAll('.admin-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-tab');
        renderAdmin();
      });
    });

    var body = document.getElementById('admin-tab-body');
    if (activeTab === 'cover') renderCoverTab(body, data);
    else if (activeTab === 'about') renderAboutTab(body, data);
    else if (activeTab === 'contents') renderContentsTab(body, data);
    else if (activeTab === 'projects') renderProjectsTab(body, data);
    else if (activeTab === 'contact') renderContactTab(body, data);
    else if (activeTab === 'music') renderMusicTab(body, data);
    else if (activeTab === 'security') renderSecurityGitHubTab(body, data);
  }

  function tabBtn(id, label) {
    return '<button type="button" class="admin-tab ' + (activeTab === id ? 'active' : '') + '" data-tab="' + id + '">' + label + '</button>';
  }

  function renderLoginGate(root) {
    root.innerHTML =
      '<div style="min-height:calc(100vh - 220px);display:flex;align-items:center;justify-content:center;padding:56px 20px;" class="dot-grid">' +
      '  <div class="mac-window login-window" id="gate-box">' +
      '    <div class="mac-window-bar">' +
      '      <div class="traffic-lights"><span class="tl-red"></span><span class="tl-yellow"></span><span class="tl-green"></span></div>' +
      '      <div class="window-title">master-login.app</div>' +
      '      <div></div>' +
      '    </div>' +
      '    <form class="form-body" id="gate-form">' +
      '      <div style="font-size:22px;font-weight:700;letter-spacing:-0.03em;">single master login</div>' +
      '      <div style="font-size:13.5px;color:var(--muted);">unlock editing for your cover page, about me, table of contents, works, cta/contact &amp; github publishing.</div>' +
      '      <div class="field">' +
      '        <label for="gate-pw">master password</label>' +
      '        <div style="display:flex;gap:8px;">' +
      '          <input id="gate-pw" type="password" placeholder="enter your password" autocomplete="current-password" required />' +
      '          <button type="button" class="pill-btn secondary small" id="gate-toggle-pw">show</button>' +
      '        </div>' +
      '      </div>' +
      '      <p id="gate-err" class="error-text" style="display:none;"></p>' +
      '      <button type="submit" class="pill-btn primary" style="width:100%;">unlock master studio</button>' +
      '      <div style="font-size:12px;color:var(--muted);border-top:1px solid var(--line);padding-top:12px;line-height:1.5;">default starter password: <code>demo1234</code><br/>change it inside <strong>security &amp; github</strong>.</div>' +
      '      <a href="index.html" style="text-align:center;font-size:12.5px;color:var(--blue);">← back to portfolio</a>' +
      '    </form>' +
      '  </div>' +
      '</div>';

    var pwInput = document.getElementById('gate-pw');
    var toggle = document.getElementById('gate-toggle-pw');
    toggle.onclick = function () {
      var show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      toggle.textContent = show ? 'hide' : 'show';
    };

    document.getElementById('gate-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var data = DS.loadData();
      if (DS.unlockSession(pwInput.value, data)) {
        DS.renderChrome();
        DS.showToast('unlocked master studio ✓');
        renderAdmin();
      } else {
        var err = document.getElementById('gate-err');
        var box = document.getElementById('gate-box');
        err.textContent = 'incorrect password. please try again.';
        err.style.display = 'block';
        box.classList.remove('shake');
        void box.offsetWidth;
        box.classList.add('shake');
      }
    });
  }

  /* ---------- Tab 1: Cover / Home ---------- */
  function renderCoverTab(body, data) {
    var s = data.site;
    body.innerHTML =
      '<div class="admin-card" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">' +
      (s.logoUrl ? '<img src="' + esc(s.logoUrl) + '" alt="logo" style="height:40px;max-width:160px;object-fit:contain;border:1px solid var(--line);border-radius:8px;padding:6px;background:#fff;" />' : '<div style="padding:10px 14px;border:1px dashed var(--line-strong);border-radius:8px;font-size:12px;color:var(--muted);">no logo uploaded</div>') +
      '  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
      '    <button type="button" class="pill-btn secondary small" id="adm-upload-logo">upload header logo</button>' +
      (s.logoUrl ? '<button type="button" class="pill-btn danger small" id="adm-rm-logo">remove logo</button>' : '') +
      '    <select id="adm-logo-mode" style="padding:6px 10px;border-radius:8px;border:1px solid var(--line-strong);background:#fff;font-size:12.5px;"><option value="image" ' + ((s.logoMode || 'image') === 'image' ? 'selected' : '') + '>logo only</option><option value="both" ' + (s.logoMode === 'both' ? 'selected' : '') + '>logo + name</option><option value="text" ' + (s.logoMode === 'text' ? 'selected' : '') + '>name only</option></select>' +
      '  </div>' +
      '</div>' +
      '<form id="tab-cover-form" class="form-body" style="padding:0;">' +
      '  <div class="admin-grid-2">' +
      '    <div class="field"><label>portfolio name / title</label><input name="brand" value="' + esc(s.brand) + '" required /></div>' +
      '    <div class="field"><label>cover tag pill (above title)</label><input name="role" value="' + esc(s.role) + '" /></div>' +
      '    <div class="field"><label>cursor badge label</label><input name="cursorLabel" value="' + esc(s.cursorLabel) + '" /></div>' +
      '    <div class="field"><label>center kaomoji</label><input name="kaomoji" value="' + esc(s.kaomoji) + '" /></div>' +
      '  </div>' +
      '  <div class="field"><label>cover subtitle</label><textarea name="heroSubtitle">' + esc(s.heroSubtitle) + '</textarea></div>' +
      '  <div class="admin-grid-2">' +
      '    <div class="field"><label>primary cover button</label><input name="heroPrimaryCta" value="' + esc(s.heroPrimaryCta) + '" /></div>' +
      '    <div class="field"><label>secondary cover button</label><input name="heroSecondaryCta" value="' + esc(s.heroSecondaryCta) + '" /></div>' +
      '    <div class="field"><label>top-right status label</label><input name="availabilityText" value="' + esc(s.availabilityText) + '" /></div>' +
      '    <div class="field"><label>status dot</label><select name="availabilityOnline"><option value="1" ' + (s.availabilityOnline ? 'selected' : '') + '>green (active)</option><option value="0" ' + (!s.availabilityOnline ? 'selected' : '') + '>gray (archived)</option></select></div>' +
      '    <div class="field"><label>contact email</label><input name="email" value="' + esc(s.email) + '" /></div>' +
      '    <div class="field"><label>location · timezone</label><input name="location" value="' + esc(s.location) + '" /></div>' +
      '    <div class="field"><label>portfolio label</label><input name="workType" value="' + esc(s.workType) + '" /></div>' +
      '    <div class="field"><label>reply note</label><input name="replyTime" value="' + esc(s.replyTime) + '" /></div>' +
      '    <div class="field"><label>accent blue</label><input type="color" name="accentBlue" value="' + esc(s.accentBlue || '#2b7bf4') + '" style="height:40px;padding:4px;" /></div>' +
      '    <div class="field"><label>highlight yellow</label><input type="color" name="accentYellow" value="' + esc(s.accentYellow || '#ffe266') + '" style="height:40px;padding:4px;" /></div>' +
      '    <div class="field"><label>footer copyright</label><input name="copyright" value="' + esc(s.copyright) + '" /></div>' +
      '    <div class="field"><label>footer subtitle</label><input name="footerNote" value="' + esc(s.footerNote) + '" /></div>' +
      '  </div>' +
      '  <div style="margin-top:8px;"><button type="submit" class="pill-btn primary">save cover settings</button></div>' +
      '</form>';

    document.getElementById('adm-upload-logo').onclick = function () {
      DS.pickAndCompressImage(function (dataUrl) {
        var latest = DS.loadData(); latest.site.logoUrl = dataUrl;
        if (!latest.site.logoMode || latest.site.logoMode === 'text') latest.site.logoMode = 'image';
        DS.saveData(latest); DS.renderChrome(); renderAdmin();
      }, 480);
    };
    var rmLogo = document.getElementById('adm-rm-logo');
    if (rmLogo) rmLogo.onclick = function () {
      var latest = DS.loadData(); latest.site.logoUrl = ''; latest.site.logoMode = 'text';
      DS.saveData(latest); DS.renderChrome(); renderAdmin();
    };
    document.getElementById('adm-logo-mode').onchange = function () {
      var latest = DS.loadData(); latest.site.logoMode = this.value;
      DS.saveData(latest); DS.renderChrome();
    };
    document.getElementById('tab-cover-form').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var latest = DS.loadData();
      latest.site = Object.assign({}, latest.site, {
        brand: fd.get('brand'),
        role: fd.get('role'),
        cursorLabel: fd.get('cursorLabel'),
        kaomoji: fd.get('kaomoji'),
        heroSubtitle: fd.get('heroSubtitle'),
        heroPrimaryCta: fd.get('heroPrimaryCta'),
        heroSecondaryCta: fd.get('heroSecondaryCta'),
        availabilityText: fd.get('availabilityText'),
        availabilityOnline: fd.get('availabilityOnline') === '1',
        email: fd.get('email'),
        location: fd.get('location'),
        workType: fd.get('workType'),
        replyTime: fd.get('replyTime'),
        accentBlue: fd.get('accentBlue'),
        accentYellow: fd.get('accentYellow'),
        copyright: fd.get('copyright'),
        footerNote: fd.get('footerNote')
      });
      DS.saveData(latest);
      DS.applyTheme(latest);
      DS.renderChrome();
    };
  }

  /* ---------- Tab 2: About Me ---------- */
  function renderAboutTab(body, data) {
    var a = data.about;
    var expRows = (a.experience || [])
      .map(function (ex, i) {
        return (
          '<div class="admin-grid-2" style="grid-template-columns:1fr 1fr 140px auto;margin-bottom:8px;align-items:end;">' +
          '  <div class="field"><label>role</label><input data-ex="role" data-idx="' + i + '" value="' + esc(ex.role) + '" /></div>' +
          '  <div class="field"><label>place / education</label><input data-ex="place" data-idx="' + i + '" value="' + esc(ex.place) + '" /></div>' +
          '  <div class="field"><label>years</label><input data-ex="period" data-idx="' + i + '" value="' + esc(ex.period) + '" /></div>' +
          '  <button type="button" class="pill-btn danger small" data-ex-del="' + i + '">×</button>' +
          '</div>'
        );
      })
      .join('');

    body.innerHTML =
      '<div class="admin-card" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">' +
      '  <img class="admin-thumb" style="width:84px;height:105px;" src="' + esc(a.photo) + '" alt="portrait" />' +
      '  <div>' +
      '    <strong>portrait photo (' + esc(a.photoFilename || 'photo-booth-001.jpg') + ')</strong>' +
      '    <div style="margin-top:8px;"><button type="button" class="pill-btn secondary small" id="upload-portrait">upload new photo</button></div>' +
      '  </div>' +
      '</div>' +
      '<div class="admin-card" style="margin:12px 0 16px;">' +
      '  <div class="admin-card-head"><h3>Custom CV PDF (↓ Download CV button)</h3>' +
           (a.customCvUrl ? '<button type="button" class="pill-btn danger small" id="remove-custom-cv">× remove custom CV</button>' : '') +
      '  </div>' +
      '  <p style="font-size:12px;color:var(--muted);margin:0 0 10px;">' +
           (a.customCvUrl
             ? 'Active: <strong>' + esc(a.customCvName || a.customCvUrl) + '</strong> — clicking <em>↓ Download CV</em> on your About page will download this file directly.'
             : 'No custom CV PDF uploaded yet. Upload your PDF below or paste a link to enable <em>↓ Download CV</em> on your About page.') +
      '  </p>' +
      '  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">' +
      '    <input type="file" id="cv-pdf-file" accept="application/pdf,.pdf" style="display:none;" />' +
      '    <button type="button" class="pill-btn primary small" id="upload-custom-cv">↑ upload CV PDF</button>' +
           (a.customCvUrl ? '<a class="pill-btn secondary small" href="' + esc(a.customCvUrl) + '" target="_blank" rel="noopener">↗ preview PDF</a>' : '') +
      '  </div>' +
      '  <div style="display:flex;gap:8px;align-items:center;">' +
      '    <input id="custom-cv-url-input" type="text" placeholder="Or paste PDF path / URL (e.g. portfolio-content/Himal-Oad-CV.pdf)" value="' + esc((a.customCvUrl && !/^data:/i.test(a.customCvUrl)) ? a.customCvUrl : '') + '" style="flex:1;" />' +
      '    <button type="button" class="pill-btn secondary small" id="save-custom-cv-url">save link</button>' +
      '  </div>' +
      '</div>' +
      '<form id="tab-about-form" class="form-body" style="padding:0;">' +
      '  <div class="field"><label>about heading</label><input name="heading" value="' + esc(a.heading) + '" /></div>' +
      '  <div class="field"><label>bio paragraphs (separate with a blank line)</label><textarea name="paragraphs" style="min-height:150px;">' + esc((a.paragraphs || []).join('\n\n')) + '</textarea></div>' +
      '  <div class="field"><label>skills / disciplines (comma separated)</label><input name="skills" value="' + esc((a.skills || []).join(', ')) + '" /></div>' +
      '  <div class="admin-card" style="margin-top:6px;">' +
      '    <div class="admin-card-head"><h3>timeline rows</h3><button type="button" class="pill-btn secondary small" id="add-exp-btn">+ add row</button></div>' +
      expRows +
      '  </div>' +
      '  <button type="submit" class="pill-btn primary">save about me</button>' +
      '</form>';

    document.getElementById('upload-portrait').onclick = function () {
      DS.pickAndCompressImage(function (dataUrl, name) {
        var latest = DS.loadData();
        latest.about.photo = dataUrl;
        if (name) latest.about.photoFilename = name;
        DS.saveData(latest);
        renderAdmin();
      }, 900);
    };

    var upCvBtn = document.getElementById('upload-custom-cv');
    var cvFileInput = document.getElementById('cv-pdf-file');
    if (upCvBtn && cvFileInput) {
      upCvBtn.onclick = function () { cvFileInput.click(); };
      cvFileInput.onchange = function (ev) {
        var file = ev.target.files && ev.target.files[0];
        if (!file) return;
        if (!/pdf$/i.test(file.name) && file.type !== 'application/pdf') {
          DS.showToast('Please select a PDF file (.pdf).');
          return;
        }
        if (file.size > 1800000) {
          DS.showToast('PDF is over 1.8 MB — upload it to portfolio-content/ on GitHub and paste the path below.');
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          var latest = DS.loadData();
          latest.about.customCvUrl = String(reader.result || '');
          latest.about.customCvName = file.name;
          DS.saveData(latest);
          DS.showToast('Uploaded "' + file.name + '" — now linked to ↓ Download CV ✓');
          renderAdmin();
        };
        reader.readAsDataURL(file);
      };
    }
    var saveCvUrlBtn = document.getElementById('save-custom-cv-url');
    if (saveCvUrlBtn) {
      saveCvUrlBtn.onclick = function () {
        var inp = document.getElementById('custom-cv-url-input');
        var url = (inp && inp.value || '').trim();
        var latest = DS.loadData();
        if (!url) {
          delete latest.about.customCvUrl;
          delete latest.about.customCvName;
          DS.saveData(latest);
          DS.showToast('Cleared custom CV link.');
        } else {
          latest.about.customCvUrl = url;
          latest.about.customCvName = url.split('/').pop() || 'Himal-Oad-CV.pdf';
          DS.saveData(latest);
          DS.showToast('Saved custom CV PDF link ✓');
        }
        renderAdmin();
      };
    }
    var remCvBtn = document.getElementById('remove-custom-cv');
    if (remCvBtn) {
      remCvBtn.onclick = function () {
        var latest = DS.loadData();
        delete latest.about.customCvUrl;
        delete latest.about.customCvName;
        DS.saveData(latest);
        DS.showToast('Removed custom CV PDF.');
        renderAdmin();
      };
    }

    document.getElementById('add-exp-btn').onclick = function () {
      var latest = DS.loadData();
      latest.about.experience = latest.about.experience || [];
      latest.about.experience.push({ role: 'new milestone', place: 'organization / school', period: '2026' });
      DS.saveData(latest);
      renderAdmin();
    };

    body.querySelectorAll('[data-ex-del]').forEach(function (btn) {
      btn.onclick = function () {
        var latest = DS.loadData();
        latest.about.experience.splice(Number(btn.getAttribute('data-ex-del')), 1);
        DS.saveData(latest);
        renderAdmin();
      };
    });

    document.getElementById('tab-about-form').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var latest = DS.loadData();
      latest.about.heading = fd.get('heading');
      latest.about.paragraphs = String(fd.get('paragraphs')).split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean);
      latest.about.skills = String(fd.get('skills')).split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      latest.about.experience = (latest.about.experience || []).map(function (ex, i) {
        var r = body.querySelector('[data-ex="role"][data-idx="' + i + '"]');
        var p = body.querySelector('[data-ex="place"][data-idx="' + i + '"]');
        var t = body.querySelector('[data-ex="period"][data-idx="' + i + '"]');
        return { role: r ? r.value : ex.role, place: p ? p.value : ex.place, period: t ? t.value : ex.period, note: ex.note || '' };
      });
      DS.saveData(latest);
    };
  }

  /* ---------- Tab 3: Table of Contents ---------- */
  function renderContentsTab(body, data) {
    var toc = data.contents || { heading: 'table of contents', intro: '', statusText: '', noteText: '', items: [] };
    var items = toc.items || [];
    var rowsHtml = items
      .map(function (item, i) {
        return (
          '<div class="admin-card">' +
          '  <div class="admin-card-head">' +
          '    <h3>' + esc(item.num || String(i + 1).padStart(2, '0')) + ' · ' + esc(item.title) + '</h3>' +
          '    <div style="display:flex;gap:6px;">' +
          '      <button type="button" class="pill-btn secondary small" data-toc-act="up" data-idx="' + i + '" ' + (i === 0 ? 'disabled' : '') + '>↑</button>' +
          '      <button type="button" class="pill-btn secondary small" data-toc-act="down" data-idx="' + i + '" ' + (i === items.length - 1 ? 'disabled' : '') + '>↓</button>' +
          '      <button type="button" class="pill-btn secondary small" data-toc-act="dup" data-idx="' + i + '" title="Duplicate">⧉</button>' +
          '      <button type="button" class="pill-btn danger small" data-toc-act="del" data-idx="' + i + '">delete</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="admin-grid-2" style="grid-template-columns:80px 1fr 1fr 90px;">' +
          '    <div class="field"><label>#</label><input data-tf="num" data-idx="' + i + '" value="' + esc(item.num) + '" /></div>' +
          '    <div class="field"><label>work title</label><input data-tf="title" data-idx="' + i + '" value="' + esc(item.title) + '" /></div>' +
          '    <div class="field"><label>category</label><input data-tf="category" data-idx="' + i + '" value="' + esc(item.category) + '" /></div>' +
          '    <div class="field"><label>year</label><input data-tf="year" data-idx="' + i + '" value="' + esc(item.year) + '" /></div>' +
          '  </div>' +
          '  <div class="admin-grid-2" style="margin-top:8px;">' +
          '    <div class="field"><label>short summary</label><input data-tf="summary" data-idx="' + i + '" value="' + esc(item.summary || '') + '" /></div>' +
          '    <div class="field"><label>destination link (e.g. about.html or project.html?slug=kuro-tea)</label><input data-tf="link" data-idx="' + i + '" value="' + esc(item.link || '') + '" /></div>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    body.innerHTML =
      '<form id="tab-toc-form" class="form-body" style="padding:0;">' +
      '  <div class="admin-grid-2">' +
      '    <div class="field"><label>contents heading</label><input name="heading" value="' + esc(toc.heading) + '" /></div>' +
      '    <div class="field"><label>footer right note</label><input name="noteText" value="' + esc(toc.noteText) + '" /></div>' +
      '  </div>' +
      '  <div class="field"><label>intro line</label><input name="intro" value="' + esc(toc.intro) + '" /></div>' +
      '  <div class="field"><label>finder status line</label><input name="statusText" value="' + esc(toc.statusText) + '" /></div>' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 4px;">' +
      '    <strong>contents &amp; work links</strong>' +
      '    <div style="display:flex;gap:8px;">' +
      '      <button type="button" class="pill-btn secondary small" id="sync-toc-works">auto-fill from works</button>' +
      '      <button type="button" class="pill-btn secondary small" id="add-toc-btn">+ add work row</button>' +
      '    </div>' +
      '  </div>' +
      rowsHtml +
      '  <div><button type="submit" class="pill-btn primary">save table of contents</button></div>' +
      '</form>';

    document.getElementById('add-toc-btn').onclick = function () {
      var latest = DS.loadData();
      var n = (latest.contents.items || []).length + 1;
      latest.contents.items.push({
        id: 'toc-' + Date.now(),
        num: String(n).padStart(2, '0'),
        title: 'new work',
        category: 'section',
        year: String(new Date().getFullYear()),
        summary: 'short description of this entry',
        link: 'work.html'
      });
      DS.saveData(latest);
      renderAdmin();
    };

    document.getElementById('sync-toc-works').onclick = function () {
      var latest = DS.loadData();
      var built = (latest.projects || []).map(function (p, i) {
        return {
          id: 'toc-' + p.slug,
          num: String(i + 1).padStart(2, '0'),
          title: p.name,
          category: (p.tags || []).slice(0, 2).join(' · '),
          year: p.year || '',
          summary: p.tagline || '',
          link: 'project.html?slug=' + p.slug
        };
      });
      latest.contents.items = built;
      latest.contents.statusText = built.length + ' works · synced from works';
      DS.saveData(latest);
      renderAdmin();
    };

    body.querySelectorAll('[data-toc-act]').forEach(function (btn) {
      btn.onclick = function () {
        var act = btn.getAttribute('data-toc-act');
        var idx = Number(btn.getAttribute('data-idx'));
        var latest = DS.loadData();
        var arr = latest.contents.items;
        if (act === 'del') arr.splice(idx, 1);
        else if (act === 'dup') { DS.duplicateInArray(arr, idx, function (c) { c.num = String(arr.length + 1).padStart(2, '0'); c.title = c.title + ' (copy)'; }); DS.showToast('item duplicated ⧉'); }
        else if (act === 'up' && idx > 0) { var t1 = arr[idx - 1]; arr[idx - 1] = arr[idx]; arr[idx] = t1; }
        else if (act === 'down' && idx < arr.length - 1) { var t2 = arr[idx + 1]; arr[idx + 1] = arr[idx]; arr[idx] = t2; }
        DS.saveData(latest);
        renderAdmin();
      };
    });

    document.getElementById('tab-toc-form').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var latest = DS.loadData();
      latest.contents.heading = fd.get('heading');
      latest.contents.intro = fd.get('intro');
      latest.contents.statusText = fd.get('statusText');
      latest.contents.noteText = fd.get('noteText');
      latest.contents.items = (latest.contents.items || []).map(function (item, i) {
        return {
          id: item.id,
          num: body.querySelector('[data-tf="num"][data-idx="' + i + '"]').value,
          title: body.querySelector('[data-tf="title"][data-idx="' + i + '"]').value,
          category: body.querySelector('[data-tf="category"][data-idx="' + i + '"]').value,
          year: body.querySelector('[data-tf="year"][data-idx="' + i + '"]').value,
          summary: body.querySelector('[data-tf="summary"][data-idx="' + i + '"]').value,
          link: body.querySelector('[data-tf="link"][data-idx="' + i + '"]').value
        };
      });
      DS.saveData(latest);
    };
  }

  /* ---------- Tab 4: Works ---------- */
  function renderProjectsTab(body, data) {
    var list = data.projects || [];
    var defaultCats = ['Video Editing', 'Graphic Design', 'Motion Graphics', 'AI Visuals', 'Brand Identity'];
    var cats = Array.isArray((data.worksPage || {}).categories) && data.worksPage.categories.length ? data.worksPage.categories.slice() : defaultCats.slice();
    var cards = list
      .map(function (p, i) {
        var catOpts = '<option value="">(auto from tags)</option>' + cats.map(function (c) {
          return '<option value="' + esc(c) + '"' + (String(p.category || '').toLowerCase() === c.toLowerCase() ? ' selected' : '') + '>' + esc(c) + '</option>';
        }).join('');
        var isVidCov = DS.isVideoSource && DS.isVideoSource(p.cover);
        var thumbHtml = isVidCov
          ? '<div class="admin-thumb" style="display:flex;align-items:center;justify-content:center;background:#0f2138;color:#f2ac28;font-weight:800;font-size:11px;border-radius:8px;">VIDEO</div>'
          : '<img class="admin-thumb" src="' + esc(p.cover) + '" alt="" />';
        return (
          '<div class="admin-card">' +
          '  <div class="admin-card-head">' +
          '    <div style="display:flex;align-items:center;gap:12px;">' +
          '      ' + thumbHtml +
          '      <div><h3>' + esc(p.name) + '</h3><div style="font-size:12px;color:var(--muted);">project.html?slug=' + esc(p.slug) + (p.category ? ' · ' + esc(p.category) : '') + '</div></div>' +
          '    </div>' +
          '    <div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '      <button type="button" class="pill-btn secondary small" data-action="up" data-idx="' + i + '" ' + (i === 0 ? 'disabled' : '') + '>↑</button>' +
          '      <button type="button" class="pill-btn secondary small" data-action="down" data-idx="' + i + '" ' + (i === list.length - 1 ? 'disabled' : '') + '>↓</button>' +
          '      <button type="button" class="pill-btn secondary small" data-action="dup" data-idx="' + i + '" title="Duplicate work">⧉ duplicate</button>' +
          '      <button type="button" class="pill-btn secondary small" data-action="cover" data-idx="' + i + '">upload cover (img/gif/vid)</button>' +
          '      <a class="pill-btn secondary small" href="project.html?slug=' + encodeURIComponent(p.slug) + '" target="_blank">view ↗</a>' +
          '      <button type="button" class="pill-btn danger small" data-action="del" data-idx="' + i + '">delete</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="admin-grid-2">' +
          '    <div class="field"><label>work badge name</label><input data-pf="name" data-idx="' + i + '" value="' + esc(p.name) + '" /></div>' +
          '    <div class="field"><label>category tab</label><select data-pf="category" data-idx="' + i + '">' + catOpts + '</select></div>' +
          '    <div class="field"><label>showcase template</label><select data-pf="showcaseTemplate" data-idx="' + i + '"><option value="behance"' + ((!p.showcaseTemplate || p.showcaseTemplate === 'behance') ? ' selected' : '') + '>Behance Stack</option><option value="fan"' + (p.showcaseTemplate === 'fan' ? ' selected' : '') + '>3D Fan Gallery</option><option value="marquee"' + (p.showcaseTemplate === 'marquee' ? ' selected' : '') + '>Dual Marquee</option><option value="masonry"' + (p.showcaseTemplate === 'masonry' ? ' selected' : '') + '>Masonry Grid</option></select></div>' +
          '    <div class="field"><label>video / frame aspect ratio</label><select data-pf="aspectRatio" data-idx="' + i + '">' +
          [['16:9', '16:9 — Horizontal (YouTube / Landscape)'], ['9:16', '9:16 — Vertical Reel / Shorts'], ['4:5', '4:5 — Instagram Portrait'], ['1:1', '1:1 — Square'], ['4:3', '4:3 — Classic Editorial'], ['21:9', '21:9 — Cinematic Ultrawide'], ['auto', 'Auto / Natural Ratio']].map(function (ar) {
            return '<option value="' + ar[0] + '"' + ((p.aspectRatio || '16:9') === ar[0] ? ' selected' : '') + '>' + ar[1] + '</option>';
          }).join('') + '</select></div>' +
          '    <div class="field"><label>url slug</label><input data-pf="slug" data-idx="' + i + '" value="' + esc(p.slug) + '" /></div>' +
          '    <div class="field"><label>window filename</label><input data-pf="filename" data-idx="' + i + '" value="' + esc(p.filename) + '" /></div>' +
          '    <div class="field"><label>tags (comma separated)</label><input data-pf="tags" data-idx="' + i + '" value="' + esc((p.tags || []).join(', ')) + '" /></div>' +
          '    <div class="field"><label>context / client</label><input data-pf="client" data-idx="' + i + '" value="' + esc(p.client) + '" /></div>' +
          '    <div class="field"><label>role</label><input data-pf="role" data-idx="' + i + '" value="' + esc(p.role) + '" /></div>' +
          '    <div class="field"><label>year</label><input data-pf="year" data-idx="' + i + '" value="' + esc(p.year) + '" /></div>' +
          '    <div class="field"><label>headline / tagline</label><input data-pf="tagline" data-idx="' + i + '" value="' + esc(p.tagline) + '" /></div>' +
          '    <div class="field"><label>video url (youtube / vimeo / .mp4 / local)</label><div style="display:flex;gap:6px;align-items:center;"><input data-pf="videoUrl" data-idx="' + i + '" value="' + esc(p.videoUrl || '') + '" placeholder="https://youtube.com/... or local device video" style="flex:1;" /><button type="button" class="pill-btn secondary small" data-action="local-hero-vid" data-idx="' + i + '" title="Pick video directly from your device (works offline too!)">↑ device</button></div></div>' +
          '    <div class="field"><label>behance link or embed url (auto-converts to live embed!)</label><input data-pf="behanceUrl" data-idx="' + i + '" value="' + esc(p.behanceUrl || '') + '" placeholder="https://www.behance.net/gallery/123456/... or /embed/project/..." /></div>' +
          '    <div class="field"><label>PDF deck / brand book (carousel &amp; scroll preview)</label><div style="display:flex;gap:6px;align-items:center;"><input data-pf="pdfUrl" data-idx="' + i + '" value="' + esc(p.pdfUrl || '') + '" placeholder="portfolio-content/docs/deck.pdf or URL" style="flex:1;" /><button type="button" class="pill-btn secondary small" data-action="upload-pdf" data-idx="' + i + '">↑ pdf</button></div></div>' +
          '  </div>' +
          '  <div class="field" style="margin-top:10px;"><label>copy embed code (paste Behance / Figma / Canva / Drive &lt;iframe&gt; code — renders live inside project!)</label><textarea data-pf="embedCode" data-idx="' + i + '" style="min-height:58px;font-family:ui-monospace,monospace;font-size:12px;" placeholder="&lt;iframe src=&quot;https://www.behance.net/embed/project/12345678?ilo0=1&quot; ...&gt;&lt;/iframe&gt;">' + esc(p.embedCode || '') + '</textarea></div>' +
          '  <div class="field" style="margin-top:10px;"><label>short summary</label><textarea data-pf="summary" data-idx="' + i + '" style="min-height:68px;">' + esc(p.summary) + '</textarea></div>' +
          '  <div class="admin-grid-2" style="margin-top:10px;">' +
          '    <div class="field"><label>the brief</label><textarea data-pf="story.brief" data-idx="' + i + '" style="min-height:74px;">' + esc((p.story || {}).brief) + '</textarea></div>' +
          '    <div class="field"><label>what i made</label><textarea data-pf="story.made" data-idx="' + i + '" style="min-height:74px;">' + esc((p.story || {}).made) + '</textarea></div>' +
          '  </div>' +
          '  <div class="field" style="margin-top:10px;"><label>how it landed (outcome)</label><textarea data-pf="story.outcome" data-idx="' + i + '" style="min-height:68px;">' + esc((p.story || {}).outcome) + '</textarea></div>' +
          '  <div class="admin-grid-2" style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--line);">' +
          '    <div class="field"><label>client review quote (optional)</label><input data-pf="review.quote" data-idx="' + i + '" value="' + esc((p.review || {}).quote || '') + '" placeholder="Himal delivered sharp edits ahead of deadline!" /></div>' +
          '    <div class="field"><label>review author &amp; rating (1-5)</label><div style="display:flex;gap:6px;"><input data-pf="review.author" data-idx="' + i + '" value="' + esc((p.review || {}).author || '') + '" placeholder="Client Name" style="flex:2;" /><input data-pf="review.rating" data-idx="' + i + '" value="' + esc((p.review || {}).rating || '5') + '" placeholder="5" style="width:52px;" /></div></div>' +
          '  </div>' +
          '  <div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
          '    <button type="button" class="pill-btn primary small" data-action="save" data-idx="' + i + '">save work</button>' +
          '    <button type="button" class="pill-btn secondary small" data-action="add-gallery" data-idx="' + i + '">+ add media (img / gif / mp4 / mov)</button>' +
          '    <button type="button" class="pill-btn secondary small" data-action="gh-photo" data-idx="' + i + '" title="Upload photo directly to portfolio-content/photos/ on GitHub">↑ photo → photos/</button>' +
          '    <button type="button" class="pill-btn secondary small" data-action="gh-video" data-idx="' + i + '" title="Upload video directly to portfolio-content/videos/ on GitHub">↑ video → videos/</button>' +
          '    <button type="button" class="pill-btn secondary small" data-action="save-tpl" data-idx="' + i + '" title="Save as reusable template in portfolio-content/templates/">☆ save as template</button>' +
          '    <span style="font-size:12px;color:var(--muted);">' + ((p.gallery || []).length) + ' media item(s)</span>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    var templates = Array.isArray(data.templates) ? data.templates : [];
    var ghInfo = DS.loadGitHubConfig();
    var ghOk = Boolean(ghInfo.owner && ghInfo.repo && ghInfo.token);
    var tplOptions = templates.map(function (t, ti) {
      return '<option value="' + ti + '">' + esc(t.name || ('Template ' + (ti + 1))) + '</option>';
    }).join('');

    body.innerHTML =
      '<div class="notice-box" style="margin-bottom:14px;">' +
      '  <strong>safe content vault (<code>portfolio-content/</code>):</strong> ' +
      '  your projects, saved templates, photos (<code>portfolio-content/photos/</code>), and videos (<code>portfolio-content/videos/</code>) live separately from website code files — so updating <code>index.html</code>, <code>app.js</code>, or <code>styles.css</code> never deletes your work.' +
      '  <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center;">' +
      '    <button type="button" class="pill-btn secondary small" id="vault-save-js">↓ save projects.js</button>' +
      (ghOk ? '<button type="button" class="pill-btn primary small" id="vault-rewrite-gh">↑ rewrite projects.js on github</button>' : '') +
      (templates.length
        ? '<select id="vault-tpl-select" style="padding:6px 10px;border:1px solid var(--line-strong);border-radius:999px;background:#fff;font-size:12.5px;">' + tplOptions + '</select>' +
          '<button type="button" class="pill-btn secondary small" id="vault-use-tpl">+ new from template</button>'
        : '') +
      '  </div>' +
      '</div>' +
      '<div class="admin-card" style="margin-bottom:14px;">' +
      '  <div class="admin-card-head"><h3>work page showcase template (master control only)</h3></div>' +
      '  <p style="font-size:12.5px;color:var(--muted);margin:0 0 10px;">visitors see a clean finished showcase — switch your global <code>work.html</code> layout exclusively here (all themed in Deep Navy &amp; Amber Orange).</p>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
      '    <select id="adm-work-layout-sel" style="min-width:260px;padding:8px 12px;border-radius:10px;border:1px solid var(--line-strong);background:#fff;font-weight:700;">' +
      (function () {
        var curL = (data.site && data.site.theme && data.site.theme.workLayout) || 'hybrid';
        var opts = [
          ['hybrid', 'Featured Hybrid (#ch-01 3D Fan + #ch-04 Marquee + Grid)'],
          ['fan', '3D Curved Card Fan (#ch-01)'],
          ['marquee', 'Dual-Row Infinite Marquee (#ch-04)'],
          ['jitter', 'Jitter Swiss 3:2 Grid'],
          ['masonry', 'Masonry Multi-Media Grid'],
          ['carousel', 'Full-Width Reel Carousel'],
          ['stack', 'Classic Case-Study Windows']
        ];
        return opts.map(function (o) { return '<option value="' + o[0] + '"' + (curL === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
      })() +
      '    </select>' +
      '    <button type="button" class="pill-btn primary small" id="adm-save-work-layout">apply layout</button>' +
      '    <a class="pill-btn secondary small" href="work.html" target="_blank">preview work.html ↗</a>' +
      '  </div>' +
      '</div>' +
      '<div class="admin-card" style="margin-bottom:14px;">' +
      '  <div class="admin-card-head"><h3>work category tabs (' + cats.length + ')</h3></div>' +
      '  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">' +
      cats.map(function (c, ci) {
        return '<span class="tag-pill" style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;">' + esc(c) + '<button type="button" data-adm-del-cat="' + ci + '" style="border:0;background:transparent;color:#b91c1c;cursor:pointer;font-weight:700;">×</button></span>';
      }).join('') +
      '  </div>' +
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '    <input id="adm-new-cat-name" type="text" placeholder="e.g. Reels, Commercials, Thumbnails" style="flex:1;min-width:180px;" />' +
      '    <button type="button" class="pill-btn secondary small" id="adm-add-cat-btn">+ add category tab</button>' +
      '  </div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:8px;">' +
      '  <div style="font-size:14px;color:var(--muted);">add, reorder, edit case studies, or upload images/GIFs/videos directly from your device.</div>' +
      '  <button type="button" class="pill-btn primary small" id="add-proj-btn">+ new work</button>' +
      '</div>' +
      (cards || '<p style="color:var(--muted);">no works yet.</p>');

    var saveWlBtn = document.getElementById('adm-save-work-layout');
    if (saveWlBtn) {
      saveWlBtn.onclick = function () {
        var sel = document.getElementById('adm-work-layout-sel');
        var val = sel ? sel.value : 'hybrid';
        var latest = DS.loadData();
        latest.site = latest.site || {};
        latest.site.theme = latest.site.theme || {};
        latest.site.theme.workLayout = val;
        DS.saveData(latest);
        DS.showToast('work page template set to "' + val + '" ✓ (publish data.js to update live!)');
      };
    }
    var admAddCat = document.getElementById('adm-add-cat-btn');
    if (admAddCat) {
      admAddCat.onclick = function () {
        var inp = document.getElementById('adm-new-cat-name');
        var val = (inp && inp.value || '').trim();
        if (!val) return;
        var latest = DS.loadData();
        latest.worksPage = latest.worksPage || {};
        latest.worksPage.categories = Array.isArray(latest.worksPage.categories) && latest.worksPage.categories.length ? latest.worksPage.categories.slice() : defaultCats.slice();
        if (latest.worksPage.categories.indexOf(val) === -1) latest.worksPage.categories.push(val);
        DS.saveData(latest); DS.showToast('added category "' + val + '" ✓'); renderAdmin();
      };
    }
    body.querySelectorAll('[data-adm-del-cat]').forEach(function (b) {
      b.onclick = function () {
        var ci = Number(b.getAttribute('data-adm-del-cat'));
        var latest = DS.loadData();
        latest.worksPage = latest.worksPage || {};
        var arr = Array.isArray(latest.worksPage.categories) && latest.worksPage.categories.length ? latest.worksPage.categories.slice() : defaultCats.slice();
        arr.splice(ci, 1);
        latest.worksPage.categories = arr;
        DS.saveData(latest); renderAdmin();
      };
    });

    var vsBtn = document.getElementById('vault-save-js');
    if (vsBtn) vsBtn.onclick = function () { DS.downloadProjectsVaultJs(DS.loadData()); };
    var vghBtn = document.getElementById('vault-rewrite-gh');
    if (vghBtn) {
      vghBtn.onclick = async function () {
        vghBtn.disabled = true;
        vghBtn.textContent = 'rewriting...';
        try {
          await DS.publishProjectsVaultToGitHub(DS.loadData(), 'Rewrite portfolio-content/projects.js via Master Studio');
          DS.showToast('portfolio-content/projects.js rewritten on github ✓');
        } catch (err) {
          DS.showToast(err.message);
        } finally {
          vghBtn.disabled = false;
          vghBtn.textContent = '↑ rewrite projects.js on github';
        }
      };
    }
    var useTplBtn = document.getElementById('vault-use-tpl');
    if (useTplBtn) {
      useTplBtn.onclick = function () {
        var sel = document.getElementById('vault-tpl-select');
        var ti = Number(sel && sel.value || 0);
        var latest = DS.loadData();
        var tpl = (latest.templates || [])[ti];
        if (!tpl) return;
        var num = (latest.projects || []).length + 1;
        latest.projects.unshift({
          id: 'proj-' + Date.now(),
          slug: DS.slugify((tpl.name || 'work') + '-' + num),
          name: tpl.name || 'new work',
          filename: DS.slugify(tpl.name || 'preview') + '-' + num + '.png',
          tagline: tpl.tagline || 'a crisp project headline goes here',
          summary: tpl.summary || 'write a short two-line summary of what you created.',
          tags: Array.isArray(tpl.tags) ? tpl.tags.slice() : ['design'],
          year: String(new Date().getFullYear()),
          client: tpl.client || 'personal project',
          role: tpl.role || 'visual designer',
          videoUrl: tpl.videoUrl || '',
          cover: latest.projects[0] ? latest.projects[0].cover : '',
          gallery: [],
          story: Object.assign({ brief: '', made: '', outcome: '' }, tpl.story || {})
        });
        DS.saveData(latest);
        DS.showToast('created new project from template ✓');
        renderAdmin();
      };
    }

    document.getElementById('add-proj-btn').onclick = function () {
      var latest = DS.loadData();
      var num = (latest.projects || []).length + 1;
      latest.projects.unshift({
        id: 'proj-' + Date.now(),
        slug: 'new-work-' + num,
        name: 'new work',
        filename: 'preview-' + num + '.png',
        tagline: 'a crisp project headline goes here',
        summary: 'write a short two-line summary of what you created.',
        tags: ['design', 'web', String(new Date().getFullYear())],
        year: String(new Date().getFullYear()),
        client: 'personal project',
        role: 'designer & creator',
        cover: latest.projects[0] ? latest.projects[0].cover : '',
        gallery: [],
        story: { brief: 'describe the idea.', made: 'describe your process.', outcome: 'share the result.' }
      });
      DS.saveData(latest);
      renderAdmin();
    };

    body.querySelectorAll('[data-action]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var action = btn.getAttribute('data-action');
        var idx = Number(btn.getAttribute('data-idx'));
        var latest = DS.loadData();
        var item = latest.projects[idx];
        if (!item) return;

        if (action === 'save') {
          body.querySelectorAll('[data-idx="' + idx + '"][data-pf]').forEach(function (input) {
            var field = input.getAttribute('data-pf');
            var val = input.value;
            if (field === 'slug') item.slug = DS.slugify(val);
            else if (field === 'tags') item.tags = val.split(',').map(function (t) { return t.trim(); }).filter(Boolean);
            else if (field.indexOf('story.') === 0) {
              item.story = item.story || {};
              item.story[field.split('.')[1]] = val;
            } else if (field.indexOf('review.') === 0) {
              item.review = item.review || {};
              item.review[field.split('.')[1]] = val;
            } else item[field] = val;
          });
          DS.saveData(latest);
          renderAdmin();
        } else if (action === 'del') {
          if (!confirm('delete "' + item.name + '"?')) return;
          latest.projects.splice(idx, 1);
          DS.saveData(latest);
          renderAdmin();
        } else if (action === 'dup') {
          DS.duplicateInArray(latest.projects, idx, function (c) { c.name = c.name + ' copy'; c.slug = DS.slugify(c.slug + '-copy-' + Math.floor(Math.random() * 99)); });
          DS.saveData(latest, true);
          DS.showToast('work duplicated ⧉');
          renderAdmin();
        } else if (action === 'up' && idx > 0) {
          var t1 = latest.projects[idx - 1]; latest.projects[idx - 1] = latest.projects[idx]; latest.projects[idx] = t1;
          DS.saveData(latest); renderAdmin();
        } else if (action === 'down' && idx < latest.projects.length - 1) {
          var t2 = latest.projects[idx + 1]; latest.projects[idx + 1] = latest.projects[idx]; latest.projects[idx] = t2;
          DS.saveData(latest); renderAdmin();
        } else if (action === 'cover') {
          (DS.pickUniversalMedia || DS.pickAndCompressImage)(function (mediaSrc, filename) {
            item.cover = mediaSrc;
            if (filename) item.filename = filename;
            DS.saveData(latest); renderAdmin();
          });
        } else if (action === 'add-gallery') {
          (DS.pickUniversalMedia || DS.pickAndCompressImage)(function (mediaSrc, filename, kind) {
            item.gallery = item.gallery || [];
            item.gallery.push(mediaSrc);
            DS.saveData(latest);
            DS.showToast((kind === 'video' ? 'video' : kind === 'gif' ? 'GIF' : 'image') + ' added ✓');
            renderAdmin();
          });
        } else if (action === 'upload-pdf') {
          var pPicker = document.createElement('input');
          pPicker.type = 'file';
          pPicker.accept = 'application/pdf,.pdf';
          pPicker.onchange = async function () {
            var pFile = pPicker.files && pPicker.files[0];
            if (!pFile) return;
            var cfgP = DS.loadGitHubConfig();
            if (cfgP.owner && cfgP.repo && cfgP.token && pFile.size <= 25 * 1024 * 1024) {
              var safeP = pFile.name.replace(/[^A-Za-z0-9._-]+/g, '-');
              var baseP = DS.getRepoBaseDir(cfgP);
              var relP = 'portfolio-content/docs/' + safeP;
              try {
                btn.disabled = true; btn.textContent = '...';
                var bufP = await pFile.arrayBuffer();
                await DS.uploadFileToGitHub(cfgP, (baseP ? baseP + '/' : '') + relP, DS.arrayBufferToBase64(bufP), 'Upload PDF ' + safeP);
                item.pdfUrl = relP;
                DS.saveData(latest);
                await DS.publishProjectsVaultToGitHub(latest, 'Link PDF ' + relP);
                DS.showToast('PDF uploaded & linked (' + relP + ') ✓');
                renderAdmin();
                return;
              } catch (err) {
                DS.showToast('GitHub upload failed, saving locally: ' + err.message);
              } finally { btn.disabled = false; btn.textContent = '↑ pdf'; }
            }
            try {
              var recP = await DS.saveLocalPdf(pFile);
              item.pdfUrl = 'local-pdf://' + recP.id;
              DS.saveData(latest);
              DS.showToast('PDF saved locally for preview ✓');
              renderAdmin();
            } catch (e2) { DS.showToast(e2.message || 'Could not load PDF'); }
          };
          pPicker.click();
        } else if (action === 'local-hero-vid') {
          var vPicker = document.createElement('input');
          vPicker.type = 'file';
          vPicker.accept = 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v';
          vPicker.onchange = async function () {
            var vFile = vPicker.files && vPicker.files[0];
            if (!vFile) return;
            try {
              var rec = await DS.saveLocalVideo(vFile);
              item.videoUrl = 'local-vid://' + rec.id;
              item.filename = vFile.name;
              DS.saveData(latest);
              DS.showToast('local video attached (' + vFile.name + ') ✓');
              renderAdmin();
            } catch (err) {
              DS.showToast('Video error: ' + (err && err.message ? err.message : 'try MP4/WebM/MOV'));
            }
          };
          vPicker.click();
        } else if (action === 'gh-photo' || action === 'gh-video') {
          var isVideo = action === 'gh-video';
          var cfgM = DS.loadGitHubConfig();
          if (!cfgM.owner || !cfgM.repo || !cfgM.token) {
            DS.showToast('connect github first in security & github tab');
            return;
          }
          var picker = document.createElement('input');
          picker.type = 'file';
          picker.accept = isVideo ? 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov' : 'image/*';
          picker.onchange = async function () {
            var file = picker.files && picker.files[0];
            if (!file) return;
            var safeName = file.name.replace(/[^A-Za-z0-9._-]+/g, '-');
            var subFolder = isVideo ? 'portfolio-content/videos' : 'portfolio-content/photos';
            var baseDir = DS.getRepoBaseDir(cfgM);
            var repoTarget = (baseDir ? baseDir + '/' : '') + subFolder + '/' + safeName;
            var relRef = subFolder + '/' + safeName;
            btn.disabled = true;
            var oldTxt = btn.textContent;
            btn.textContent = 'uploading...';
            try {
              var buf = await file.arrayBuffer();
              var b64 = DS.arrayBufferToBase64(buf);
              await DS.uploadFileToGitHub(cfgM, repoTarget, b64, 'Upload ' + subFolder + '/' + safeName + ' via Master Studio');
              var fresh = DS.loadData();
              var fItem = fresh.projects[idx];
              if (fItem) {
                if (isVideo) fItem.videoUrl = relRef;
                else {
                  if (!fItem.cover || String(fItem.cover).indexOf('data:image/svg+xml') === 0) fItem.cover = relRef;
                  fItem.gallery = fItem.gallery || [];
                  fItem.gallery.push(relRef);
                }
                fItem.filename = safeName;
                DS.saveData(fresh);
                await DS.publishProjectsVaultToGitHub(fresh, 'Link ' + relRef + ' in projects.js');
              }
              DS.showToast('uploaded & saved to ' + relRef + ' ✓');
              renderAdmin();
            } catch (err) {
              DS.showToast(err.message);
              btn.disabled = false;
              btn.textContent = oldTxt;
            }
          };
          picker.click();
        } else if (action === 'save-tpl') {
          var tplName = prompt('Template name (saved in portfolio-content/templates/):', item.name + ' Template');
          if (!tplName) return;
          var tplObj = {
            id: 'tpl-' + Date.now(),
            name: tplName.trim(),
            tags: Array.isArray(item.tags) ? item.tags.slice() : [],
            role: item.role || '',
            client: item.client || '',
            tagline: item.tagline || '',
            summary: item.summary || '',
            videoUrl: item.videoUrl || '',
            story: Object.assign({ brief: '', made: '', outcome: '' }, item.story || {})
          };
          latest.templates = Array.isArray(latest.templates) ? latest.templates : [];
          latest.templates.push(tplObj);
          DS.saveData(latest);
          var tplFile = DS.slugify(tplName) + '.json';
          var cfgT = DS.loadGitHubConfig();
          if (cfgT.owner && cfgT.repo && cfgT.token) {
            var baseDirT = DS.getRepoBaseDir(cfgT);
            var tplPath = (baseDirT ? baseDirT + '/' : '') + 'portfolio-content/templates/' + tplFile;
            var tplJson = JSON.stringify(tplObj, null, 2);
            var tplB64 = btoa(unescape(encodeURIComponent(tplJson)));
            DS.uploadFileToGitHub(cfgT, tplPath, tplB64, 'Save template ' + tplFile + ' in portfolio-content/templates/')
              .then(function () { return DS.publishProjectsVaultToGitHub(latest, 'Update templates list in projects.js'); })
              .then(function () { DS.showToast('template saved to portfolio-content/templates/' + tplFile + ' ✓'); })
              .catch(function (e) { DS.showToast(e.message); });
          } else {
            DS.triggerDownload(JSON.stringify(tplObj, null, 2), tplFile, 'application/json');
            DS.showToast('template saved locally & downloaded (' + tplFile + ') ✓');
          }
          renderAdmin();
        }
      });
    });
  }

  /* ---------- Tab 5: CTA, Multiple Buttons, Social Icons & Inbox ---------- */
  function renderContactTab(body, data) {
    var c = data.contact;
    var ctaList = Array.isArray(c.ctaButtons) ? c.ctaButtons : [];
    var socList = Array.isArray(c.socialLinks) ? c.socialLinks : [];
    var platforms = Object.keys(DS.SOCIAL_ICONS || { instagram: 1, linkedin: 1, github: 1, youtube: 1, x: 1, email: 1, website: 1 });
    var msgs = data.messages || [];

    var ctaRows = ctaList.map(function (b, i) {
      return '<div class="admin-grid-2" style="grid-template-columns:1fr 1fr 120px auto auto;margin-bottom:8px;align-items:end;">' +
        '<div class="field"><label>button text</label><input data-cb="label" data-idx="' + i + '" value="' + esc(b.label) + '" /></div>' +
        '<div class="field"><label>link url</label><input data-cb="url" data-idx="' + i + '" value="' + esc(b.url) + '" /></div>' +
        '<div class="field"><label>style</label><select data-cb="style" data-idx="' + i + '"><option value="primary" ' + (b.style === 'primary' ? 'selected' : '') + '>primary</option><option value="secondary" ' + (b.style !== 'primary' ? 'selected' : '') + '>secondary</option></select></div>' +
        '<button type="button" class="pill-btn secondary small" data-cb-dup="' + i + '">⧉</button>' +
        '<button type="button" class="pill-btn danger small" data-cb-del="' + i + '">×</button></div>';
    }).join('');

    var socRows = socList.map(function (s, i) {
      var opts = platforms.map(function (p) { return '<option value="' + p + '" ' + (s.platform === p ? 'selected' : '') + '>' + p + '</option>'; }).join('');
      return '<div class="admin-grid-2" style="grid-template-columns:130px 1fr 1fr auto auto;margin-bottom:8px;align-items:end;">' +
        '<div class="field"><label>icon</label><select data-sc="platform" data-idx="' + i + '">' + opts + '</select></div>' +
        '<div class="field"><label>label (optional)</label><input data-sc="label" data-idx="' + i + '" value="' + esc(s.label || '') + '" /></div>' +
        '<div class="field"><label>profile link</label><input data-sc="url" data-idx="' + i + '" value="' + esc(s.url || '') + '" /></div>' +
        '<button type="button" class="pill-btn secondary small" data-sc-dup="' + i + '">⧉</button>' +
        '<button type="button" class="pill-btn danger small" data-sc-del="' + i + '">×</button></div>';
    }).join('');

    var msgHtml = msgs
      .map(function (m, i) {
        return (
          '<div class="admin-card">' +
          '  <div class="admin-card-head">' +
          '    <div><strong>' + esc(m.subject) + '</strong><div style="font-size:12px;color:var(--muted);">from ' + esc(m.name) + ' · ' + esc(m.email) + ' · ' + esc(m.createdAt) + '</div></div>' +
          '    <button type="button" class="pill-btn danger small" data-msg-del="' + i + '">delete</button>' +
          '  </div>' +
          '  <p style="margin:0;font-size:14px;color:var(--ink);">' + esc(m.message) + '</p>' +
          '</div>'
        );
      })
      .join('');

    body.innerHTML =
      '<form id="tab-contact-form" class="form-body" style="padding:0 0 24px;border-bottom:1px solid var(--line);margin-bottom:24px;">' +
      '  <div class="field"><label>cta badge label</label><input name="ctaEyebrow" value="' + esc(c.ctaEyebrow || '') + '" /></div>' +
      '  <div class="admin-grid-2" style="grid-template-columns:1fr 1fr 1fr;">' +
      '    <div class="field"><label>headline prefix</label><input name="headlinePrefix" value="' + esc(c.headlinePrefix) + '" /></div>' +
      '    <div class="field"><label>yellow highlight words</label><input name="highlightWord" value="' + esc(c.highlightWord) + '" /></div>' +
      '    <div class="field"><label>headline suffix</label><input name="headlineSuffix" value="' + esc(c.headlineSuffix) + '" /></div>' +
      '  </div>' +
      '  <div class="field"><label>cta / contact intro</label><textarea name="intro" style="min-height:70px;">' + esc(c.intro) + '</textarea></div>' +
      '  <div class="admin-card"><div class="admin-card-head"><h3>cta buttons (' + ctaList.length + ')</h3><button type="button" class="pill-btn secondary small" id="add-cb-btn">+ add cta button</button></div>' + (ctaRows || '<p style="font-size:13px;color:var(--muted);">no buttons yet.</p>') + '</div>' +
      '  <div class="admin-card"><div class="admin-card-head"><h3>social media icons (' + socList.length + ')</h3><button type="button" class="pill-btn secondary small" id="add-sc-btn">+ add social icon</button></div>' + (socRows || '<p style="font-size:13px;color:var(--muted);">no social icons yet.</p>') + '</div>' +
      '  <div><button type="submit" class="pill-btn primary">save cta, buttons &amp; socials</button></div>' +
      '</form>' +
      '<h3 style="margin:0 0 12px;">saved local messages (' + msgs.length + ')</h3>' +
      (msgHtml || '<p style="color:var(--muted);font-size:14px;">messages submitted on contact.html are saved locally in this browser.</p>');

    document.getElementById('add-cb-btn').onclick = function () {
      var latest = DS.loadData(); latest.contact.ctaButtons = latest.contact.ctaButtons || [];
      latest.contact.ctaButtons.push({ id: 'cta-' + Date.now(), label: 'new button', url: 'https://example.com', style: 'secondary' });
      DS.saveData(latest); renderAdmin();
    };
    document.getElementById('add-sc-btn').onclick = function () {
      var latest = DS.loadData(); latest.contact.socialLinks = latest.contact.socialLinks || [];
      latest.contact.socialLinks.push({ id: 'soc-' + Date.now(), platform: 'instagram', label: 'Instagram', url: 'https://instagram.com' });
      DS.saveData(latest); renderAdmin();
    };
    body.querySelectorAll('[data-cb-dup]').forEach(function (b) { b.onclick = function () { var d = DS.loadData(); DS.duplicateInArray(d.contact.ctaButtons, Number(b.getAttribute('data-cb-dup'))); DS.saveData(d); renderAdmin(); }; });
    body.querySelectorAll('[data-cb-del]').forEach(function (b) { b.onclick = function () { var d = DS.loadData(); d.contact.ctaButtons.splice(Number(b.getAttribute('data-cb-del')), 1); DS.saveData(d); renderAdmin(); }; });
    body.querySelectorAll('[data-sc-dup]').forEach(function (b) { b.onclick = function () { var d = DS.loadData(); DS.duplicateInArray(d.contact.socialLinks, Number(b.getAttribute('data-sc-dup'))); DS.saveData(d); renderAdmin(); }; });
    body.querySelectorAll('[data-sc-del]').forEach(function (b) { b.onclick = function () { var d = DS.loadData(); d.contact.socialLinks.splice(Number(b.getAttribute('data-sc-del')), 1); DS.saveData(d); renderAdmin(); }; });

    document.getElementById('tab-contact-form').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var latest = DS.loadData();
      latest.contact.ctaEyebrow = fd.get('ctaEyebrow');
      latest.contact.headlinePrefix = fd.get('headlinePrefix');
      latest.contact.highlightWord = fd.get('highlightWord');
      latest.contact.headlineSuffix = fd.get('headlineSuffix');
      latest.contact.intro = fd.get('intro');
      latest.contact.ctaButtons = (latest.contact.ctaButtons || []).map(function (b, i) {
        return { id: b.id, label: body.querySelector('[data-cb="label"][data-idx="' + i + '"]').value, url: body.querySelector('[data-cb="url"][data-idx="' + i + '"]').value, style: body.querySelector('[data-cb="style"][data-idx="' + i + '"]').value };
      });
      latest.contact.socialLinks = (latest.contact.socialLinks || []).map(function (s, i) {
        return { id: s.id, platform: body.querySelector('[data-sc="platform"][data-idx="' + i + '"]').value, label: body.querySelector('[data-sc="label"][data-idx="' + i + '"]').value, url: body.querySelector('[data-sc="url"][data-idx="' + i + '"]').value };
      });
      DS.saveData(latest);
    };

    body.querySelectorAll('[data-msg-del]').forEach(function (btn) {
      btn.onclick = function () {
        var latest = DS.loadData();
        latest.messages.splice(Number(btn.getAttribute('data-msg-del')), 1);
        DS.saveData(latest);
        renderAdmin();
      };
    });
  }

  /* ---------- Tab 6: Security & GitHub Publish ---------- */
  function renderMusicTab(body, data) {
    if (!data.site) data.site = {};
    if (!data.site.music) data.site.music = { autoplay: true, urls: [] };
    if (!Array.isArray(data.site.music.urls)) data.site.music.urls = [];
    var m = data.site.music;
    body.innerHTML =
      '<div class="admin-head"><div><h2>background music (a1 playlist)</h2><p style="margin:4px 0 0;color:var(--muted);font-size:13.5px;">upload songs locally (persists in your browser &amp; syncs with home!) or add hosted mp3 urls so every github pages visitor hears them.</p></div></div>' +
      '<div class="admin-card">' +
      '  <label style="display:flex;align-items:center;gap:10px;font-weight:700;cursor:pointer;margin-bottom:10px;">' +
      '    <input type="checkbox" id="mus-autoplay"' + (m.autoplay !== false ? ' checked' : '') + ' />' +
      '    <span>Autoplay music on landing page (starts immediately or on first tap if browser blocks)</span>' +
      '  </label>' +
      '  <div class="mus-row" style="margin-top:8px;border-top:1px solid var(--line);padding-top:10px;">' +
      '    <div><strong>Built-in Default Ambient Beat</strong><br/><small style="color:var(--muted);">' + (m.defaultSynthEnabled !== false ? 'ON — plays when no custom song is added' : 'OFF (removed) — only your own songs will play') + '</small></div>' +
      '    <button type="button" class="pill-btn secondary small" id="mus-default-toggle" style="' + (m.defaultSynthEnabled !== false ? 'color:#b91c1c;' : 'color:#166534;') + '">' + (m.defaultSynthEnabled !== false ? 'remove default music' : 'turn default back on') + '</button>' +
      '  </div>' +
      '</div>' +
      '<div class="admin-card">' +
      '  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:8px;">' +
      '    <div><strong>Background Songs (Uploaded to GitHub — ALL Visitors Hear Them)</strong><br/><small style="color:var(--muted);">uploads straight to <code>portfolio-content/</code> &amp; updates <code>data.js</code> automatically (no deleting old files!)</small></div>' +
      '    <button type="button" class="pill-btn primary small" id="mus-gh-upload-btn">↑ upload song to github (mp3 / wav / m4a)</button>' +
      '    <input type="file" id="mus-gh-file-input" accept="audio/*,.mp3,.wav,.m4a,.ogg" hidden />' +
      '  </div>' +
      '  <small id="mus-gh-status" style="display:none;color:var(--muted);margin-bottom:8px;"></small>' +
      '  <div id="mus-url-list" style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;"></div>' +
      '  <div style="display:flex;flex-wrap:wrap;gap:8px;">' +
      '    <input id="mus-url-name" type="text" placeholder="Song title (e.g. Intro Beat)" style="flex:1;min-width:140px;" />' +
      '    <input id="mus-url-val" type="text" placeholder="portfolio-content/song.mp3 or https://.../song.mp3" style="flex:2;min-width:200px;" />' +
      '    <button type="button" class="pill-btn secondary small" id="mus-url-add">+ add url</button>' +
      '  </div>' +
      '</div>' +
      '<audio id="mus-preview" controls style="width:100%;margin-top:8px;display:none;"></audio>';

    document.getElementById('mus-autoplay').addEventListener('change', function (e) {
      var d = DS.loadData();
      if (!d.site.music) d.site.music = { autoplay: true, defaultSynthEnabled: true, urls: [] };
      d.site.music.autoplay = !!e.target.checked;
      DS.saveData(d);
      DS.showToast('Autoplay ' + (e.target.checked ? 'enabled' : 'disabled') + ' ✓');
    });

    var defBtn = document.getElementById('mus-default-toggle');
    if (defBtn) {
      defBtn.onclick = function () {
        var d = DS.loadData();
        if (!d.site.music) d.site.music = { autoplay: true, defaultSynthEnabled: true, urls: [] };
        var currentlyOn = d.site.music.defaultSynthEnabled !== false;
        d.site.music.defaultSynthEnabled = !currentlyOn;
        DS.saveData(d);
        DS.showToast(currentlyOn ? 'Default music removed! Rewrite data.js to update live ✓' : 'Default ambient music turned ON ✓');
        renderAdmin();
      };
    }

    function drawUrls() {
      var d = DS.loadData();
      var urls = (d.site && d.site.music && Array.isArray(d.site.music.urls)) ? d.site.music.urls : [];
      var box = document.getElementById('mus-url-list');
      if (!urls.length) {
        box.innerHTML = '<em style="color:var(--muted);font-size:13px;">no public urls added yet. tip: drop intro-track.mp3 into dockfolio-studio/ and add it here.</em>';
        return;
      }
      box.innerHTML = urls.map(function (u, idx) {
        return '<div class="mus-row"><div><strong>' + esc(u.name || 'Track') + '</strong><br/><small style="color:var(--muted);">' + esc(u.url) + '</small></div>' +
          '<div style="display:flex;gap:6px;"><button type="button" class="pill-btn secondary small" data-prev-url="' + esc(u.url) + '">▶ play</button><button type="button" class="pill-btn secondary small" data-del-url="' + idx + '" style="color:#b91c1c;">remove</button></div></div>';
      }).join('');
      box.querySelectorAll('[data-prev-url]').forEach(function (btn) {
        btn.onclick = function () {
          var pv = document.getElementById('mus-preview');
          pv.style.display = 'block'; pv.src = btn.getAttribute('data-prev-url'); pv.play().catch(function () {});
        };
      });
      box.querySelectorAll('[data-del-url]').forEach(function (btn) {
        btn.onclick = function () {
          var d2 = DS.loadData();
          d2.site.music.urls.splice(Number(btn.getAttribute('data-del-url')), 1);
          DS.saveData(d2); drawUrls();
          DS.showToast('Removed URL song ✓');
        };
      });
    }

    function drawLocal() {
      var box = document.getElementById('mus-local-list');
      if (!DS.loadMusicTracks) { box.innerHTML = '<em>music store unavailable</em>'; return; }
      DS.loadMusicTracks().then(function (tracks) {
        if (!tracks.length) {
          box.innerHTML = '<em style="color:var(--muted);font-size:13px;">no uploaded songs yet — click "+ upload mp3 / wav / m4a" above.</em>';
          return;
        }
        box.innerHTML = tracks.map(function (t) {
          var mb = ((t.size || 0) / (1024 * 1024)).toFixed(2);
          return '<div class="mus-row"><div><strong>♪ ' + esc(t.name) + '</strong><br/><small style="color:var(--muted);">' + mb + ' MB · saved locally</small></div>' +
            '<div style="display:flex;gap:6px;"><button type="button" class="pill-btn secondary small" data-prev-id="' + esc(t.id) + '">▶ play</button><button type="button" class="pill-btn secondary small" data-del-id="' + esc(t.id) + '" style="color:#b91c1c;">remove</button></div></div>';
        }).join('');
        box.querySelectorAll('[data-prev-id]').forEach(function (btn) {
          btn.onclick = function () {
            var id = btn.getAttribute('data-prev-id');
            var hit = tracks.filter(function (x) { return x.id === id; })[0];
            if (!hit) return;
            var pv = document.getElementById('mus-preview');
            var ext = String(hit.name || '').toLowerCase().split('.').pop();
            var mime = hit.type || (ext === 'wav' ? 'audio/wav' : ext === 'm4a' ? 'audio/mp4' : ext === 'ogg' ? 'audio/ogg' : 'audio/mpeg');
            var typed = hit.data instanceof ArrayBuffer ? new Blob([hit.data], { type: mime }) : new Blob([hit.blob], { type: mime });
            pv.style.display = 'block'; pv.volume = 0.85; pv.src = URL.createObjectURL(typed);
            pv.play().catch(function (err) { DS.showToast('Playback error: ' + (err && err.message ? err.message : 'try MP3/WAV')); });
          };
        });
        box.querySelectorAll('[data-del-id]').forEach(function (btn) {
          btn.onclick = function () {
            DS.removeMusicTrack(btn.getAttribute('data-del-id')).then(function () {
              DS.showToast('Removed song ✓'); drawLocal();
            });
          };
        });
      });
    }

    var ghMusBtn = document.getElementById('mus-gh-upload-btn');
    var ghMusIn = document.getElementById('mus-gh-file-input');
    var ghMusStat = document.getElementById('mus-gh-status');
    if (ghMusBtn && ghMusIn) {
      ghMusBtn.onclick = function () { ghMusIn.value = ''; ghMusIn.click(); };
      ghMusIn.addEventListener('change', async function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var cfg = DS.loadGitHubConfig();
        if (!cfg.owner || !cfg.repo || !cfg.token) {
          DS.showToast('Connect GitHub first in ⇄ security & github tab');
          return;
        }
        var safeName = file.name.replace(/[^A-Za-z0-9._-]+/g, '-');
        var baseDir = DS.getRepoBaseDir(cfg);
        var relRef = 'portfolio-content/' + safeName;
        var repoTarget = (baseDir ? baseDir + '/' : '') + relRef;
        ghMusBtn.disabled = true;
        ghMusBtn.textContent = 'uploading...';
        if (ghMusStat) { ghMusStat.style.display = 'block'; ghMusStat.textContent = 'uploading ' + safeName + ' to GitHub...'; }
        try {
          var buf = await file.arrayBuffer();
          var b64 = DS.arrayBufferToBase64(buf);
          await DS.uploadFileToGitHub(cfg, repoTarget, b64, 'Upload background song ' + safeName);
          var d = DS.loadData();
          if (!d.site.music) d.site.music = { autoplay: true, defaultSynthEnabled: false, urls: [] };
          if (!Array.isArray(d.site.music.urls)) d.site.music.urls = [];
          d.site.music.urls.push({ name: file.name.replace(/\.[^.]+$/, ''), url: relRef });
          d.site.music.defaultSynthEnabled = false;
          DS.saveData(d);
          await DS.publishToGitHub(d, 'Add public song ' + safeName + ' & disable default synth');
          if (ghMusStat) ghMusStat.textContent = '✓ uploaded ' + relRef + ' & updated data.js — live in ~30s!';
          DS.showToast('Song uploaded & live on GitHub ✓');
          drawUrls();
        } catch (err) {
          if (ghMusStat) ghMusStat.textContent = '✗ ' + err.message;
          DS.showToast(err.message);
        } finally {
          ghMusBtn.disabled = false;
          ghMusBtn.textContent = '↑ upload song to github (mp3 / wav / m4a)';
        }
      });
    }
    document.getElementById('mus-url-add').onclick = function () {
      var nm = document.getElementById('mus-url-name').value.trim();
      var ur = document.getElementById('mus-url-val').value.trim();
      if (!ur) { DS.showToast('Enter a song URL or filename first.'); return; }
      var d = DS.loadData();
      if (!d.site.music) d.site.music = { autoplay: true, urls: [] };
      if (!Array.isArray(d.site.music.urls)) d.site.music.urls = [];
      d.site.music.urls.push({ name: nm || ur.split('/').pop(), url: ur });
      DS.saveData(d);
      document.getElementById('mus-url-name').value = '';
      document.getElementById('mus-url-val').value = '';
      drawUrls();
      DS.showToast('Added public song URL ✓');
    };
    drawUrls();
  }

  function renderSecurityGitHubTab(body) {
    var gh = DS.loadGitHubConfig();
    var connected = Boolean(gh.owner && gh.repo && gh.token);
    var derivedFolder = (gh.path || 'data.js').indexOf('/') !== -1
      ? (gh.path || 'data.js').replace(/\/[^/]*$/, '').replace(/^\/+|\/+$/g, '')
      : '';
    body.innerHTML =
      '<div class="notice-box">' +
      '  <strong>never delete old files on github again:</strong><br/>' +
      '  every file upload below fetches the latest remote SHA with <code>cache: no-store</code>, overwrites the existing file in place (with automatic retry on <code>409</code> conflicts), and your GitHub Pages workflow automatically stamps a fresh commit hash onto every HTML file so visitors always see the newest version!' +
      '</div>' +
      '<div class="admin-card">' +
      '  <div class="admin-card-head"><h3>github live publish ' + (connected ? '<span class="tag-pill" style="background:#dcfce7;color:#166534;border-color:#bbf7d0;">connected</span>' : '') + '</h3></div>' +
      '  <form id="gh-config-form" class="form-body" style="padding:0;">' +
      '    <div class="admin-grid-2">' +
      '      <div class="field"><label>github username</label><input id="gh-owner" value="' + esc(gh.owner) + '" placeholder="himaload07" required /></div>' +
      '      <div class="field"><label>repository name</label><input id="gh-repo" value="' + esc(gh.repo) + '" placeholder="my-portfolio" required /></div>' +
      '      <div class="field"><label>branch</label><input id="gh-branch" value="' + esc(gh.branch || 'main') + '" required /></div>' +
      '      <div class="field"><label>data.js path in repo (<code>data.js</code> at root, or <code>dockfolio-studio/data.js</code>)</label><input id="gh-path" value="' + esc(gh.path || 'data.js') + '" placeholder="data.js" required /></div>' +
      '    </div>' +
      '    <div class="field"><label>fine-grained personal access token (contents: read &amp; write)</label><input id="gh-token" type="password" value="' + esc(gh.token) + '" placeholder="github_pat_..." required /></div>' +
      '    <div class="field"><label>commit message (optional)</label><input id="gh-commit-msg" value="Update portfolio via Master Studio" /></div>' +
      '    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
      '      <button type="submit" class="pill-btn secondary small">save connection</button>' +
      '      <button type="button" class="pill-btn primary small" id="gh-publish-btn">↑ rewrite data.js</button>' +
      '      <button type="button" class="pill-btn primary small" id="gh-rewrite-vault-btn" style="background:#0f2138;border-color:#0f2138;">↑ rewrite projects.js (vault)</button>' +
      '      <button type="button" class="pill-btn secondary small" id="gh-rewrite-both-btn">↑ rewrite both (data + vault)</button>' +
      (connected ? '<button type="button" class="pill-btn danger small" id="gh-disconnect-btn">disconnect</button>' : '') +
      '    </div>' +
      '    <p id="gh-status" style="font-size:13px;margin:6px 0 0;display:none;"></p>' +
      '  </form>' +
      '</div>' +
      '<div class="admin-card">' +
      '  <div class="admin-card-head"><h3>replace / upload any site files on github (no delete needed)</h3></div>' +
      '  <p style="font-size:13px;color:var(--muted);margin:0 0 10px;line-height:1.5;">pick a target folder below and select updated files (<code>.html</code>, <code>.js</code>, <code>.css</code>, photos, videos, templates) to rewrite them directly on GitHub without deleting old files first.</p>' +
      '  <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">' +
      '    <button type="button" class="pill-btn secondary small" data-ghdir="">code root</button>' +
      '    <button type="button" class="pill-btn secondary small" data-ghdir="portfolio-content">portfolio-content/</button>' +
      '    <button type="button" class="pill-btn secondary small" data-ghdir="portfolio-content/photos">photos/</button>' +
      '    <button type="button" class="pill-btn secondary small" data-ghdir="portfolio-content/videos">videos/</button>' +
      '    <button type="button" class="pill-btn secondary small" data-ghdir="portfolio-content/templates">templates/</button>' +
      '  </div>' +
      '  <div class="field" style="max-width:380px;"><label>target folder in repo (blank = repo root)</label><input id="gh-upload-dir" value="' + esc(derivedFolder) + '" placeholder="(root) or portfolio-content/photos" /></div>' +
      '  <input type="file" id="gh-multi-files" multiple accept=".html,.js,.css,.png,.jpg,.jpeg,.webp,.svg,.gif,.ico,.json,.yml,.yaml,.md,.mp3,.wav,.m4a,.ogg,.mp4,.webm,.mov,.nojekyll,.gitignore" style="display:none;" />' +
      '  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
      '    <button type="button" class="pill-btn primary small" id="gh-upload-files-btn">↑ select &amp; overwrite files on github</button>' +
      (connected ? '<a class="pill-btn secondary small" href="https://github.com/' + esc(encodeURIComponent(gh.owner)) + '/' + esc(encodeURIComponent(gh.repo)) + '/actions" target="_blank" rel="noopener">check deploy status ↗</a>' : '') +
      '  </div>' +
      '  <div id="gh-upload-log" style="display:none;margin-top:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:#f8fafc;font-family:ui-monospace,monospace;font-size:12px;line-height:1.65;max-height:220px;overflow:auto;"></div>' +
      '</div>' +
      '<div class="admin-card">' +
      '  <h3 style="margin:0 0 10px;">change master password</h3>' +
      '  <form id="pw-change-form" class="form-body" style="padding:0;">' +
      '    <div class="admin-grid-2">' +
      '      <div class="field"><label>new master password (min 6 chars)</label><input type="password" id="new-pw-1" minlength="6" required /></div>' +
      '      <div class="field"><label>confirm new password</label><input type="password" id="new-pw-2" minlength="6" required /></div>' +
      '    </div>' +
      '    <p id="pw-msg" class="error-text" style="display:none;"></p>' +
      '    <div><button type="submit" class="pill-btn primary small">update master password</button></div>' +
      '  </form>' +
      '</div>' +
      '<div class="admin-card">' +
      '  <h3 style="margin:0 0 10px;">manual save, cache refresh &amp; backup</h3>' +
      '  <div style="display:flex;flex-wrap:wrap;gap:10px;">' +
      '    <button type="button" class="pill-btn secondary small" id="sec-pull-live">↻ pull latest live data.js</button>' +
      '    <button type="button" class="pill-btn secondary small" id="sec-save-js">↓ save updated data.js</button>' +
      '    <button type="button" class="pill-btn secondary small" id="sec-export-json">export backup .json</button>' +
      '    <button type="button" class="pill-btn secondary small" id="sec-import-json">import backup .json</button>' +
      '    <button type="button" class="pill-btn danger small" id="sec-reset">reset to defaults</button>' +
      '  </div>' +
      '</div>';

    function collectGh() {
      var cfg = {
        owner: document.getElementById('gh-owner').value.trim(),
        repo: document.getElementById('gh-repo').value.trim(),
        branch: document.getElementById('gh-branch').value.trim() || 'main',
        path: document.getElementById('gh-path').value.trim() || 'data.js',
        token: document.getElementById('gh-token').value.trim()
      };
      DS.saveGitHubConfig(cfg);
      return cfg;
    }

    document.getElementById('gh-config-form').onsubmit = function (e) {
      e.preventDefault();
      collectGh();
      DS.showToast('github connection saved in this browser ✓');
      renderAdmin();
    };

    document.getElementById('gh-publish-btn').onclick = async function () {
      var status = document.getElementById('gh-status');
      collectGh();
      status.style.display = 'block';
      status.className = '';
      status.textContent = 'fetching latest SHA & rewriting data.js on github...';
      try {
        var msg = document.getElementById('gh-commit-msg').value.trim() || 'Rewrite data.js via Master Studio';
        var res = await DS.publishToGitHub(DS.loadData(), msg);
        var url = res && res.commit && res.commit.html_url;
        status.className = 'success-text';
        status.innerHTML = 'data.js ' + (res && res._action === 'created' ? 'created' : 'rewritten') + ' ✓ github pages will auto-stamp cache & rebuild in ~30s.' + (url ? ' <a href="' + esc(url) + '" target="_blank" style="text-decoration:underline;">view commit ↗</a>' : '');
        DS.showToast('data.js rewritten on github ✓');
      } catch (err) {
        status.className = 'error-text';
        status.textContent = err.message;
      }
    };

    var rwVaultBtn = document.getElementById('gh-rewrite-vault-btn');
    if (rwVaultBtn) {
      rwVaultBtn.onclick = async function () {
        var status = document.getElementById('gh-status');
        collectGh();
        status.style.display = 'block';
        status.className = '';
        status.textContent = 'rewriting portfolio-content/projects.js on github...';
        try {
          var msg = document.getElementById('gh-commit-msg').value.trim() || 'Rewrite portfolio-content/projects.js via Master Studio';
          var res = await DS.publishProjectsVaultToGitHub(DS.loadData(), msg);
          var url = res && res.commit && res.commit.html_url;
          status.className = 'success-text';
          status.innerHTML = 'portfolio-content/projects.js ' + (res && res._action === 'created' ? 'created' : 'rewritten') + ' ✓ (code files untouched!)' + (url ? ' <a href="' + esc(url) + '" target="_blank" style="text-decoration:underline;">view commit ↗</a>' : '');
          DS.showToast('projects.js vault rewritten ✓');
        } catch (err) {
          status.className = 'error-text';
          status.textContent = err.message;
        }
      };
    }

    var rwBothBtn = document.getElementById('gh-rewrite-both-btn');
    if (rwBothBtn) {
      rwBothBtn.onclick = async function () {
        var status = document.getElementById('gh-status');
        collectGh();
        status.style.display = 'block';
        status.className = '';
        status.textContent = 'rewriting data.js + portfolio-content/projects.js...';
        try {
          var msg = document.getElementById('gh-commit-msg').value.trim() || 'Rewrite data.js & projects.js vault via Master Studio';
          var cur = DS.loadData();
          await DS.publishToGitHub(cur, msg + ' (data.js)');
          var res2 = await DS.publishProjectsVaultToGitHub(cur, msg + ' (projects.js)');
          var url = res2 && res2.commit && res2.commit.html_url;
          status.className = 'success-text';
          status.innerHTML = 'both data.js &amp; portfolio-content/projects.js rewritten ✓ github pages rebuilding in ~30s.' + (url ? ' <a href="' + esc(url) + '" target="_blank" style="text-decoration:underline;">view commit ↗</a>' : '');
          DS.showToast('both files rewritten on github ✓');
        } catch (err) {
          status.className = 'error-text';
          status.textContent = err.message;
        }
      };
    }

    body.querySelectorAll('[data-ghdir]').forEach(function (chip) {
      chip.onclick = function () {
        var sub = chip.getAttribute('data-ghdir') || '';
        var base = derivedFolder;
        var full = base && sub ? (base + '/' + sub) : (sub || base);
        var inp = document.getElementById('gh-upload-dir');
        if (inp) inp.value = full;
        DS.showToast('target folder set to ' + (full || '(repo root)'));
      };
    });

    var multiInput = document.getElementById('gh-multi-files');
    var multiBtn = document.getElementById('gh-upload-files-btn');
    var uploadLog = document.getElementById('gh-upload-log');
    if (multiBtn && multiInput && uploadLog) {
      multiBtn.onclick = function () { multiInput.value = ''; multiInput.click(); };
      multiInput.onchange = async function () {
        var files = Array.prototype.slice.call(multiInput.files || []);
        if (!files.length) return;
        var cfg = collectGh();
        var dir = (document.getElementById('gh-upload-dir').value || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
        var msgBase = document.getElementById('gh-commit-msg').value.trim() || 'Update portfolio files via Master Studio';
        uploadLog.style.display = 'block';
        uploadLog.innerHTML = 'preparing ' + files.length + ' file(s)...';
        multiBtn.disabled = true;
        multiBtn.textContent = 'uploading...';
        var lines = [];
        var okCount = 0;
        for (var i = 0; i < files.length; i++) {
          var f = files[i];
          var relPath = dir ? (dir + '/' + f.name) : f.name;
          lines.push('⏳ uploading ' + esc(relPath) + '...');
          uploadLog.innerHTML = lines.join('<br/>');
          try {
            var buf = await f.arrayBuffer();
            var b64 = DS.arrayBufferToBase64(buf);
            var res = await DS.uploadFileToGitHub(cfg, relPath, b64, msgBase + ' (' + f.name + ')');
            var act = res && res._action === 'created' ? 'created' : 'overwritten';
            lines[lines.length - 1] = '<span style="color:#166534;">✓ ' + esc(relPath) + ' — ' + act + '</span>';
            okCount++;
          } catch (err) {
            lines[lines.length - 1] = '<span style="color:#b91c1c;">✗ ' + esc(relPath) + ' — ' + esc(err.message) + '</span>';
          }
          uploadLog.innerHTML = lines.join('<br/>');
          uploadLog.scrollTop = uploadLog.scrollHeight;
        }
        lines.push('<strong>done: ' + okCount + '/' + files.length + ' uploaded. github actions will auto-deploy &amp; bust cache in ~30s.</strong>');
        uploadLog.innerHTML = lines.join('<br/>');
        multiBtn.disabled = false;
        multiBtn.textContent = '↑ select & overwrite files on github';
        if (okCount === files.length) DS.showToast('uploaded ' + okCount + ' file(s) to github ✓');
      };
    }

    var pullBtn = document.getElementById('sec-pull-live');
    if (pullBtn) {
      pullBtn.onclick = async function () {
        pullBtn.textContent = 'refreshing...';
        var updated = await DS.syncLiveDataFreshness(true);
        pullBtn.textContent = '↻ pull latest live data.js';
        if (updated) {
          DS.showToast('loaded latest live data.js ✓');
          renderAdmin();
        } else {
          DS.showToast('could not fetch live data.js (works on http/https sites)');
        }
      };
    }

    var discBtn = document.getElementById('gh-disconnect-btn');
    if (discBtn) {
      discBtn.onclick = function () {
        if (!confirm('remove saved github token from this browser?')) return;
        DS.clearGitHubConfig();
        renderAdmin();
      };
    }

    document.getElementById('pw-change-form').onsubmit = function (e) {
      e.preventDefault();
      var p1 = document.getElementById('new-pw-1').value;
      var p2 = document.getElementById('new-pw-2').value;
      var msg = document.getElementById('pw-msg');
      if (p1 !== p2) {
        msg.className = 'error-text';
        msg.textContent = 'passwords do not match.';
        msg.style.display = 'block';
        return;
      }
      DS.updateMasterPassword(p1, DS.loadData());
      msg.className = 'success-text';
      msg.textContent = 'master password updated! publish to github or save data.js to make it permanent.';
      msg.style.display = 'block';
      document.getElementById('new-pw-1').value = '';
      document.getElementById('new-pw-2').value = '';
      DS.showToast('master password updated ✓');
    };

    document.getElementById('sec-save-js').onclick = function () { DS.downloadDataJs(DS.loadData()); };
    document.getElementById('sec-export-json').onclick = function () { DS.downloadJsonBackup(DS.loadData()); };
    document.getElementById('sec-import-json').onclick = function () {
      var input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json,application/json';
      input.onchange = function () {
        var file = input.files && input.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          try {
            var parsed = JSON.parse(ev.target.result);
            DS.saveData(parsed);
            DS.applyTheme(parsed);
            renderAdmin();
            DS.showToast('backup imported ✓');
          } catch (err) {
            DS.showToast('invalid json backup file');
          }
        };
        reader.readAsText(file);
      };
      input.click();
    };
    document.getElementById('sec-reset').onclick = function () {
      if (!confirm('reset all edits back to the starter template?')) return;
      DS.resetData();
      DS.applyTheme(DS.loadData());
      renderAdmin();
      DS.showToast('reset complete');
    };
  }

  document.addEventListener('DOMContentLoaded', renderAdmin);
})();
