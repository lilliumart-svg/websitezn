/* ZTE | nubia Smart Product Finder — Smartphone Finder: тест из 5 вопросов, правила подбора, экран результатов.
   Использует существующие слои: ZN.products / ZN.localVariants / ZN.stockOf / ZN.cart / ZN.toggleCmp / ZN.toggleWish.
   Рекомендации считаются по правилам (без внешних сервисов и без ИИ). */
(function () {
  'use strict';
  var ZN = window.ZN, F = ZN.finder, db = ZN.db, esc = ZN.esc, P = ZN.pages, U = F.U, L = F.L, icon = F.icon;
  var qp = new URLSearchParams(location.search);
  F.preview = qp.get('preview') === '1'; if (F.preview) document.body.classList.add('fd-prev');
  F.UI.bud_to = ['До {v} ₸', '{v} ₸ дейін', 'Up to {v} ₸', '最高 {v} ₸'];
  F.UI.bud_unl = ['Бюджет не ограничен', 'Бюджет шектелмеген', 'No budget limit', '预算不限'];
  F.UI.maxMsg = ['Можно выбрать не более {n}', '{n} артық таңдауға болмайды', 'You can choose up to {n}', '最多可选 {n} 项'];
  F.UI.reqMsg = ['Выбери вариант, чтобы продолжить', 'Жалғастыру үшін нұсқаны таңда', 'Choose an option to continue', '请选择一项以继续'];
  F.UI.sumL = ['Твой выбор', 'Сенің таңдауың', 'Your choices', '你的选择'];
  F.UI.fromAns = ['Результат пересчитан по актуальным ценам и остаткам', 'Нәтиже өзекті баға мен қалдық бойынша қайта есептелді', 'Results are recalculated from current prices and stock', '结果已按当前价格和库存重新计算'];
  F.UI.badTool = ['Доступные инструменты', 'Қолжетімді құралдар', 'Available tools', '可用工具'];
  F.UI.note2 = ['Подбор основан на характеристиках, цене и доступных конфигурациях в Казахстане. Цены и остатки демонстрационные.', 'Іріктеу сипаттамаларға, бағаға және Қазақстандағы қолжетімді конфигурацияларға негізделген. Баға мен қалдықтар — демо.', 'Matching is based on specs, price and the configurations available in Kazakhstan. Prices and stock are demo values.', '推荐基于规格、价格和哈萨克斯坦可购买的配置。价格和库存为演示数据。'];

  var ST = { screen: 'intro', idx: 0, dir: 1 }, RUN, APP;
  var SOFT_MEM = { game: 256, photo: 256, social: 128, work: 128, daily: 64 };

  /* ---------- данные и ограничения ---------- */
  function cfg() { return F.cfg(); }
  function activeQs() { return cfg().questions.filter(function (q) { return q.on !== false; }); }
  function money(n) { return ZN.money(n); }
  function num(n) { return ZN.money(n).replace(/\s*₸$/, ''); }
  function pool() {
    var out = [];
    ZN.products().forEach(function (p) {
      if (p.cat !== 'phones' || p.soon || p.kzOff) return;
      ZN.localVariants(p).forEach(function (v) { if (v.price > 0 && ZN.stockOf(v, p).free > 0) out.push({ p: p, v: v }); });
    });
    return out;
  }
  function maxB(a) { var b = a.budget; if (!b || b === 'unl' || b === 'skip') return Infinity; var n = +b; return n > 0 ? n : Infinity; }
  function memN(a) { var m = +a.mem; return m > 0 ? m : 0; }
  function targetMem(a) { return memN(a) || SOFT_MEM[a.purpose] || 0; }
  function elig(a, rel) {
    rel = rel || {}; var max = rel.budget ? Infinity : maxB(a), mem = rel.mem ? 0 : memN(a), must = !rel.net && a.net === 'must';
    return pool().filter(function (x) { var s = x.p.s || {}; return x.v.price <= max && x.v.rom >= mem && (!must || s.net === '5G'); });
  }
  /* одна конфигурация на модель: ближайший к целевому объём, затем цена, затем основной цвет */
  function bestVariants(list, a) {
    var by = {}, tg = targetMem(a), out = [];
    list.forEach(function (x) { (by[x.p.id] = by[x.p.id] || []).push(x); });
    Object.keys(by).forEach(function (id) {
      var l = by[id], p = l[0].p, dv = ZN.defaultVariant(p), dc = dv ? dv.color.id : '';
      l.sort(function (x, y) {
        var xo = x.v.rom >= tg ? 0 : 1, yo = y.v.rom >= tg ? 0 : 1; if (xo !== yo) return xo - yo;
        if (xo === 0 && x.v.rom !== y.v.rom) return x.v.rom - y.v.rom; if (xo === 1 && x.v.rom !== y.v.rom) return y.v.rom - x.v.rom;
        if (x.v.price !== y.v.price) return x.v.price - y.v.price;
        return (x.v.color.id === dc ? 0 : 1) - (y.v.color.id === dc ? 0 : 1);
      });
      out.push(l[0]);
    });
    return out;
  }

  /* ---------- характеристики (неизвестное остаётся null и не считается нулём) ---------- */
  function camTxt(v) { return String(v || '').replace(/Мп/g, L(F.UI.mp)); }
  function mpOf(s) { var m = /(\d+(?:\.\d+)?)\s*(?:Мп|MP)/i.exec(s || ''); return m ? +m[1] : 0; }
  function dispScore(s) {
    var d = String(s.disp || '') + ' ' + String(s.res || '');
    if (/OLED/i.test(d)) return 1; if (/2K|QHD/i.test(d)) return .9; if (/1\.5K|FHD/i.test(d)) return .8; if (/HD\+/i.test(d)) return .4; if (/HD/i.test(d)) return .3; return null;
  }
  function raw(x) {
    var s = x.p.s || {}, desc = ((x.p.desc && x.p.desc[0]) || '') + ' ' + ((x.p.tl && x.p.tl[0]) || '');
    return {
      bat: s.bat > 0 ? s.bat : null, hz: s.hz > 0 ? s.hz : null, chg: s.chg > 0 ? s.chg : null, scr: s.scr > 0 ? s.scr : null,
      ram: x.v.ram, rom: x.v.rom, cam: mpOf(s.cam) || null, disp: dispScore(s), game: x.p.game ? 1 : 0, cool: s.cool ? 1 : null,
      trig: /триггер/i.test(desc) ? 1 : null, net5: s.net === '5G' ? 1 : (s.net === '4G' ? 0 : null), cols: (x.p.colors || []).length || null
    };
  }
  var PURW = {
    game: { game: 2, hz: 1.2, ram: 1, bat: .8, chg: .5, cool: .8, trig: 1 },
    photo: { cam: 2, rom: 1, disp: .8, scr: .4 },
    social: { scr: .8, bat: 1, disp: 1, chg: .6, cam: .4 },
    work: { ram: 1.2, rom: 1, bat: 1.2, scr: .8, net5: .6 },
    daily: { bat: 1, rom: .8, scr: .6, chg: .5, ram: .6 }
  };
  var PRIW = {
    perf: { ram: 1.2, hz: .5, cool: .8, game: 1, trig: .6 }, battery: { bat: 1 }, camera: { cam: 1.5, disp: .5 }, charge: { chg: 1 },
    screen: { scr: 1, hz: .8, disp: .7 }, design: { cols: 1 }, value: { val: 1 }
  };
  function wmean(m, w) { var s = 0, ws = 0; for (var k in w) if (m[k] != null) { s += w[k] * m[k]; ws += w[k]; } return ws ? s / ws : null; }

  function score(cands, a) {
    var c = cfg(), W = c.weights, aff = c.rules.seriesAff || {};
    var keys = ['bat', 'hz', 'chg', 'scr', 'ram', 'rom', 'cam', 'cols'];
    cands.forEach(function (x) { x.r = raw(x); });
    var rng = {}; keys.forEach(function (k) { var v = cands.map(function (x) { return x.r[k]; }).filter(function (n) { return n != null; }); rng[k] = v.length ? [Math.min.apply(null, v), Math.max.apply(null, v)] : null; });
    var minP = Math.min.apply(null, cands.map(function (x) { return x.v.price; })), maxP = Math.max.apply(null, cands.map(function (x) { return x.v.price; }));
    cands.forEach(function (x) {
      var m = {}; keys.forEach(function (k) { var v = x.r[k]; m[k] = v == null || !rng[k] ? null : (rng[k][1] === rng[k][0] ? .5 : (v - rng[k][0]) / (rng[k][1] - rng[k][0])); });
      m.disp = x.r.disp; m.game = x.r.game; m.cool = x.r.cool; m.trig = x.r.trig; m.net5 = x.r.net5;
      var idx = wmean(m, { bat: 1, hz: 1, ram: 1, rom: 1, chg: 1, scr: 1 });
      x.idx = idx; x.m = m; x.rv = idx == null ? null : idx / Math.pow(x.v.price / minP, .6);
    });
    var rv = cands.map(function (x) { return x.rv; }).filter(function (n) { return n != null; }), rmin = Math.min.apply(null, rv), rmax = Math.max.apply(null, rv);
    cands.forEach(function (x) { x.m.val = x.rv == null ? null : (rmax === rmin ? .5 : (x.rv - rmin) / (rmax - rmin)); });
    var tg = targetMem(a);
    cands.forEach(function (x) {
      var s = x.p.s || {}, af = aff[x.p.series] || [], comp = {};
      var pu = a.purpose && PURW[a.purpose] ? wmean(x.m, PURW[a.purpose]) : null;
      if (pu != null && af.indexOf(a.purpose) > -1) pu = Math.min(1, pu + .2);
      comp.purpose = pu;
      var pr = [], list = a.prio || [];
      list.forEach(function (k) { var sc = wmean(x.m, PRIW[k] || {}); if (sc != null && k === 'design' && af.indexOf('design') > -1) sc = Math.min(1, sc + .3); if (sc != null) pr.push(sc); });
      comp.prio = pr.length ? pr.reduce(function (s, n) { return s + n; }, 0) / pr.length : null;
      comp.value = x.m.val;
      var ex = [];
      if (a.net === 'prefer') ex.push(s.net === '5G' ? 1 : 0);
      if (tg) ex.push(x.v.rom >= tg && x.v.rom <= tg * 2 ? 1 : (x.v.rom > tg * 2 ? .6 : 0));
      if (c.rules.boostNew) ex.push(x.p.isNew ? 1 : 0);
      if (c.rules.boostBee) ex.push(x.p.bee ? 1 : 0);
      comp.extra = ex.length ? ex.reduce(function (s, n) { return s + n; }, 0) / ex.length : null;
      var sum = 0, ws = 0; ['purpose', 'prio', 'value', 'extra'].forEach(function (k) { if (comp[k] != null && W[k] > 0) { sum += W[k] * comp[k]; ws += W[k]; } });
      x.comp = comp; x.sc = ws ? sum / ws : 0;
    });
    cands.sort(function (x, y) { return y.sc - x.sc || x.v.price - y.v.price; });
    return cands;
  }

  /* ---------- пояснения: только подтверждённые данные ---------- */
  function facts(x, a) {
    var s = x.p.s || {}, f = [], seen = {}, R = F.R;
    function add(k, w, txt) { if (!seen[k]) { seen[k] = f.push({ w: w, t: txt }); } else if (f[seen[k] - 1].w < w) f[seen[k] - 1].w = w; }
    var pu = a.purpose, pri = a.prio || [];
    if (pu === 'game') { if (x.p.game) add('game', 9, R('game')); if (x.r.trig) add('trig', 8, R('trig')); if (s.cool) add('cool', 7, R('cool')); if (s.hz) add('hz', 8, R('hz', { v: s.hz })); add('ram', 5, R('ram', { v: x.v.ram })); if (s.bat) add('bat', 4, R('bat', { v: s.bat })); }
    if (pu === 'photo') { if (s.cam) add('cam', 9, R('cam', { v: camTxt(s.cam) })); if (x.r.disp >= .8) add('disp', 5, R('disp', { v: s.disp || s.res })); add('rom', 5, R('rom', { v: x.v.rom })); }
    if (pu === 'social') { if (s.scr) add('scr', 6, R('scr', { v: s.scr })); if (x.r.disp >= .8) add('disp', 6, R('disp', { v: s.disp || s.res })); if (s.bat) add('bat', 6, R('bat', { v: s.bat })); if (s.chg) add('chg', 4, R('chg', { v: s.chg })); }
    if (pu === 'work') { add('ram', 7, R('ram', { v: x.v.ram })); add('rom', 6, R('rom', { v: x.v.rom })); if (s.bat) add('bat', 6, R('bat', { v: s.bat })); if (s.scr) add('scr', 4, R('scr', { v: s.scr })); }
    if (pu === 'daily') { if (s.bat) add('bat', 6, R('bat', { v: s.bat })); add('rom', 5, R('rom', { v: x.v.rom })); add('bud2', 5, R('bud2', { p: money(x.v.price) })); }
    pri.forEach(function (k) {
      if (k === 'perf') { add('ram', 8, R('ram', { v: x.v.ram })); if (s.cool) add('cool', 8, R('cool')); if (x.p.game) add('game', 6, R('game')); }
      if (k === 'battery' && s.bat) add('bat', 10, R('bat', { v: s.bat }));
      if (k === 'camera' && s.cam) add('cam', 10, R('cam', { v: camTxt(s.cam) }));
      if (k === 'charge' && s.chg) add('chg', 10, R('chg', { v: s.chg }));
      if (k === 'screen') { if (s.scr) add('scr', 10, R('scr', { v: s.scr })); if (s.hz) add('hz', 9, R('hz', { v: s.hz })); }
      if (k === 'design' && x.r.cols > 1) add('col', 8, R('col', { v: x.r.cols }));
      if (k === 'value') add('val', 8, R('val'));
    });
    if (a.net === 'must' || a.net === 'prefer') { if (s.net === '5G') add('g5', 9, R('g5')); }
    if (isFinite(maxB(a))) add('bud', 7, R('bud', { p: money(x.v.price) }));
    if (memN(a)) add('cfg', 6, R('cfg', { v: x.v.ram + '/' + x.v.rom }));
    if (f.length < 2) { if (x.p.isNew) add('nw', 3, R('nw')); add('cfg', 2, R('cfg', { v: x.v.ram + '/' + x.v.rom })); }
    f.sort(function (p, q) { return q.w - p.w; });
    return f.slice(0, 4).map(function (z) { return z.t; });
  }
  function specChips(x) {
    var s = x.p.s || {}, c = [], R = F.R;
    if (s.scr) c.push(s.scr + '″' + (s.hz ? ' · ' + s.hz + ' ' + L(F.UI.hz) : ''));
    if (s.bat) c.push(s.bat + ' ' + L(F.UI.mah)); if (s.chg) c.push(s.chg + ' ' + L(F.UI.w)); if (s.cam) c.push(camTxt(s.cam));
    if (s.net) c.push(s.net); return c;
  }

  /* ---------- вычисление результатов ---------- */
  function compute(a) {
    var base = elig(a); var cands = bestVariants(base, a);
    if (!cands.length) return { none: true, a: a };
    score(cands, a); var top = cands.slice(0, 3);
    top.forEach(function (x, i) {
      x.fx = facts(x, a); x.tag = '';
      if (i > 0) {
        var t0 = top[0], tg = '';
        if (x.v.price <= t0.v.price * .9) tg = 'cheaper';
        else if (x.r.bat && t0.r.bat && x.r.bat > t0.r.bat) tg = 'batt';
        else if (x.r.cam && t0.r.cam && x.r.cam > t0.r.cam) tg = 'photo';
        x.tag = tg;
      }
    });
    return { none: false, a: a, top: top };
  }
  function nearest(a) {
    var all = bestVariants(elig(a, { budget: 1, mem: 1, net: 1 }), a), mx = maxB(a), mn = memN(a), out = [];
    all.forEach(function (x) {
      var un = [], s = x.p.s || {};
      if (x.v.price > mx) un.push(F.U('rBud', { p: money(x.v.price), b: money(mx) }));
      if (x.v.rom < mn) un.push(F.U('rMem', { m: mn }));
      if (a.net === 'must' && s.net !== '5G') un.push(U('r5g'));
      if (un.length) out.push({ x: x, un: un, gap: (x.v.price > mx ? x.v.price - mx : 0) });
    });
    out.sort(function (p, q) { return p.un.length - q.un.length || p.gap - q.gap || p.x.v.price - q.x.v.price; });
    var seen = {}; return out.filter(function (o) { if (seen[o.x.p.id]) return false; seen[o.x.p.id] = 1; return true; }).slice(0, 2);
  }

  /* ---------- состояние, URL ---------- */
  function ansClean(a) { var o = {}; ['purpose', 'prio', 'budget', 'net', 'mem'].forEach(function (k) { if (a[k] != null) o[k] = a[k]; }); return o; }
  function sig(a) { return JSON.stringify(ansClean(a)); }
  function shareUrl() {
    var a = RUN.a, p = ['type=phones']; if (a.purpose) p.push('pur=' + encodeURIComponent(a.purpose));
    if (a.prio && a.prio.length) p.push('pri=' + a.prio.map(encodeURIComponent).join(',')); if (a.budget) p.push('bud=' + encodeURIComponent(a.budget));
    if (a.net) p.push('net=' + encodeURIComponent(a.net)); if (a.mem) p.push('mem=' + encodeURIComponent(a.mem));
    return new URL('finder.html?' + p.join('&') + '&src=share', location.href).href;
  }
  function save() { F.saveRun(RUN); }
  function answered(q) { var v = RUN.a[q.id]; return q.type === 'multi' ? Array.isArray(v) && v.length > 0 : (v != null && v !== ''); }
  function validBud(v) { return /^\d+$/.test(v) && +v >= 10000 && +v <= 2000000; }
  function lbl(q, k) { var o = (q.opts || []).filter(function (x) { return x.k === k; })[0]; return o ? L(o.l) : k; }

  function budgetOpts(q) {
    var c = cfg(), pl = pool(), list = (c.budgets || []).map(Number).filter(function (n) { return n > 0; }).sort(function (a, b) { return a - b; });
    var res = list.map(function (b) { var n = {}; pl.forEach(function (x) { if (x.v.price <= b) n[x.p.id] = 1; }); return { k: String(b), ico: 'wallet', l: F.UI.bud_to.map(function (s) { return s.replace('{v}', num(b)); }), n: Object.keys(n).length }; });
    var all = {}; pl.forEach(function (x) { all[x.p.id] = 1; });
    res.push({ k: 'unl', ico: 'wallet', l: F.UI.bud_unl, n: Object.keys(all).length }); return res;
  }
  function memOpts(q) {
    var pl = pool(); return (q.opts || []).filter(function (o) { return o.on !== false; }).filter(function (o) {
      if (o.k === 'unknown') return true; var N = +o.k; return pl.some(function (x) { return x.v.rom >= N; });
    }).map(function (o) { if (o.k === 'unknown') return o; var N = +o.k, n = {}; pl.forEach(function (x) { if (x.v.rom >= N) n[x.p.id] = 1; }); return { k: o.k, ico: o.ico, l: o.l, n: Object.keys(n).length }; });
  }
  function optsOf(q) { return q.id === 'budget' ? budgetOpts(q) : q.id === 'mem' ? memOpts(q) : (q.opts || []).filter(function (o) { return o.on !== false; }); }

  /* ---------- отрисовка ---------- */
  function setBody(cls) { document.body.classList.toggle('fd-full', cls === 'q' || cls === 'proc'); }
  function frame(inner, cls) { return '<div class="fd-card ' + (cls || '') + ' fd-d' + (ST.dir > 0 ? 'r' : 'l') + '">' + inner + '</div>'; }
  function put(html) { APP.innerHTML = html; var h = APP.querySelector('[data-fh]'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { } } }

  function drawIntro() {
    setBody('intro'); var c = cfg(), has = RUN.started && !RUN.done && Object.keys(RUN.a).length;
    put('<div class="fd-hero">' + '<div class="fd-glow"></div><div class="fd-hin"><span class="fd-k">' + icon('spark', 18) + ' ' + esc(L(c.tool)) + '</span><span class="fd-mod">' + esc(U('kicker')) + '</span>' +
      '<h1 data-fh>' + esc(L(c.h1)) + '</h1><p class="fd-sub">' + esc(L(c.sub)) + '</p><div class="fd-cta"><button class="btn btn-r lg" data-act="fdStart">' + esc(L(c.btn)) + '</button>' +
      (has ? '<button class="btn btn-ow" data-act="fdContinue">' + esc(U('cont')) + '</button>' : '') + '</div>' +
      '<p class="fd-mins">' + esc(U('mins')) + '</p></div><div class="fd-ph" aria-hidden="true">' + ['neo5gt', 'focus2', 'v70design'].map(function (id) { return ZN.product(id) ? '<img src="assets/img/p-' + id + '.webp" alt="" loading="lazy">' : ''; }).join('') + '</div></div>');
  }
  function drawQ() {
    setBody('q'); var qs = activeQs(), q = qs[ST.idx]; if (!q) { return drawIntro(); }
    var n = qs.length, a = RUN.a[q.id], last = ST.idx === n - 1, opts = optsOf(q), multi = q.type === 'multi', max = q.max || 2, sel = multi ? (Array.isArray(a) ? a : []) : [a];
    var h = '<div class="fd-top"><span class="fd-qn" aria-live="polite">' + esc(U('q_of', { n: ST.idx + 1, m: n })) + '</span><button class="fd-lk" data-act="fdRestart">' + esc(U('restart')) + '</button></div>' +
      '<div class="fd-bar" role="progressbar" aria-valuemin="1" aria-valuemax="' + n + '" aria-valuenow="' + (ST.idx + 1) + '"><i style="width:' + Math.round((ST.idx + 1) / n * 100) + '%"></i></div>' +
      '<h1 class="fd-q" data-fh>' + esc(L(q.q)) + '</h1>' + (multi ? '<p class="fd-hnt" id="fdCnt">' + esc(U('pickMax', { n: max })) + ' · ' + esc(U('picked', { n: sel.length, m: max })) + '</p>' : '') +
      '<div class="fd-o' + (opts.length > 5 ? ' many' : '') + '" role="' + (multi ? 'group' : 'radiogroup') + '">' + opts.map(function (o) {
        var on = sel.indexOf(o.k) > -1; return '<button type="button" class="fo' + (on ? ' on' : '') + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-' + (multi ? 'checked' : 'checked') + '="' + on + '" data-act="fdOpt" data-k="' + esc(o.k) + '"><span class="fo-i">' + icon(o.ico, 28) + '</span><span class="fo-l">' + esc(L(o.l)) + (o.n != null ? '<small>' + esc(o.n ? U('models', { n: o.n }) : U('noModels')) + '</small>' : '') + '</span><span class="fo-c">' + icon('check', 16) + '</span></button>';
      }).join('') + '</div>';
    if (q.id === 'budget') { var isC = a && a !== 'unl' && (cfg().budgets || []).map(String).indexOf(String(a)) < 0; h += '<div class="fd-cu"><label for="fdCust">' + esc(U('custom')) + '</label><input id="fdCust" inputmode="numeric" autocomplete="off" placeholder="' + esc(U('customPh')) + '" value="' + (isC ? esc(a) : '') + '"><span class="fd-er" id="fdErr" role="alert"></span></div>'; }
    if (q.id === 'net' && a === 'unknown') h += '<div class="fd-info"><b>' + esc(U('hintTitle')) + '</b><p>' + esc(U('hintBody')) + '</p></div>';
    h += '<div class="fd-nav"><button class="btn btn-ow" data-act="fdBack">' + esc(U('back')) + '</button><span class="fd-gap"></span>' + (q.req ? '' : '<button class="btn btn-ow" data-act="fdSkip">' + esc(U('skip')) + '</button>') +
      '<button class="btn btn-r" data-act="fdNext" id="fdNext"' + (q.req && !answered(q) ? ' disabled' : '') + '>' + esc(last ? L(cfg().btn) : U('next')) + '</button></div><p class="fd-er" id="fdMsg" role="alert"></p>';
    put(frame(h, 'fd-qc'));
  }
  function drawProc() {
    setBody('proc'); put(frame('<div class="fd-pr"><div class="fd-ring" aria-hidden="true"></div><div class="fd-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h2 data-fh>' + esc(U('proc')) + '</h2></div>', 'fd-pc'));
    var quick = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () { if (ST.screen === 'proc') { ST.screen = 'res'; RUN.screen = 'res'; save(); draw(); } }, quick ? 200 : 1100);
  }
  function summary() {
    var a = RUN.a, qs = cfg().questions, out = [];
    qs.forEach(function (q) {
      var v = a[q.id]; if (v == null || v === '' || v === 'skip' || (Array.isArray(v) && !v.length)) return;
      if (q.id === 'budget') out.push(v === 'unl' ? L(F.UI.bud_unl) : F.U('bud_to', { v: num(+v) })); else if (q.id === 'prio') v.forEach(function (k) { out.push(lbl(q, k)); }); else if (q.id === 'mem' && v === 'unknown') return; else if (q.id === 'net' && (v === 'unknown' || v === 'any')) return; else out.push(lbl(q, v).replace(/ — .*/, ''));
    });
    return out;
  }
  function bigCard(x, i, a) {
    var p = x.p, v = x.v, im = ZN.cardImg(p, { c: v.color.id, m: v.mk }), big = i === 0, cw = ZN.wish.has(p.id), cc = ZN.cmp.has(p.id);
    var cname = ZN.L([v.color.ru, v.color.kz]), tag = big ? U('best') : (x.tag ? U(x.tag) : '');
    return '<article class="fr' + (big ? ' fr-big' : '') + '" data-pid="' + p.id + '"><div class="fr-im"><img src="' + esc(im.src) + '" alt="' + esc(p.name) + '">' + (im.note ? '<span class="fr-nt">' + esc(U('note')) + '</span>' : '') + '</div>' +
      '<div class="fr-b">' + (tag ? '<span class="fr-tg' + (big ? ' best' : '') + '">' + esc(tag) + '</span>' : '') + '<h3>' + esc(p.name) + '</h3>' +
      '<p class="fr-cf">' + esc(U('colorL')) + ': <b>' + esc(cname) + '</b> · ' + esc(U('cfgL')) + ': <b>' + v.ram + '/' + v.rom + ' ' + esc(L(F.UI.gb)) + '</b></p>' +
      '<div class="fr-ch">' + specChips(x).map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
      '<div class="fr-pr"><b>' + money(v.price) + '</b>' + (v.old > v.price ? ' <s>' + money(v.old) + '</s>' : '') + ' <sup class="demo">' + esc(U('demo')) + '</sup><span class="fr-st">' + esc(U('inStock')) + '</span></div>' +
      '<div class="fr-why"><b>' + esc(U('why')) + '</b><p>' + esc(U('lead')) + esc(x.fx.join(', ')) + '.</p></div>' +
      '<div class="fr-bt"><button class="btn btn-k" data-act="fdBuy" data-pid="' + p.id + '" data-sku="' + v.sku + '">' + esc(U('buy')) + '</button>' + (p.bee ? '<button class="btn btn-r" data-act="fdBee" data-pid="' + p.id + '">' + esc(U('bee')) + '</button>' : '') + '</div>' +
      '<div class="fr-ac"><a href="product.html?id=' + p.id + '&c=' + v.color.id + '&m=' + encodeURIComponent(v.mk) + '" data-fpid="' + p.id + '" data-sku="' + v.sku + '">' + esc(U('details')) + '</a>' +
      '<button class="fr-ib' + (cc ? ' on' : '') + '" data-act="fdCmp" data-pid="' + p.id + '" aria-pressed="' + cc + '">' + icon('compare', 16) + ' ' + esc(U('cmp')) + '</button>' +
      '<button class="fr-ib' + (cw ? ' on' : '') + '" data-act="fdWish" data-pid="' + p.id + '" aria-pressed="' + cw + '">' + icon('heart', 16) + ' ' + esc(U('wish')) + '</button></div></div></article>';
  }
  function actions(extra) {
    return '<div class="fr-act">' + (extra || '') + '<button class="btn btn-ow" data-act="fdEdit">' + esc(U('change')) + '</button><button class="btn btn-ow" data-act="fdRestart">' + esc(U('again')) + '</button><a class="btn btn-ow" href="catalog.html?cat=phones">' + esc(U('toCat')) + '</a></div>';
  }
  function drawRes() {
    setBody('res'); var a = RUN.a, r = compute(a), c = cfg(), sm = summary();
    var chips = sm.length ? '<div class="fd-sum"><span>' + esc(U('sumL')) + ':</span>' + sm.map(function (s) { return '<i>' + esc(s) + '</i>'; }).join('') + '</div>' : '';
    if (r.none) {
      var tips = '', rb = elig(a, { budget: 1 }).length, rm = elig(a, { mem: 1 }).length, r5 = a.net === 'must' ? elig(a, { net: 1 }).length : 0;
      if (isFinite(maxB(a)) && rb) { var mp = Math.min.apply(null, elig(a, { budget: 1 }).map(function (x) { return x.v.price; })); tips += '<button class="btn btn-ow" data-act="fdGo" data-q="budget">' + esc(U('chBud')) + ' <small>(' + money(mp) + '+)</small></button>'; }
      if (memN(a) && rm) tips += '<button class="btn btn-ow" data-act="fdGo" data-q="mem">' + esc(U('chMem')) + '</button>';
      if (r5) tips += '<button class="btn btn-ow" data-act="fdNo5g">' + esc(U('try4g')) + '</button>';
      if ((a.prio || []).length) tips += '<button class="btn btn-ow" data-act="fdGo" data-q="prio">' + esc(U('chPri')) + '</button>';
      var nr = nearest(a), ns = nr.map(function (o) { var x = o.x, im = ZN.cardImg(x.p, { c: x.v.color.id, m: x.v.mk }); return '<article class="fr fr-n"><div class="fr-im"><img src="' + esc(im.src) + '" alt="' + esc(x.p.name) + '"></div><div class="fr-b"><h3>' + esc(x.p.name) + '</h3><p class="fr-cf">' + x.v.ram + '/' + x.v.rom + ' ' + esc(L(F.UI.gb)) + ' · <b>' + money(x.v.price) + '</b></p><p class="fr-un">' + esc(U('noHint')) + esc(o.un.join('; ')) + '</p><div class="fr-ac"><a href="product.html?id=' + x.p.id + '&c=' + x.v.color.id + '&m=' + encodeURIComponent(x.v.mk) + '" data-fpid="' + x.p.id + '" data-sku="' + x.v.sku + '">' + esc(U('details')) + '</a></div></div></article>'; }).join('');
      put(frame('<div class="fd-res"><h1 data-fh>' + esc(L(c.noT)) + '</h1>' + chips + (tips ? '<h3 class="fd-h3">' + esc(U('noOpts')) + '</h3><div class="fr-act">' + tips + '</div>' : '') +
        (ns ? '<h3 class="fd-h3">' + esc(U('nearest')) + '</h3><div class="fr-list">' + ns + '</div>' : '') + actions('') + '</div>', 'fd-rc'));
      trackRes(null); return;
    }
    var top = r.top;
    put(frame('<div class="fd-res"><h1 data-fh>' + esc(L(c.resT)) + '</h1><p class="fd-sub2">' + esc(L(c.resS)) + '</p>' + chips + bigCard(top[0], 0, a) +
      (top.length > 1 ? '<h3 class="fd-h3">' + esc(U('other')) + '</h3><div class="fr-list n' + (top.length - 1) + '">' + top.slice(1).map(function (x, i) { return bigCard(x, i + 1, a); }).join('') + '</div>' : '') +
      actions((top.length > 1 ? '<button class="btn btn-k" data-act="fdCmpAll">' + esc(U('cmpAll')) + '</button>' : '') + '<button class="btn btn-ow" data-act="fdShare">' + esc(U('share')) + '</button>') + '<p class="fd-note">' + esc(U('note2')) + '</p></div>', 'fd-rc'));
    trackRes(top);
  }
  function trackRes(top) {
    var s = sig(RUN.a) + '|' + (top ? top.map(function (x) { return x.v.sku; }).join(',') : 'none');
    if (RUN.sig !== s) { RUN.sig = s; save(); F.ev('finder_result_view', { top: top ? top[0].p.id : '', rec: top ? top.map(function (x) { return x.p.id; }).join(',') : '', none: top ? 0 : 1 }); }
  }
  function draw() {
    if (ST.screen === 'q') drawQ(); else if (ST.screen === 'proc') drawProc(); else if (ST.screen === 'res') drawRes(); else drawIntro();
    if (ST.moved) { window.scrollTo(0, 0); ST.moved = 0; }
  }
  function go(screen, idx, dir) { ST.screen = screen; if (idx != null) ST.idx = idx; ST.dir = dir || 1; ST.moved = 1; RUN.screen = screen; RUN.step = ST.idx; save(); draw(); }

  /* ---------- действия ---------- */
  function freshRun(src) { var r = { id: F.newId(), a: {}, step: 0, screen: 'intro', started: 0, done: 0, c: 0, src: src || '' }; RUN = r; save(); }
  function beginRun() { if (!RUN.started) { RUN.started = Date.now(); save(); F.ev('finder_start', { src: RUN.src || '' }); } }
  ZN.act.fdStart = function () { freshRun(RUN.src); beginRun(); go('q', 0, 1); };
  ZN.act.fdContinue = function () { var qs = activeQs(), i = Math.min(RUN.step || 0, qs.length - 1); go('q', i, 1); };
  ZN.act.fdRestart = function () { if (RUN.started) F.ev('finder_restart', {}); var s = RUN.src; freshRun(s); ST.idx = 0; go('intro', 0, -1); };
  ZN.act.fdOpt = function (el) {
    var qs = activeQs(), q = qs[ST.idx], k = el.dataset.k, a = RUN.a;
    if (q.type === 'multi') {
      var cur = Array.isArray(a[q.id]) ? a[q.id].slice() : [], i = cur.indexOf(k), max = q.max || 2;
      if (i > -1) cur.splice(i, 1); else { if (cur.length >= max) { var m = document.getElementById('fdMsg'); if (m) m.textContent = U('maxMsg', { n: max }); return; } cur.push(k); }
      a[q.id] = cur;
    } else { a[q.id] = (a[q.id] === k && !q.req) ? '' : k; }
    save(); var y = window.scrollY; drawQ(); window.scrollTo(0, y);
    var nb = document.querySelector('[data-k="' + k + '"]'); if (nb) { try { nb.focus({ preventScroll: true }); } catch (e) { } }
  };
  function commit(skip) {
    var qs = activeQs(), q = qs[ST.idx], a = RUN.a, msg = document.getElementById('fdMsg');
    if (q.id === 'budget') { var inp = document.getElementById('fdCust'); if (inp && inp.value.trim()) { var d = inp.value.replace(/\s/g, ''); if (!validBud(d)) { document.getElementById('fdErr').textContent = U('customErr'); inp.focus(); return false; } a.budget = d; } }
    if (!skip && q.req && !answered(q)) { if (msg) msg.textContent = U('reqMsg'); return false; }
    if (skip) { a[q.id] = q.type === 'multi' ? [] : 'skip'; }
    var v = a[q.id]; F.ev('finder_answer', { q: q.id, v: Array.isArray(v) ? v.join(',') : v });
    F.ev('finder_step_complete', { q: q.id, n: ST.idx + 1 }); save(); return true;
  }
  ZN.act.fdNext = function () {
    if (!commit(false)) return; var qs = activeQs();
    if (ST.idx >= qs.length - 1) { finish(); } else go('q', ST.idx + 1, 1);
  };
  ZN.act.fdSkip = function () { if (!commit(true)) return; var qs = activeQs(); if (ST.idx >= qs.length - 1) finish(); else go('q', ST.idx + 1, 1); };
  function finish() { if (!RUN.c) { RUN.c = 1; RUN.done = 1; F.ev('finder_complete', { a: JSON.stringify(ansClean(RUN.a)) }); } go('proc', ST.idx, 1); }
  ZN.act.fdBack = function () { if (ST.idx <= 0) go('intro', 0, -1); else go('q', ST.idx - 1, -1); };
  ZN.act.fdEdit = function () { go('q', 0, -1); };
  ZN.act.fdGo = function (el) { var qs = activeQs(), i = 0; qs.forEach(function (q, n) { if (q.id === el.dataset.q) i = n; }); go('q', i, -1); };
  ZN.act.fdNo5g = function () { RUN.a.net = 'prefer'; RUN.sig = ''; save(); draw(); };
  function holder(el) { return el.closest('[data-pid]') || el; }
  ZN.act.fdBuy = function (el) {
    var sku = el.dataset.sku, pid = el.dataset.pid, p = ZN.product(pid);
    if (ZN.cart.add(sku, 1)) { F.markSku(sku); F.ev('finder_cart_add', { pid: pid, sku: sku }); ZN.toast(p.name + ' — ' + ZN.t('добавлен в корзину')); ZN.openMini(); ZN.refresh(); }
  };
  ZN.act.fdBee = function (el) {
    var pid = el.dataset.pid, p = ZN.product(pid); F.ev('finder_beeline_click', { pid: pid }); ZN.act.bee({ dataset: { id: pid } });
    if (p && p.beeUrl) F.ev('finder_beeline_outbound', { pid: pid });
  };
  ZN.act.fdCmp = function (el) { var pid = el.dataset.pid; ZN.toggleCmp(pid); if (ZN.cmp.has(pid)) F.ev('finder_compare', { pid: pid }); drawRes(); };
  ZN.act.fdWish = function (el) { var pid = el.dataset.pid; ZN.toggleWish(pid); if (ZN.wish.has(pid)) F.ev('finder_wishlist', { pid: pid }); drawRes(); };
  ZN.act.fdCmpAll = function () {
    var r = compute(RUN.a); if (r.none) return; ZN.cmp.clear();
    r.top.forEach(function (x) { ZN.cmp.add(x.p.id); F.ev('finder_compare', { pid: x.p.id }); }); ZN.track('compare_add', { pid: r.top[0].p.id }); ZN.go('compare.html');
  };
  ZN.act.fdShare = function () {
    var u = shareUrl(); F.ev('finder_share', {});
    if (navigator.share) { navigator.share({ title: L(cfg().tool), url: u }).catch(function () { }); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { ZN.toast(U('shared')); }, function () { window.prompt('URL', u); });
    else window.prompt('URL', u);
  };

  /* ---------- страница ---------- */
  P.finder = function (app) {
    var c = cfg(), type = qp.get('type') || 'phones';
    ZN.meta(L(c.tool), L(c.sub));
    app.innerHTML = '<div class="fd" id="fdApp"></div>'; APP = document.getElementById('fdApp');
    if (type !== 'phones' || !F.enabled('phones') && !F.preview) {
      var off = type !== 'phones' || c.types[type] === false;
      APP.innerHTML = '<div class="fd-card">' + '<h1 class="fd-q" data-fh>' + esc(U(F.enabled() ? 'soonTool' : 'off')) + '</h1><div class="fd-nav"><a class="btn btn-r" href="' + (F.enabled('phones') ? F.url() : 'catalog.html?cat=phones') + '">' + esc(F.enabled('phones') ? L(c.btn) : U('toCat')) + '</a></div></div>'; return;
    }
    RUN = F.run(); if (!RUN.a) RUN.a = {};
    var src = qp.get('src') || ''; if (src) RUN.src = src;
    /* ответы из ссылки (поделиться / рекламные кампании) */
    var pa = {}, has = 0; if (qp.get('pur')) { pa.purpose = qp.get('pur'); has = 1; } if (qp.get('pri')) { pa.prio = qp.get('pri').split(',').filter(Boolean).slice(0, 2); has = 1; }
    if (qp.get('bud')) { var b = qp.get('bud'); if (b === 'unl' || validBud(b)) { pa.budget = b; has = 1; } } if (qp.get('net')) { pa.net = qp.get('net'); has = 1; } if (qp.get('mem')) { pa.mem = qp.get('mem'); has = 1; }
    F.ev('finder_view', { src: RUN.src || '' });
    if (has) {
      var qs = activeQs(); freshRun(src || 'link'); RUN.a = pa; RUN.started = Date.now(); save(); F.ev('finder_start', { src: RUN.src });
      var miss = -1; qs.forEach(function (q, i) { if (miss < 0 && q.req && !answered(q)) miss = i; });
      if (miss < 0) { RUN.c = 1; RUN.done = 1; F.ev('finder_complete', { a: JSON.stringify(ansClean(pa)) }); ST.screen = 'res'; RUN.screen = 'res'; save(); history.replaceState(null, '', 'finder.html?type=phones'); }
      else { ST.screen = 'q'; ST.idx = miss; RUN.screen = 'q'; save(); }
    } else if ((RUN.screen === 'res' || RUN.screen === 'proc') && RUN.done) { ST.screen = 'res'; }
    else if (RUN.screen === 'q' && RUN.started) { ST.screen = 'q'; ST.idx = Math.min(RUN.step || 0, activeQs().length - 1); }
    else { ST.screen = 'intro'; }
    APP.addEventListener('input', function (e) { if (e.target.id === 'fdCust') { var d = e.target.value.replace(/\s/g, ''); RUN.a.budget = d; save(); document.getElementById('fdErr').textContent = ''; document.querySelectorAll('.fo.on').forEach(function (o) { o.classList.remove('on'); o.setAttribute('aria-checked', 'false'); }); var nb = document.getElementById('fdNext'); if (nb) nb.disabled = !d; } });
    APP.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.id === 'fdCust') { e.preventDefault(); ZN.act.fdNext(); } });
    APP.addEventListener('click', function (e) { var a = e.target.closest('a[data-fpid]'); if (a) F.ev('finder_product_click', { pid: a.dataset.fpid, sku: a.dataset.sku }); });
    window.addEventListener('pageshow', function () { });
    draw();
  };
})();
