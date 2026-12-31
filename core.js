/* ZN core: слой данных (localStorage), i18n, утилиты. Весь доступ к данным — через ZN.db.*,
   чтобы позже заменить хранилище реальным backend без переписывания интерфейса. */
(function () {
  var ZN = window.ZN = { act: {}, forms: {}, on: {}, pages: {}, D: {} };
  var LS = 'zn3:', SEED_V = '3.4.2';
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  ZN.clone = clone;
  ZN.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  ZN.q = function (k) { var m = new RegExp('[?&]' + k + '=([^&#]*)').exec(location.search); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : ''; };

  /* ---------- storage ---------- */
  var mem = {};
  function lsGet(k) { try { var v = localStorage.getItem(LS + k); return v == null ? undefined : JSON.parse(v); } catch (e) { return mem[k]; } }
  function lsSet(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) { mem[k] = v; if (ZN.toast) ZN.toast('Хранилище браузера переполнено или недоступно', 'err'); } }
  /* версия начальных данных: при обновлении сайта сбрасываем сохранённые копии контента (заказы, избранное, остатки не трогаем) */
  try { if (localStorage.getItem(LS + 'seedv') !== JSON.stringify(SEED_V)) { ['banners', 'promos', 'partners', 'news', 'cats', 'products', 'faq', 'settings'].forEach(function (k) { localStorage.removeItem(LS + 'c.' + k); }); localStorage.setItem(LS + 'seedv', JSON.stringify(SEED_V)); } } catch (e) { }
  var db = ZN.db = {
    get: function (k, def) { var v = lsGet(k); return v === undefined ? def : v; },
    set: function (k, v) { lsSet(k, v); document.dispatchEvent(new CustomEvent('zn:data', { detail: k })); },
    coll: function (k) { var v = lsGet('c.' + k); return v === undefined ? clone(ZN_SEED[k]) : v; },
    saveColl: function (k, v) { db.set('c.' + k, v); },
    settings: function () { var s = lsGet('c.settings'); return s === undefined ? clone(ZN_SEED.settings) : s; },
    reset: function () { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(LS) === 0) localStorage.removeItem(k); }); } catch (e) { } mem = {}; },
    exportAll: function () { var o = {}; try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(LS) === 0) o[k.slice(LS.length)] = JSON.parse(localStorage.getItem(k)); }); } catch (e) { } return o; },
    importAll: function (o) { Object.keys(o).forEach(function (k) { lsSet(k, o[k]); }); }
  };
  ZN.products = function (all) { var l = db.coll('products'); return all ? l : l.filter(function (p) { return p.status === 'published'; }); };
  ZN.product = function (id) { return db.coll('products').filter(function (p) { return p.id === id; })[0]; };
  ZN.cats = function () { return db.coll('cats'); };

  /* ---------- i18n: t('Русский текст') -> казахский при lang=kz ---------- */
  ZN.LANGS = [['ru', 'RU', 'Русский'], ['kz', 'KZ', 'Қазақша'], ['en', 'EN', 'English'], ['cn', 'CN', '中文简体']];
  ZN.lang = function () { var l = db.get('lang', 'ru'); return ['ru', 'kz', 'en', 'cn'].indexOf(l) > -1 ? l : 'ru'; };
  ZN.setLang = function (l) { db.set('lang', l); location.reload(); };
  ZN.t = function (ru) { var l = ZN.lang(); if (l === 'ru') return ru; var d = l === 'kz' ? ZN.KZ : l === 'en' ? ZN.EN : ZN.CN, k = d && d[ru]; return k == null ? ru : k; };
  ZN.L = function (pair) { if (!pair) return ''; if (typeof pair === 'string') return pair; var i = { ru: 0, kz: 1, en: 2, cn: 3 }[ZN.lang()]; return pair[i] || (i > 1 ? ZN.t(pair[0]) : pair[0]); };
  ZN.Lc = function (obj, f) { /* поле контента с ru/kz версиями: obj.kz[f] */ if (ZN.lang() === 'kz' && obj.kz && obj.kz[f]) return obj.kz[f]; return obj[f]; };

  /* ---------- форматирование ---------- */
  ZN.money = function (n) { return (Math.round(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸'; };
  ZN.date = function (d) { d = d ? new Date(d) : new Date(); return d.toLocaleDateString('ru-RU') + ' ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }); };
  ZN.uid = function () { return Math.random().toString(36).slice(2, 8); };
  ZN.slug = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ZN.uid(); };

  /* ---------- варианты, остатки ---------- */
  /* Локальный (казахстанский) ассортимент: p.loc = ['цвет|ОЗУ/ПЗУ',...]; если нет — по p.prio; если нет и prio — все конфигурации. p.kzOff=1 — модель не представлена в КЗ */
  function isLocal(p, c, mk) {
    if (p.kzOff) return false;
    if (p.loc && p.loc.length) return p.loc.indexOf(c.id + '|' + mk) > -1;
    if (p.prio) return c.id === p.prio.c && mk === p.prio.m;
    return true;
  }
  ZN.variants = function (p) {
    var out = [];
    (p.colors || []).forEach(function (c) {
      (p.mem || []).forEach(function (m) {
        var mk = m[0] + '/' + m[1];
        out.push({ sku: 'ZN-' + p.id.toUpperCase() + '-' + c.id.toUpperCase() + '-' + m[0] + m[1], pid: p.id, color: c, ram: m[0], rom: m[1], mk: mk, label: m[0] + '/' + m[1] + ' ГБ', price: m[2] || 0, old: m[3] || 0, kz: isLocal(p, c, mk), img: (p.cimg && p.cimg[c.id]) || '' });
      });
    });
    return out;
  };
  function invDefault(v, p) { if (p.soon || !v.kz) return 0; return p.prio ? 10 : 6; }
  ZN.inv = function () { return db.get('inv', {}); };
  ZN.stockOf = function (v, p) { var inv = ZN.inv(), r = inv[v.sku]; var q = r && r.qty != null ? r.qty : invDefault(v, p || ZN.product(v.pid)); var res = r ? (r.res || 0) : 0; return { qty: q, res: res, free: v.kz ? Math.max(0, q - res) : 0 }; };
  ZN.setStock = function (sku, qty, res) { var inv = ZN.inv(); var r = inv[sku] || {}; if (qty != null) r.qty = qty; if (res != null) r.res = res; inv[sku] = r; db.set('inv', inv); };
  ZN.reserve = function (sku, d, p) { var inv = ZN.inv(); var r = inv[sku] || { qty: null }; if (r.qty == null) { var v = ZN.variants(p).filter(function (x) { return x.sku === sku; })[0]; r.qty = invDefault(v, p); } r.res = Math.max(0, (r.res || 0) + d); inv[sku] = r; db.set('inv', inv); };
  /* локальные конфигурации (опционально по предикату pred) */
  ZN.localVariants = function (p, pred) { return ZN.variants(p).filter(function (v) { return v.kz && (!pred || pred(v)); }); };
  /* минимальная цена среди доступных и подходящих конфигураций; если доступных нет — среди локальных подходящих */
  ZN.minPrice = function (p, pred) {
    var l = ZN.localVariants(p, pred).filter(function (v) { return v.price; });
    var a = l.filter(function (v) { return ZN.stockOf(v, p).free > 0; }); if (a.length) l = a;
    return l.length ? Math.min.apply(null, l.map(function (x) { return x.price; })) : 0;
  };
  /* in | out | soon | nokz */
  ZN.avail = function (p, pred) { if (p.soon) return 'soon'; var l = ZN.localVariants(p, pred); if (!ZN.localVariants(p).length) return 'nokz'; return l.some(function (v) { return ZN.stockOf(v, p).free > 0; }) ? 'in' : 'out'; };
  ZN.defaultVariant = function (p) { var vs = ZN.localVariants(p); if (!vs.length) vs = ZN.variants(p); var inS = vs.filter(function (v) { return ZN.stockOf(v, p).free > 0; }); if (p.prio) { var pv = inS.filter(function (v) { return v.color.id === p.prio.c && v.mk === p.prio.m; })[0]; if (pv) return pv; } return inS[0] || vs[0]; };

  /* ---------- списки: избранное, сравнение, недавние ---------- */
  function listApi(key, max) {
    return {
      all: function () { return db.get(key, []); },
      has: function (id) { return db.get(key, []).indexOf(id) > -1; },
      add: function (id) { var l = db.get(key, []); if (l.indexOf(id) < 0) { l.push(id); if (max && l.length > max) l.shift(); db.set(key, l); } },
      remove: function (id) { db.set(key, db.get(key, []).filter(function (x) { return x !== id; })); },
      clear: function () { db.set(key, []); }
    };
  }
  ZN.wish = listApi('wish');
  ZN.cmp = listApi('cmp');
  ZN.recent = { all: function () { return db.get('recent', []); }, push: function (id) { var l = db.get('recent', []).filter(function (x) { return x !== id; }); l.unshift(id); db.set('recent', l.slice(0, 8)); } };
  ZN.toggleWish = function (id) { if (ZN.wish.has(id)) { ZN.wish.remove(id); ZN.toast(ZN.t('Удалено из избранного')); } else { ZN.wish.add(id); ZN.track('wishlist_add', { pid: id }); ZN.toast(ZN.t('Добавлено в избранное')); } };
  ZN.toggleCmp = function (id) {
    if (ZN.cmp.has(id)) { ZN.cmp.remove(id); ZN.toast(ZN.t('Удалено из сравнения')); return; }
    var p = ZN.product(id), cur = ZN.cmp.all().map(ZN.product).filter(Boolean);
    if (cur.length && cur[0].cat !== p.cat) { ZN.toast(ZN.t('Сравнивать можно только товары одной категории'), 'err'); return; }
    if (cur.length >= 3) { ZN.toast(ZN.t('В сравнении может быть не более трёх устройств'), 'err'); return; }
    ZN.cmp.add(id); ZN.track('compare_add', { pid: id }); ZN.toast(ZN.t('Добавлено к сравнению'));
  };

  /* ---------- корзина и промокоды ---------- */
  ZN.cart = {
    items: function () { return db.get('cart', []); },
    count: function () { return ZN.cart.items().reduce(function (s, i) { return s + i.qty; }, 0); },
    save: function (l) { db.set('cart', l); },
    add: function (sku, qty) {
      var pid = ZN.skuProduct(sku); var p = ZN.product(pid); var v = ZN.variants(p).filter(function (x) { return x.sku === sku; })[0];
      if (!v) return false; var l = ZN.cart.items(); var it = l.filter(function (i) { return i.sku === sku; })[0]; var free = ZN.stockOf(v, p).free;
      var want = (it ? it.qty : 0) + (qty || 1);
      if (want > free) { ZN.toast(free ? ZN.t('Доступно только') + ' ' + free + ' ' + ZN.t('шт.') : ZN.t('Нет в наличии'), 'err'); return false; }
      if (it) it.qty = want; else l.push({ sku: sku, pid: pid, qty: qty || 1 });
      ZN.cart.save(l); ZN.track('cart_add', { pid: pid, sku: sku }); return true;
    },
    setQty: function (sku, q) { var l = ZN.cart.items(); l.forEach(function (i) { if (i.sku === sku) i.qty = q; }); ZN.cart.save(l.filter(function (i) { return i.qty > 0; })); },
    remove: function (sku) { ZN.cart.save(ZN.cart.items().filter(function (i) { return i.sku !== sku; })); },
    clear: function () { ZN.cart.save([]); },
    lines: function () {
      return ZN.cart.items().map(function (i) {
        var p = ZN.product(i.pid); if (!p) return null; var v = ZN.variants(p).filter(function (x) { return x.sku === i.sku; })[0]; if (!v) return null;
        return { i: i, p: p, v: v, price: v.price, sum: v.price * i.qty };
      }).filter(Boolean);
    },
    promo: function () { return db.get('promo', ''); },
    totals: function () {
      var ls = ZN.cart.lines(), sub = ls.reduce(function (s, l) { return s + l.sum; }, 0), code = ZN.cart.promo(), disc = 0;
      var c = ZN.db.coll('codes').filter(function (x) { return x.code === code && x.on; })[0];
      if (c) disc = c.type === 'pct' ? Math.round(sub * c.val / 100) : Math.min(sub, c.val);
      var st = ZN.db.settings(); var ship = ls.length ? (db.get('ship', 'courier') === 'pickup' ? 0 : (sub - disc >= st.freeFrom ? 0 : st.shipping)) : 0;
      return { sub: sub, disc: disc, ship: ship, total: sub - disc + ship, code: c ? c.code : '' };
    }
  };
  ZN.skuProduct = function (sku) { var b = sku.split('-')[1].toLowerCase(); return b; };

  /* ---------- события аналитики (локально) ---------- */
  ZN.track = function (type, data) {
    var l = db.get('events', []); var e = { t: Date.now(), type: type, page: (document.body && document.body.dataset.page) || '' };
    if (data) for (var k in data) e[k] = data[k];
    l.push(e); if (l.length > 3000) l = l.slice(-3000); try { localStorage.setItem(LS + 'events', JSON.stringify(l)); } catch (x) { }
  };

  /* ---------- заказы ---------- */
  ZN.STATUSES = ['Заказ создан', 'Подтверждён', 'Готовится к отправке', 'Передан в доставку', 'Получен', 'Отменён'];
  ZN.orders = function () { return db.get('orders', []); };
  ZN.saveOrders = function (l) { db.set('orders', l); };
  ZN.nextOrderNo = function () { var n = db.get('orderSeq', 1000) + 1; db.set('orderSeq', n); return 'DEMO-' + n; };
  ZN.setStatus = function (no, status) {
    var l = ZN.orders(); var o = l.filter(function (x) { return x.no === no; })[0]; if (!o || o.status === status) return;
    var was = o.status; o.status = status; o.history.push({ s: status, t: Date.now() });
    if (status === 'Отменён' && was !== 'Отменён') o.items.forEach(function (it) { var p = ZN.product(it.pid); if (p) ZN.reserve(it.sku, -it.qty, p); });
    ZN.saveOrders(l);
    var n = db.get('notifs', []); n.unshift({ t: Date.now(), txt: 'Заказ ' + no + ': ' + status }); db.set('notifs', n.slice(0, 30));
  };
  ZN.customer = function () { return db.get('customer', null); };
  ZN.go = function (url) { location.href = url; };
})();
