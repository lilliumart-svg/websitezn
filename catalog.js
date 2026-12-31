/* Каталог 2.0 (Этап 2): серии, быстрые фильтры, панель фильтров с количеством, SKU-совместимость,
   chips, URL-состояние, поиск, сетка/список, подбор смартфона, недавно просмотренные.
   Работает для любой категории (смартфоны, роутеры, аксессуары). */
(function () {
  var ZN = window.ZN, t = ZN.t, esc = ZN.esc, ico = ZN.ico, db = ZN.db, P = ZN.pages;
  var F, SORT = 'pop', VIEW = 'grid', CAT = 'phones', CATOBJ = null, BND = { min: 0, max: 0 };
  var ARR = ['brand', 'series', 'ram', 'rom', 'color', 'scr', 'disp', 'hz', 'bat', 'net', 'wifi', 'purpose', 'devs', 'type'];
  var CFG = ['ram', 'rom', 'color'];
  var FLAG = ['game', 'avail', 'isNew', 'promo'], FURL = { game: 'game', avail: 'avail', isNew: 'new', promo: 'promo' };
  var FLABEL = { game: 'Игровые функции', avail: 'В наличии', isNew: 'Новинки', promo: 'Акционные предложения' };

  function blank() { F = { q: '', pmin: '', pmax: '' }; ARR.forEach(function (k) { F[k] = []; }); FLAG.forEach(function (k) { F[k] = 0; }); }
  function batB(n) { return !(n > 0) ? '' : n <= 5000 ? 'до 5000 мАч' : n <= 6000 ? '5001–6000 мАч' : 'более 6000 мАч'; }
  var BATS = ['до 5000 мАч', '5001–6000 мАч', 'более 6000 мАч'];
  var G = {
    brand: function (p) { return p.brand; }, series: function (p) { return p.series; }, net: function (p) { return (p.s || {}).net; },
    scr: function (p) { return (p.s || {}).scr; }, disp: function (p) { return (p.s || {}).disp; }, hz: function (p) { return (p.s || {}).hz; },
    bat: function (p) { return batB((p.s || {}).bat); }, wifi: function (p) { return (p.s || {}).wifi; }, purpose: function (p) { return (p.s || {}).use; },
    devs: function (p) { return (p.s || {}).devs; }, type: function (p) { return (p.s || {}).type; }
  };
  function gv(p, k) { var v = G[k](p); return v == null || v === 0 || v === '' ? '' : String(v); }
  function allP() { return ZN.products().filter(function (p) { return p.cat === CAT; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- предикат конфигурации (одно SKU должно удовлетворять всем условиям сразу) ---------- */
  function cfgFn(Fx) {
    var lo = Fx.pmin === '' ? null : +Fx.pmin, hi = Fx.pmax === '' ? null : +Fx.pmax;
    if (!(Fx.ram.length || Fx.rom.length || Fx.color.length || Fx.avail || Fx.promo || lo != null || hi != null)) return null;
    return function (v) {
      if (Fx.ram.length && Fx.ram.indexOf(String(v.ram)) < 0) return false;
      if (Fx.rom.length && Fx.rom.indexOf(String(v.rom)) < 0) return false;
      if (Fx.color.length && Fx.color.indexOf(v.color.ru) < 0) return false;
      if (Fx.avail && ZN.stockOf(v).free <= 0) return false;
      if (Fx.promo && !(v.old > v.price)) return false;
      if (lo != null && (!v.price || v.price < lo)) return false;
      if (hi != null && (!v.price || v.price > hi)) return false;
      return true;
    };
  }
  var HAY = {};
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function hay(p) {
    var s = p.s || {}, k = p.id + '|' + ZN.lang() + '|' + (p.name || '');
    if (!HAY[k]) HAY[k] = norm([p.name, p.brand, p.series, ZN.L(p.tl), ZN.L(p.desc), s.cpu, s.cam, s.fr, s.net, s.disp, s.scr ? s.scr + '"' : '', s.hz ? s.hz + ' гц hz' : '', s.bat ? s.bat + ' мач mah' : '', s.chg ? s.chg + ' вт w' : '', (p.colors || []).map(function (c) { return c.ru + ' ' + ZN.L([c.ru, c.kz]); }).join(' '), (p.mem || []).map(function (m) { return m[0] + '/' + m[1] + ' ' + m[1] + 'гб'; }).join(' '), p.game ? 'игровой gaming' : ''].join(' '));
    return HAY[k];
  }
  function matches(p, Fx) {
    if (Fx.q) { var h = hay(p), toks = norm(Fx.q).split(/\s+/).filter(Boolean); for (var i = 0; i < toks.length; i++) if (h.indexOf(toks[i]) < 0) return false; }
    for (var j = 0; j < ARR.length; j++) { var k = ARR[j]; if (CFG.indexOf(k) > -1 || !Fx[k].length) continue; if (Fx[k].indexOf(gv(p, k)) < 0) return false; }
    if (Fx.game && !p.game) return false; if (Fx.isNew && !p.isNew) return false;
    var pr = cfgFn(Fx); if (pr) return ZN.localVariants(p, pr).length > 0;
    return true;
  }
  function results() { return all().filter(function (p) { return matches(p, F); }); }
  function all() { return allP(); }

  /* ---------- сортировка с учётом фильтров ---------- */
  function sortList(l) {
    var pr = cfgFn(F);
    function disc(p) { return Math.max.apply(null, [0].concat(ZN.localVariants(p, pr).map(function (v) { return v.old > v.price ? (v.old - v.price) / v.old : 0; }))); }
    var c = {
      pop: function (a, b) { return (b.pop || 0) - (a.pop || 0); },
      new: function (a, b) { return (b.isNew || 0) - (a.isNew || 0) || (b.pop || 0) - (a.pop || 0); },
      pa: function (a, b) { return (ZN.minPrice(a, pr) || 9e9) - (ZN.minPrice(b, pr) || 9e9); },
      pd: function (a, b) { return (ZN.minPrice(b, pr) || -1) - (ZN.minPrice(a, pr) || -1); },
      disc: function (a, b) { return disc(b) - disc(a); }
    };
    return l.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return c[SORT](a[0], b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  }

  /* ---------- URL ---------- */
  function readURL() {
    blank(); ARR.forEach(function (k) { var v = ZN.q(k); if (v) F[k] = v.split(',').filter(Boolean); });
    FLAG.forEach(function (k) { if (ZN.q(FURL[k])) F[k] = 1; });
    F.q = ZN.q('q'); F.pmin = ZN.q('pmin'); F.pmax = ZN.q('pmax');
    if (F.pmin && F.pmax && +F.pmin > +F.pmax) { F.pmin = ''; F.pmax = ''; }
    var s = ZN.q('sort'); SORT = ['pop', 'new', 'pa', 'pd', 'disc'].indexOf(s) > -1 ? s : 'pop';
    var vw = ZN.q('view'); VIEW = vw === 'list' || vw === 'grid' ? vw : db.get('catview', 'grid');
  }
  function writeURL() {
    var q = ['cat=' + encodeURIComponent(CAT)];
    ARR.forEach(function (k) { if (F[k].length) q.push(k + '=' + F[k].map(encodeURIComponent).join(',')); });
    FLAG.forEach(function (k) { if (F[k]) q.push(FURL[k] + '=1'); });
    if (F.q) q.push('q=' + encodeURIComponent(F.q)); if (F.pmin) q.push('pmin=' + F.pmin); if (F.pmax) q.push('pmax=' + F.pmax);
    if (SORT !== 'pop') q.push('sort=' + SORT); if (VIEW === 'list') q.push('view=list');
    try { history.replaceState(null, '', 'catalog.html?' + q.join('&')); sessionStorage.setItem('zn3:lastcat:' + CAT, 'catalog.html?' + q.join('&')); } catch (e) { }
  }
  function anyFilter() { return !!(F.q || F.pmin || F.pmax || ARR.some(function (k) { return F[k].length; }) || FLAG.some(function (k) { return F[k]; })); }

  /* ---------- панель фильтров ---------- */
  function uniqSorted(a, num) { var o = a.filter(function (x, i) { return x !== '' && a.indexOf(x) === i; }); return num ? o.sort(function (x, y) { return x - y; }) : o; }
  function facets() {
    var ps = all(), ph = CAT === 'phones';
    function prodVals(k, num) { return uniqSorted(ps.map(function (p) { return gv(p, k); }), num); }
    function cfgVals(f) { var o = []; ps.forEach(function (p) { ZN.localVariants(p).forEach(function (v) { o.push(String(f(v))); }); }); return uniqSorted(o, 1); }
    var colors = {}; ps.forEach(function (p) { ZN.localVariants(p).forEach(function (v) { colors[v.color.ru] = v.color; }); });
    var D = [
      { k: 'brand', title: 'Бренд', open: 1, vals: prodVals('brand').map(function (v) { return [v, esc(v)]; }) },
      { k: 'series', title: 'Серия', open: 1, vals: prodVals('series').map(function (v) { return [v, esc(v)]; }) },
      { k: 'price', title: 'Цена, ₸', open: 1 },
      { k: 'ram', title: 'Оперативная память', open: 1, vals: ph ? cfgVals(function (v) { return v.ram; }).map(function (v) { return [v, v + ' ' + t('ГБ')]; }) : [] },
      { k: 'rom', title: 'Встроенная память', open: 1, vals: ph ? cfgVals(function (v) { return v.rom; }).map(function (v) { return [v, v + ' ' + t('ГБ')]; }) : [] },
      { k: 'color', title: 'Цвет', open: 1, vals: Object.keys(colors).map(function (ru) { var c = colors[ru]; return [ru, '<i class="sw" style="background:' + c.hex + '"></i> ' + esc(ZN.L([c.ru, c.kz]))]; }) },
      { k: 'net', title: '4G / 5G', open: 1, vals: prodVals('net').map(function (v) { return [v, esc(v)]; }) },
      { k: 'scr', title: 'Диагональ экрана', vals: ph ? prodVals('scr', 1).map(function (v) { return [v, v + '″']; }) : [] },
      { k: 'disp', title: 'Тип дисплея', vals: ph ? prodVals('disp').map(function (v) { return [v, esc(v)]; }) : [] },
      { k: 'hz', title: 'Частота обновления', vals: ph ? prodVals('hz', 1).map(function (v) { return [v, v + ' ' + t('Гц')]; }) : [] },
      { k: 'bat', title: 'Ёмкость батареи', vals: ph ? BATS.filter(function (b) { return ps.some(function (p) { return gv(p, 'bat') === b; }); }).map(function (v) { return [v, t(v)]; }) : [] },
      { k: 'wifi', title: 'Стандарт Wi-Fi', open: 1, vals: prodVals('wifi').map(function (v) { return [v, esc(v)]; }) },
      { k: 'purpose', title: 'Назначение', open: 1, vals: prodVals('purpose').map(function (v) { return [v, esc(v)]; }) },
      { k: 'devs', title: 'Количество подключаемых устройств', vals: prodVals('devs', 1).map(function (v) { return [v, esc(v)]; }) },
      { k: 'type', title: 'Тип устройства', open: 1, vals: prodVals('type').map(function (v) { return [v, esc(v)]; }) }
    ];
    var fl = [['game', ph], ['avail', 1], ['isNew', 1], ['promo', 1]].filter(function (x) { return x[1]; }).map(function (x) { return x[0]; });
    return { D: D, flags: fl };
  }
  function priceBounds() {
    var pr = []; all().forEach(function (p) { ZN.localVariants(p).forEach(function (v) { if (v.price) pr.push(v.price); }); });
    if (!pr.length) return { min: 0, max: 0 };
    return { min: Math.floor(Math.min.apply(null, pr) / 10000) * 10000, max: Math.ceil(Math.max.apply(null, pr) / 10000) * 10000 };
  }
  function priceGroup() {
    if (!BND.max) return '';
    return '<details class="fgp" open><summary>' + t('Цена, ₸') + ' <sup class="demo">' + t('демо') + '</sup></summary><div class="fgb"><div class="prs"><input type="range" class="rg" data-slider="pmin" min="' + BND.min + '" max="' + BND.max + '" step="1000" aria-label="' + t('Цена от') + '"><input type="range" class="rg" data-slider="pmax" min="' + BND.min + '" max="' + BND.max + '" step="1000" aria-label="' + t('Цена до') + '"></div>' +
      '<div class="prn"><input type="number" inputmode="numeric" data-ch="fltp" data-k="pmin" placeholder="' + BND.min + '" aria-label="' + t('Цена от') + '"><span>—</span><input type="number" inputmode="numeric" data-ch="fltp" data-k="pmax" placeholder="' + BND.max + '" aria-label="' + t('Цена до') + '"></div><p class="pr-err" hidden>' + t('Минимальная цена не может быть больше максимальной') + '</p><button type="button" class="lk" data-act="priceClear">' + t('Очистить цену') + '</button></div></details>';
  }
  function panelHTML() {
    var f = facets(), h = '<div class="flt-in">';
    f.D.forEach(function (d) {
      if (d.k === 'price') { h += priceGroup(); return; }
      if (!d.vals.length) return;
      h += '<details class="fgp"' + (d.open ? ' open' : '') + '><summary>' + t(d.title) + '</summary><div class="fgb">' + d.vals.map(function (v) { return '<label><input type="checkbox" data-ch="flt" data-k="' + d.k + '" data-v="' + esc(v[0]) + '"><span class="fl">' + v[1] + '</span><span class="fc"></span></label>'; }).join('') + '</div></details>';
    });
    h += '<details class="fgp" open><summary>' + t('Прочее') + '</summary><div class="fgb">' + f.flags.map(function (k) { return '<label><input type="checkbox" data-ch="fltb" data-k="' + k + '"><span class="fl">' + t(FLABEL[k]) + '</span><span class="fc"></span></label>'; }).join('') + '</div></details>';
    return h + '<button class="btn btn-o" style="width:100%;margin-top:16px" data-act="fltReset">' + t('Сбросить все') + '</button></div>';
  }
  function count(k, v) { var Fx = clone(F); if (FLAG.indexOf(k) > -1) Fx[k] = 1; else Fx[k] = [v]; var n = 0; all().forEach(function (p) { if (matches(p, Fx)) n++; }); return n; }
  function syncPanel() {
    document.querySelectorAll('input[data-ch=flt]').forEach(function (i) {
      var k = i.dataset.k, v = i.dataset.v, on = F[k].indexOf(v) > -1, n = count(k, v);
      i.checked = on; i.disabled = !on && n === 0; i.parentNode.classList.toggle('dis', !on && n === 0); i.parentNode.querySelector('.fc').textContent = n;
    });
    document.querySelectorAll('input[data-ch=fltb]').forEach(function (i) {
      var k = i.dataset.k, on = !!F[k], n = count(k); i.checked = on; i.disabled = !on && n === 0; i.parentNode.classList.toggle('dis', !on && n === 0); i.parentNode.querySelector('.fc').textContent = n;
    });
    var lo = F.pmin === '' ? BND.min : +F.pmin, hi = F.pmax === '' ? BND.max : +F.pmax, sp = BND.max - BND.min || 1;
    document.querySelectorAll('.prs').forEach(function (w) {
      var a = w.querySelector('[data-slider=pmin]'), b = w.querySelector('[data-slider=pmax]'); a.value = lo; b.value = hi;
      w.style.setProperty('--a', ((lo - BND.min) / sp * 100) + '%'); w.style.setProperty('--b', ((hi - BND.min) / sp * 100) + '%');
    });
    document.querySelectorAll('input[data-k=pmin][data-ch=fltp]').forEach(function (i) { if (document.activeElement !== i) i.value = F.pmin; });
    document.querySelectorAll('input[data-k=pmax][data-ch=fltp]').forEach(function (i) { if (document.activeElement !== i) i.value = F.pmax; });
    document.querySelectorAll('.pr-err').forEach(function (e) { e.hidden = true; });
  }

  /* ---------- серии, быстрые переключатели, активные фильтры ---------- */
  var SER = [['Blade', 'ZTE Blade', 'На каждый день', 'a76'], ['Neo', 'nubia Neo', 'Для геймеров', 'neo5gt'], ['Focus', 'nubia Focus', 'Для творчества и мобильной фотографии', 'focus2'], ['V Series', 'nubia V Series', 'Стиль и комфорт', 'v70design']];
  function seriesHTML() {
    return SER.map(function (s) {
      var p = ZN.product(s[3]), has = all().some(function (x) { return x.series === s[0]; }); if (!has) return '';
      var on = F.series.length === 1 && F.series[0] === s[0];
      return '<button type="button" class="sc' + (on ? ' on' : '') + '" data-act="serPick" data-s="' + esc(s[0]) + '" aria-pressed="' + on + '"><span class="sc-i">' + (p ? ZN.img(p) : '') + '</span><span class="sc-t"><b>' + s[1] + '</b><small>' + t(s[2]) + '</small></span></button>';
    }).join('');
  }
  function qfHTML() {
    var none = !anyFilter(), n5 = F.net.length === 1 && F.net[0] === '5G';
    function b(on, act, lab, d) { return '<button type="button" class="qf-b' + (on ? ' on' : '') + '" data-act="' + act + '"' + (d ? ' data-k="' + d + '"' : '') + ' aria-pressed="' + on + '">' + t(lab) + '</button>'; }
    return b(none, 'qfAll', CAT === 'phones' ? 'Все смартфоны' : 'Все товары') + b(!!F.isNew, 'qfFlag', 'Новинки', 'isNew') + (CAT === 'phones' ? b(!!F.game, 'qfFlag', 'Игровые смартфоны', 'game') : '') + b(n5, 'qf5g', '5G') + b(!!F.promo, 'qfFlag', 'Акции', 'promo');
  }
  function chipsHTML() {
    var c = [];
    function add(k, v, label) { c.push('<button type="button" class="chip-f" data-act="chipRm" data-k="' + k + '" data-v="' + esc(v) + '">' + label + ' <span aria-hidden="true">×</span><span class="sr"> ' + t('Удалить фильтр') + '</span></button>'); }
    if (F.q) add('q', '', '«' + esc(F.q) + '»');
    ARR.forEach(function (k) {
      F[k].forEach(function (v) {
        var lab = esc(v);
        if (k === 'ram') lab = v + ' ' + t('ГБ') + ' RAM'; else if (k === 'rom') lab = v + ' ' + t('ГБ'); else if (k === 'scr') lab = v + '″'; else if (k === 'hz') lab = v + ' ' + t('Гц'); else if (k === 'bat') lab = esc(t(v));
        else if (k === 'color') { var cc = null; all().forEach(function (p) { (p.colors || []).forEach(function (x) { if (x.ru === v) cc = x; }); }); lab = esc(cc ? ZN.L([cc.ru, cc.kz]) : v); }
        add(k, v, lab);
      });
    });
    if (F.pmin) add('pmin', '', t('от') + ' ' + ZN.money(+F.pmin)); if (F.pmax) add('pmax', '', t('до') + ' ' + ZN.money(+F.pmax));
    FLAG.forEach(function (k) { if (F[k]) add(k, '', t(FLABEL[k])); });
    return c.length ? c.join('') + '<button type="button" class="lk" data-act="fltReset">' + t('Сбросить все') + '</button>' : '';
  }

  /* ---------- вывод ---------- */
  function draw() {
    var l = sortList(results()), pl = document.getElementById('plist');
    ZN.cardPred = cfgFn(F);
    pl.className = 'grid pg' + (VIEW === 'list' ? ' list' : '');
    pl.innerHTML = l.length ? l.map(ZN.card).join('') : '<div class="pg-e">' + (allP().length ? ZN.empty('search', t('Ничего не найдено'), t('Измените или сбросьте фильтры'), '<button class="btn btn-k" data-act="fltReset">' + t('Сбросить все') + '</button>') : ZN.empty(CATOBJ.ico || 'box', t('Скоро в продаже'), t('Подтверждённых товаров в этой категории пока нет. Мы не добавляем несуществующие устройства.'), '<a class="btn btn-k" href="catalog.html?cat=phones">' + t('Смартфоны') + '</a>')) + '</div>';
    document.getElementById('cnt').textContent = t('Найдено моделей') + ': ' + l.length;
    var ser = document.getElementById('ser'); if (ser) ser.innerHTML = seriesHTML();
    document.getElementById('qf').innerHTML = qfHTML();
    var ac = document.getElementById('act'); ac.innerHTML = chipsHTML(); ac.hidden = !ac.innerHTML;
    document.getElementById('sortSel').value = SORT;
    document.querySelectorAll('[data-act=view]').forEach(function (b) { b.classList.toggle('on', b.dataset.v === VIEW); b.setAttribute('aria-pressed', String(b.dataset.v === VIEW)); });
    var sq = document.getElementById('cq'); if (sq && document.activeElement !== sq) sq.value = F.q; document.getElementById('cqx').hidden = !F.q;
    var show = document.getElementById('fltShow'); if (show) show.textContent = t('Показать результаты') + ' (' + l.length + ')';
    syncPanel();
  }
  function apply() { ZN._cs = {}; writeURL(); draw(); }

  P.catalog = function (app) {
    CAT = ZN.q('cat') || 'phones'; var c = ZN.cats().filter(function (x) { return x.id === CAT; })[0] || ZN.cats()[0]; CATOBJ = c; CAT = c.id;
    readURL(); BND = priceBounds(); ZN._cs = {}; HAY = {};
    var ph = CAT === 'phones', title = ph ? t('Смартфоны ZTE и nubia') : t(c.ru);
    ZN.meta(title, t('Каталог') + ' ' + t(c.ru));
    app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t(c.ru)]]) + '<div class="cat-hd"><h1>' + title + '</h1>' + (ph ? '<p class="lead">' + t('Найди смартфон, который подходит именно тебе') + '</p>' : '') + '</div>' +
      (ph ? '<div class="ser" id="ser" role="group" aria-label="' + t('Серии') + '"></div>' : '') +
      (ph && ZN.finder ? ZN.finder.catCard('catalog') : '') +
      '<div class="qf" id="qf" role="group" aria-label="' + t('Быстрые фильтры') + '"></div>' +
      '<div class="cat-l"><aside class="flt" id="flt" aria-label="' + t('Фильтры') + '"></aside><div class="cat-m"><div class="cat-t"><div class="cat-s"><button class="btn btn-o sm fbtn" data-act="fltOpen">' + ico('menu', 18) + ' ' + t('Фильтры') + '</button><div class="srch"><input type="search" id="cq" placeholder="' + t('Поиск по каталогу') + '" aria-label="' + t('Поиск по каталогу') + '" autocomplete="off"><button type="button" id="cqx" class="srch-x" data-act="qClear" aria-label="' + t('Очистить') + '" hidden>×</button></div></div>' +
      '<div class="cat-o"><span id="cnt" class="muted" role="status" aria-live="polite"></span><label class="sr" for="sortSel">' + t('Сортировка') + '</label><select data-ch="sort" id="sortSel"><option value="pop">' + t('Рекомендуемые') + '</option><option value="new">' + t('Сначала новинки') + '</option><option value="pa">' + t('По возрастанию цены') + '</option><option value="pd">' + t('По убыванию цены') + '</option><option value="disc">' + t('По размеру скидки') + '</option></select>' +
      '<div class="vw" role="group" aria-label="' + t('Вид') + '"><button type="button" data-act="view" data-v="grid" aria-label="' + t('Сетка товаров') + '" title="' + t('Сетка товаров') + '">' + ico('grid', 18) + '</button><button type="button" data-act="view" data-v="list" aria-label="' + t('Список товаров') + '" title="' + t('Список товаров') + '">' + ico('menu', 18) + '</button></div></div></div>' +
      '<div class="chips-a" id="act" hidden></div><div id="plist" class="grid pg"></div>' +
      (ph && ZN.finder ? ZN.finder.catCard('catalog_bottom').replace('class="fcc"', 'class="fcc bt"') : '') +
      '<section id="rec" class="rec" hidden></section></div></div></div>';
    document.getElementById('flt').innerHTML = panelHTML();
    draw(); drawRecent(); writeURL();
    try { var nav = performance.getEntriesByType('navigation')[0], k = 'zn3:sc:' + location.search, y = sessionStorage.getItem(k); if (y && nav && nav.type === 'back_forward') setTimeout(function () { window.scrollTo(0, +y); }, 60); } catch (e) { }
  };
  function drawRecent() {
    var el = document.getElementById('rec'); if (!el) return; var seen = {}, l = ZN.recent.all().map(ZN.product).filter(function (p) { if (!p || p.status !== 'published' || seen[p.id]) return false; seen[p.id] = 1; return true; }).slice(0, 6);
    el.hidden = !l.length; el.innerHTML = l.length ? '<h2>' + t('Недавно просмотренные') + '</h2><div class="rec-l">' + l.map(ZN.miniCard).join('') + '</div>' : '';
  }
  /* запомнить прокрутку при переходе на товар */
  function saveScroll() { try { sessionStorage.setItem('zn3:sc:' + location.search, String(window.scrollY)); } catch (e) { } }
  document.addEventListener('click', function (e) { if (document.body.dataset.page === 'catalog' && e.target.closest && e.target.closest('a[href^="product.html"]')) saveScroll(); }, true);
  window.addEventListener('pagehide', function () { if (document.body.dataset.page === 'catalog') saveScroll(); });

  /* ---------- события ---------- */
  ZN.on.flt = function (el) { var k = el.dataset.k, v = el.dataset.v, i = F[k].indexOf(v); if (el.checked && i < 0) F[k].push(v); if (!el.checked && i > -1) F[k].splice(i, 1); apply(); };
  ZN.on.fltb = function (el) { F[el.dataset.k] = el.checked ? 1 : 0; apply(); };
  ZN.on.fltp = function (el) {
    var k = el.dataset.k, v = el.value === '' ? '' : String(Math.max(0, Math.round(+el.value))), o = k === 'pmin' ? F.pmax : F.pmin;
    if (v !== '' && o !== '' && (k === 'pmin' ? +v > +o : +v < +o)) { document.querySelectorAll('.pr-err').forEach(function (e) { e.hidden = false; }); el.value = F[k]; return; }
    F[k] = v; apply();
  };
  ZN.on.sort = function (el) { SORT = el.value; apply(); };
  ZN.act.fltReset = function () { blank(); apply(); };
  ZN.act.priceClear = function () { F.pmin = ''; F.pmax = ''; apply(); };
  ZN.act.chipRm = function (el) {
    var k = el.dataset.k, v = el.dataset.v;
    if (k === 'q' || k === 'pmin' || k === 'pmax') F[k] = ''; else if (FLAG.indexOf(k) > -1) F[k] = 0; else F[k] = F[k].filter(function (x) { return x !== v; });
    apply();
  };
  ZN.act.serPick = function (el) { var s = el.dataset.s; F.series = F.series.length === 1 && F.series[0] === s ? [] : [s]; apply(); };
  ZN.act.qfAll = function () { blank(); apply(); };
  ZN.act.qfFlag = function (el) { var k = el.dataset.k; F[k] = F[k] ? 0 : 1; apply(); };
  ZN.act.qf5g = function () { var on = F.net.length === 1 && F.net[0] === '5G'; F.net = on ? [] : ['5G']; apply(); };
  ZN.act.view = function (el) { VIEW = el.dataset.v; db.set('catview', VIEW); writeURL(); draw(); };
  ZN.act.qClear = function () { F.q = ''; apply(); var i = document.getElementById('cq'); if (i) i.focus(); };
  var qt;
  document.addEventListener('input', function (e) {
    var el = e.target; if (document.body.dataset.page !== 'catalog') return;
    if (el.id === 'cq') { clearTimeout(qt); qt = setTimeout(function () { F.q = el.value.trim(); apply(); }, 150); document.getElementById('cqx').hidden = !el.value; return; }
    if (el.dataset && el.dataset.slider) {
      var k = el.dataset.slider, v = +el.value;
      if (k === 'pmin') { var hi = F.pmax === '' ? BND.max : +F.pmax; v = Math.min(v, hi); F.pmin = v <= BND.min ? '' : String(v); } else { var lo = F.pmin === '' ? BND.min : +F.pmin; v = Math.max(v, lo); F.pmax = v >= BND.max ? '' : String(v); }
      writeURL(); draw(); /* перерисовывается только список; панель синхронизируется на месте */
    }
  });
  ZN.act.fltOpen = function () {
    var d = document.createElement('div'); d.className = 'drawer-flt'; d.id = 'fltM';
    d.innerHTML = '<div class="row sb dfh"><h3>' + t('Фильтры') + '</h3><button class="icb" data-act="fltClose" aria-label="' + t('Закрыть') + '">' + ico('close') + '</button></div><div class="fbody">' + panelHTML() + '</div><div class="dfb"><button class="btn btn-k" id="fltShow" data-act="fltClose"></button></div>';
    document.body.appendChild(d); document.body.classList.add('noscroll'); draw();
  };
  ZN.act.fltClose = function () { var d = document.getElementById('fltM'); if (d) d.remove(); document.body.classList.remove('noscroll'); };
  document.addEventListener('zn:refresh', function () { if (document.body.dataset.page === 'catalog' && CATOBJ) { draw(); drawRecent(); } });

  /* ---------- подбор смартфона (простые правила, без внешнего AI) ---------- */
  var W = null;
})();
