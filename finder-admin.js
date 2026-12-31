/* Админ-панель: «Smart Product Finder Analytics» и «Product Finder Management» (только админка, RU) */
(function () {
  'use strict';
  var ZN = window.ZN, F = ZN.finder, db = ZN.db, esc = ZN.esc;
  var LN = ['RU', 'KZ', 'EN', 'CN'];
  function rd(sec) { var y = window.scrollY; ZN.act.aSec({ dataset: { s: sec } }); window.scrollTo(0, y); }
  function ru(a) { return Array.isArray(a) ? a[0] : a; }

  /* ===================== АНАЛИТИКА ===================== */
  function events() { return db.get('events', []).filter(function (e) { return /^finder_/.test(e.type); }); }
  function agg() {
    var ev = events(), runs = {}, views = 0, shares = 0;
    ev.forEach(function (e) {
      if (e.type === 'finder_view') views++; if (e.type === 'finder_share') shares++;
      if (!e.fr) return;
      var r = runs[e.fr] = runs[e.fr] || { id: e.fr, ans: {}, steps: {}, start: 0, done: 0, rv: 0, none: 0, rec: [], top: '', clicks: [], carts: [], orders: [], cmp: 0, wish: 0, bee: 0, out: 0 };
      var ty = e.type;
      if (ty === 'finder_start') r.start = 1; else if (ty === 'finder_answer') r.ans[e.q] = e.v; else if (ty === 'finder_step_complete') r.steps[e.q] = 1;
      else if (ty === 'finder_complete') r.done = 1; else if (ty === 'finder_result_view') { r.rv = 1; r.none = e.none ? 1 : 0; r.top = e.top || ''; r.rec = e.rec ? String(e.rec).split(',') : []; }
      else if (ty === 'finder_product_click') r.clicks.push(e.pid); else if (ty === 'finder_cart_add') r.carts.push(e.pid); else if (ty === 'finder_order') r.orders.push(e.pid);
      else if (ty === 'finder_compare') r.cmp++; else if (ty === 'finder_wishlist') r.wish++; else if (ty === 'finder_beeline_click') r.bee++; else if (ty === 'finder_beeline_outbound') r.out++;
    });
    var all = Object.keys(runs).map(function (k) { return runs[k]; }), started = all.filter(function (r) { return r.start; });
    return { runs: started, views: views, shares: shares, restarts: ev.filter(function (e) { return e.type === 'finder_restart'; }).length, nEv: ev.length };
  }
  function bars(o, lab) {
    var k = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }), m = o[k[0]] || 1;
    return k.length ? k.map(function (x) { return '<div class="hb"><span>' + esc(lab ? lab(x) : x) + '</span><i style="width:' + Math.round(o[x] / m * 55) + '%"></i><b>' + o[x] + '</b></div>'; }).join('') : '<p class="muted">Нет данных</p>';
  }
  function fun(steps) { var m = steps[0][1] || 1; return '<div class="fun">' + steps.map(function (s) { var pct = steps[0][1] ? Math.round(s[1] / m * 100) : 0; return '<div><span>' + s[0] + '</span><i style="width:' + Math.max(8, pct * 4) + 'px;max-width:60%">' + s[1] + ' · ' + pct + '%</i></div>'; }).join('') + '</div>'; }
  function optLabel(qid, k) { var q = F.cfg().questions.filter(function (x) { return x.id === qid; })[0], o = q && q.opts.filter(function (x) { return x.k === k; })[0]; return o ? ru(o.l).replace(/ — .*/, '') : k; }
  function analytics() {
    var A = agg(), R = A.runs, n = R.length, done = R.filter(function (r) { return r.done; }), c = F.cfg(), qs = c.questions.filter(function (q) { return q.on !== false; });
    var pct = n ? Math.round(done.length / n * 100) : 0, avgQ = n ? (R.reduce(function (s, r) { return s + Object.keys(r.steps).length; }, 0) / n).toFixed(1) : '0.0';
    var drop = {}; R.filter(function (r) { return !r.done; }).forEach(function (r) { for (var i = 0; i < qs.length; i++) if (!r.steps[qs[i].id]) { var k = (i + 1) + '. ' + ru(qs[i].q); drop[k] = (drop[k] || 0) + 1; break; } });
    var pur = {}, pri = {}, bud = {}, net = {}, mem = {};
    R.forEach(function (r) {
      var a = r.ans; if (a.purpose && a.purpose !== 'skip') pur[optLabel('purpose', a.purpose)] = (pur[optLabel('purpose', a.purpose)] || 0) + 1;
      if (a.prio) String(a.prio).split(',').filter(Boolean).forEach(function (k) { var l = optLabel('prio', k); pri[l] = (pri[l] || 0) + 1; });
      if (a.budget && a.budget !== 'skip') { var b = a.budget === 'unl' ? 'Без ограничений' : ((c.budgets || []).map(String).indexOf(String(a.budget)) > -1 ? 'до ' + ZN.money(+a.budget) : 'Свой бюджет'); bud[b] = (bud[b] || 0) + 1; }
      if (a.net && a.net !== 'skip') { var nl = optLabel('net', a.net); net[nl] = (net[nl] || 0) + 1; }
      if (a.mem && a.mem !== 'skip') { var ml = optLabel('mem', a.mem); mem[ml] = (mem[ml] || 0) + 1; }
    });
    var rv = R.filter(function (r) { return r.rv && !r.none; }), pc = R.filter(function (r) { return r.clicks.length; }), ca = R.filter(function (r) { return r.carts.length; }), od = R.filter(function (r) { return r.orders.length; });
    var bee = R.filter(function (r) { return r.bee; }), out = R.filter(function (r) { return r.out; });
    var prods = {}; ZN.products(true).forEach(function (p) { prods[p.id] = { n: p.name, top: 0, rec: 0, click: 0, cart: 0, ord: 0 }; });
    R.forEach(function (r) { if (r.top && prods[r.top]) prods[r.top].top++; r.rec.forEach(function (id) { if (prods[id]) prods[id].rec++; }); r.clicks.forEach(function (id) { if (prods[id]) prods[id].click++; }); r.carts.forEach(function (id) { if (prods[id]) prods[id].cart++; }); r.orders.forEach(function (id) { if (prods[id]) prods[id].ord++; }); });
    var rows = Object.keys(prods).map(function (k) { return prods[k]; }).filter(function (x) { return x.rec || x.click || x.cart; }).sort(function (a, b) { return b.top - a.top || b.rec - a.rec; }).map(function (x) { return '<tr><td>' + esc(x.n) + '</td><td>' + x.top + '</td><td>' + x.rec + '</td><td>' + x.click + '</td><td>' + x.cart + '</td><td>' + x.ord + '</td></tr>'; });
    var sum = function (k) { return R.reduce(function (s, r) { return s + r[k].length; }, 0); };
    var kp = [['Просмотры инструмента', A.views], ['Запуски теста', n], ['Завершённые тесты', done.length], ['Процент завершения', pct + '%'], ['Среднее число пройденных вопросов', avgQ], ['Переходы на страницы товаров', sum('clicks')], ['Добавления в корзину после теста', sum('carts')], ['Демо-заказы после теста', sum('orders')], ['Переходы в Beeline после теста', R.reduce(function (s, r) { return s + r.bee; }, 0)], ['Повторные прохождения', A.restarts]];
    return '<div class="tb-bar"><button class="btn btn-o sm" data-act="fdGen">Добавить демонстрационные данные</button><button class="btn btn-o sm" data-act="fdClear">Очистить данные Finder</button><a class="btn btn-o sm" href="finder.html?type=phones" target="_blank" rel="noopener">Открыть инструмент</a></div>' +
      '<p class="muted sm">Показатели обновляются при каждом демонстрационном действии. Данные хранятся только в браузере; переходы в Beeline не считаются подтверждёнными продажами. Повторный просмотр результатов не считается новым завершённым тестом.</p>' +
      '<div class="kpis">' + kp.map(function (k) { return '<div class="kpi"><small>' + k[0] + '</small><b>' + k[1] + '</b></div>'; }).join('') + '</div>' +
      '<div class="g2"><div class="pn"><h3>Воронка Finder</h3>' + fun([['Запуск теста', n], ['Завершение теста', done.length], ['Просмотр рекомендаций', rv.length], ['Просмотр товара', pc.length], ['Добавление в корзину', ca.length], ['Демонстрационный заказ', od.length]]) + '</div>' +
      '<div class="pn"><h3>Ветка Beeline</h3>' + fun([['Просмотр рекомендаций', rv.length], ['Нажатие «Оформить в Beeline»', bee.length], ['Открыта ссылка партнёра', out.length]]) + '<p class="muted sm">Открытие ссылки партнёра — не подтверждённая продажа.</p></div></div>' +
      '<div class="g2"><div class="pn"><h3>Вопросы, на которых прекращают тест</h3>' + bars(drop) + '</div><div class="pn"><h3>Популярные назначения</h3>' + bars(pur) + '</div></div>' +
      '<div class="g2"><div class="pn"><h3>Востребованные характеристики (приоритеты)</h3>' + bars(pri) + '</div><div class="pn"><h3>Распределение по бюджету</h3>' + bars(bud) + '</div></div>' +
      '<div class="g2"><div class="pn"><h3>Спрос на 5G</h3>' + bars(net) + '</div><div class="pn"><h3>Предпочтения по памяти</h3>' + bars(mem) + '</div></div>' +
      '<div class="pn" style="padding:0"><table class="tb"><thead><tr><th>Модель</th><th>Лучший выбор</th><th>В рекомендациях</th><th>Переходы</th><th>В корзину</th><th>Заказы</th></tr></thead><tbody>' + (rows.join('') || '<tr><td colspan="6" class="muted">Нет данных</td></tr>') + '</tbody></table></div>';
  }
  ZN.act.fdClear = function () {
    if (!confirm('Удалить все события и прогресс Smart Product Finder?')) return;
    db.set('events', db.get('events', []).filter(function (e) { return !/^finder_/.test(e.type); })); db.set('finderRun', null); db.set('finderRunP', null); db.set('finderSkus', {}); rd('fdA');
  };
  ZN.act.fdGen = function () {
    var c = F.cfg(), ev = db.get('events', []), now = Date.now(), ps = ZN.products().filter(function (p) { return p.cat === 'phones' && !p.soon; });
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    var qs = c.questions.filter(function (q) { return q.on !== false; });
    function opt(id) { var q = c.questions.filter(function (x) { return x.id === id; })[0]; if (id === 'budget') return pick((c.budgets || []).map(String).concat(['unl'])); return pick((q.opts || []).filter(function (o) { return o.on !== false; })).k; }
    for (var i = 0; i < 40; i++) {
      var id = 'frdemo' + F.newId() + i, t0 = now - Math.floor(Math.random() * 6 * 86400000), up = Math.random(), stop = up < .22 ? 1 + Math.floor(Math.random() * 3) : qs.length, base = { fr: id, ft: 'phones', demoSeed: 1 };
      function add(type, d, dt) { var e = { t: t0 + (dt || 0), type: type, page: 'finder' }; for (var k in base) e[k] = base[k]; for (var k2 in d) e[k2] = d[k2]; ev.push(e); }
      add('finder_view', {}, 0); add('finder_start', { src: pick(['home', 'catalog', 'menu', 'chat', 'share', 'link']) }, 1000);
      var a = {}; for (var s = 0; s < stop; s++) { var q = qs[s], v = q.id === 'prio' ? pick(q.opts).k + (Math.random() > .5 ? ',' + pick(q.opts).k : '') : opt(q.id); add('finder_answer', { q: q.id, v: v }, 3000 * (s + 1)); add('finder_step_complete', { q: q.id, n: s + 1 }, 3000 * (s + 1) + 200); }
      if (stop === qs.length) {
        add('finder_complete', {}, 20000); var rec = ps.slice().sort(function () { return Math.random() - .5; }).slice(0, 3); add('finder_result_view', { top: rec[0].id, rec: rec.map(function (p) { return p.id; }).join(','), none: 0 }, 22000);
        if (Math.random() < .6) add('finder_product_click', { pid: pick(rec).id }, 30000);
        if (Math.random() < .3) { var cp = pick(rec); add('finder_cart_add', { pid: cp.id, sku: '' }, 40000); if (Math.random() < .5) add('finder_order', { pid: cp.id, sku: '' }, 90000); }
        if (Math.random() < .2) { var bp = rec.filter(function (p) { return p.bee; })[0]; if (bp) add('finder_beeline_click', { pid: bp.id }, 45000); }
        if (Math.random() < .15) add('finder_restart', {}, 60000);
      }
    }
    db.set('events', ev.slice(-3000)); ZN.toast('Демонстрационные данные добавлены'); rd('fdA');
  };

  /* ===================== УПРАВЛЕНИЕ ===================== */
  var TXT = [['tool', 'Название инструмента'], ['h1', 'Основной заголовок'], ['sub', 'Подзаголовок'], ['btn', 'Основная кнопка'], ['catText', 'Текст карточки в каталоге'], ['resT', 'Заголовок результатов'], ['resS', 'Подзаголовок результатов'], ['noT', 'Заголовок «нет результатов»']];
  function inp4(name, arr, area) { return '<div class="fd-l4">' + [0, 1, 2, 3].map(function (i) { var v = esc((arr || [])[i] || ''); return '<label class="f"><small>' + LN[i] + '</small>' + (area ? '<textarea name="' + name + '.' + i + '" rows="2">' + v + '</textarea>' : '<input name="' + name + '.' + i + '" value="' + v + '">') + '</label>'; }).join('') + '</div>'; }
  function mgmt() {
    var c = F.cfg(), w = c.weights, tot = (+w.purpose || 0) + (+w.prio || 0) + (+w.value || 0) + (+w.extra || 0), aff = c.rules.seriesAff || {};
    var h = '<form id="fdForm" data-form="fdSave" class="fd-mg"><div class="pn"><h3>Статус и предпросмотр</h3><p class="muted sm">При отключении баннер на главной, карточка в каталоге и пункт меню скрываются, страница finder.html показывает сообщение о недоступности. Новые товары и изменения цен, характеристик и остатков учитываются автоматически — алгоритм не требует правок кода.</p>' +
      '<label class="f ck"><input type="checkbox" name="on"' + (c.on ? ' checked' : '') + '> Инструмент включён</label>' +
      '<div class="fmt"><button type="submit" class="btn btn-k sm">Сохранить изменения</button><button type="button" class="btn btn-o sm" data-act="fdReset">Сбросить к стандартным</button><a class="btn btn-o sm" href="finder.html?type=phones&preview=1" target="_blank" rel="noopener">Открыть в новой вкладке</a></div></div>' +
      '<div class="pn"><h3>Модули (категории устройств)</h3><p class="muted sm">Smartphone Finder работает. Router Finder, Accessories Finder и Bundle Finder предусмотрены архитектурно и не показываются публично, пока не появится подтверждённый ассортимент и характеристики.</p>' +
      [['phones', 'Smartphone Finder'], ['routers', 'Router Finder (скоро)'], ['accessories', 'Accessories Finder (скоро)'], ['bundles', 'Bundle Finder (скоро)']].map(function (m) { return '<label class="f ck"><input type="checkbox" name="type.' + m[0] + '"' + (c.types[m[0]] !== false && (m[0] === 'phones' || c.types[m[0]]) ? ' checked' : '') + (m[0] === 'phones' ? '' : ' disabled') + '> ' + m[1] + '</label>'; }).join('') + '</div>' +
      '<div class="pn"><h3>Тексты (RU / KZ / EN / 中文)</h3>' + TXT.map(function (x) { return '<div class="fd-r"><b>' + x[1] + '</b>' + inp4('t.' + x[0], c[x[0]], x[0] === 'sub' || x[0] === 'resS' || x[0] === 'noT' || x[0] === 'catText') + '</div>'; }).join('') + '</div>' +
      '<div class="pn"><h3>Вес критериев ранжирования</h3><p class="muted sm">Веса относительные (сумма сейчас: ' + tot + '). Отсутствующие характеристики не считаются нулём — критерий исключается из расчёта.</p><div class="fd-w">' +
      [['purpose', 'Основное назначение'], ['prio', 'Приоритетные характеристики'], ['value', 'Цена и характеристики'], ['extra', 'Дополнительные предпочтения']].map(function (x) { return '<label class="f">' + x[1] + '<input type="number" min="0" max="100" name="w.' + x[0] + '" value="' + (+w[x[0]] || 0) + '"></label>'; }).join('') + '</div></div>' +
      '<div class="pn"><h3>Бюджетные диапазоны</h3><label class="f">Верхние границы, ₸ (через запятую)<input name="bud" value="' + esc((c.budgets || []).join(', ')) + '"></label><p class="muted sm">Кроме них всегда есть «Бюджет не ограничен» и поле для собственной суммы. Рядом с каждым вариантом пользователь видит число моделей из текущего ассортимента.</p></div>' +
      '<div class="pn"><h3>Дополнительные правила</h3><label class="f ck"><input type="checkbox" name="r.new"' + (c.rules.boostNew ? ' checked' : '') + '> Немного повышать новинки</label><label class="f ck"><input type="checkbox" name="r.bee"' + (c.rules.boostBee ? ' checked' : '') + '> Немного повышать модели с оформлением в Beeline</label>' +
      '<label class="f">Соответствие серий назначениям (по строке: Серия: назначение, назначение). Назначения: game, photo, social, work, daily, design<textarea name="r.aff" rows="5">' + esc(Object.keys(aff).map(function (k) { return k + ': ' + aff[k].join(', '); }).join('\n')) + '</textarea></label></div>' +
      '<div class="pn"><h3>Вопросы и варианты ответов</h3><p class="muted sm">Порядок вопросов меняется стрелками. Бюджетные варианты формируются из диапазонов выше, варианты памяти показываются только при наличии конфигураций.</p>';
    c.questions.forEach(function (q, qi) {
      h += '<div class="fd-q-box"><div class="fd-q-h"><b>' + (qi + 1) + '. ' + esc(ru(q.q)) + '</b><span><button type="button" class="btn btn-o sm" data-act="fdMove" data-i="' + qi + '" data-d="-1"' + (qi ? '' : ' disabled') + '>↑</button> <button type="button" class="btn btn-o sm" data-act="fdMove" data-i="' + qi + '" data-d="1"' + (qi < c.questions.length - 1 ? '' : ' disabled') + '>↓</button></span></div>' +
        '<label class="f ck"><input type="checkbox" name="q.' + qi + '.on"' + (q.on !== false ? ' checked' : '') + '> Показывать вопрос' + (q.req ? ' (обязательный)' : ' (можно пропустить)') + '</label>' + inp4('q.' + qi + '.q', q.q);
      if (q.type === 'multi') h += '<label class="f">Максимум выбранных вариантов<input type="number" min="1" max="4" name="q.' + qi + '.max" value="' + (q.max || 2) + '"></label>';
      if (q.id !== 'budget') (q.opts || []).forEach(function (o, oi) {
        h += '<div class="fd-o-box"><div class="fd-o-h"><label class="f ck"><input type="checkbox" name="q.' + qi + '.o.' + oi + '.on"' + (o.on !== false ? ' checked' : '') + '> <code>' + esc(o.k) + '</code></label><label class="f ic">Иконка<select name="q.' + qi + '.o.' + oi + '.ico">' + F.ICON_NAMES.map(function (n) { return '<option' + (n === o.ico ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>' + inp4('q.' + qi + '.o.' + oi + '.l', o.l) + '</div>';
      });
      h += '</div>';
    });
    h += '<div class="fmt"><button type="submit" class="btn btn-k">Сохранить изменения</button></div></div></form>' +
      '<div class="pn"><h3>Предпросмотр</h3><p class="muted sm">Живой предпросмотр (события аналитики не записываются). После сохранения обновите кадр.</p><iframe class="fd-if" src="finder.html?type=phones&preview=1" title="Предпросмотр Smart Product Finder"></iframe></div>';
    return h;
  }
  function setPath(o, path, val) { var p = path.split('.'), cur = o; for (var i = 0; i < p.length - 1; i++) { var k = /^\d+$/.test(p[i]) ? +p[i] : p[i]; if (cur[k] == null) cur[k] = /^\d+$/.test(p[i + 1]) ? [] : {}; cur = cur[k]; } var l = /^\d+$/.test(p[p.length - 1]) ? +p[p.length - 1] : p[p.length - 1]; cur[l] = val; }
  function collect(form) {
    var c = F.cfg(); c.on = false; ['purpose', 'prio', 'value', 'extra'].forEach(function () { }); c.rules.boostNew = 0; c.rules.boostBee = 0; c.questions.forEach(function (q) { q.on = false; (q.opts || []).forEach(function (o) { o.on = false; }); });
    Array.prototype.forEach.call(form.elements, function (el) {
      var n = el.name; if (!n || el.disabled) return;
      if (n === 'on') c.on = el.checked; else if (n.indexOf('type.') === 0) c.types[n.slice(5)] = el.checked;
      else if (n.indexOf('t.') === 0) { setPath(c, n.slice(2), el.value); }
      else if (n.indexOf('w.') === 0) c.weights[n.slice(2)] = Math.max(0, +el.value || 0);
      else if (n === 'bud') c.budgets = el.value.split(/[,;\s]+/).map(Number).filter(function (x) { return x > 0; });
      else if (n === 'r.new') c.rules.boostNew = el.checked ? 1 : 0; else if (n === 'r.bee') c.rules.boostBee = el.checked ? 1 : 0;
      else if (n === 'r.aff') { var o = {}; el.value.split('\n').forEach(function (ln) { var m = ln.split(':'); if (m.length > 1 && m[0].trim()) o[m[0].trim()] = m[1].split(',').map(function (s) { return s.trim(); }).filter(Boolean); }); c.rules.seriesAff = o; }
      else if (n.indexOf('q.') === 0) { var p = n.split('.'), qi = +p[1], q = c.questions[qi]; if (!q) return; if (p[2] === 'on') q.on = el.checked; else if (p[2] === 'q') q.q[+p[3]] = el.value; else if (p[2] === 'max') q.max = Math.max(1, +el.value || 2); else if (p[2] === 'o') { var o2 = q.opts[+p[3]]; if (!o2) return; if (p[4] === 'on') o2.on = el.checked; else if (p[4] === 'ico') o2.ico = el.value; else if (p[4] === 'l') o2.l[+p[5]] = el.value; } }
    });
    /* варианты бюджета не редактируются построчно — они не выключаются */
    c.questions.forEach(function (q) { if (q.id === 'budget') (q.opts || []).forEach(function (o) { o.on = true; }); });
    if (!c.questions.some(function (q) { return q.on; })) c.questions[0].on = true;
    return c;
  }
  ZN.forms.fdSave = function (f) { F.saveCfg(collect(f)); ZN.toast('Сохранено'); rd('fdM'); };
  ZN.act.fdReset = function () { if (!confirm('Вернуть стандартные тексты, вопросы и веса?')) return; F.resetCfg(); rd('fdM'); };
  ZN.act.fdMove = function (el) {
    var f = document.getElementById('fdForm'), c = collect(f), i = +el.dataset.i, d = +el.dataset.d, j = i + d; if (j < 0 || j >= c.questions.length) return;
    var t = c.questions[i]; c.questions[i] = c.questions[j]; c.questions[j] = t; F.saveCfg(c); rd('fdM');
  };

  ZN.adminExt = ZN.adminExt || {};
  ZN.adminExt.fdA = function () { return analytics(); };
  ZN.adminExt.fdM = function () { return mgmt(); };
})();
