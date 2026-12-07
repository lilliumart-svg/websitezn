/* Корпоративные страницы: где купить, акции, поддержка, о компании, новости, B2B, инфо */
(function () {
  var ZN = window.ZN, t = ZN.t, esc = ZN.esc, db = ZN.db, ico = ZN.ico, P = ZN.pages, NA = 'Информация уточняется';
  function wrap(crumb, title, inner, lead) { return '<div class="wrap">' + ZN.crumbs([[crumb]]) + '<div class="pgh"><h1>' + esc(title) + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '') + '</div>' + inner + '</div>'; }
  var txt = function (s) { return esc(s).replace(/\n/g, '<br>'); };

  /* ---------- Где купить ---------- */
  P.where = function (app) {
    ZN.meta(t('Где купить'), '');
    var bee = db.coll('partners').filter(function (x) { return x.id === 'beeline'; })[0];
    var sel = ZN.q('m') || 'all', ps = ZN.products().filter(function (p) { return p.bee; });
    var list = ps.filter(function (p) { return sel === 'all' || p.id === sel; });
    app.innerHTML = wrap(t('Где купить'), t('Где купить'), '<div class="bee-c" style="background:' + (bee ? bee.color : '#FFD100') + ';color:' + (bee ? bee.text : '#000') + '"><b style="letter-spacing:2px">BEELINE</b><h2>' + t('Смартфоны ZTE | nubia с тарифом Beeline') + '</h2><p>' + esc(bee ? bee.desc : '') + '</p><p class="sm">' + t('Условия специальных предложений не опубликованы до подтверждения партнёром.') + '</p></div>' +
      '<h2 style="margin:40px 0 16px">' + t('Доступные модели') + '</h2><div class="chips"><a class="chip' + (sel === 'all' ? ' on' : '') + '" href="where-to-buy.html">' + t('Все модели') + '</a>' + ps.map(function (p) { return '<a class="chip' + (sel === p.id ? ' on' : '') + '" href="where-to-buy.html?m=' + p.id + '">' + esc(p.name) + '</a>'; }).join('') + '</div>' +
      '<div class="grid">' + list.map(ZN.card).join('') + '</div>' +
      '<h2 style="margin:48px 0 16px">' + t('Другие каналы продаж') + '</h2><div class="grid" style="padding-bottom:72px">' + [['Kcell / activ', 'Информационное партнёрство. Кнопки покупки не подключены.'], ['Маркетплейсы', 'Будут добавлены после подтверждения.'], ['Розничные сети', 'Будут добавлены после подтверждения.'], ['Авторизованные дилеры', 'Список дилеров не публикуется без подтверждения.']].map(function (x) { return '<div class="part"><h3>' + t(x[0]) + '</h3><p class="muted">' + t(x[1]) + '</p><span class="pill">' + t('Скоро') + '</span></div>'; }).join('') + '</div>');
  };

  /* ---------- Акции ---------- */
  var PT = [['all', 'Все акции'], ['phones', 'Смартфоны'], ['routers', 'Роутеры'], ['accessories', 'Аксессуары'], ['partner', 'Партнёрские предложения'], ['launch', 'Новинки'], ['ended', 'Завершённые акции']];
  P.promos = function (app) {
    ZN.meta(t('Акции'), ''); var k = ZN.q('c') || 'all';
    var l = db.coll('promos').filter(function (x) { var st = ZN.promoStatus(x); if (st === 'Черновик') return false; if (k === 'ended') return st === 'Завершена'; if (st === 'Завершена') return false; return k === 'all' || x.cat === k; });
    app.innerHTML = wrap(t('Акции'), t('Акции и предложения'), '<div class="chips">' + PT.map(function (x) { return '<a class="chip' + (k === x[0] ? ' on' : '') + '" href="promos.html?c=' + x[0] + '">' + t(x[1]) + '</a>'; }).join('') + '</div>' + (l.length ? '<div class="promos" style="padding-bottom:72px">' + l.map(function (x) { return '<a class="pr-c" href="promo.html?id=' + x.id + '">' + (x.img ? '<img src="' + esc(x.img) + '" alt="" style="aspect-ratio:16/9;object-fit:cover;width:100%" loading="lazy">' : '') + '<span class="tag">' + t(ZN.promoStatus(x)) + '</span><h3>' + esc(x.title) + '</h3><p class="muted">' + esc(x.desc) + '</p></a>'; }).join('') + '</div>' : ZN.empty('box', t('Акций в этой категории нет'), t('Условия, цены и сроки публикуются только после согласования.'))), t('Условия, цены и сроки акций публикуются только после подтверждения.'));
  };
  P.promo = function (app) {
    var x = db.coll('promos').filter(function (y) { return y.id === ZN.q('id'); })[0];
    if (!x) { app.innerHTML = '<div class="wrap">' + ZN.empty('box', t('Акция не найдена'), '', '<a class="btn btn-k" href="promos.html">' + t('Все акции') + '</a>') + '</div>'; return; }
    ZN.meta(x.title, x.desc); ZN.track('promo_view', { id: x.id });
    var ps = (x.prods || []).map(ZN.product).filter(Boolean), rel = db.coll('promos').filter(function (y) { return y.id !== x.id && y.status === 'published'; }).slice(0, 3);
    app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t('Акции'), 'promos.html'], [x.title]]) + (x.img ? '<img src="' + esc(x.img) + '" alt="" style="width:100%;max-height:420px;object-fit:cover">' : '<div style="background:linear-gradient(120deg,#0A0A0B,#2B2B30);color:#fff;padding:64px 40px"><h2>' + esc(x.title) + '</h2></div>') + '<div class="pgh"><span class="pill wip">' + t(ZN.promoStatus(x)) + '</span><h1 style="margin-top:8px">' + esc(x.title) + '</h1><p class="lead">' + esc(x.desc) + '</p></div><div class="card"><h3 style="font-size:18px">' + t('Условия') + '</h3><p>' + esc(x.terms || t(NA)) + '</p><p class="muted"><b>' + t('Период действия') + ':</b> ' + (x.from || x.to ? esc((x.from || '…') + ' — ' + (x.to || '…')) : t('Даты уточняются')) + '</p></div>' +
      '<h2 style="margin:40px 0 16px">' + t('Участвующие продукты') + '</h2>' + (ps.length ? '<div class="grid">' + ps.map(ZN.card).join('') + '</div>' : '<p class="muted">' + t('Список участвующих продуктов уточняется.') + '</p>') + '<h2 style="margin:40px 0 16px">' + t('Связанные предложения') + '</h2><div class="promos" style="padding-bottom:72px">' + rel.map(function (y) { return '<a class="pr-c" href="promo.html?id=' + y.id + '"><h3>' + esc(y.title) + '</h3><p class="muted">' + esc(y.desc) + '</p></a>'; }).join('') + '</div></div>';
  };

  /* ---------- Поддержка ---------- */
  P.support = function (app) {
    ZN.meta(t('Поддержка'), ''); var m = ZN.q('m'), p = m ? ZN.product(m) : null;
    var faq = db.coll('faq'), grp = function (g) { return faq.filter(function (f) { return f.g === g; }).map(function (f) { return '<details class="acc"><summary>' + esc(f.q) + '</summary><div>' + esc(f.a) + '</div></details>'; }).join('') || '<p class="muted">' + t(NA) + '</p>'; };
    var prods = ZN.products();
    var dev = p ? '<div class="card" style="margin-bottom:32px"><h2 style="font-size:24px">' + esc(p.name) + '</h2><div class="grid" style="margin-top:12px"><div><h4>' + t('Руководство пользователя') + '</h4><p class="muted">' + (p.manual ? '<a class="lnk" target="_blank" rel="noopener" href="' + esc(p.manual) + '">' + t('Открыть') + '</a>' : t('Официальная инструкция будет добавлена')) + '</p></div><div><h4>' + t('Технические характеристики') + '</h4><p><a class="lnk" href="product.html?id=' + p.id + '#spec">' + t('Смотреть') + '</a></p></div><div><h4>' + t('Гарантия') + '</h4><p><a class="lnk" href="info.html?p=warranty">' + t('Условия гарантии') + '</a></p></div><div><h4>' + t('Решение типовых проблем') + '</h4><p><a class="lnk" href="#faq">FAQ</a></p></div></div></div>' : '';
    app.innerHTML = wrap(t('Поддержка'), t('Центр поддержки'), '<div class="card" style="margin-bottom:32px"><label class="f">' + t('Выберите устройство') + '<select data-ch="supPick"><option value="">—</option>' + prods.map(function (x) { return '<option value="' + x.id + '"' + (m === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label></div>' + dev +
      '<section id="faq" class="about-sec"><h2 style="margin-bottom:16px">' + t('Часто задаваемые вопросы') + '</h2><h3 style="margin:16px 0 8px">' + t('Смартфоны') + '</h3>' + grp('phones') + '<h3 style="margin:24px 0 8px">' + t('Роутеры') + '</h3>' + grp('routers') + '<h3 style="margin:24px 0 8px">' + t('Общие вопросы') + '</h3>' + grp('general') + '<p class="muted sm" style="margin-top:12px">' + t('Тексты демонстрационные: проверенные инструкции для конкретных моделей будут добавлены.') + '</p></section>' +
      '<section id="manuals" class="about-sec"><h2 style="margin-bottom:12px">' + t('Инструкции') + '</h2><p class="muted">' + (ZN.content('manuals') ? txt(ZN.content('manuals')) : t('Официальные руководства пользователя будут добавлены.')) + '</p></section>' +
      '<section id="service" class="about-sec"><h2 style="margin-bottom:12px">' + t('Сервисные центры') + '</h2><p class="muted">' + (ZN.content('service') ? txt(ZN.content('service')) : t('Список сервисных центров не подтверждён и будет опубликован после согласования.')) + '</p></section>' +
      '<section id="feedback" class="about-sec"><h2 style="margin-bottom:12px">' + t('Обратная связь') + '</h2><form data-form="feedback" class="fg" style="max-width:640px"><label class="f">' + t('Имя') + '<input required></label><label class="f">Email<input type="email" required></label><label class="f full">' + t('Сообщение') + '<textarea rows="4" required></textarea></label><div class="full"><button class="btn btn-k">' + t('Отправить') + '</button> <span class="muted sm">' + t('Демо: сообщение не отправляется') + '</span></div></form></section>' +
      '<section id="contacts" class="about-sec" style="margin-bottom:72px"><h2 style="margin-bottom:12px">' + t('Контакты') + '</h2><p class="muted">' + (ZN.content('contacts') ? txt(ZN.content('contacts')) : t('Телефон, email и адрес: информация уточняется.')) + '</p></section>');
  };
  ZN.on.supPick = function (el) { location.href = 'support.html' + (el.value ? '?m=' + el.value : ''); };
  ZN.forms.feedback = function (f) { ZN.toast(t('Демо-режим: сообщение не отправлено')); f.reset(); };

  /* ---------- О компании ---------- */
  P.about = function (app) {
    ZN.meta(t('О компании'), '');
    var D = 'Материал готовится. Здесь будет текст на основе корпоративной презентации, предоставленной ZTE Kazakhstan. Мы не публикуем неподтверждённые факты.';
    var SEC = [
      ['zte', 'О ZTE', 'about_zte', 'ZTE — мировой поставщик комплексных решений в области информационных и коммуникационных технологий. Компания работает с операторами связи, государственными и корпоративными клиентами и потребителями более чем в 100 странах и регионах. В сфере мобильных устройств ZTE работает с 1998 года; портфель включает бренды ZTE — доступные продукты и решения и nubia — технологичный бренд для молодёжного стиля жизни.', 'globe'],
      ['nubia', 'О nubia', 'about_nubia', 'nubia — персонализированный лайфстайл-бренд смартфонов для молодого поколения и суббренд ZTE. Философия бренда — «Be yourself»: смелость самовыражаться, исследовать и создавать. Серия Neo делает профессиональный мобильный гейминг доступным каждому, серии Z, Flip, Focus и Music — стильные технологии, серии A и V — современные технологии для всех. Устройства nubia представлены молодым покупателям более чем в 30 странах.', 'phone'],
      ['kz', 'ZTE Kazakhstan', 'about_kz', 'Официальное представительство ZTE Kazakhstan. Информация о компании в Казахстане готовится.', 'building'],
      ['tech', 'Технологии', 'about_tech', 'В основе nubia AI — игровой ИИ, защита от мошенничества, персонализация, генеративный и продуктивный ИИ. Серия Neo объединяет игровые функции, ИИ и яркий дизайн под девизом «Born to Win». Доступность функций зависит от конкретной модели; подтверждённые характеристики — на страницах товаров.', 'chip'],
      ['activity', 'Наша деятельность в Казахстане', 'about_activity', D, 'map'],
      ['projects', 'Партнёрские проекты, мероприятия и новости', 'about_projects', D, 'news']
    ];
    var icoM = { globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', building: '<path d="M4 21V5l8-3 8 3v16M9 9h2M13 9h2M9 13h2M13 13h2M10 21v-4h4v4"/>', chip: '<rect x="6" y="6" width="12" height="12" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>', map: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2V5zM17 8h3v9a2 2 0 0 1-2 2M7 9h7M7 13h7"/>' };
    var nav = '<nav class="ab-nav" aria-label="' + t('Навигация по странице') + '">' + SEC.map(function (x) { return '<a href="#' + x[0] + '">' + t(x[1]) + '</a>'; }).join('') + '</nav>';
    var secs = SEC.map(function (x, i) {
      var c = ZN.content(x[2]);
      var extra = x[0] === 'projects' ? '<div class="ab-links"><a class="btn btn-o sm" href="news.html">' + t('Все новости') + '</a><a class="btn btn-o sm" href="where-to-buy.html">' + t('Партнёры и где купить') + '</a><a class="btn btn-o sm" href="b2b.html">' + t('Сотрудничество') + '</a></div>' : x[0] === 'tech' ? '<div class="ab-links"><a class="btn btn-o sm" href="index.html#tech">' + t('Технологии ZTE и nubia') + '</a></div>' : '';
      return '<section id="' + x[0] + '" class="ab-sec' + (i % 2 ? ' alt' : '') + '"><div class="wrap ab-in"><div class="ab-ic"><svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icoM[x[4]] + '</svg></div><div><h2>' + t(x[1]) + '</h2><p class="lead">' + txt(c || t(x[3])) + '</p><div class="ab-ph" aria-hidden="true"><i></i><i></i><i></i></div><p class="muted sm">' + t('Место для фотографий и материалов из презентации компании.') + '</p>' + extra + '</div></div></section>';
    }).join('');
    app.innerHTML = '<div class="wrap">' + ZN.crumbs([[t('О компании')]]) + '<div class="pgh"><h1>' + t('О ZTE | nubia Казахстан') + '</h1><p class="lead">' + t('Тексты подготовлены по материалам бренда ZTE | nubia. Разделы о деятельности в Казахстане будут дополнены после согласования.') + '</p></div></div>' + nav + secs;
  };

  /* ---------- Новости ---------- */
  P.news = function (app) {
    ZN.meta(t('Новости'), ''); var k = ZN.q('c') || 'all', cs = [['all', 'Все'], ['company', 'Новости компании'], ['launch', 'Новинки'], ['event', 'Мероприятия'], ['sponsor', 'Спонсорство'], ['partner', 'Партнёрство'], ['tech', 'Технологии'], ['review', 'Обзоры']];
    var l = db.coll('news').filter(function (n) { return n.status === 'published' && (k === 'all' || n.cat === k); });
    app.innerHTML = wrap(t('Новости'), t('Новости и события'), '<div class="chips">' + cs.map(function (x) { return '<a class="chip' + (k === x[0] ? ' on' : '') + '" href="news.html?c=' + x[0] + '">' + t(x[1]) + '</a>'; }).join('') + '</div>' + (l.length ? '<div class="news" style="padding-bottom:40px">' + l.map(function (n) { return '<a class="nw" href="article.html?id=' + n.id + '"><div class="im">' + (n.img ? '<img src="' + esc(n.img) + '" alt="" loading="lazy">' : ico('box', 48)) + '</div><div class="b"><span style="font-size:12px;color:var(--red);font-weight:700">' + t(ZN.newsCat(n.cat)) + '</span><h3>' + esc(n.title) + '</h3><p class="muted">' + (n.date ? esc(n.date) : t('Дата уточняется')) + '</p></div></a>'; }).join('') + '</div>' : ZN.empty('box', t('Новостей нет'))) +
      '<h2 style="margin:24px 0 12px">' + t('Медиаматериалы') + '</h2><div class="grid" style="padding-bottom:72px">' + ['Логотипы', 'Продуктовые изображения', 'Пресс-релизы', 'Презентации', 'Брендовые материалы'].map(function (x) { return '<div class="part"><h3 style="font-size:18px">' + t(x) + '</h3><p class="muted sm">' + t('Будут размещены материалы, разрешённые для публичного использования.') + '</p></div>'; }).join('') + '</div>');
  };
  P.article = function (app) {
    var n = db.coll('news').filter(function (x) { return x.id === ZN.q('id'); })[0];
    if (!n) { app.innerHTML = '<div class="wrap">' + ZN.empty('box', t('Новость не найдена'), '', '<a class="btn btn-k" href="news.html">' + t('Все новости') + '</a>') + '</div>'; return; }
    ZN.meta(n.title, n.text.slice(0, 150)); var rel = db.coll('news').filter(function (x) { return x.id !== n.id && x.status === 'published'; }).slice(0, 3);
    app.innerHTML = '<div class="wrap" style="max-width:900px">' + ZN.crumbs([[t('Новости'), 'news.html'], [n.title]]) + '<div class="pgh"><span style="color:var(--red);font-weight:700;font-size:13px">' + t(ZN.newsCat(n.cat)) + '</span><h1>' + esc(n.title) + '</h1><p class="muted">' + (n.date ? esc(n.date) : t('Дата уточняется')) + '</p></div>' + (n.img ? '<img src="' + esc(n.img) + '" alt="" style="width:100%;margin-bottom:24px">' : '') + '<p class="lead">' + txt(n.text) + '</p>' + (n.video ? '<p><a class="btn btn-o" target="_blank" rel="noopener" href="' + esc(n.video) + '">' + ico('play', 18) + ' ' + t('Смотреть видео') + '</a></p>' : '') + '<p><button class="btn btn-o sm" data-act="shareUrl">' + ico('share', 16) + ' ' + t('Поделиться') + '</button></p><h2 style="margin:40px 0 12px">' + t('Связанные новости') + '</h2><div style="padding-bottom:72px">' + rel.map(function (x) { return '<p><a class="lnk" href="article.html?id=' + x.id + '">' + esc(x.title) + '</a></p>'; }).join('') + '</div></div>';
  };
  ZN.act.shareUrl = function () { if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { ZN.toast(t('Ссылка скопирована')); }); else ZN.toast(location.href); };

  /* ---------- B2B ---------- */
  P.b2b = function (app) {
    ZN.meta('B2B', ''); var th = ['Корпоративные решения', 'Роутеры для бизнеса', 'Устройства связи', 'Оптовые поставки', 'Дистрибуция', 'Сотрудничество с операторами', 'Сотрудничество с розничными сетями'];
    app.innerHTML = wrap('B2B', t('B2B и сотрудничество'), '<div class="grid">' + th.map(function (x) { return '<div class="part"><h3 style="font-size:18px">' + t(x) + '</h3><p class="muted sm">' + t('Описание готовится.') + '</p></div>'; }).join('') + '</div><h2 style="margin:48px 0 16px">' + t('Заявка на сотрудничество') + '</h2><div class="warn">' + t('Демонстрационная форма: данные не отправляются. Используйте тестовые данные.') + '</div><form data-form="b2b" class="fg card" style="max-width:760px;margin-bottom:72px"><label class="f">' + t('Название компании') + '<input name="co" required></label><label class="f">' + t('Контактное лицо') + '<input name="nm" required></label><label class="f">' + t('Направление сотрудничества') + '<select name="dir">' + th.map(function (x) { return '<option>' + t(x) + '</option>'; }).join('') + '</select></label><label class="f">' + t('Предполагаемый объём закупки') + '<input name="vol"></label><label class="f full">' + t('Комментарий') + '<textarea name="cm" rows="3"></textarea></label><div class="full row gap wrapf"><button type="button" class="btn btn-o" data-act="b2bTest">' + t('Использовать тестовые данные') + '</button><button class="btn btn-k">' + t('Отправить (демо)') + '</button></div></form>');
  };
  ZN.act.b2bTest = function () { var f = document.querySelector('[data-form=b2b]'); f.co.value = 'ТОО «Тест» (демо)'; f.nm.value = 'Тест Тестов'; f.vol.value = '100 шт. (условно)'; f.cm.value = 'Тестовая заявка'; };
  ZN.forms.b2b = function (f) { ZN.track('b2b_demo'); ZN.modal('<h3>' + t('Демо-режим') + '</h3><p>' + t('Заявка не отправлена: реальная отправка не подключена.') + '</p><button class="btn btn-k" data-act="closeModal">OK</button>'); f.reset(); };

  /* ---------- Информационные страницы ---------- */
  P.info = function (app) {
    var k = ZN.q('p'), M = { delivery: 'Оплата и доставка', warranty: 'Гарантия', returns: 'Возврат товара', privacy: 'Политика конфиденциальности', terms: 'Пользовательское соглашение', offer: 'Публичная оферта', legal: 'Юридическая информация' };
    if (!M[k]) k = 'delivery'; ZN.meta(t(M[k]), ''); var draft = ['privacy', 'terms', 'offer', 'legal'].indexOf(k) > -1;
    app.innerHTML = wrap(t(M[k]), t(M[k]), (draft ? '<div class="warn"><b>' + t('ЧЕРНОВИК.') + '</b> ' + t('Документ требует юридического согласования и не является утверждённым.') + '</div>' : '') + '<p class="lead" style="padding-bottom:72px">' + (ZN.content(k) ? txt(ZN.content(k)) : t(k === 'delivery' ? 'Условия оплаты и доставки будут опубликованы после запуска прямых продаж. Сейчас оформление заказа работает в демонстрационном режиме.' : 'Информация уточняется и будет опубликована после согласования с ZTE Kazakhstan.')) + '</p>');
  };
})();
