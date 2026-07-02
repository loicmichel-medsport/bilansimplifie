/* app.js — Générateur de compte rendu de consultation */
(function () {
  'use strict';

  var MEDS = window.LOCAL_MEDICAMENTS || [];
  var ANTECEDENTS = window.LOCAL_ANTECEDENTS || [];
  var TYPES = window.CONSULTATION_TYPES || [];

  /* ---------- Utils ---------- */
  function $(id) { return document.getElementById(id); }

  function norm(s) {
    return (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim();
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var ctx = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Recherche locale ---------- */
  function localSearch(list, query, limit) {
    var q = norm(query);
    if (!q) return [];
    var starts = [], contains = [];
    for (var i = 0; i < list.length; i++) {
      var n = norm(list[i]);
      var idx = n.indexOf(q);
      if (idx === 0) starts.push(list[i]);
      else if (idx > 0) contains.push(list[i]);
      if (starts.length >= limit) break;
    }
    return starts.concat(contains).slice(0, limit);
  }

  /* ---------- Recherche en ligne (Wikipédia FR) ---------- */
  function wikiSearch(query) {
    var url = 'https://fr.wikipedia.org/w/api.php?action=opensearch&limit=6&namespace=0&format=json&origin=*&search='
      + encodeURIComponent(query);
    return fetch(url)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !Array.isArray(data[1])) return [];
        return data[1];
      })
      .catch(function () { return []; });
  }

  /* ---------- Champ à chips avec auto-complétion ---------- */
  function TagField(opts) {
    this.input = opts.input;
    this.listEl = opts.listEl;
    this.chipsEl = opts.chipsEl;
    this.localList = opts.localList;
    this.rasEl = opts.rasEl || null;
    this.placeholder = opts.input.placeholder;
    this.values = [];
    this.suggestions = [];
    this.active = -1;
    this.reqId = 0;
    this._bind();
  }

  TagField.prototype._bind = function () {
    var self = this;
    var run = debounce(function () { self._fetch(self.input.value); }, 220);
    this.input.addEventListener('input', function () {
      self._renderLocal(self.input.value);
      run();
    });
    this.input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); self._move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); self._move(-1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (self.active >= 0 && self.suggestions[self.active]) {
          self.add(self.suggestions[self.active].label);
        } else if (self.input.value.trim()) {
          self.add(self.input.value.trim());
        }
      } else if (e.key === 'Escape') {
        self._close();
      }
    });
    this.input.addEventListener('blur', function () {
      setTimeout(function () { self._close(); }, 150);
    });
    if (this.rasEl) {
      this.rasEl.addEventListener('change', function () { self._applyRas(); });
    }
  };

  TagField.prototype._applyRas = function () {
    var on = this.rasEl && this.rasEl.checked;
    this.input.disabled = on;
    this.input.placeholder = on ? 'RAS' : this.placeholder;
    var wrap = this.input.closest('.tagfield');
    if (wrap) wrap.classList.toggle('ras-on', !!on);
    if (on) this._close();
  };

  TagField.prototype._renderLocal = function (q) {
    var local = localSearch(this.localList, q, 8).map(function (l) {
      return { label: l, src: 'liste' };
    });
    this.suggestions = this._dedupe(local);
    this._renderList();
  };

  TagField.prototype._fetch = function (q) {
    var self = this;
    q = (q || '').trim();
    if (q.length < 2) { this._close(); return; }
    var myId = ++this.reqId;
    wikiSearch(q).then(function (titles) {
      if (myId !== self.reqId) return;
      var local = localSearch(self.localList, q, 6).map(function (l) {
        return { label: l, src: 'liste' };
      });
      var wiki = titles.map(function (t) { return { label: t, src: 'wiki' }; });
      self.suggestions = self._dedupe(local.concat(wiki)).slice(0, 12);
      self.active = -1;
      self._renderList();
    });
  };

  TagField.prototype._dedupe = function (arr) {
    var seen = {}, out = [];
    var taken = {};
    this.values.forEach(function (v) { taken[norm(v)] = true; });
    arr.forEach(function (it) {
      var k = norm(it.label);
      if (!k || seen[k] || taken[k]) return;
      seen[k] = true;
      out.push(it);
    });
    return out;
  };

  TagField.prototype._renderList = function () {
    var self = this;
    var ul = this.listEl;
    ul.innerHTML = '';
    if (!this.suggestions.length) { this._close(); return; }
    this.suggestions.forEach(function (s, i) {
      var li = document.createElement('li');
      li.className = 'ac-item' + (i === self.active ? ' active' : '');
      li.setAttribute('role', 'option');
      var span = document.createElement('span');
      span.textContent = s.label;
      var tag = document.createElement('span');
      tag.className = 'ac-src' + (s.src === 'wiki' ? ' wiki' : '');
      tag.textContent = s.src === 'wiki' ? 'Wikipédia' : 'liste';
      li.appendChild(span);
      li.appendChild(tag);
      li.addEventListener('mousedown', function (e) {
        e.preventDefault();
        self.add(s.label);
      });
      ul.appendChild(li);
    });
    ul.hidden = false;
  };

  TagField.prototype._move = function (dir) {
    if (!this.suggestions.length) return;
    this.active = (this.active + dir + this.suggestions.length) % this.suggestions.length;
    this._renderList();
  };

  TagField.prototype._close = function () {
    this.listEl.hidden = true;
    this.active = -1;
  };

  TagField.prototype.add = function (label) {
    label = (label || '').trim();
    if (!label) return;
    if (this.rasEl && this.rasEl.checked) { this.rasEl.checked = false; this._applyRas(); }
    var exists = this.values.some(function (v) { return norm(v) === norm(label); });
    if (!exists) { this.values.push(label); this._renderChips(); }
    this.input.value = '';
    this.suggestions = [];
    this._close();
    this.input.focus();
  };

  TagField.prototype.remove = function (label) {
    this.values = this.values.filter(function (v) { return v !== label; });
    this._renderChips();
  };

  TagField.prototype._renderChips = function () {
    var self = this;
    this.chipsEl.innerHTML = '';
    this.values.forEach(function (v) {
      var chip = document.createElement('span');
      chip.className = 'chip';
      var txt = document.createElement('span');
      txt.textContent = v;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Retirer ' + v);
      btn.textContent = '×';
      btn.addEventListener('click', function () { self.remove(v); });
      chip.appendChild(txt);
      chip.appendChild(btn);
      self.chipsEl.appendChild(chip);
    });
  };

  TagField.prototype.clear = function () {
    this.values = [];
    this.input.value = '';
    if (this.rasEl) this.rasEl.checked = false;
    this._applyRas();
    this._renderChips();
    this._close();
  };

  TagField.prototype.text = function () {
    if (this.rasEl && this.rasEl.checked) return 'RAS';
    return this.values.join(' ; ');
  };

  /* ---------- Champs d'anamnèse ---------- */
  var antField = new TagField({
    input: $('f-antecedents-input'),
    listEl: $('ac-antecedents'),
    chipsEl: $('chips-antecedents'),
    rasEl: $('ras-antecedents'),
    localList: ANTECEDENTS
  });
  var ttField = new TagField({
    input: $('f-traitements-input'),
    listEl: $('ac-traitements'),
    chipsEl: $('chips-traitements'),
    rasEl: $('ras-traitements'),
    localList: MEDS
  });

  /* ---------- Type de consultation ---------- */
  var currentType = TYPES[0];

  function renderTypeMenu() {
    var menu = $('type-menu');
    menu.innerHTML = '';
    var groups = [];
    var byGroup = {};
    TYPES.forEach(function (t) {
      if (!byGroup[t.group]) { byGroup[t.group] = []; groups.push(t.group); }
      byGroup[t.group].push(t);
    });
    groups.forEach(function (g) {
      var h = document.createElement('div');
      h.className = 'type-group-label';
      h.textContent = g;
      menu.appendChild(h);
      byGroup[g].forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'type-btn' + (t.id === currentType.id ? ' active' : '');
        b.textContent = t.label;
        b.dataset.id = t.id;
        b.addEventListener('click', function () { selectType(t.id); });
        menu.appendChild(b);
      });
    });
  }

  function selectType(id) {
    var t = TYPES.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var prev = currentType;
    currentType = t;
    applyDefaultMotif(prev, t);
    renderTypeMenu();
    renderAnamnese();
    updateSections();
  }

  // Pré-remplit le Motif selon la trame, sauf si l'utilisateur l'a personnalisé
  function applyDefaultMotif(prev, next) {
    var el = $('f-motif');
    var cur = el.value.trim();
    var prevDefault = (prev && prev.defaultMotif) || '';
    if (cur === '' || cur === prevDefault) {
      el.value = next.defaultMotif || '';
    }
  }

  // Masque Antécédents & Traitements pour les consultations simplifiées (traumato)
  function updateSections() {
    var hide = !!currentType.simple;
    var ca = $('card-antecedents');
    var ct = $('card-traitements');
    if (ca) ca.hidden = hide;
    if (ct) ct.hidden = hide;
  }

  function fieldId(f) { return 'sf-' + f.id; }

  function todayISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function renderField(f) {
    var label = '<label class="sf-label" for="' + fieldId(f) + '">' + esc(f.label) +
      (f.suffix ? ' <span class="sf-suffix">' + esc(f.suffix) + '</span>' : '') + '</label>';
    var control = '';
    if (f.type === 'date') {
      var dval = f.default === 'today' ? todayISO() : '';
      control = '<input type="date" id="' + fieldId(f) + '" class="sf-input"' + (dval ? ' value="' + dval + '"' : '') + '>';
    } else if (f.type === 'number') {
      control = '<input type="number" min="0" max="10" step="1" id="' + fieldId(f) + '" class="sf-input sf-num">';
    } else if (f.type === 'text') {
      control = '<input type="text" id="' + fieldId(f) + '" class="sf-input" placeholder="' + esc(f.placeholder || '') + '">';
    } else if (f.type === 'select') {
      control = '<select id="' + fieldId(f) + '" class="sf-input"><option value="">—</option>' +
        f.options.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') +
        '</select>';
    } else if (f.type === 'oui-non') {
      control = '<div class="sf-radio" id="' + fieldId(f) + '">' +
        ['Oui', 'Non'].map(function (o) {
          return '<label class="sf-pill"><input type="radio" name="' + fieldId(f) + '" value="' + o + '"> ' + o + '</label>';
        }).join('') + '</div>';
    } else if (f.type === 'radio') {
      control = '<div class="sf-radio" id="' + fieldId(f) + '">' +
        f.options.map(function (o) {
          return '<label class="sf-pill"><input type="radio" name="' + fieldId(f) + '" value="' + esc(o) + '"> ' + esc(o) + '</label>';
        }).join('') + '</div>';
    } else if (f.type === 'multicheck') {
      control = '<div class="sf-radio" id="' + fieldId(f) + '">' +
        f.options.map(function (o) {
          return '<label class="sf-pill"><input type="checkbox" name="' + fieldId(f) + '" value="' + esc(o) + '"> ' + esc(o) + '</label>';
        }).join('') + '</div>';
    }
    return '<div class="sf-row sf-' + f.type + '">' + label + control + '</div>';
  }

  function renderAnamnese() {
    var badge = $('anamnese-type-badge');
    badge.textContent = currentType.label;
    var box = $('anamnese-structured');
    if (!currentType.fields.length) {
      box.innerHTML = '';
      box.hidden = true;
    } else {
      box.hidden = false;
      box.innerHTML = '<div class="sf-grid">' +
        currentType.fields.map(renderField).join('') + '</div>';
    }
    $('anamnese-free-label').textContent = currentType.freeLabel || 'Anamnèse';
  }

  function readField(f) {
    if (f.type === 'oui-non' || f.type === 'radio') {
      var sel = document.querySelector('input[name="' + fieldId(f) + '"]:checked');
      return sel ? sel.value : '';
    }
    if (f.type === 'multicheck') {
      var checks = document.querySelectorAll('input[name="' + fieldId(f) + '"]:checked');
      return [].map.call(checks, function (c) { return c.value; }).join(', ');
    }
    var el = $(fieldId(f));
    return el ? el.value.trim() : '';
  }

  function frDate(iso) {
    if (!iso || iso.indexOf('-') < 0) return iso;
    var p = iso.split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso;
  }

  function collectStructured() {
    return currentType.fields.map(function (f) {
      var v = readField(f);
      if (!v) return null;
      if (f.type === 'date') v = frDate(v);
      if (f.type === 'number' && f.suffix) v = v + ' ' + f.suffix;
      return { label: f.label, value: v };
    }).filter(Boolean);
  }

  /* ---------- Génération du compte rendu ---------- */
  function buildReport() {
    var motif = $('f-motif').value.trim();
    var anamnese = $('f-anamnese').value.trim();

    var lines = [];
    lines.push('Motif : ' + motif);
    lines.push('');
    // Consultation simplifiée (traumato) : pas d'antécédents ni de traitements
    if (!currentType.simple) {
      lines.push('Antécédents : ' + antField.text());
      lines.push('Traitements : ' + ttField.text());
      lines.push('');
    }
    lines.push(currentType.anamneseHeading || 'Anamnèse');
    var structured = collectStructured();
    structured.forEach(function (s) {
      lines.push('- ' + s.label + ' : ' + s.value);
    });
    if (anamnese) {
      if (structured.length) lines.push('');
      lines.push(anamnese);
    }
    return lines.join('\n');
  }

  $('btn-generate').addEventListener('click', function () {
    $('result-text').value = buildReport();
    $('result-card').hidden = false;
    $('result-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('btn-copy').addEventListener('click', function () {
    var ta = $('result-text');
    var btn = $('btn-copy');
    var done = function () {
      btn.textContent = 'Copié ✓';
      btn.classList.add('copied');
      setTimeout(function () { btn.textContent = 'Copier'; btn.classList.remove('copied'); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(done, function () {
        ta.select(); document.execCommand('copy'); done();
      });
    } else {
      ta.select(); document.execCommand('copy'); done();
    }
  });

  $('btn-reset').addEventListener('click', function () {
    if (!confirm('Effacer tous les champs ?')) return;
    ['f-motif', 'f-anamnese', 'result-text'].forEach(function (id) {
      $(id).value = '';
    });
    antField.clear();
    ttField.clear();
    renderAnamnese();
    $('result-card').hidden = true;
  });

  /* ---------- Init ---------- */
  renderTypeMenu();
  renderAnamnese();
  updateSections();
})();
