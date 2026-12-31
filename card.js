/* Карточка товара 2.0: выбор цвета/памяти (SKU), быстрая покупка, быстрый просмотр, плавающая панель сравнения.
   Компонент универсален для смартфонов, роутеров и аксессуаров. */
(function () {
  var ZN = window.ZN, t = ZN.t, esc = ZN.esc, ico = ZN.ico, db = ZN.db;
  ZN._cs = {};        /* явный выбор пользователя: pid -> {c, m} */
  ZN.cardPred = null; /* предикат конфигураций из активных фильтров каталога */

  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function cname(c) { return ZN.L([c.ru, c.kz]); }
  function mainImg(p) { return p.imgData || 'assets/img/p-' + p.id + '.webp'; }
  function mainColor(p) { return p.imgColor || (p.prio && p.prio.c) || ''; }
  function mk2label(mk) { return mk.replace('/', '/'); }

  /* ---------- выбор конфигурации ---------- */
  function auto(p) {
    var l = ZN.localVariants(p, ZN.cardPred), s = { c: '', m: '' };
    var cs = uniq(l.map(function (v) { return v.color.id; })), ms = uniq(l.map(function (v) { return v.mk; }));
    if (cs.length === 1) s.c = cs[0]; if (ms.length === 1) s.m = ms[0]; return s;
  }
  function stateOf(p) { return ZN._cs[p.id] || auto(p); }
  function match(p, s) { return ZN.localVariants(p).filter(function (v) { return (!s.c || v.color.id === s.c) && (!s.m || v.mk === s.m); }); }
  ZN.pcSel = function (p, s) {
    s = s || stateOf(p); var l = match(p, s);
    if (!l.length && (s.c || s.m)) { s = { c: s.c, m: '' }; l = match(p, s); }
    return { s: s, list: l, v: l.length === 1 ? l[0] : null };
  };
  function freeOf(v, p) { return ZN.stockOf(v, p).free; }
  function cheapest(p, list) {
    var a = list.filter(function (v) { return freeOf(v, p) > 0; }); var l = a.length ? a : list;
    return l.slice().sort(function (x, y) { return (x.price || 9e9) - (y.price || 9e9); })[0] || null;
  }
  /* доступность цвета/памяти при текущем выборе другой оси */
  function colorState(p, c, s) { var all = ZN.localVariants(p).filter(function (v) { return v.color.id === c.id; }); if (!all.length) return 'nokz'; var l = all.filter(function (v) { return !s.m || v.mk === s.m; }); if (!l.length) return 'na'; return l.some(function (v) { return freeOf(v, p) > 0; }) ? 'ok' : 'out'; }
  function memState(p, mk, s) { var all = ZN.localVariants(p).filter(function (v) { return v.mk === mk; }); if (!all.length) return 'nokz'; var l = all.filter(function (v) { return !s.c || v.color.id === s.c; }); if (!l.length) return 'na'; return l.some(function (v) { return freeOf(v, p) > 0; }) ? 'ok' : 'out'; }
  function memList(p) { return uniq((p.mem || []).slice().sort(function (a, b) { return (a[0] - b[0]) || (a[1] - b[1]); }).map(function (m) { return m[0] + '/' + m[1]; })); }
  ZN.cardImg = function (p, s) {
    var c = (p.colors || []).filter(function (x) { return x.id === s.c; })[0], own = c && p.cimg && p.cimg[c.id];
    var note = !own && c && (p.colors || []).length > 1 && c.id !== mainColor(p);
    return { src: own || mainImg(p), note: !!note };
  };

  /* ---------- блоки карточки ---------- */
  function swatches(p, s, cls) {
    var cs = p.colors || []; if (!cs.length) return '';
    return cs.map(function (c) {
      var st = colorState(p, c, s), on = s.c === c.id;
      return '<button type="button" class="swc' + (on ? ' on' : '') + (st === 'nokz' || st === 'na' ? ' na' : st === 'out' ? ' out' : '') + '" data-act="' + (cls || 'cardColor') + '" data-id="' + p.id + '" data-c="' + c.id + '" aria-pressed="' + on + '" aria-label="' + esc(cname(c)) + (st === 'nokz' ? ' — ' + t('Не представлен в Казахстане') : st === 'out' ? ' — ' + t('Нет в наличии') : '') + '" title="' + esc(cname(c)) + (st === 'nokz' ? ' — ' + t('Не представлен в Казахстане') : '') + '"><i style="background:' + c.hex + '"></i></button>';
    }).join('');
  }
  function memChips(p, s, cls) {
    var ms = memList(p); if (!ms.length || !p.mem[0][0] && !p.mem[0][1]) return '';
    return ms.map(function (mk) {
      var st = memState(p, mk, s), on = s.m === mk;
      return '<button type="button" class="mch' + (on ? ' on' : '') + (st === 'nokz' || st === 'na' ? ' na' : st === 'out' ? ' out' : '') + '" data-act="' + (cls || 'cardMem') + '" data-id="' + p.id + '" data-m="' + mk + '" aria-pressed="' + on + '" title="' + (st === 'nokz' ? t('Не представлен в Казахстане') : p.memUnc ? t('Конфигурация памяти требует подтверждения') : '') + '">' + mk + (p.memUnc ? '*' : '') + '</button>';
    }).join('');
  }
  function priceBlock(p, sel) {
    if (p.soon) return '<span class="soon">' + t('Скоро в продаже') + '</span>';
    if (!ZN.localVariants(p).length) return '<span class="muted">' + t('Не представлен в Казахстане') + '</span>';
    var cv = sel.v || cheapest(p, sel.list); if (!cv || !cv.price) return '<span class="muted">' + t('Цена уточняется') + '</span>';
    var prices = uniq(sel.list.map(function (v) { return v.price; }));
    var from = !sel.v && prices.length > 1;
    return '<span class="price">' + (from ? t('от') + ' ' : '') + ZN.money(cv.price) + '</span>' + (cv.old && cv.old > cv.price ? ' <s class="old">' + ZN.money(cv.old) + '</s>' : '') + ' <sup class="demo" title="' + t('Демонстрационная цена') + '">' + t('демо') + '</sup>';
  }
  function availBlock(p, sel) {
    if (p.soon) return '';
    if (!ZN.localVariants(p).length) return '<span class="st out">' + t('Не представлен в Казахстане') + '</span>';
    var ok = sel.v ? freeOf(sel.v, p) > 0 : sel.list.some(function (v) { return freeOf(v, p) > 0; });
    return ok ? '<span class="st in">' + t('В наличии') + '</span>' : '<span class="st out">' + t('Нет в наличии') + '</span>';
  }
  function badges(p, sel) {
    var promo = ZN.localVariants(p).some(function (v) { return v.old > v.price; });
    var a = ZN.avail(p);
    return (p.isNew ? '<span class="bdg">' + t('Новинка') + '</span>' : '') + (promo ? '<span class="bdg red">' + t('Акция') + '</span>' : '') + (p.soon ? '<span class="bdg gry">' + t('Скоро в продаже') + '</span>' : a === 'out' ? '<span class="bdg gry">' + t('Нет в наличии') + '</span>' : a === 'nokz' ? '<span class="bdg gry">' + t('Не представлен в Казахстане') + '</span>' : '');
  }
  ZN.card = function (p) {
    var fav = ZN.wish.has(p.id), cmp = ZN.cmp.has(p.id), sel = ZN.pcSel(p), a = ZN.avail(p), im = ZN.cardImg(p, sel.s);
    var camT = (p.tiles || []).filter(function (z) { return z[0] === 'Камера'; })[0], cam = camT ? String(camT[1]).replace(/Мп|мАч|Гц|Вт/g, function (m) { return t(m); }) : '';
    var scr = [p.s.scr ? p.s.scr + '″' : '', p.s.hz ? p.s.hz + ' ' + t('Гц') : ''].filter(Boolean).join(' ');
    var sp = [scr, cam, p.s.bat ? p.s.bat + ' ' + t('мАч') : ''].filter(Boolean).join(' · '); /* 3.6: максимум 3 характеристики в карточке */
    var canBuy = !p.soon && a !== 'nokz' && (sel.v ? freeOf(sel.v, p) > 0 : sel.list.some(function (v) { return freeOf(v, p) > 0; }));
    var buy = p.soon ? '<a class="btn btn-o" href="product.html?id=' + p.id + '">' + t('Подробнее') + '</a>' : '<button class="btn btn-k" data-act="cardBuy" data-id="' + p.id + '"' + (canBuy ? '' : ' disabled') + '>' + (a === 'nokz' ? t('Не представлен в Казахстане') : canBuy ? t('Купить на сайте') : t('Нет в наличии')) + '</button>';
    var bee = p.bee && !p.soon && a !== 'nokz' ? ZN.beeBtn(p) : '<span class="btn-ph" aria-hidden="true"></span>';
    return '<article class="pcard" data-pid="' + p.id + '" style="--hv:' + (p.th || ['#fff', '#eee'])[1] + '"><div class="pc-top"><div class="pc-bd">' + badges(p, sel) + '</div><div class="pc-ic"><button class="icb' + (fav ? ' on' : '') + '" data-act="wish" data-id="' + p.id + '" aria-pressed="' + fav + '" aria-label="' + t('В избранное') + '">' + ico('heart', 20) + '</button><button class="icb' + (cmp ? ' on' : '') + '" data-act="cmp" data-id="' + p.id + '" aria-pressed="' + cmp + '" aria-label="' + t('Сравнить') + '">' + ico('scale', 20) + '</button></div></div>' +
      '<a class="pc-img" href="product.html?id=' + p.id + '" aria-label="' + esc(p.name) + '">' + (p.noimg ? '<div class="noimg" aria-hidden="true">' + ico('router', 64) + '</div>' : '<img src="' + im.src + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">') + (im.note ? '<span class="pc-note">' + t('Фото иллюстративное: цвет может отличаться') + '</span>' : '') + '</a>' +
      '<div class="pc-sw">' + ((p.colors || []).length > 1 ? swatches(p, sel.s) : '') + '</div>' +
      '<div class="pc-bd2"><h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3><p class="tl">' + esc(ZN.L(p.tl)) + '</p><p class="sp">' + esc(sp) + '</p></div>' +
      '<div class="pc-mm">' + memChips(p, sel.s) + '</div>' +
      '<div class="pc-pr">' + priceBlock(p, sel) + '</div><div class="pc-av">' + availBlock(p, sel) + '</div>' +
      '<div class="pc-btn">' + buy + bee + '</div>' +
      '<div class="pc-lk"><a href="product.html?id=' + p.id + '">' + t('Подробнее') + '</a><button type="button" data-act="quickView" data-id="' + p.id + '">' + t('Быстрый просмотр') + '</button></div></article>';
  };
  ZN.cardRefresh = function (pid) {
    var p = ZN.product(pid); if (!p) return;
    document.querySelectorAll('.pcard[data-pid="' + pid + '"]').forEach(function (el) { var d = document.createElement('div'); d.innerHTML = ZN.card(p); el.replaceWith(d.firstChild); });
  };
  function setSel(p, k, v) {
    var s = Object.assign({}, stateOf(p)); s[k] = s[k] === v ? '' : v;
    if (s.c && s.m && !match(p, s).length) { if (k === 'c') s.m = ''; else s.c = ''; }
    ZN._cs[p.id] = s; return s;
  }
  ZN.act.cardColor = function (el) { var p = ZN.product(el.dataset.id); if (el.classList.contains('na')) { ZN.toast(t('Эта конфигурация не представлена в Казахстане'), 'err'); return; } setSel(p, 'c', el.dataset.c); ZN.cardRefresh(p.id); };
  ZN.act.cardMem = function (el) { var p = ZN.product(el.dataset.id); if (el.classList.contains('na')) { ZN.toast(t('Эта конфигурация не представлена в Казахстане'), 'err'); return; } setSel(p, 'm', el.dataset.m); ZN.cardRefresh(p.id); };
  /* «Купить на сайте» из карточки */
  ZN.act.cardBuy = function (el) {
    var p = ZN.product(el.dataset.id), sel = ZN.pcSel(p);
    if (sel.v) { if (freeOf(sel.v, p) > 0 && ZN.cart.add(sel.v.sku, 1)) { ZN.toast(p.name + ' — ' + t('добавлен в корзину')); ZN.openMini(); ZN.refresh(); } return; }
    ZN.buyModal(p.id, 'buy');
  };
  ZN.act.buyQuick = ZN.act.cardBuy;
  ZN.act.quickView = function (el) { ZN.buyModal(el.dataset.id, 'view'); };

  /* ---------- окно выбора конфигурации / быстрый просмотр ---------- */
  var QM = null;
  function qSel() { var p = ZN.product(QM.pid), l = ZN.localVariants(p).filter(function (v) { return (!QM.c || v.color.id === QM.c) && (!QM.m || v.mk === QM.m); }); return { p: p, list: l, v: l.length === 1 ? l[0] : null }; }
  function qBody() {
    var x = qSel(), p = x.p, v = x.v, st = { c: QM.c, m: QM.m }, im = ZN.cardImg(p, st), free = v ? freeOf(v, p) : 0, can = !!v && free > 0 && !p.soon;
    if (QM.qty > Math.max(1, Math.min(10, free))) QM.qty = Math.max(1, Math.min(10, free));
    var fav = ZN.wish.has(p.id), cmp = ZN.cmp.has(p.id);
    var pr = v ? v.price : (cheapest(p, x.list) || {}).price, old = v ? v.old : 0;
    var cols = uniq(x.list.map(function (z) { return z.color.id; })), mems = uniq(x.list.map(function (z) { return z.mk; })), need = v || !x.list.length ? '' : (cols.length > 1 && !QM.c ? (mems.length > 1 && !QM.m ? t('Выберите цвет и память') : t('Выберите цвет')) : mems.length > 1 && !QM.m ? t('Выберите память') : t('Выберите цвет и память'));
    var priceH = !v && uniq(x.list.map(function (z) { return z.price; })).length > 1 ? '<span class="price">' + t('от') + ' ' + ZN.money(pr || 0) + '</span>' : '<span class="price">' + ZN.money(pr || 0) + '</span>' + (old > pr ? ' <s class="old">' + ZN.money(old) + '</s>' : '');
    var view = QM.mode === 'view';
    var tiles = view && p.tiles && p.tiles.length ? '<ul class="qv-t">' + p.tiles.map(function (z) { return '<li><small>' + t(z[0]) + '</small><b>' + esc(z[1]) + '</b></li>'; }).join('') + '</ul>' : '';
    var img = p.noimg ? '<div class="noimg" aria-hidden="true">' + ico('router', 72) + '</div>' : '<img src="' + im.src + '" alt="' + esc(p.name) + '">' + (im.note ? '<span class="pc-note">' + t('Фото иллюстративное: цвет может отличаться') + '</span>' : '');
    return '<div class="qm-g' + (view ? ' qv' : '') + '"><div class="qm-i">' + img + '</div><div class="qm-r"><h3>' + esc(p.name) + '</h3><p class="muted">' + esc(ZN.L(p.tl)) + '</p>' + tiles +
      ((p.colors || []).length ? '<h5>' + t('Цвет') + (st.c ? ': <span>' + esc(cname((p.colors || []).filter(function (c) { return c.id === st.c; })[0] || { ru: '', kz: '' })) + '</span>' : '') + '</h5><div class="pc-sw big">' + swatches(p, st, 'qmColor') + '</div>' : '') +
      (memList(p).length && (p.mem[0][0] || p.mem[0][1]) ? '<h5>' + t('Память') + '</h5><div class="pc-mm">' + memChips(p, st, 'qmMem') + '</div>' : '') +
      '<div class="qm-p">' + priceH + ' <sup class="demo">' + t('демо') + '</sup></div><div>' + (p.soon ? '<span class="st soon">' + t('Скоро в продаже') + '</span>' : !x.list.length ? '<span class="st out">' + t('Не представлен в Казахстане') + '</span>' : v ? (free > 0 ? '<span class="st in">' + t('В наличии') + '</span> <span class="muted sm">SKU: ' + v.sku + '</span>' : '<span class="st out">' + t('Нет в наличии') + '</span>') : '<span class="muted sm">' + need + '</span>') + '</div>' +
      (!p.soon ? '<div class="qm-q"><span>' + t('Количество') + '</span><div class="qty"><button data-act="qmQty" data-d="-1" aria-label="−">' + ico('minus', 18) + '</button><span id="qmQv">' + QM.qty + '</span><button data-act="qmQty" data-d="1" aria-label="+">' + ico('plus', 18) + '</button></div><b class="qm-tot">' + (v && v.price ? t('Итого') + ': ' + ZN.money(v.price * QM.qty) : '') + '</b></div>' : '') +
      '<div class="qm-b">' + (p.soon ? '' : '<button class="btn btn-k" data-act="qmAdd"' + (can ? '' : ' disabled') + '>' + (can ? t('Добавить в корзину') : v ? t('Нет в наличии') : need || t('Выберите цвет и память')) + '</button>') + (view && p.bee && !p.soon ? ZN.beeBtn(p) : '') + '</div>' +
      (view ? '<div class="qm-s"><button class="lk' + (fav ? ' on' : '') + '" data-act="qmWish" data-id="' + p.id + '">' + ico('heart', 18) + ' ' + t('В избранное') + '</button><button class="lk' + (cmp ? ' on' : '') + '" data-act="qmCmp" data-id="' + p.id + '">' + ico('scale', 18) + ' ' + t('К сравнению') + '</button><a class="lk" href="product.html?id=' + p.id + '">' + t('Полная страница товара') + ' →</a></div>' : '') + '</div></div>';
  }
  function qDraw() { var b = document.getElementById('qmB'); if (b) b.innerHTML = qBody(); }
  ZN.buyModal = function (pid, mode) {
    var p = ZN.product(pid); if (!p) return; var sel = ZN.pcSel(p);
    QM = { pid: pid, mode: mode || 'buy', c: sel.s.c, m: sel.s.m, qty: 1 };
    ZN.modal('<div id="qmB">' + qBody() + '</div>', { cls: 'qm' });
    if (mode === 'view') ZN.track('quick_view', { pid: pid });
  };
  function qSet(k, v) { var p = ZN.product(QM.pid); var s = { c: QM.c, m: QM.m }; s[k] = s[k] === v ? '' : v; if (s.c && s.m && !match(p, s).length) { if (k === 'c') s.m = ''; else s.c = ''; } QM.c = s.c; QM.m = s.m; QM.qty = 1; qDraw(); }
  ZN.act.qmColor = function (el) { if (el.classList.contains('na')) { ZN.toast(t('Эта конфигурация не представлена в Казахстане'), 'err'); return; } qSet('c', el.dataset.c); };
  ZN.act.qmMem = function (el) { if (el.classList.contains('na')) { ZN.toast(t('Эта конфигурация не представлена в Казахстане'), 'err'); return; } qSet('m', el.dataset.m); };
  ZN.act.qmQty = function (el) { var x = qSel(), max = x.v ? Math.max(1, Math.min(10, freeOf(x.v, x.p))) : 10; QM.qty = Math.max(1, Math.min(max, QM.qty + +el.dataset.d)); qDraw(); };
  ZN.act.qmAdd = function () {
    var x = qSel(); if (!x.v) return;
    if (ZN.cart.add(x.v.sku, QM.qty)) { var nm = x.p.name; ZN.closeModal(); ZN.toast(nm + ' — ' + t('добавлен в корзину')); ZN.openMini(); ZN.refresh(); }
  };
  ZN.act.qmWish = function (el) { ZN.toggleWish(el.dataset.id); ZN.refresh(); qDraw(); };
  ZN.act.qmCmp = function (el) { ZN.toggleCmp(el.dataset.id); ZN.refresh(); qDraw(); };

  /* ---------- компактная карточка (недавно просмотренные) ---------- */
  ZN.miniCard = function (p) {
    var sel = ZN.pcSel(p), cv = sel.v || cheapest(p, sel.list), im = ZN.cardImg(p, { c: '', m: '' });
    return '<a class="mcard" href="product.html?id=' + p.id + '"><span class="mi">' + (p.noimg ? ico('router', 40) : '<img src="' + im.src + '" alt="" loading="lazy">') + '</span><b>' + esc(p.name) + '</b><span class="muted sm">' + (p.soon ? t('Скоро в продаже') : cv && cv.price ? ((sel.list.length > 1 ? t('от') + ' ' : '') + ZN.money(cv.price)) : t('Цена уточняется')) + '</span></a>';
  };

  /* ---------- плавающая панель сравнения ---------- */
  var BAR_PAGES = ['catalog', 'home', 'wishlist', 'search'];
  ZN.cmpBar = function () {
    var page = document.body.dataset.page, el = document.getElementById('cmpbar');
    if (BAR_PAGES.indexOf(page) < 0) return;
    var items = ZN.cmp.all().map(ZN.product).filter(Boolean);
    if (!items.length) { if (el) el.remove(); document.body.classList.remove('has-cb'); document.body.style.removeProperty('--cbh'); return; }
    if (!el) { el = document.createElement('div'); el.id = 'cmpbar'; document.body.appendChild(el); }
    var min = db.get('cbmin', 0), cat = ZN.cats().filter(function (c) { return c.id === items[0].cat; })[0], two = items.length >= 2;
    var slots = ''; for (var i = 0; i < 3; i++) { var p = items[i]; slots += p ? '<div class="cb-s"><span class="cb-im">' + (p.noimg ? ico('router', 22) : '<img src="' + mainImg(p) + '" alt="">') + '</span><span class="cb-n">' + esc(p.name) + '</span><button class="cb-x" data-act="cmp" data-id="' + p.id + '" aria-label="' + t('Удалить') + ': ' + esc(p.name) + '">' + ico('close', 14) + '</button></div>' : '<div class="cb-s emp"><span class="cb-im">+</span><span class="cb-n">' + (i === items.length && items.length < 3 ? t('Добавьте модель') : '') + '</span></div>'; }
    el.className = min ? 'min' : '';
    el.innerHTML = '<div class="cb-in"><button class="cb-t" data-act="cbToggle" aria-expanded="' + !min + '" aria-label="' + (min ? t('Развернуть') : t('Свернуть')) + '">' + ico('chev', 18) + '</button>' + (min ? '<b class="cb-c">' + t('Сравнение') + ': ' + items.length + '/3</b>' : '<b class="cb-c">' + t('Сравнение') + ' <span>' + items.length + '/3</span></b><div class="cb-sl">' + slots + '</div>' + (two ? '' : '<span class="cb-h">' + t('Добавьте ещё одну модель, чтобы сравнить') + '</span>')) +
      '<div class="cb-a"><a class="btn btn-k sm' + (two ? '' : ' dis') + '" href="compare.html"' + (two ? '' : ' aria-disabled="true" tabindex="-1"') + '>' + (cat && cat.id === 'phones' ? t('Сравнить смартфоны') : t('Сравнить')) + '</a><button class="btn btn-o sm" data-act="cmpClear">' + t('Очистить') + '</button></div></div>';
    document.body.classList.add('has-cb'); document.body.style.setProperty('--cbh', el.offsetHeight + 'px');
  };
  ZN.act.cbToggle = function () { db.set('cbmin', db.get('cbmin', 0) ? 0 : 1); ZN.cmpBar(); };
  document.addEventListener('zn:refresh', function () { ZN.cmpBar(); });
  window.addEventListener('resize', function () { var el = document.getElementById('cmpbar'); if (el) document.body.style.setProperty('--cbh', el.offsetHeight + 'px'); });
  document.addEventListener('DOMContentLoaded', function () { setTimeout(ZN.cmpBar, 0); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var m = document.getElementById('modal'); if (m) ZN.closeModal(); } });
})();
