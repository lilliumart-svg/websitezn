/* Страницы: главная, каталог, товар, сравнение, избранное, поиск */
(function () {
  var ZN = window.ZN, t = ZN.t, esc = ZN.esc, db = ZN.db, ico = ZN.ico, NA = 'Информация уточняется';
  var P = ZN.pages;

  ZN.promoStatus = function (p) {
    if (p.status === 'draft') return 'Черновик'; if (p.status === 'archived') return 'Завершена';
    var n = Date.now(), f = p.from ? new Date(p.from).getTime() : 0, e = p.to ? new Date(p.to + 'T23:59:59').getTime() : 0;
    if (f && n < f) return 'Скоро'; if (e && n > e) return 'Завершена'; return 'Активна';
  };
  ZN.specGroups = function (p, v) {
    var s = p.s || {}, na = function (x) { return x || x === 0 ? x : null; };
    var ram = v ? v.ram + ' ' + t('ГБ') + (s.ramx ? ' (' + t('расширенная') + ': ' + s.ramx + ')' : '') : null;
    var disp = [s.disp, s.res].filter(Boolean).join(' ');
    return [
      ['Общая информация', [['Бренд', p.brand], ['Серия', p.series], ['Артикул (SKU)', v ? v.sku : p.sku], ['Статус', p.soon ? 'Скоро в продаже' : null]]],
      ['Дисплей', [['Диагональ', s.scr ? s.scr + '″' : null], ['Тип дисплея', na(disp)], ['Частота обновления', s.hz ? s.hz + ' ' + t('Гц') : null]]],
      ['Процессор', [['Процессор', na(s.cpu)]]],
      ['Память', [['Оперативная память', ram], ['Встроенная память', v ? v.rom + ' ' + t('ГБ') : null]]],
      ['Камеры', [['Основная камера', na(s.cam)], ['Фронтальная камера', na(s.fr)]]],
      ['Аккумулятор', [['Ёмкость', s.bat ? s.bat + ' ' + t('мАч') : null]]],
      ['Зарядка', [['Мощность', s.chg ? s.chg + ' ' + t('Вт') : null]]],
      ['Связь', [['Сеть', na(s.net)]]],
      ['Охлаждение', s.cool ? [['Система охлаждения', s.cool]] : []],
      ['Операционная система', [['ОС', null]]],
      ['Корпус', [['Цвета', (p.colors || []).map(function (c) { return ZN.L([c.ru, c.kz]); }).join(', ') || null], ['Защита', na(s.prot)]]],
      ['Размеры и вес', [['Размеры', null], ['Вес', null]]],
      ['Комплектация', [['В комплекте', null]]]
    ].filter(function (g) { return g[1].length; });
  };
  ZN.specHtml = function (p, v) {
    var g = ZN.specGroups(p, v);
    var desk = '<table class="sp desk">' + g.map(function (gr) { return '<tr class="grp"><th colspan="2">' + t(gr[0]) + '</th></tr>' + gr[1].map(function (r) { return '<tr><th scope="row">' + t(r[0]) + '</th><td' + (r[1] ? '' : ' class="na"') + '>' + (r[1] ? esc(r[1]) : t(NA)) + '</td></tr>'; }).join(''); }).join('') + '</table>';
    var mob = '<div class="mobsp">' + g.map(function (gr, i) { return '<details class="acc"' + (i === 0 ? ' open' : '') + '><summary>' + t(gr[0]) + '</summary><div>' + gr[1].map(function (r) { return '<p><b>' + t(r[0]) + ':</b> ' + (r[1] ? esc(r[1]) : '<span class="muted">' + t(NA) + '</span>') + '</p>'; }).join('') + '</div></details>'; }).join('') + '</div>';
    return '<style>.mobsp{display:none}@media(max-width:720px){.mobsp{display:block}table.sp.desk{display:none}}</style>' + desk + mob;
  };

  /* ===================== ГЛАВНАЯ ===================== */
  P.home = function (app) {
    ZN.meta(t('Официальный сайт'), t('Смартфоны ZTE и nubia в Казахстане: каталог, сравнение, оформление заказа.'));
    var now = Date.now();
    var bans = db.coll('banners').filter(function (b) { if (!b.active) return false; var f = b.from ? new Date(b.from).getTime() : 0, e = b.to ? new Date(b.to + 'T23:59:59').getTime() : 0; return (!f || now >= f) && (!e || now <= e); }).sort(function (a, b) { return a.order - b.order; });
    var prods = ZN.products();
    var slides = bans.map(function (b, i) {
      var m = /id=([a-z0-9]+)/.exec(b.link || ''), pid = m ? m[1] : '', pr = pid ? ZN.product(pid) : null;
      var pic = '<picture>' + (b.imgM ? '<source media="(max-width:720px)" srcset="' + esc(b.imgM) + '">' : '') + '<img src="' + esc(b.img) + '" alt="' + esc(b.title + '. ' + b.desc) + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '></picture>';
      var title = esc(b.title);
      return '<div class="hs' + (i ? '' : ' on') + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + ' / ' + bans.length + '"><div class="hs-media"><img class="hs-bg" src="' + esc(b.img) + '" alt="" aria-hidden="true">' + pic + '<a class="hs-full" href="' + esc(b.link) + '" aria-label="' + title + '"' + (i ? ' tabindex="-1"' : '') + '></a></div><div class="hs-cta"><a class="btn btn-ow hs-l" href="' + esc(b.link) + '">' + esc(t(b.btn || 'Подробнее')) + '</a>' + (pr && !pr.soon ? '<a class="btn btn-w" href="product.html?id=' + pid + '">' + t('Купить на сайте') + '</a>' : '') + (b.bee && pr ? '<button class="btn btn-r" data-act="bee" data-id="' + pid + '">' + t('Оформить в Beeline') + '</button>' : '') + '</div></div>';
    }).join('');
    var hero = bans.length ? '<section class="hero" aria-roledescription="carousel" aria-label="' + t('Рекламные баннеры') + '"><h1 class="sr">' + t('ZTE | nubia Казахстан — смартфоны') + '</h1><div id="hsl">' + slides + '</div><div class="hs-ct">' + bans.map(function (b, i) { return '<button class="hs-d' + (i ? '' : ' on') + '" data-act="hsGo" data-i="' + i + '" aria-label="' + esc(b.title) + '"><i></i></button>'; }).join('') + '<button class="hs-p" data-act="hsPause" id="hsP">' + t('Пауза') + '</button></div></section>' : '';
    var catImg = function (id) { return '<img src="assets/img/p-' + id + '.webp" alt="">'; };
    var cats = ZN.cats().filter(function (c) { return c.visible; }).map(function (c) {
      var has = prods.some(function (p) { return p.cat === c.id && !p.soon; });
      return '<a class="cat" href="catalog.html?cat=' + c.id + '">' + (c.id === 'phones' ? catImg('neo5gt') : c.id === 'routers' ? '<span class="cat-v">' + ZN.routerVis() + '</span>' : '<span class="cat-v"><span class="cat-ic">' + ico(c.ico, 96) + '</span></span>') + '<h3>' + t(c.ru) + '</h3>' + (has ? '<span class="soonb">' + t('Перейти в каталог') + '</span>' : '<span class="soonb">' + t('Скоро в продаже') + '</span>') + '</a>';
    }).join('');
    var tabsDef = [['new', 'Новинки'], ['pop', 'Популярные'], ['phones', 'Смартфоны'], ['routers', 'Роутеры'], ['accessories', 'Аксессуары']];
    var neo = prods.filter(function (p) { return p.series === 'Neo'; });
    var tech = [['OLED 144 Гц', 'Neo 5 GT', 'neo5gt'], ['80 Вт', 'Neo 5 GT', 'neo5gt'], ['108 Мп', 'Focus 2 5G', 'focus2'], ['6210 мАч', 'Neo 5 GT', 'neo5gt']];
    var promos = db.coll('promos').filter(function (x) { return x.status === 'published' && x.cat !== 'partner'; }).slice(0, 3);
    var news = db.coll('news').filter(function (n) { return n.status === 'published'; }).slice(0, 4);
    var partners = db.coll('partners');
    var bee = partners.filter(function (x) { return x.id === 'beeline' && x.on; })[0], kc = partners.filter(function (x) { return x.id === 'kcell' && x.on; })[0];
    app.innerHTML = hero +
      '<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>' + t('Категории') + '</h2></div></div><div class="cats">' + cats + '</div></div></section>' +
      '<section class="sec alt"><div class="wrap"><div class="sec-h"><div><h2>' + t('Новинки и популярные продукты') + '</h2></div><a class="btn btn-o" href="catalog.html?cat=phones">' + t('Весь каталог') + '</a></div><div class="tabs" role="tablist">' + tabsDef.map(function (x, i) { return '<button class="tab' + (i ? '' : ' on') + '" role="tab" data-act="homeTab" data-k="' + x[0] + '">' + t(x[1]) + '</button>'; }).join('') + '</div><div class="hs-wrap"><button class="hs-arr prev" data-act="hscr" data-d="-1" aria-label="' + t('Назад') + '">' + ico('chev', 22) + '</button><div class="hscroll" id="homeList" tabindex="0"></div><button class="hs-arr next" data-act="hscr" data-d="1" aria-label="' + t('Далее') + '">' + ico('chev', 22) + '</button></div></div></section>' +
      '<section class="neo"><div class="wrap neo-in"><div><div style="letter-spacing:3px;font-weight:700;color:#FF4D64">NUBIA NEO · BORN TO WIN</div><h2 style="margin:8px 0 16px">' + t('Игровая экосистема nubia Neo') + '</h2><ul><li>' + t('Активное охлаждение (Neo 5 GT)') + '</li><li>' + t('OLED-экран 144 Гц (Neo 5 GT)') + '</li><li>' + t('Игровые триггеры 550 Гц (Neo 5 / Neo 5 GT)') + '</li><li>' + t('Батарея 6210 мАч и зарядка 80 Вт (Neo 5 GT)') + '</li></ul><p style="color:#9aa">' + t('Указаны только подтверждённые характеристики конкретных моделей. Игровые аксессуары появятся позже.') + '</p><a class="btn btn-r" href="catalog.html?cat=phones&game=1">' + t('Игровые смартфоны') + '</a></div><div>' + (neo[0] ? '<img src="assets/img/p-' + neo[0].id + '.webp" alt="' + esc(neo[0].name) + '">' : '') + '</div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="cn"><div><div style="letter-spacing:3px;font-weight:700;color:var(--blue)">ZTE CONNECTIVITY</div><h2 style="margin:8px 0 12px">' + t('Домашний интернет и устройства связи') + '</h2><p>' + t('4G и 5G, подключение семьи, удалённая работа, интернет для офиса и малого бизнеса.') + '</p><p class="muted">' + t('Подтверждённый каталог роутеров готовится.') + '</p><a class="btn btn-k" href="catalog.html?cat=routers">' + t('Каталог роутеров') + '</a></div><div class="ph">' + ZN.routerVis('lg') + '</div></div></div></section>' +
      '<section class="sec alt"><div class="wrap"><div class="sec-h"><h2>' + t('Специальные предложения партнёров') + '</h2></div><div class="two">' +
      (bee ? '<div class="pbox" style="background:' + bee.color + ';color:' + bee.text + '"><div class="pbox-t"><b style="letter-spacing:2px">ZTE | NUBIA × BEELINE</b><h3 style="font-size:30px">' + t('Смартфоны с тарифом Beeline') + '</h3><ul><li>' + t('Смартфоны') + '</li><li>' + t('Специальные предложения') + '</li><li>' + t('Тарифы') + '</li></ul><div class="row gap wrapf"><a class="btn btn-k" href="where-to-buy.html">' + t('Где купить') + '</a><a class="btn btn-o" style="border-color:' + bee.text + ';color:' + bee.text + '" href="promo.html?id=beeline">' + t('Подробнее') + '</a></div></div><a class="pbox-i" href="promo.html?id=beeline" aria-label="Beeline × ZTE"><img src="assets/img/kv-beeline-a37e.webp" alt="Beeline × ZTE — nubia A37e" loading="lazy"></a></div>' : '') +
      (kc ? '<div class="pbox" style="background:' + kc.color + ';color:' + kc.text + '"><div class="pbox-t"><b style="letter-spacing:2px">KCELL / ACTIV</b><h3 style="font-size:30px">' + t('Роутеры и домашний интернет') + '</h3><ul><li>' + t('Роутеры') + '</li><li>' + t('Домашний интернет') + '</li><li>' + t('Интернет для бизнеса') + '</li></ul><div class="row gap wrapf"><a class="btn btn-w" href="promo.html?id=kcell">' + t('Подробнее') + '</a></div></div><a class="pbox-i ct" href="promo.html?id=kcell" aria-label="Kcell activ Auleti"><img src="assets/img/kv-kcell-auleti.webp" alt="Kcell activ Auleti" loading="lazy"></a></div>' : '') +
      '</div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>' + t('Актуальные акции') + '</h2></div><a class="btn btn-o" href="promos.html">' + t('Все акции') + '</a></div><div class="promos">' + (promos.map(function (x) { return '<a class="pr-c" href="promo.html?id=' + x.id + '"><span class="tag">' + t(ZN.promoStatus(x)) + '</span><h3>' + esc(x.title) + '</h3><p class="muted">' + esc(x.desc) + '</p></a>'; }).join('') || ZN.empty('box', t('Акций пока нет'))) + '</div></div></section>' +
      '<section class="sec dark" id="tech"><div class="wrap"><div class="sec-h"><div><h2>' + t('Технологии ZTE и nubia') + '</h2><p>' + t('5G, мобильная фотография, игровые технологии, охлаждение, ИИ, автономность, связь. Только подтверждённые характеристики.') + '</p></div></div><div class="tiles">' + tech.map(function (x) { return '<a class="tile" href="product.html?id=' + x[2] + '"><span>' + x[1] + '</span><b>' + x[0] + '</b></a>'; }).join('') + '</div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="sec-h"><div><h2>' + t('Новости и события') + '</h2></div><a class="btn btn-o" href="news.html">' + t('Все новости') + '</a></div><div class="news">' + news.map(function (n) { return '<a class="nw" href="article.html?id=' + n.id + '"><div class="im">' + (n.img ? '<img src="' + esc(n.img) + '" alt="" loading="lazy">' : ico('box', 48)) + '</div><div class="b"><span class="tag" style="font-size:12px;color:var(--red);font-weight:700">' + t(newsCat(n.cat)) + '</span><h3>' + esc(n.title) + '</h3><p class="muted">' + (n.date ? esc(n.date) : t('Дата уточняется')) + '</p></div></a>'; }).join('') + '</div></div></section>' +
      '<section class="sec alt"><div class="wrap"><div class="sec-h"><h2>' + t('Обзоры и рекомендации') + '</h2></div>' + reviewsBlock() + '</div></section>' +
      '<section class="sec"><div class="wrap"><div class="usp"><div>' + ico('check', 32) + t('Оригинальная продукция') + '</div><div>' + ico('shield', 32) + t('Официальная гарантия') + '<small>' + t('условия уточняются') + '</small></div><div>' + ico('headset', 32) + t('Поддержка пользователей') + '</div><div class="off">' + ico('truck', 32) + t('Доставка по Казахстану') + '<small>' + t('после запуска прямых продаж') + '</small></div><div class="off">' + ico('shield', 32) + t('Безопасная оплата') + '<small>' + t('после подключения платёжной системы') + '</small></div></div></div></section>' +
      '<section class="sec alt"><div class="wrap" style="max-width:760px"><h2>' + t('Подписка на новости') + '</h2><p class="muted">' + t('Демонстрационная форма: данные никуда не отправляются и не сохраняются.') + '</p><form data-form="subscribe"><div class="chips">' + ['Новинки', 'Акции', 'Специальные предложения', 'Новости бренда'].map(function (x) { return '<label class="chip"><input type="checkbox" checked> &nbsp;' + t(x) + '</label>'; }).join('') + '</div><div class="sub-f"><input type="email" placeholder="email@example.test" aria-label="Email" required style="flex:1;min-width:220px"><button class="btn btn-k">' + t('Подписаться') + '</button></div></form></div></section>';
    renderHomeTab('new'); initHero(bans.length);
  };
  function newsCat(c) { return { company: 'Новости компании', launch: 'Новинки', event: 'Мероприятия', sponsor: 'Спонсорство', partner: 'Партнёрство', tech: 'Технологии', review: 'Обзоры' }[c] || 'Новости'; }
  ZN.newsCat = newsCat;
  function reviewsBlock() {
    var v = ['Видеообзоры смартфонов', 'Игровые тесты', 'Демонстрация возможностей камеры', 'Тестирование роутеров'];
    return '<div class="grid g4">' + v.map(function (x) { return '<div class="card"><div style="aspect-ratio:16/9;background:#1a1a20;display:flex;align-items:center;justify-content:center;color:#666;margin-bottom:12px">' + ico('play', 40) + '</div><h3 style="font-size:18px">' + t(x) + '</h3><p class="muted sm">' + t('Материал готовится. Отзывы и рейтинги покупателей не придумываются.') + '</p></div>'; }).join('') + '</div>';
  }
  ZN.reviewsBlock = reviewsBlock;
  ZN.routerVis = function (size) {
    return '<span class="rv' + (size ? ' ' + size : '') + '"><span class="rv-ph">' + ico('router', size ? 110 : 84) + '<small>' + t('Визуал роутера готовится') + '</small></span><img src="assets/img/router.webp" alt="" onload="this.parentNode.classList.add(\'ok\')" onerror="this.remove()"></span>';
  };
  function renderHomeTab(k) {
    var ps = ZN.products(), l;
    if (k === 'new') l = ps.filter(function (p) { return p.isNew; }); else if (k === 'pop') l = ps.slice().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 8); else l = ps.filter(function (p) { return p.cat === k; });
    document.getElementById('homeList').innerHTML = l.length ? l.map(ZN.card).join('') : '<div style="flex:1 0 100%">' + ZN.empty('box', t('Скоро в продаже'), t('Подтверждённые товары этой категории появятся позже.')) + '</div>';
  }
  ZN.act.hscr = function (el) { var l = document.getElementById('homeList'); l.scrollBy({ left: +el.dataset.d * (l.clientWidth * .8), behavior: 'smooth' }); };
  ZN.act.homeTab = function (el) { document.querySelectorAll('.tab').forEach(function (x) { x.classList.toggle('on', x === el); }); renderHomeTab(el.dataset.k); };
  document.addEventListener('zn:refresh', function () { var on = document.querySelector('.tab.on'); if (on && document.getElementById('homeList')) renderHomeTab(on.dataset.k); });
  ZN.forms.subscribe = function (f) { ZN.track('subscribe'); ZN.toast(t('Демо-режим: подписка не отправлена')); f.reset(); };
  var hsT, hsI = 0, hsPaused = false;
  function hsShow(i, n) { var s = document.querySelectorAll('.hs'), d = document.querySelectorAll('.hs-d'); hsI = (i + n) % n; s.forEach(function (x, k) { x.classList.toggle('on', k === hsI); }); d.forEach(function (x, k) { x.classList.toggle('on', k === hsI); }); }
  function initHero(n) {
    if (n < 2) return; var rm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    function tick() { if (!hsPaused) hsShow(hsI + 1, n); }
    if (!rm) hsT = setInterval(tick, 6500); else { hsPaused = true; document.getElementById('hsP').textContent = t('Играть'); }
    var h = document.querySelector('.hero'); ['mouseenter', 'focusin', 'touchstart'].forEach(function (e) { h.addEventListener(e, function () { hsPaused = true; }); });
    ['mouseleave', 'focusout'].forEach(function (e) { h.addEventListener(e, function () { if (document.getElementById('hsP').dataset.manual !== '1' && !rm) hsPaused = false; }); });
    ZN.hsN = n;
  }
  ZN.act.hsGo = function (el) { hsShow(+el.dataset.i, ZN.hsN); hsPaused = true; };
  ZN.act.hsPause = function (el) { var m = el.dataset.manual === '1'; el.dataset.manual = m ? '0' : '1'; hsPaused = !m; el.textContent = hsPaused ? t('Играть') : t('Пауза'); };

  /* ===================== КАТАЛОГ ===================== */
  var F, SORT = 'pop';
  function resetF() { F = { brand: [], series: [], ram: [], rom: [], color: [], scr: [], disp: [], hz: [], bat: [], net: [], pmin: '', pmax: '', game: 0, avail: 0, isNew: 0, promo: 0 }; }
  function batB(n) { return n <= 5000 ? 'до 5000 мАч' : n <= 6000 ? '5001–6000 мАч' : 'более 6000 мАч'; }
  function matches(p) {
    var s = p.s || {}, vs = ZN.variants(p);
    function inList(k, val) { return !F[k].length || F[k].indexOf(String(val)) > -1; }
    if (!inList('brand', p.brand) || !inList('series', p.series) || !inList('net', s.net || '')) return false;
    if (F.scr.length && F.scr.indexOf(String(s.scr)) < 0) return false;
    if (F.disp.length && F.disp.indexOf(s.disp) < 0) return false; if (F.hz.length && F.hz.indexOf(String(s.hz)) < 0) return false;
    if (F.bat.length && F.bat.indexOf(batB(s.bat || 0)) < 0) return false;
    if (F.ram.length && !vs.some(function (v) { return F.ram.indexOf(String(v.ram)) > -1; })) return false;
    if (F.rom.length && !vs.some(function (v) { return F.rom.indexOf(String(v.rom)) > -1; })) return false;
    if (F.color.length && !(p.colors || []).some(function (c) { return F.color.indexOf(c.ru) > -1; })) return false;
    var pr = ZN.minPrice(p); if (F.pmin && (!pr || pr < +F.pmin)) return false; if (F.pmax && (!pr || pr > +F.pmax)) return false;
    if (F.game && !p.game) return false; if (F.isNew && !p.isNew) return false; if (F.avail && ZN.avail(p) !== 'in') return false;
    if (F.promo && !vs.some(function (v) { return v.old > v.price; })) return false; return true;
  }
  function sortList(l) {
    var c = { pop: function (a, b) { return b.pop - a.pop; }, new: function (a, b) { return (b.isNew || 0) - (a.isNew || 0) || b.pop - a.pop; },
      pa: function (a, b) { return (ZN.minPrice(a) || 9e9) - (ZN.minPrice(b) || 9e9); }, pd: function (a, b) { return (ZN.minPrice(b) || -1) - (ZN.minPrice(a) || -1); },
      disc: function (a, b) { function d(p) { return Math.max.apply(null, [0].concat(ZN.variants(p).map(function (v) { return v.old > v.price ? v.old - v.price : 0; }))); } return d(b) - d(a); } };
    return l.slice().sort(c[SORT]);
  }
  function filterPanel(ps) {
    function uniq(f) { var o = []; ps.forEach(function (p) { f(p).forEach(function (x) { if (x !== '' && x != null && x !== 0 && o.indexOf(x) < 0) o.push(x); }); }); return o; }
    var grp = function (k, title, vals, lab) {
      if (!vals.length) return ''; return '<h4>' + t(title) + '</h4>' + vals.map(function (v) { return '<label><input type="checkbox" data-ch="flt" data-k="' + k + '" data-v="' + esc(v) + '"' + (F[k].indexOf(String(v)) > -1 ? ' checked' : '') + '> ' + (lab ? lab(v) : esc(v)) + '</label>'; }).join('');
    };
    var cat = ZN.q('cat') || 'phones', ph = cat === 'phones';
    var sw = {}; ps.forEach(function (p) { (p.colors || []).forEach(function (c) { sw[c.ru] = c.hex; }); });
    var h = '<div class="flt-in">' + grp('brand', 'Бренд', uniq(function (p) { return [p.brand]; })) + grp('series', 'Серия', uniq(function (p) { return [p.series]; })) +
      '<h4>' + t('Цена, ₸') + ' <sup class="demo">' + t('демо') + '</sup></h4><div class="row gap"><input type="number" placeholder="' + t('от') + '" value="' + esc(F.pmin) + '" data-ch="fltp" data-k="pmin" aria-label="' + t('Цена от') + '"><input type="number" placeholder="' + t('до') + '" value="' + esc(F.pmax) + '" data-ch="fltp" data-k="pmax" aria-label="' + t('Цена до') + '"></div>' +
      (ph ? grp('ram', 'Оперативная память', [3, 4, 8, 12], function (v) { return v + ' ' + t('ГБ'); }) + grp('rom', 'Встроенная память', [64, 128, 256], function (v) { return v + ' ' + t('ГБ'); }) : '') +
      grp('color', 'Цвет', Object.keys(sw), function (v) { return '<i class="sw" style="background:' + sw[v] + '"></i> ' + esc(v); }) +
      (ph ? grp('scr', 'Диагональ экрана', uniq(function (p) { return [p.s.scr]; }).sort(), function (v) { return v + '″'; }) + grp('disp', 'Тип дисплея', uniq(function (p) { return [p.s.disp]; })) + grp('hz', 'Частота обновления', uniq(function (p) { return [p.s.hz]; }).sort(), function (v) { return v + ' ' + t('Гц'); }) + grp('bat', 'Ёмкость батареи', ['до 5000 мАч', '5001–6000 мАч', 'более 6000 мАч'].filter(function (b) { return ps.some(function (p) { return batB(p.s.bat || 0) === b && p.s.bat; }); }), function (v) { return t(v); }) : '') +
      grp('net', '4G / 5G', uniq(function (p) { return [p.s.net]; })) +
      '<h4>' + t('Прочее') + '</h4>' + [['game', 'Игровые функции'], ['avail', 'В наличии'], ['isNew', 'Новинки'], ['promo', 'Акционные предложения']].map(function (x) { return '<label><input type="checkbox" data-ch="fltb" data-k="' + x[0] + '"' + (F[x[0]] ? ' checked' : '') + '> ' + t(x[1]) + '</label>'; }).join('') +
      '<button class="btn btn-o" style="width:100%;margin-top:16px" data-act="fltReset">' + t('Сбросить фильтры') + '</button></div>';
    return h;
  }
  P.catalog = function (app) {
    var cat = ZN.q('cat') || 'phones'; var c = ZN.cats().filter(function (x) { return x.id === cat; })[0] || ZN.cats()[0]; cat = c.id;
    resetF(); ['series', 'net'].forEach(function (k) { var v = ZN.q(k); if (v) F[k] = [v]; }); if (ZN.q('game')) F.game = 1; if (ZN.q('new')) F.isNew = 1;
    SORT = 'pop'; ZN.meta(t(c.ru), t('Каталог') + ' ' + t(c.ru));
    var all = ZN.products().filter(function (p) { return p.cat === cat; });
    app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t(c.ru)]]) + '<div class="pgh" style="padding-top:8px"><h1>' + t(c.ru) + '</h1></div><div class="cat-l"><aside class="flt" id="flt" aria-label="' + t('Фильтры') + '"></aside><div><div class="cat-t"><div class="row gap"><button class="btn btn-o sm fbtn" data-act="fltOpen">' + t('Фильтры') + '</button><span id="cnt" class="muted"></span></div><label class="row gap"><span class="sr">' + t('Сортировка') + '</span><select data-ch="sort" id="sortSel" aria-label="' + t('Сортировка') + '"><option value="pop">' + t('По популярности') + '</option><option value="new">' + t('Сначала новинки') + '</option><option value="pa">' + t('По возрастанию цены') + '</option><option value="pd">' + t('По убыванию цены') + '</option><option value="disc">' + t('По размеру скидки') + '</option></select></label></div><div class="grid" id="plist"></div></div></div></div>';
    ZN._cat = { all: all, cat: cat }; drawCatalog();
  };
  function drawCatalog() {
    var all = ZN._cat.all, l = sortList(all.filter(matches));
    document.getElementById('flt').innerHTML = filterPanel(all);
    document.getElementById('cnt').textContent = t('Найдено') + ': ' + l.length;
    document.getElementById('plist').innerHTML = l.length ? l.map(ZN.card).join('') : '<div style="grid-column:1/-1">' + (all.length ? ZN.empty('search', t('Ничего не найдено'), t('Измените или сбросьте фильтры'), '<button class="btn btn-k" data-act="fltReset">' + t('Сбросить фильтры') + '</button>') : ZN.empty(ZN.cats().filter(function (x) { return x.id === ZN._cat.cat; })[0].ico, t('Скоро в продаже'), t('Подтверждённых товаров в этой категории пока нет. Мы не добавляем несуществующие устройства.'), '<a class="btn btn-k" href="catalog.html?cat=phones">' + t('Смартфоны') + '</a>')) + '</div>';
    var m = document.getElementById('fltM'); if (m) m.querySelector('.fbody').innerHTML = filterPanel(all);
    document.getElementById('sortSel').value = SORT;
  }
  ZN.on.flt = function (el) { var k = el.dataset.k, v = el.dataset.v, i = F[k].indexOf(v); if (el.checked && i < 0) F[k].push(v); if (!el.checked && i > -1) F[k].splice(i, 1); drawCatalog(); };
  ZN.on.fltb = function (el) { F[el.dataset.k] = el.checked ? 1 : 0; drawCatalog(); };
  ZN.on.fltp = function (el) { F[el.dataset.k] = el.value; drawCatalog(); };
  ZN.on.sort = function (el) { SORT = el.value; drawCatalog(); };
  ZN.act.fltReset = function () { resetF(); drawCatalog(); };
  ZN.act.fltOpen = function () { var d = document.createElement('div'); d.className = 'drawer-flt'; d.id = 'fltM'; d.innerHTML = '<div class="row sb" style="margin-bottom:12px"><h3>' + t('Фильтры') + '</h3><button class="icb" data-act="fltClose" aria-label="' + t('Закрыть') + '">' + ico('close') + '</button></div><div class="fbody">' + filterPanel(ZN._cat.all) + '</div><button class="btn btn-k" style="width:100%;margin-top:16px" data-act="fltClose">' + t('Показать') + ' (' + sortList(ZN._cat.all.filter(matches)).length + ')</button>'; document.body.appendChild(d); document.body.classList.add('noscroll'); };
  ZN.act.fltClose = function () { var d = document.getElementById('fltM'); if (d) d.remove(); document.body.classList.remove('noscroll'); };
  document.addEventListener('zn:refresh', function () { if (document.body.dataset.page === 'catalog' && ZN._cat) drawCatalog(); });

  /* ===================== ТОВАР ===================== */
  var S;
  P.product = function (app) {
    var p = ZN.product(ZN.q('id'));
    if (!p || p.status !== 'published' && !ZN.q('preview')) { app.innerHTML = '<div class="wrap">' + ZN.empty('box', t('Товар не найден'), '', '<a class="btn btn-k" href="catalog.html?cat=phones">' + t('В каталог') + '</a>') + '</div>'; return; }
    ZN.meta(p.seo && p.seo.title ? p.seo.title.replace(' — ZTE | nubia Казахстан', '') : p.name, p.seo && p.seo.desc || p.desc[0]);
    ZN.track('product_view', { pid: p.id }); ZN.recent.push(p.id);
    try { var ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, brand: { '@type': 'Brand', name: p.brand }, sku: p.sku, description: p.desc[0] }); document.head.appendChild(ld); } catch (e) {} /* цена и наличие намеренно не указаны: демо-значения */
    var dv = ZN.defaultVariant(p); S = { p: p, color: dv ? dv.color.id : '', mk: dv ? dv.mk : '', qty: 1, img: 0 };
    var cat = ZN.cats().filter(function (c) { return c.id === p.cat; })[0];
    var th = p.th || ['#F4F5F9', '#E3E8EE', '#0B1424', '#7FDDF7', '#0A6F8F'];
    app.style.background = 'linear-gradient(180deg,' + th[0] + ' 0,#fff 900px)';
    app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t(cat.ru), 'catalog.html?cat=' + p.cat], [p.name]]) + '<div class="pdp"><div class="gal" id="gal"></div><div class="buy" id="buy"></div></div></div>' +
      '<nav class="subnav" aria-label="' + t('Навигация по странице') + '"><div class="wrap">' + [['ov', 'Обзор'], ['adv', 'Преимущества'], ['spec', 'Характеристики'], ['box', 'Комплектация'], ['rev', 'Обзоры'], ['sup', 'Поддержка']].map(function (x) { return '<a href="#' + x[0] + '">' + t(x[1]) + '</a>'; }).join('') + '</div></nav>' +
      '<section class="sec" id="ov"><div class="wrap"><h2 style="margin-bottom:20px">' + t('Обзор') + '</h2><p class="lead">' + esc(ZN.L(p.desc)) + '</p>' + (p.noimg ? '' : '<img class="poster" src="assets/img/usp-' + p.id + '.webp" alt="' + esc(t('Рекламный лист') + ' ' + p.name) + '" loading="lazy" style="margin-top:24px"><p class="muted sm" style="text-align:center;margin-top:8px">' + t('Рекламный лист на английском языке до получения утверждённых локализованных версий.') + '</p>') + '</div></section>' +
      (p.tiles && p.tiles.length ? '<section class="sec" id="adv"><div class="wrap"><h2 style="margin-bottom:24px">' + t('Ключевые преимущества') + '</h2><div class="ktiles">' + p.tiles.map(function (x) { return '<div class="kt" style="background:' + th[2] + ';color:' + th[3] + '"><small style="color:#fff">' + t(x[0]) + '</small><b>' + esc(x[1]) + '</b></div>'; }).join('') + '</div></div></section>' : '<span id="adv"></span>') +
      '<section class="sec" id="spec"><div class="wrap"><h2 style="margin-bottom:20px">' + t('Технические характеристики') + '</h2><div id="specs"></div><p class="muted sm" style="margin-top:12px">* ' + t('Значения с «*» взяты из рекламных материалов и требуют подтверждения. Поля без данных помечены «Информация уточняется».') + '</p></div></section>' +
      '<section class="sec alt" id="box"><div class="wrap"><h2 style="margin-bottom:16px">' + t('Комплектация и гарантия') + '</h2><p>' + t('Состав комплекта: информация уточняется.') + '</p><p>' + t('Гарантия: условия будут опубликованы после согласования.') + ' <a class="lnk" href="info.html?p=warranty">' + t('Подробнее') + '</a></p></div></section>' +
      '<section class="sec" id="rev"><div class="wrap"><h2 style="margin-bottom:16px">' + t('Видеообзоры и отзывы') + '</h2>' + (p.video ? '<p><a class="btn btn-o" target="_blank" rel="noopener" href="' + esc(p.video) + '">' + ico('play', 18) + ' ' + t('Смотреть видеообзор') + '</a></p>' : '<p class="muted">' + t('Видеообзоров пока нет.') + '</p>') + '<div class="card"><h3 style="font-size:18px">' + t('Отзывы покупателей') + '</h3><p class="muted">' + t('Пока нет отзывов. Мы не публикуем выдуманные отзывы и рейтинги.') + '</p></div></div></section>' +
      '<section class="sec alt" id="sup"><div class="wrap"><h2 style="margin-bottom:16px">' + t('Поддержка') + '</h2><p><a class="btn btn-o" href="support.html?m=' + p.id + '">' + t('Инструкции и FAQ по модели') + '</a></p>' + faqFor(p) + '</div></section>' +
      '<section class="sec"><div class="wrap"><h2 style="margin-bottom:20px">' + t('Похожие продукты') + '</h2><div class="hscroll">' + ZN.products().filter(function (x) { return x.id !== p.id && x.cat === p.cat; }).slice(0, 4).map(ZN.card).join('') + '</div></div></section>' +
      '<section class="sec alt"><div class="wrap"><h2 style="margin-bottom:12px">' + t('Рекомендуемые аксессуары') + '</h2>' + ZN.empty('acc', t('Скоро в продаже'), t('Аксессуары появятся после подтверждения ассортимента.')) + '</div></section>' +
      '<section class="sec" id="recent"><div class="wrap"></div></section>';
    drawBuy(); drawRecent();
    var mb = document.createElement('div'); mb.className = 'mbuy'; mb.id = 'mbuy'; document.body.appendChild(mb); drawMbuy();
  };
  function faqFor(p) { var g = p.cat === 'routers' ? 'routers' : 'phones'; return db.coll('faq').filter(function (f) { return f.g === g; }).slice(0, 3).map(function (f) { return '<details class="acc"><summary>' + esc(f.q) + '</summary><div>' + esc(f.a) + '</div></details>'; }).join(''); }
  function drawRecent() { var r = ZN.recent.all().filter(function (id) { return id !== S.p.id; }).map(ZN.product).filter(Boolean); var el = document.querySelector('#recent .wrap'); el.innerHTML = r.length ? '<h2 style="margin-bottom:20px">' + t('Недавно просмотренные') + '</h2><div class="hscroll">' + r.slice(0, 4).map(ZN.card).join('') + '</div>' : ''; }
  function curV() { var vs = ZN.variants(S.p); return vs.filter(function (v) { return v.color.id === S.color && v.mk === S.mk; })[0]; }
  function drawGal() {
    var p = S.p; var imgs = p.noimg ? [] : [{ s: p.imgData || 'assets/img/p-' + p.id + '.webp', a: p.name }, { s: 'assets/img/usp-' + p.id + '.webp', a: t('Рекламный лист') + ' ' + p.name }];
    var cur = imgs[S.img] || imgs[0];
    document.getElementById('gal').innerHTML = p.noimg ? '<div class="gal-main">' + ico('router', 120) + '</div>' : '<div class="gal-main" data-act="zoom"><img src="' + cur.s + '" alt="' + esc(cur.a) + '" style="' + (S.img ? 'mix-blend-mode:normal;max-height:100%' : '') + '"><span class="icb zm" aria-hidden="true">' + ico('zoom') + '</span></div><div class="gal-th">' + imgs.map(function (x, i) { return '<button class="' + (i === S.img ? 'on' : '') + '" data-act="thumb" data-i="' + i + '" aria-label="' + t('Изображение') + ' ' + (i + 1) + '"><img src="' + x.s + '" alt="" style="' + (i ? 'mix-blend-mode:normal' : '') + '"></button>'; }).join('') + '</div><p class="muted sm" style="margin-top:8px">' + t('Фото: общий рендер модели. Отдельные фото по цветам и ракурсам будут добавлены.') + '</p>';
  }
  function drawBuy() {
    var p = S.p, vs = ZN.variants(p), v = curV(), st = v ? ZN.stockOf(v, p) : { free: 0 }, th = p.th || [];
    var colors = (p.colors || []).map(function (c) { return '<button class="swb' + (c.id === S.color ? ' on' : '') + '" data-act="pickColor" data-c="' + c.id + '" aria-pressed="' + (c.id === S.color) + '"><i style="background:' + c.hex + '"></i>' + esc(ZN.L([c.ru, c.kz])) + '</button>'; }).join('');
    var mems = []; (p.mem || []).forEach(function (m) { mems.push(m[0] + '/' + m[1]); });
    var memH = mems.map(function (mk) { var any = vs.some(function (x) { return x.color.id === S.color && x.mk === mk && ZN.stockOf(x, p).free > 0; }); return '<button class="memb' + (mk === S.mk ? ' on' : '') + '" data-act="pickMem" data-m="' + mk + '"' + (any ? '' : ' title="' + t('Нет в наличии') + '"') + ' aria-pressed="' + (mk === S.mk) + '">' + mk.replace('/', ' / ') + ' ' + t('ГБ') + '</button>'; }).join('');
    var fav = ZN.wish.has(p.id), cmp = ZN.cmp.has(p.id), can = v && st.free > 0 && !p.soon;
    document.getElementById('buy').innerHTML = (p.tag ? '<div class="tag">' + esc(p.tag) + '</div>' : '') + '<h1>' + esc(p.name) + '</h1><p class="lead" style="font-size:18px">' + esc(ZN.L(p.tl)) + '</p>' +
      (p.soon ? '<div class="bigp soon">' + t('Скоро в продаже') + '</div>' : '<div class="bigp">' + (v && v.price ? ZN.money(v.price) : '') + (v && v.old > v.price ? ' <s class="old">' + ZN.money(v.old) + '</s>' : '') + ' <sup class="demo" title="' + t('Демонстрационная цена') + '">' + t('демо') + '</sup></div>') +
      '<div>' + (p.soon ? ZN.availHtml(p) : (can ? '<span class="st in">' + t('В наличии') + ': ' + st.free + ' ' + t('шт.') + ' <sup class="demo">' + t('демо') + '</sup></span>' : '<span class="st out">' + t('Нет в наличии в выбранной конфигурации') + '</span>')) + (v ? ' · <span class="muted sm">SKU: ' + v.sku + '</span>' : '') + '</div>' +
      (colors ? '<div class="opt"><h5>' + t('Цвет') + '</h5><div class="swatches">' + colors + '</div></div>' : '') + (memH ? '<div class="opt"><h5>' + t('Память') + '</h5><div class="swatches">' + memH + '</div></div>' : '') +
      (p.soon ? '' : '<div class="opt"><h5>' + t('Количество') + '</h5><div class="qty"><button data-act="qty" data-d="-1" aria-label="−">' + ico('minus', 18) + '</button><span id="qv">' + S.qty + '</span><button data-act="qty" data-d="1" aria-label="+">' + ico('plus', 18) + '</button></div></div>') +
      (p.soon ? '' : '<div class="act-r">' + (p.bee ? '<button class="btn btn-r" data-act="bee" data-id="' + p.id + '">' + t('Оформить в Beeline') + '</button>' : '') + '<button class="btn btn-k" data-act="buyCfg"' + (can ? '' : ' disabled') + '>' + t('Купить на сайте') + '</button></div><div class="inst">' + t('Рассрочка: информация уточняется. Условия не подтверждены.') + '</div>') +
      '<div class="mini-act"><button class="' + (fav ? 'on' : '') + '" data-act="wish" data-id="' + p.id + '" aria-pressed="' + fav + '">' + ico('heart', 18) + ' ' + t('В избранное') + '</button><button class="' + (cmp ? 'on' : '') + '" data-act="cmp" data-id="' + p.id + '" aria-pressed="' + cmp + '">' + ico('scale', 18) + ' ' + t('К сравнению') + '</button><button data-act="share">' + ico('share', 18) + ' ' + t('Поделиться') + '</button></div>';
    drawGal(); var sp = document.getElementById('specs'); if (sp) sp.innerHTML = ZN.specHtml(p, v); drawMbuy();
  }
  function drawMbuy() { var m = document.getElementById('mbuy'); if (!m || !S) return; var p = S.p, v = curV(); m.innerHTML = p.soon ? '<b class="soon">' + t('Скоро в продаже') + '</b>' : '<div style="flex:0 0 auto"><b>' + (v ? ZN.money(v.price) : '') + '</b></div><button class="btn btn-k" data-act="buyCfg">' + t('Купить') + '</button>' + (p.bee ? '<button class="btn btn-r" data-act="bee" data-id="' + p.id + '">Beeline</button>' : ''); }
  ZN.act.pickColor = function (el) { S.color = el.dataset.c; var vs = ZN.variants(S.p); if (!vs.some(function (x) { return x.color.id === S.color && x.mk === S.mk; })) S.mk = vs.filter(function (x) { return x.color.id === S.color; })[0].mk; drawBuy(); };
  ZN.act.pickMem = function (el) { S.mk = el.dataset.m; drawBuy(); };
  ZN.act.qty = function (el) { S.qty = Math.max(1, Math.min(10, S.qty + +el.dataset.d)); document.getElementById('qv').textContent = S.qty; };
  ZN.act.thumb = function (el) { S.img = +el.dataset.i; drawGal(); };
  ZN.act.buyCfg = function () { var v = curV(); if (v && ZN.cart.add(v.sku, S.qty)) { ZN.toast(S.p.name + ' — ' + t('добавлен в корзину')); ZN.refresh(); ZN.openMini(); } };
  ZN.act.share = function () { var u = location.href; if (navigator.share) navigator.share({ title: S.p.name, url: u }).catch(function () { }); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { ZN.toast(t('Ссылка скопирована')); }); else ZN.toast(u); };
  ZN.act.zoom = function () { var o = document.createElement('div'); o.className = 'zoomov'; o.innerHTML = document.querySelector('.gal-main img').outerHTML; o.onclick = function () { o.remove(); }; document.body.appendChild(o); };
  document.addEventListener('zn:refresh', function () { if (document.body.dataset.page === 'product' && S) { drawBuy(); drawRecent(); } });

  /* ===================== СРАВНЕНИЕ ===================== */
  P.compare = function (app) { ZN.meta(t('Сравнение'), ''); drawCompare(app); };
  var onlyDiff = 0;
  function drawCompare(app) {
    app = app || document.getElementById('app');
    var items = ZN.cmp.all().map(ZN.product).filter(Boolean);
    if (!items.length) { app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t('Сравнение')]]) + ZN.empty('scale', t('Список сравнения пуст'), t('Добавьте до трёх устройств одной категории из каталога'), '<a class="btn btn-k" href="catalog.html?cat=phones">' + t('В каталог') + '</a>') + '</div>'; return; }
    var cat = items[0].cat, vs = items.map(function (p) { return ZN.defaultVariant(p); });
    var groups = items.map(function (p, i) { return ZN.specGroups(p, vs[i]); });
    var rows = []; groups[0].forEach(function (g, gi) { rows.push({ grp: g[0] }); g[1].forEach(function (r, ri) { var vals = groups.map(function (gg) { var grp = gg.filter(function (x) { return x[0] === g[0]; })[0]; var rr = grp && grp[1].filter(function (x) { return x[0] === r[0]; })[0]; return rr && rr[1] ? String(rr[1]) : null; }); rows.push({ l: r[0], v: vals, diff: vals.some(function (x) { return x !== vals[0]; }) }); }); });
    var add = ZN.products().filter(function (p) { return p.cat === cat && !ZN.cmp.has(p.id); });
    app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t('Сравнение')]]) + '<div class="pgh row sb wrapf gap"><h1>' + t('Сравнение') + '</h1><div class="row gap wrapf"><label class="chip"><input type="checkbox" data-ch="onlyDiff"' + (onlyDiff ? ' checked' : '') + '> &nbsp;' + t('Показать только различия') + '</label><button class="btn btn-o sm" data-act="cmpClear">' + t('Очистить') + '</button></div></div>' +
      '<div class="cmp"><table><tr><th></th>' + items.map(function (p, i) { return '<td class="ch">' + ZN.img(p) + '<b>' + esc(p.name) + '</b><div>' + ZN.priceHtml(p, vs[i]) + '</div><div class="col gap" style="margin-top:10px">' + (p.soon ? '' : '<button class="btn btn-k sm" data-act="buyQuick" data-id="' + p.id + '">' + t('Купить на сайте') + '</button>' + ZN.beeBtn(p, 'sm')) + '<a class="btn btn-o sm" href="product.html?id=' + p.id + '">' + t('Подробнее') + '</a><button class="lnk" data-act="cmp" data-id="' + p.id + '">' + t('Убрать') + '</button></div></td>'; }).join('') + (items.length < 3 ? '<td class="ch"><div class="empty" style="padding:16px">' + (add.length ? '<label class="f">' + t('Добавить модель') + '<select data-ch="cmpAdd"><option value="">—</option>' + add.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></label>' : '<p>' + t('Нет других моделей этой категории') + '</p>') + '</div></td>' : '') + '</tr>' +
      rows.filter(function (r) { return r.grp || !onlyDiff || r.diff; }).map(function (r, i, arr) { if (r.grp) { var nx = arr[i + 1]; if (!nx || nx.grp) return ''; return '<tr class="grp"><th colspan="' + (items.length + 2) + '" style="background:#E8E8EC;text-transform:uppercase;font-size:12px;letter-spacing:1px">' + t(r.grp) + '</th></tr>'; } return '<tr><th>' + t(r.l) + '</th>' + r.v.map(function (x) { return '<td class="' + (r.diff ? 'diff' : '') + '">' + (x ? esc(x) : '<span class="muted">' + t(NA) + '</span>') + '</td>'; }).join('') + (items.length < 3 ? '<td></td>' : '') + '</tr>'; }).join('') + '</table></div><p class="muted sm" style="margin:12px 0 56px">' + t('Различающиеся значения выделены цветом.') + '</p></div>';
  }
  ZN.on.onlyDiff = function (el) { onlyDiff = el.checked ? 1 : 0; drawCompare(); };
  ZN.on.cmpAdd = function (el) { if (el.value) { ZN.toggleCmp(el.value); ZN.refresh(); } };
  ZN.act.cmpClear = function () { ZN.cmp.clear(); ZN.refresh(); };
  document.addEventListener('zn:refresh', function () { if (document.body.dataset.page === 'compare') drawCompare(); if (document.body.dataset.page === 'wishlist') drawWish(); });

  /* ===================== ИЗБРАННОЕ ===================== */
  P.wishlist = function (app) { ZN.meta(t('Избранное'), ''); drawWish(app); };
  function drawWish(app) {
    app = app || document.getElementById('app'); var items = ZN.wish.all().map(ZN.product).filter(Boolean);
    app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t('Избранное')]]) + '<div class="pgh row sb wrapf gap"><h1>' + t('Избранное') + '</h1>' + (items.length ? '<button class="btn btn-o sm" data-act="wishClear">' + t('Очистить список') + '</button>' : '') + '</div>' + (items.length ? '<div class="grid" style="padding-bottom:72px">' + items.map(ZN.card).join('') + '</div>' : ZN.empty('heart', t('В избранном пока пусто'), t('Нажмите на сердечко у товара, чтобы сохранить его'), '<a class="btn btn-k" href="catalog.html?cat=phones">' + t('В каталог') + '</a>')) + '</div>';
  }
  ZN.act.wishClear = function () { ZN.wish.clear(); ZN.refresh(); };

  /* ===================== ПОИСК ===================== */
  P.search = function (app) {
    var q = ZN.q('q'); ZN.meta(t('Поиск'), ''); var r = ZN.searchIndex(q);
    var none = !r.products.length && !r.news.length && !r.faq.length && !r.pages.length;
    app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t('Поиск')]]) + '<div class="pgh"><h1>' + t('Результаты поиска') + (q ? ': «' + esc(q) + '»' : '') + '</h1></div><form data-form="search" style="display:flex;gap:10px;max-width:640px;margin-bottom:24px"><input name="q" type="search" value="' + esc(q) + '" aria-label="' + t('Поиск') + '"><button class="btn btn-k">' + t('Найти') + '</button></form>' +
      (none ? ZN.empty('search', t('Ничего не найдено'), t('Попробуйте другой запрос. Возможно, вам понравится:')) + '<div class="grid" style="padding-bottom:72px">' + ZN.products().sort(function (a, b) { return b.pop - a.pop; }).slice(0, 3).map(ZN.card).join('') + '</div>' :
        (r.products.length ? '<h2 style="margin:16px 0">' + t('Товары') + ' (' + r.products.length + ')</h2><div class="grid">' + r.products.map(ZN.card).join('') + '</div>' : '') +
        (r.pages.length ? '<h2 style="margin:32px 0 12px">' + t('Разделы') + '</h2>' + r.pages.map(function (x) { return '<p><a class="lnk" href="' + x[1] + '">' + t(x[0]) + '</a></p>'; }).join('') : '') +
        (r.news.length ? '<h2 style="margin:32px 0 12px">' + t('Новости') + '</h2>' + r.news.map(function (n) { return '<p><a class="lnk" href="article.html?id=' + n.id + '">' + esc(n.title) + '</a></p>'; }).join('') : '') +
        (r.faq.length ? '<h2 style="margin:32px 0 12px">' + t('Поддержка') + '</h2>' + r.faq.map(function (f) { return '<p><a class="lnk" href="support.html#faq">' + esc(f.q) + '</a></p>'; }).join('') : '') + '<div style="height:72px"></div>') + '</div>';
  };
})();
