/* ZN shell: шапка, подвал, мини-корзина, поиск, чат, демо-панель, общие компоненты */
(function () {
  var ZN = window.ZN, t = ZN.t, esc = ZN.esc, db = ZN.db;
  var I = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
    scale: '<path d="M12 4v16M6 20h12M4 8h16M4 8l-2 7a3 3 0 006 0zM20 8l-2 7a3 3 0 006 0z" transform="translate(-1 0)"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 016 0"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', router: '<rect x="3" y="13" width="18" height="6" rx="1"/><path d="M7 16h.01M11 16h.01M8 10a6 6 0 018 0M5.5 7.5a10 10 0 0113 0"/>',
    acc: '<path d="M4 14a8 8 0 0116 0"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>', check: '<path d="M5 12l5 5 9-10"/>',
    chev: '<path d="M6 9l6 6 6-6"/>', truck: '<path d="M2 6h11v10H2zM13 10h5l3 3v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', headset: '<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="6" rx="1"/><rect x="17" y="14" width="4" height="6" rx="1"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    play: '<path d="M8 5v14l11-7z"/>', share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 11l8-4M8 13l8 4"/>', zoom: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M11 8v6M8 11h6"/>',
    box: '<path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"/>', bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>', home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>', grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'
  };
  ZN.ico = function (n, s) { return '<svg class="ico" width="' + (s || 22) + '" height="' + (s || 22) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || '') + '</svg>'; };
  var ico = ZN.ico;

  /* ---------- toast / modal / drawer ---------- */
  ZN.toast = function (msg, kind) {
    var w = document.getElementById('toasts'); if (!w) { w = document.createElement('div'); w.id = 'toasts'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    var e = document.createElement('div'); e.className = 'toast ' + (kind || ''); e.textContent = msg; w.appendChild(e);
    setTimeout(function () { e.classList.add('out'); setTimeout(function () { e.remove(); }, 300); }, 2800);
  };
  ZN.modal = function (html, opts) {
    ZN.closeModal(); var m = document.createElement('div'); m.className = 'overlay'; m.id = 'modal';
    m.innerHTML = '<div class="modal ' + ((opts && opts.cls) || '') + '" role="dialog" aria-modal="true" tabindex="-1"><button class="x" data-act="closeModal" aria-label="' + t('Закрыть') + '">' + ico('close') + '</button>' + html + '</div>';
    document.body.appendChild(m); document.body.classList.add('noscroll'); var f = m.querySelector('input,button.btn,textarea,select'); (f || m.firstChild).focus();
    m.addEventListener('mousedown', function (e) { if (e.target === m) ZN.closeModal(); });
  };
  ZN.closeModal = function () { var m = document.getElementById('modal'); if (m) m.remove(); if (!document.getElementById('drawer') && !document.getElementById('sov')) document.body.classList.remove('noscroll'); };
  ZN.confirm = function (msg, cb, okLabel) {
    ZN.modal('<h3>' + esc(msg) + '</h3><div class="row end gap"><button class="btn btn-o" data-act="closeModal">' + t('Отмена') + '</button><button class="btn btn-k" id="cfOk">' + (okLabel || t('Подтвердить')) + '</button></div>');
    document.getElementById('cfOk').onclick = function () { ZN.closeModal(); cb(); };
  };
  ZN.act.closeModal = function () { ZN.closeModal(); };
  ZN.drawer = function (title, html) {
    ZN.closeDrawer(); var d = document.createElement('div'); d.className = 'overlay drawer-ov'; d.id = 'drawer';
    d.innerHTML = '<aside class="drawer" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="drawer-h"><h3>' + esc(title) + '</h3><button class="x2" data-act="closeDrawer" aria-label="' + t('Закрыть') + '">' + ico('close') + '</button></div><div class="drawer-b" id="drawerB">' + html + '</div></aside>';
    document.body.appendChild(d); document.body.classList.add('noscroll'); d.addEventListener('mousedown', function (e) { if (e.target === d) ZN.closeDrawer(); });
  };
  ZN.closeDrawer = function () { var d = document.getElementById('drawer'); if (d) d.remove(); if (!document.getElementById('modal') && !document.getElementById('sov')) document.body.classList.remove('noscroll'); };
  ZN.act.closeDrawer = ZN.closeDrawer;

  /* ---------- вспомогательные компоненты ---------- */
  ZN.crumbs = function (arr) { return '<nav class="crumbs" aria-label="breadcrumb"><a href="index.html">' + t('Главная') + '</a>' + arr.map(function (c, i) { return ' <span>/</span> ' + (c[1] && i < arr.length - 1 ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span aria-current="page">' + esc(c[0]) + '</span>'); }).join('') + '</nav>'; };
  ZN.empty = function (icon, title, text, btn) { return '<div class="empty">' + ico(icon || 'box', 48) + '<h3>' + esc(title) + '</h3><p>' + esc(text || '') + '</p>' + (btn || '') + '</div>'; };
  ZN.img = function (p, cls) { return p.noimg ? '<div class="noimg ' + (cls || '') + '" aria-hidden="true">' + ico('router', 64) + '</div>' : '<img class="' + (cls || '') + '" src="' + (p.imgData || 'assets/img/p-' + p.id + '.webp') + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">'; };
  ZN.priceHtml = function (p, v) {
    if (p.soon) return '<span class="soon">' + t('Скоро в продаже') + '</span>';
    var pr = v ? v.price : ZN.minPrice(p), old = v ? v.old : Math.max.apply(null, ZN.variants(p).map(function (x) { return x.old || 0; }));
    if (!pr) return '<span class="muted">' + t('Цена уточняется') + '</span>';
    return '<span class="price">' + (v ? '' : t('от') + ' ') + ZN.money(pr) + '</span>' + (old && old > pr ? ' <s class="old">' + ZN.money(old) + '</s>' : '') + ' <sup class="demo" title="' + t('Демонстрационная цена') + '">' + t('демо') + '</sup>';
  };
  ZN.availHtml = function (p) { var a = ZN.avail(p); return a === 'in' ? '<span class="st in">' + t('В наличии') + '</span>' : a === 'soon' ? '<span class="st soon">' + t('Скоро в продаже') + '</span>' : '<span class="st out">' + t('Нет в наличии') + '</span>'; };
  ZN.beeBtn = function (p, cls) { return p.bee ? '<button class="btn btn-r ' + (cls || '') + '" data-act="bee" data-id="' + p.id + '">' + t('Оформить в Beeline') + '</button>' : ''; };
  ZN.card = function (p) {
    var fav = ZN.wish.has(p.id), cmp = ZN.cmp.has(p.id), a = ZN.avail(p);
    var badges = (p.isNew ? '<span class="bdg">' + t('Новинка') + '</span>' : '') + (p.soon ? '<span class="bdg gry">' + t('Скоро в продаже') + '</span>' : '') + (ZN.variants(p).some(function (v) { return v.old > v.price; }) ? '<span class="bdg red">' + t('Акция') + '</span>' : '');
    var th = p.th || ['#fff', '#eee'];
    var mems = (p.mem || []).map(function (m) { return m[0] + '/' + m[1]; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(' · ');
    var sp = [p.s.scr ? p.s.scr + '″' : '', p.s.hz ? p.s.hz + ' ' + t('Гц') : '', p.s.bat ? p.s.bat + ' ' + t('мАч') : ''].filter(Boolean).join(' · ');
    return '<article class="pcard" style="--hv:' + th[1] + '"><div class="pc-top">' + badges + '<div class="pc-ic"><button class="icb' + (fav ? ' on' : '') + '" data-act="wish" data-id="' + p.id + '" aria-pressed="' + fav + '" aria-label="' + t('В избранное') + '">' + ico('heart', 20) + '</button><button class="icb' + (cmp ? ' on' : '') + '" data-act="cmp" data-id="' + p.id + '" aria-pressed="' + cmp + '" aria-label="' + t('Сравнить') + '">' + ico('scale', 20) + '</button></div></div>' +
      '<a class="pc-img" href="product.html?id=' + p.id + '" aria-label="' + esc(p.name) + '">' + ZN.img(p) + '</a>' +
      '<h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3><p class="tl">' + esc(ZN.L(p.tl)) + '</p>' + (sp ? '<p class="sp">' + esc(sp) + '</p>' : '') + (mems ? '<p class="mm">' + esc(mems) + ' ' + t('ГБ') + '</p>' : '') +
      '<div class="pc-pr">' + ZN.priceHtml(p) + '</div><div class="pc-av">' + ZN.availHtml(p) + '</div>' +
      '<div class="pc-btn">' + (p.soon ? '<a class="btn btn-o" href="product.html?id=' + p.id + '">' + t('Подробнее') + '</a>' : '<button class="btn btn-k" data-act="buyQuick" data-id="' + p.id + '"' + (a === 'out' ? ' disabled' : '') + '>' + t('Купить на сайте') + '</button>' + ZN.beeBtn(p) + '<a class="btn btn-o" href="product.html?id=' + p.id + '">' + t('Подробнее') + '</a>') + '</div></article>';
  };

  /* ---------- действия ---------- */
  ZN.act.wish = function (el) { ZN.toggleWish(el.dataset.id); ZN.refresh(); };
  ZN.act.cmp = function (el) { ZN.toggleCmp(el.dataset.id); ZN.refresh(); };
  ZN.act.bee = function (el) {
    var p = ZN.product(el.dataset.id); ZN.track('beeline_click', { pid: p.id });
    if (p.beeUrl) { window.open(p.beeUrl, '_blank', 'noopener'); return; }
    ZN.modal('<h3>' + t('Оформить в Beeline') + '</h3><p>' + t('Ссылка на страницу товара Beeline пока не предоставлена. В рабочей версии здесь откроется точная страница модели') + ' <b>' + esc(p.name) + '</b> ' + t('на сайте Beeline.') + '</p><p class="muted">' + t('Демонстрационный режим: переход не выполняется, ссылку можно указать в админ-панели (Товары → Ссылка на Beeline).') + '</p><button class="btn btn-k" data-act="closeModal">' + t('Понятно') + '</button>');
  };
  ZN.act.buyQuick = function (el) { var p = ZN.product(el.dataset.id), v = ZN.defaultVariant(p); if (v && ZN.cart.add(v.sku, 1)) { ZN.toast(p.name + ' — ' + t('добавлен в корзину')); ZN.openMini(); ZN.refresh(); } };
  ZN.refresh = function () {
    ZN.counts();
    document.dispatchEvent(new CustomEvent('zn:refresh'));
  };
  ZN.counts = function () {
    var m = { cart: ZN.cart.count(), wish: ZN.wish.all().length, cmp: ZN.cmp.all().length };
    document.querySelectorAll('[data-cnt]').forEach(function (e) { var n = m[e.dataset.cnt]; e.textContent = n; e.hidden = !n; if (e.dataset.cnt === 'cmp' && e.parentNode.classList.contains('cmpi')) e.parentNode.hidden = !n; });
  };
  ZN.openMini = function () {
    var ls = ZN.cart.lines(), tt = ZN.cart.totals();
    var h = ls.length ? ls.map(function (l) { return '<div class="mini-i"><img src="assets/img/p-' + l.p.id + '.webp" alt=""><div><b>' + esc(l.p.name) + '</b><div class="muted">' + esc(ZN.L([l.v.color.ru, l.v.color.kz])) + ' · ' + l.v.label + '</div><div>' + l.i.qty + ' × ' + ZN.money(l.price) + '</div></div></div>'; }).join('') + '<div class="mini-t"><span>' + t('Итого') + '</span><b>' + ZN.money(tt.total) + '</b></div><div class="col gap"><a class="btn btn-k" href="checkout.html">' + t('Оформить заказ') + '</a><a class="btn btn-o" href="cart.html">' + t('Перейти в корзину') + '</a></div><p class="muted sm">' + t('Демонстрационные цены') + '</p>' : ZN.empty('bag', t('Корзина пуста'), t('Добавьте смартфон из каталога'), '<a class="btn btn-k" href="catalog.html?cat=phones">' + t('В каталог') + '</a>');
    ZN.drawer(t('Корзина'), h);
  };
  ZN.act.openMini = ZN.openMini;
  ZN.act.lang = function (el) { ZN.setLang(el.dataset.l); };
  ZN.act.langMenu = function (el) { var m = document.getElementById('langM'); m.hidden = !m.hidden; el.setAttribute('aria-expanded', String(!m.hidden)); };
  ZN.act.search = function () { ZN.openSearch(); };

  /* ---------- шапка ---------- */
  var NAV = function () {
    var ps = ZN.products().filter(function (p) { return p.cat === 'phones'; });
    var pimgs = function (arr) { return '<div class="mg-im">' + arr.slice(0, 3).map(function (p) { return '<a href="product.html?id=' + p.id + '">' + ZN.img(p) + '<span>' + esc(p.name) + '</span></a>'; }).join('') + '</div>'; };
    var soonBox = function (txt) { return '<div class="mg-soon">' + t(txt) + '</div>'; };
    var cats = ZN.cats().filter(function (c) { return c.visible; }).map(function (c) { return c.id; });
    var items = [];
    if (cats.indexOf('phones') > -1) items.push({ k: 'phones', ru: 'Смартфоны', href: 'catalog.html?cat=phones', mega: '<ul>' + [['Все смартфоны', ''], ['ZTE Blade', '&series=Blade'], ['nubia Neo', '&series=Neo'], ['nubia Focus', '&series=Focus'], ['nubia V Series', '&series=V+Series'], ['Игровые смартфоны', '&game=1'], ['Новинки', '&new=1'], ['Смартфоны 5G', '&net=5G']].map(function (x) { return '<li><a href="catalog.html?cat=phones' + x[1] + '">' + t(x[0]) + '</a></li>'; }).join('') + '</ul>' + pimgs(ps.filter(function (p) { return p.isNew; })) });
    if (cats.indexOf('routers') > -1) items.push({ k: 'routers', ru: 'Роутеры', href: 'catalog.html?cat=routers', mega: '<ul>' + ['Все роутеры', '4G-роутеры', '5G-роутеры', 'Домашний интернет', 'Решения для бизнеса', 'Предложения операторов'].map(function (x) { return '<li><a href="catalog.html?cat=routers">' + t(x) + '</a></li>'; }).join('') + '</ul>' + soonBox('Раздел наполняется. Подтверждённый ассортимент роутеров появится после согласования.') });
    if (cats.indexOf('accessories') > -1) items.push({ k: 'acc', ru: 'Аксессуары', href: 'catalog.html?cat=accessories', mega: '<ul>' + ['Наушники', 'Беспроводные колонки', 'Зарядные устройства', 'Кабели', 'Внешние аккумуляторы', 'Игровые аксессуары', 'Другие устройства'].map(function (x) { return '<li><a href="catalog.html?cat=accessories">' + t(x) + '</a></li>'; }).join('') + '</ul>' + soonBox('Раздел наполняется. Не придумываем несуществующие товары: категории появятся по мере подтверждения.') });
    items.push({ k: 'promos', ru: 'Акции', href: 'promos.html' }, { k: 'buy', ru: 'Где купить', href: 'where-to-buy.html' }, { k: 'support', ru: 'Поддержка', href: 'support.html' }, { k: 'about', ru: 'О компании', href: 'about.html' });
    return items;
  };
  function header() {
    var nav = NAV(), lang = ZN.lang(), cust = ZN.customer();
    var li = nav.map(function (n) { return '<li class="nv' + (n.mega ? ' has' : '') + '" data-k="' + n.k + '"><a href="' + n.href + '"' + (n.mega ? ' aria-haspopup="true"' : '') + '>' + t(n.ru) + '</a>' + (n.mega ? '<div class="mega" role="region"><div class="wrap mg">' + n.mega + '</div></div>' : '') + '</li>'; }).join('');
    var mob = nav.map(function (n) { return '<li><a href="' + n.href + '">' + t(n.ru) + '</a></li>'; }).join('');
    return '<a class="skip" href="#app">' + t('Перейти к содержимому') + '</a><header class="hd"><div class="wrap hd-in"><button class="icb only-m" data-act="menu" aria-label="' + t('Меню') + '">' + ico('menu') + '</button>' +
      '<a class="logo" href="index.html" aria-label="ZTE | nubia"><img src="assets/img/logo-c.webp" alt="ZTE | nubia" width="921" height="152"></a><ul class="nav">' + li + '</ul>' +
      '<div class="hd-r"><button class="icb" data-act="search" aria-label="' + t('Поиск') + '">' + ico('search') + '</button>' +
      '<a class="icb nm cmpi" hidden href="compare.html" aria-label="' + t('Сравнение') + '">' + ico('scale') + '<i data-cnt="cmp" hidden></i></a><a class="icb nm" href="wishlist.html" aria-label="' + t('Избранное') + '">' + ico('heart') + '<i data-cnt="wish" hidden></i></a>' +
      '<a class="icb nm" href="account.html" aria-label="' + t('Личный кабинет') + '">' + ico('user') + (cust ? '<i class="dot"></i>' : '') + '</a><button class="icb" data-act="openMini" aria-label="' + t('Корзина') + '">' + ico('bag') + '<i data-cnt="cart" hidden></i></button>' +
      '<div class="lang"><button class="lang-b" data-act="langMenu" aria-haspopup="true" aria-expanded="false" aria-label="' + t('Язык') + '"><span>' + ZN.LANGS.filter(function (x) { return x[0] === lang; })[0][1] + '</span>' + ico('chev', 14) + '</button><ul class="lang-m" id="langM" hidden>' + ZN.LANGS.map(function (x) { return '<li><button data-act="lang" data-l="' + x[0] + '" class="' + (lang === x[0] ? 'on' : '') + '" aria-pressed="' + (lang === x[0]) + '"><b>' + x[1] + '</b> ' + x[2] + '</button></li>'; }).join('') + '</ul></div></div></div>' +
      '<div class="mnav" id="mnav" hidden><ul>' + mob + '<li><a href="catalog.html?cat=phones">' + t('Все смартфоны') + '</a></li><li><a href="b2b.html">B2B</a></li><li><a href="news.html">' + t('Новости') + '</a></li></ul></div></header>';
  }
  ZN.act.menu = function () { var m = document.getElementById('mnav'); m.hidden = !m.hidden; };

  /* ---------- подвал ---------- */
  /* Соцсети: Instagram, Facebook, TikTok предоставлены заказчиком. YouTube ссылки добавляются в админке (Контент → Социальные сети, формат «Название|https://…»). Поддельные ссылки не используются. */
  var SOC_DEF = [['Instagram', 'https://www.instagram.com/ztenubiakazakhstan/'], ['Facebook', 'https://www.facebook.com/profile.php?id=61566995950777'], ['TikTok', 'https://www.tiktok.com/@ztenubiakazakhstan']];
  var SOC_ICO = { Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/>', Facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>', TikTok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2 4.2 5 4.5"/>', YouTube: '<rect x="2.5" y="6" width="19" height="12" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/>' };
  function socials() {
    var cfg = {}; String(ZN.content('social') || '').split('\n').forEach(function (l) { var a = l.split('|'); if (a[0] && /^https:\/\//.test((a[1] || '').trim())) cfg[a[0].trim()] = a[1].trim(); });
    var out = SOC_DEF.map(function (x) { var u = cfg[x[0]] || x[1]; var ic = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SOC_ICO[x[0]] + '</svg>'; return u ? '<a class="soc" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" aria-label="' + x[0] + '">' + ic + '<span>' + x[0] + '</span></a>' : '<span class="soc off" title="' + esc(t('Ссылка будет добавлена после подтверждения')) + '">' + ic + '<span>' + x[0] + '</span></span>'; }).join('');
    return '<div class="ft-soc"><b>' + t('Мы в соцсетях') + '</b>' + out + '</div>';
  }
  function footer() {
    var col = function (h, arr) { return '<div><h4>' + t(h) + '</h4><ul>' + arr.map(function (a) { return '<li><a href="' + a[1] + '">' + t(a[0]) + '</a></li>'; }).join('') + '</ul></div>'; };
    return '<footer class="ft"><div class="wrap"><div class="ft-g">' +
      col('Продукты', [['Смартфоны', 'catalog.html?cat=phones'], ['Роутеры', 'catalog.html?cat=routers'], ['Аксессуары', 'catalog.html?cat=accessories'], ['Новинки', 'catalog.html?cat=phones&new=1']]) +
      col('Покупателям', [['Где купить', 'where-to-buy.html'], ['Оплата и доставка', 'info.html?p=delivery'], ['Гарантия', 'info.html?p=warranty'], ['Возврат товара', 'info.html?p=returns'], ['Часто задаваемые вопросы', 'support.html#faq']]) +
      col('Компания', [['О ZTE', 'about.html#zte'], ['О nubia', 'about.html#nubia'], ['ZTE Kazakhstan', 'about.html#kz'], ['Новости', 'news.html'], ['Партнёрам', 'b2b.html'], ['B2B', 'b2b.html']]) +
      col('Поддержка', [['Сервисные центры', 'support.html#service'], ['Инструкции', 'support.html#manuals'], ['Обратная связь', 'support.html#feedback'], ['Контакты', 'support.html#contacts']]) +
      '</div>' + socials() +
      '<div class="ft-b"><div><a href="info.html?p=privacy">' + t('Политика конфиденциальности') + '</a> · <a href="info.html?p=terms">' + t('Пользовательское соглашение') + '</a> · <a href="info.html?p=offer">' + t('Публичная оферта') + '</a> · <a href="info.html?p=legal">' + t('Юридическая информация') + '</a></div>' +
      '<div class="muted">© ' + new Date().getFullYear() + ' ZTE Kazakhstan. ' + t('Демонстрационная версия, не является публичной офертой.') + '</div></div></div></footer>';
  }

  /* ---------- поиск ---------- */
  ZN.searchIndex = function (qs) {
    qs = qs.toLowerCase().trim(); if (!qs) return { products: [], news: [], faq: [], pages: [] };
    var words = qs.split(/\s+/);
    function hit(text) { text = text.toLowerCase(); return words.every(function (w) { return text.indexOf(w) > -1; }); }
    var prods = ZN.products().filter(function (p) {
      var txt = [p.name, p.brand, p.series, p.cat === 'phones' ? 'смартфон телефон' : p.cat === 'routers' ? 'роутер' : 'аксессуар', p.tl[0], p.desc[0], p.s.net, p.s.cpu || '', p.s.scr || '', p.s.bat || '', p.s.cam || '', (p.colors || []).map(function (c) { return c.ru; }).join(' '), p.game ? 'игровой' : '', p.id].join(' ');
      return hit(txt);
    });
    return { products: prods, news: db.coll('news').filter(function (n) { return n.status === 'published' && hit(n.title + ' ' + n.text); }), faq: db.coll('faq').filter(function (f) { return hit(f.q + ' ' + f.a); }),
      pages: [['Где купить', 'where-to-buy.html', 'купить магазин beeline'], ['Акции', 'promos.html', 'акции скидки'], ['Гарантия', 'info.html?p=warranty', 'гарантия'], ['Поддержка', 'support.html', 'поддержка помощь сервис'], ['О компании', 'about.html', 'компания zte nubia']].filter(function (x) { return hit(x[0] + ' ' + x[2]); }) };
  };
  ZN.openSearch = function () {
    var hist = db.get('shist', []), pop = ['Neo 5 GT', 'Игровые', '5G', 'Blade', 'Камера 108', 'Роутер'];
    var el = document.createElement('div'); el.className = 'overlay top'; el.id = 'sov';
    el.innerHTML = '<div class="sbox" role="dialog" aria-modal="true" aria-label="' + t('Поиск') + '"><form data-form="search" class="sform" action="search.html"><label class="sr" for="sq">' + t('Поиск по сайту') + '</label><input id="sq" name="q" type="search" autocomplete="off" placeholder="' + t('Модель, серия, характеристика…') + '" data-on="sinput"><button class="btn btn-k">' + t('Найти') + '</button><button type="button" class="icb" data-act="closeSearch" aria-label="' + t('Закрыть') + '">' + ico('close') + '</button></form><div id="sres" class="sres"></div></div>';
    document.body.appendChild(el); document.body.classList.add('noscroll'); document.getElementById('sq').focus();
    ZN.searchHome = function () {
      document.getElementById('sres').innerHTML = '<h5>' + t('Популярные запросы') + '</h5><div class="chips">' + pop.map(function (x) { return '<a class="chip" href="search.html?q=' + encodeURIComponent(x) + '">' + esc(x) + '</a>'; }).join('') + '</div>' + (hist.length ? '<h5>' + t('История поиска') + ' <button class="lnk" data-act="clearHist">' + t('Очистить') + '</button></h5><div class="chips">' + hist.map(function (x) { return '<a class="chip" href="search.html?q=' + encodeURIComponent(x) + '">' + esc(x) + '</a>'; }).join('') + '</div>' : '');
    };
    ZN.searchHome();
    el.addEventListener('mousedown', function (e) { if (e.target === el) ZN.act.closeSearch(); });
  };
  ZN.act.closeSearch = function () { var e = document.getElementById('sov'); if (e) e.remove(); if (!document.getElementById('drawer') && !document.getElementById('modal')) document.body.classList.remove('noscroll'); };
  ZN.act.clearHist = function () { db.set('shist', []); ZN.searchHome(); };
  ZN.on.sinput = function (el) {
    var v = el.value.trim(); if (!v) { ZN.searchHome(); return; }
    var r = ZN.searchIndex(v), h = '';
    if (r.products.length) h += '<h5>' + t('Товары') + '</h5>' + r.products.slice(0, 5).map(function (p) { return '<a class="sr-i" href="product.html?id=' + p.id + '">' + ZN.img(p) + '<span><b>' + esc(p.name) + '</b><br><small>' + esc(ZN.L(p.tl)) + '</small></span></a>'; }).join('');
    if (r.news.length || r.faq.length || r.pages.length) h += '<h5>' + t('Разделы') + '</h5>' + r.pages.map(function (x) { return '<a class="sr-t" href="' + x[1] + '">' + t(x[0]) + '</a>'; }).join('') + r.news.slice(0, 2).map(function (n) { return '<a class="sr-t" href="article.html?id=' + n.id + '">' + esc(n.title) + '</a>'; }).join('') + r.faq.slice(0, 2).map(function (f) { return '<a class="sr-t" href="support.html#faq">' + esc(f.q) + '</a>'; }).join('');
    if (!h) h = '<p class="muted">' + t('Ничего не найдено') + '</p>'; else h += '<a class="lnk" href="search.html?q=' + encodeURIComponent(v) + '">' + t('Все результаты') + '</a>';
    document.getElementById('sres').innerHTML = h;
  };
  ZN.forms.search = function (f) { var q = f.q.value.trim(); if (!q) return; var h = db.get('shist', []).filter(function (x) { return x !== q; }); h.unshift(q); db.set('shist', h.slice(0, 6)); ZN.track('search', { q: q }); ZN.go('search.html?q=' + encodeURIComponent(q)); };

  /* ---------- чат поддержки (сценарный, не живой сотрудник) ---------- */
  var CHAT = {
    pick: ['Помочь выбрать смартфон', 'Для игр — серия nubia Neo (Neo 5 GT, Neo 5, Neo 3 GT). Для камеры — nubia Focus 2 5G. Для базовых задач — ZTE Blade и nubia A37e. Откройте каталог и используйте фильтры или сравнение.', 'catalog.html?cat=phones'],
    buy: ['Где купить устройство', 'Сейчас основной партнёр — Beeline. Другие каналы появятся после подтверждения.', 'where-to-buy.html'],
    warr: ['Информация о гарантии', 'Условия гарантии будут опубликованы после согласования с ZTE Kazakhstan.', 'info.html?p=warranty'],
    router: ['Настройка роутера', 'Базовые шаги и ответы на частые вопросы собраны в Центре поддержки.', 'support.html#faq'],
    order: ['Статус демонстрационного заказа', 'Статусы тестовых заказов можно посмотреть в личном кабинете.', 'account.html'],
    human: ['Связаться с поддержкой', 'Контакты службы поддержки будут добавлены. Это демонстрационный чат с готовыми ответами, а не живой сотрудник и не AI-сервис.', 'support.html#contacts']
  };
  ZN.act.chat = function () {
    var w = document.getElementById('chat'); if (w) { w.hidden = !w.hidden; return; }
  };
  ZN.act.chatQ = function (el) {
    var c = CHAT[el.dataset.k], box = document.getElementById('chatLog');
    box.insertAdjacentHTML('beforeend', '<div class="m me">' + t(c[0]) + '</div><div class="m bot">' + t(c[1]) + (c[2] ? ' <a href="' + c[2] + '">' + t('Открыть') + '</a>' : '') + '</div>'); box.scrollTop = 9e5; ZN.track('chat', { k: el.dataset.k });
  };
  function chatWidget() {
    return '<button class="chat-fab" data-act="chat" aria-label="' + t('Поддержка') + '">' + ico('chat', 26) + '</button><div class="chat" id="chat" hidden role="dialog" aria-label="' + t('Демонстрационный чат') + '"><div class="chat-h"><b>' + t('Поддержка') + '</b><small>' + t('Демонстрационный чат с готовыми сценариями. Не живой сотрудник.') + '</small></div><div class="chat-l" id="chatLog"><div class="m bot">' + t('Здравствуйте! Выберите тему:') + '</div></div><div class="chat-q">' + Object.keys(CHAT).map(function (k) { return '<button class="chip" data-act="chatQ" data-k="' + k + '">' + t(CHAT[k][0]) + '</button>'; }).join('') + '</div></div>';
  }

  /* ---------- демо-режим ---------- */
  ZN.act.demoToggle = function () { var p = document.getElementById('demoP'); p.hidden = !p.hidden; };
  ZN.act.demoFill = function () {
    var ps = ZN.products().filter(function (p) { return !p.soon; }), l = ZN.orders(), st = ['Заказ создан', 'Подтверждён', 'Передан в доставку', 'Получен'];
    for (var i = 0; i < 6; i++) {
      var p = ps[i % ps.length], v = ZN.defaultVariant(p), q = 1 + (i % 2), pr = v.price * q;
      l.push({ no: ZN.nextOrderNo(), date: Date.now() - (6 - i) * 86400000, cust: { name: 'Демо Покупатель', phone: '+7 700 000 00 00', email: 'demo@example.test' }, items: [{ sku: v.sku, pid: p.id, name: p.name, color: v.color.ru, mem: v.label, qty: q, price: v.price }], delivery: 'Курьер', payment: i % 2 ? 'Kaspi (демо)' : 'Банковская карта (демо)', city: 'Алматы', addr: 'Демо-адрес', comment: '', sub: pr, disc: 0, ship: 0, total: pr, status: st[i % st.length], history: [{ s: 'Заказ создан', t: Date.now() - (6 - i) * 86400000 }], promo: '', demoSeed: 1 });
    }
    ZN.saveOrders(l);
    var ev = db.get('events', []); var types = ['page', 'product_view', 'product_view', 'cart_add', 'wishlist_add', 'compare_add', 'beeline_click', 'checkout_start'];
    for (var j = 0; j < 80; j++) ev.push({ t: Date.now() - Math.floor(Math.random() * 6 * 86400000), type: types[j % types.length], pid: ps[j % ps.length].id, src: ['instagram', 'tiktok', 'direct', 'google', 'beeline'][j % 5], demoSeed: 1 });
    db.set('events', ev);
    if (!ZN.customer()) db.set('customer', { name: 'Демо Покупатель', phone: '+7 700 000 00 00', email: 'demo@example.test', demo: 1, addrs: [{ city: 'Алматы', addr: 'Демо-адрес' }] });
    ZN.toast(t('Демо-данные добавлены')); ZN.refresh();
  };
  ZN.act.demoReset = function () { ZN.confirm(t('Сбросить все демонстрационные данные к исходным?'), function () { db.reset(); location.href = 'index.html'; }, t('Сбросить')); };
  function demoBar() {
    var steps = [['Главная', 'index.html'], ['Каталог', 'catalog.html?cat=phones'], ['Страница товара (Neo 5 GT)', 'product.html?id=neo5gt'], ['Сравнение', 'compare.html'], ['Избранное', 'wishlist.html'], ['Корзина', 'cart.html'], ['Оформление заказа', 'checkout.html'], ['Личный кабинет', 'account.html'], ['Админ-панель', 'admin.html'], ['Маркетинговая аналитика', 'admin.html#analytics']];
    return '<div class="demo"><button class="demo-b" data-act="demoToggle" aria-expanded="false">E-commerce Concept — Demo Mode</button><div class="demo-p" id="demoP" hidden><h4>' + t('Режим презентации') + '</h4><ol>' + steps.map(function (s) { return '<li><a href="' + s[1] + '">' + t(s[0]) + '</a></li>'; }).join('') + '</ol><div class="col gap"><button class="btn btn-k sm" data-act="demoFill">' + t('Заполнить демо-данные') + '</button><button class="btn btn-o sm" data-act="demoReset">' + t('Сбросить данные') + '</button><a class="btn btn-o sm" href="../Version-1.html">' + t('Версия 1') + '</a><a class="btn btn-o sm" href="../index.html">' + t('Версия 2') + '</a></div><p class="muted sm">' + t('Все цены, остатки, заказы и аналитика — демонстрационные. Платежи, письма и SMS не отправляются.') + '</p></div></div>';
  }

  function bottomNav() {
    var page = document.body.dataset.page, it = [['home', 'Главная', 'index.html', 'home'], ['catalog', 'Каталог', 'catalog.html?cat=phones', 'grid'], ['wishlist', 'Избранное', 'wishlist.html', 'heart'], ['cart', 'Корзина', 'cart.html', 'bag'], ['account', 'Профиль', 'account.html', 'user']];
    return '<nav class="bnav" aria-label="' + t('Нижняя навигация') + '">' + it.map(function (x) { return '<a href="' + x[2] + '"' + (page === x[0] ? ' aria-current="page"' : '') + '>' + ico(x[3], 22) + '<span>' + t(x[1]) + '</span></a>'; }).join('') + '</nav>';
  }

  /* ---------- метаданные страницы ---------- */
  ZN.meta = function (title, desc) {
    document.title = title + ' — ZTE | nubia Казахстан'; var d = document.querySelector('meta[name=description]'); if (d && desc) d.content = desc;
    var og = function (k, v) { var m = document.querySelector('meta[property="og:' + k + '"]'); if (!m) { m = document.createElement('meta'); m.setAttribute('property', 'og:' + k); document.head.appendChild(m); } m.content = v; };
    og('title', title); og('description', desc || ''); og('type', 'website'); og('site_name', 'ZTE | nubia Казахстан');
  };

  /* ---------- запуск ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]'); if (el && ZN.act[el.dataset.act]) { if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href') !== '#') return; ZN.act[el.dataset.act](el, e); }
    var lm = document.getElementById('langM'); if (lm && !lm.hidden && !e.target.closest('.lang')) { lm.hidden = true; }
    var nv = document.querySelector('.nv.open'); if (nv && !e.target.closest('.nv')) nv.classList.remove('open');
  });
  document.addEventListener('submit', function (e) { var f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); if (ZN.forms[f.dataset.form]) ZN.forms[f.dataset.form](f, e); } });
  document.addEventListener('input', function (e) { var el = e.target.closest('[data-on]'); if (el && ZN.on[el.dataset.on]) ZN.on[el.dataset.on](el, e); });
  document.addEventListener('change', function (e) { var el = e.target.closest('[data-ch]'); if (el && ZN.on[el.dataset.ch]) ZN.on[el.dataset.ch](el, e); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { ZN.closeModal(); ZN.closeDrawer(); ZN.act.closeSearch(); } });

  function boot() {
    var page = document.body.dataset.page, adm = page === 'admin';
    document.documentElement.lang = { ru: 'ru', kz: 'kk', en: 'en', cn: 'zh-Hans' }[ZN.lang()];
    if (!adm) {
      document.getElementById('hdr').innerHTML = header(); document.getElementById('ftr').innerHTML = footer();
      var x = document.createElement('div'); x.innerHTML = chatWidget() + demoBar() + bottomNav(); while (x.firstChild) document.body.appendChild(x.firstChild);
      document.querySelectorAll('.nv.has').forEach(function (li) {
        var tmo; li.addEventListener('mouseenter', function () { clearTimeout(tmo); document.querySelectorAll('.nv.open').forEach(function (o) { o.classList.remove('open'); }); li.classList.add('open'); });
        li.addEventListener('mouseleave', function () { tmo = setTimeout(function () { li.classList.remove('open'); }, 160); });
        li.addEventListener('focusin', function () { li.classList.add('open'); }); li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) li.classList.remove('open'); });
      });
    } else { var x2 = document.createElement('div'); x2.innerHTML = demoBar(); document.body.appendChild(x2.firstChild); }
    var s = ZN.db.settings(); if (s.maintenance && !adm && page !== 'account') { document.getElementById('app').innerHTML = '<div class="wrap">' + ZN.empty('box', t('Сайт на обслуживании'), t('Режим обслуживания включён в настройках админ-панели.'), '<a class="btn btn-k" href="admin.html">' + t('Открыть админ-панель') + '</a>') + '</div>'; ZN.counts(); return; }
    var fn = ZN.pages[page]; if (fn) fn(document.getElementById('app'));
    ZN.counts(); ZN.track('page', { p: location.pathname.split('/').pop() });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  document.addEventListener('zn:refresh', function () { /* страницы подписываются сами */ });
})();
