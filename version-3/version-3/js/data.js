/* Начальные (seed) данные Version 3. Всё редактируется через админку и хранится в localStorage.
   ВАЖНО: цены и остатки — ДЕМОНСТРАЦИОННЫЕ (demo:true), реальные нужно получить от ZTE Kazakhstan. */
window.ZN_SEED = (function () {
  var C = {
    blk: ['Чёрный', 'Қара', '#1b1b1d'], slv: ['Серебристый', 'Күміс', '#cfd3d9'], gld: ['Золотой', 'Алтын', '#d9b86a'],
    gry: ['Серый', 'Сұр', '#8e9196'], org: ['Оранжевый', 'Қызғылт сары', '#f08a3c'], blu: ['Голубой', 'Көгілдір', '#8fc7ea'],
    brd: ['Бордовый', 'Қызыл-қоңыр', '#7a1f33'], grn: ['Зелёный', 'Жасыл', '#3f8f5f'], pnk: ['Розовый', 'Қызғылт', '#f1b3c4'],
    sbl: ['Синий', 'Көк', '#3f6fd1'], mnt: ['Мятный', 'Жалбыз', '#9fe3c8'], prl: ['Перламутровый', 'Меруерт', '#f1ece6'],
    yel: ['Жёлтый', 'Сары', '#f2d13a'], sdb: ['Stardust Black', 'Stardust Black', '#1f2024'], gbl: ['Glacial Blue', 'Glacial Blue', '#a9d4e8']
  };
  function cols(a) { return a.map(function (k) { return { id: k, ru: C[k][0], kz: C[k][1], hex: C[k][2] }; }); }
  var NA = 'Информация уточняется';
  /* mem: [ram,rom,price,oldPrice]; stock rules — см. variants() */
  var P = [
    { id: 'neo5gt', name: 'nubia Neo 5 GT', brand: 'nubia', series: 'Neo', cat: 'phones', tag: 'BORN TO WIN', isNew: 1, game: 1, bee: 1, pop: 10,
      tl: ['Создан для игр', 'Ойынға арналған'],
      desc: ['Активное охлаждение, OLED-экран 144 Гц, батарея 6210 мАч и зарядка 80 Вт.', 'Белсенді салқындату, 144 Гц OLED-экран, 6210 мАч батарея және 80 Вт зарядтау.'],
      colors: cols(['blk', 'slv', 'gld']), mem: [[8, 256, 169990, 189990], [12, 256, 189990, 0]], prio: { c: 'slv', m: '12/256' },
      s: { net: '5G', scr: 6.8, disp: 'OLED', hz: 144, res: '1.5K', bat: 6210, chg: 80, cpu: 'MediaTek D7400 · 2.6 ГГц', cam: '50 Мп + 2 Мп', fr: '16 Мп', prot: 'IP64*' },
      tiles: [['Экран', 'OLED 144 Гц'], ['Батарея', '6210 мАч'], ['Зарядка', '80 Вт'], ['Камера', '50 Мп']],
      th: ['#F4F5F9', '#E3E8EE', '#0B1424', '#7FDDF7', '#0A6F8F'] },
    { id: 'neo5', name: 'nubia Neo 5', brand: 'nubia', series: 'Neo', cat: 'phones', tag: 'BORN TO WIN', isNew: 1, game: 1, bee: 1, pop: 8,
      tl: ['Рождён побеждать', 'Жеңуге туған'], desc: ['Игровой смартфон: батарея 6050 мАч, экран 6.8″ 120 Гц, триггеры 550 Гц.', 'Ойын смартфоны: 6050 мАч батарея, 6.8″ 120 Гц экран, 550 Гц триггерлер.'],
      colors: cols(['blk', 'slv', 'gld']), mem: [[8, 256, 139990, 0]], prio: { c: 'blk', m: '8/256' },
      s: { net: '5G', scr: 6.8, disp: '', hz: 120, bat: 6050, chg: 45, cpu: 'Unisoc T9300 · 2.4 ГГц', cam: '50 Мп + 2 Мп', fr: '16 Мп', prot: 'IP64*' },
      tiles: [['Экран', '120 Гц'], ['Батарея', '6050 мАч'], ['Зарядка', '45 Вт'], ['Камера', '50 Мп']],
      th: ['#F1EAF2', '#CBBFD3', '#1C1433', '#EBCB8E', '#4A2F96'] },
    { id: 'a37e', name: 'nubia A37e', brand: 'nubia', series: 'A Series', cat: 'phones', tag: 'BE YOURSELF', isNew: 1, game: 0, bee: 1, pop: 6,
      tl: ['Будь собой', 'Өзің бол'], desc: ['Батарея 5000 мАч, камера 8 Мп, восьмиядерный процессор 1.6 ГГц.', '5000 мАч батарея, 8 Мп камера, сегіз ядролы 1.6 ГГц процессор.'],
      colors: cols(['gry', 'org', 'blu', 'brd']), mem: [[3, 64, 39990, 0], [3, 128, 44990, 0]], prio: { c: 'gry', m: '3/64' },
      s: { net: '4G', scr: 6.52, disp: 'HD', hz: 0, bat: 5000, chg: 10, cpu: 'Unisoc SC9863A1 · 1.6 ГГц', cam: '8 Мп', fr: '5 Мп', prot: '', ramx: 'до 8 ГБ (3+5)*' },
      tiles: [['Экран', 'HD 6.52″'], ['Батарея', '5000 мАч'], ['Зарядка', '5–10 Вт'], ['Камера', '8 Мп']],
      th: ['#FAFAFA', '#F1E4EE', '#3A4A9E', '#FFD3E0', '#3A4A9E'] },
    { id: 'v70design', name: 'nubia V70 Design', brand: 'nubia', series: 'V Series', cat: 'phones', tag: '', isNew: 0, game: 0, bee: 0, pop: 5,
      tl: ['Стильный и элегантный', 'Сәнді әрі талғампаз'], desc: ['Экран 6.7″ 120 Гц, тройная камера 50 Мп, стекло Sky-Mirror.', '6.7″ 120 Гц экран, 50 Мп үштік камера, Sky-Mirror әйнегі.'],
      colors: cols(['grn', 'org', 'pnk', 'blk']), mem: [[8, 256, 99990, 0], [8, 128, 89990, 0]],
      s: { net: '', scr: 6.7, disp: 'HD+', hz: 120, bat: 5000, chg: 22.5, cpu: '', cam: '50 Мп, тройная', fr: '', prot: '', ramx: 'до 16 ГБ (6+10)*' },
      tiles: [['Экран', '120 Гц'], ['Батарея', '5000 мАч'], ['Зарядка', '22.5 Вт'], ['Камера', '50 Мп']],
      th: ['#FFFFFF', '#FBF3DF', '#0A0A0A', '#F0C96B', '#7A4F00'] },
    { id: 'v70max', name: 'nubia V70 MAX', brand: 'nubia', series: 'V Series', cat: 'phones', tag: '', isNew: 0, game: 0, bee: 0, pop: 5,
      tl: ['Экран 6.9″ и батарея 6000 мАч', '6.9″ экран және 6000 мАч батарея'], desc: ['Экран 6.9″ 120 Гц, батарея 6000 мАч, устойчивость к падению до 1.5 м*.', '6.9″ 120 Гц экран, 6000 мАч батарея, 1.5 м-ге дейін құлауға төзімділік*.'],
      colors: cols(['pnk', 'sbl', 'mnt', 'slv']), mem: [[4, 128, 79990, 0]],
      s: { net: '', scr: 6.9, disp: '', hz: 120, bat: 6000, chg: 22.5, cpu: '', cam: '50 Мп, тройная', fr: '', prot: 'Падение с высоты до 1.5 м*', ramx: 'до 12 ГБ (6+6)*' },
      tiles: [['Экран', '6.9″ 120 Гц'], ['Батарея', '6000 мАч'], ['Зарядка', '22.5 Вт'], ['Камера', '50 Мп']],
      th: ['#FFFFFF', '#E4F6EC', '#07130E', '#8CF0C0', '#0B6B45'] },
    { id: 'focus2', name: 'nubia Focus 2 5G', brand: 'nubia', series: 'Focus', cat: 'phones', tag: '', isNew: 1, game: 0, bee: 0, pop: 7,
      tl: ['Камера 108 Мп с ИИ', 'ЖИ бар 108 Мп камера'], desc: ['Камера 108 Мп с ИИ, экран 6.7″ 120 Гц, корпус толщиной 7.95 мм.', 'ЖИ бар 108 Мп камера, 6.7″ 120 Гц экран, 7.95 мм қалыңдықтағы корпус.'],
      colors: cols(['prl', 'mnt', 'blk']), mem: [[8, 256, 119990, 0]],
      s: { net: '5G', scr: 6.7, disp: '', hz: 120, bat: 5000, chg: 22.5, cpu: '5G SoC · 6 нм', cam: '108 Мп', fr: '', prot: '', ramx: 'до 20 ГБ (8+12)*' },
      tiles: [['Экран', '120 Гц'], ['Батарея', '5000 мАч'], ['Зарядка', '22.5 Вт'], ['Камера', '108 Мп']],
      th: ['#FFFFFF', '#F6EEEE', '#000000', '#FF3B57', '#C8001C'] },
    { id: 'neo3gt', name: 'nubia Neo 3 GT 5G', brand: 'nubia', series: 'Neo', cat: 'phones', tag: '', isNew: 0, game: 1, bee: 0, pop: 7,
      tl: ['Игровой OLED 120 Гц', 'Ойын OLED 120 Гц'], desc: ['Плечевые триггеры, OLED-экран 6.8″ 120 Гц, охлаждение VC 4083 мм²*.', 'Иық триггерлері, 6.8″ 120 Гц OLED-экран, VC 4083 мм² салқындату*.'],
      colors: cols(['blk', 'yel']), mem: [[8, 256, 129990, 0]],
      s: { net: '5G', scr: 6.8, disp: 'OLED', hz: 120, bat: 5000, chg: 33, cpu: 'Unisoc T9100 5G · до 2.7 ГГц', cam: '', fr: '', prot: '', ramx: 'до 24 ГБ (12+12)*', cool: 'VC 4083 мм²*' },
      tiles: [['Экран', '120 Гц OLED'], ['Батарея', '5000 мАч'], ['Зарядка', '33 Вт'], ['Охлаждение', 'VC 4083 мм²*']],
      th: ['#DCE1E4', '#EEF1F6', '#2F3FA8', '#C3D5FF', '#2F3FA8'] },
    { id: 'a76', name: 'ZTE Blade A76', brand: 'ZTE', series: 'Blade', cat: 'phones', tag: '', isNew: 0, game: 0, bee: 0, pop: 4,
      tl: ['Большой экран и 5000 мАч', 'Үлкен экран және 5000 мАч'], desc: ['Экран 6.75″ HD+ 90 Гц, батарея 5000 мАч, зарядка 22.5 Вт.', '6.75″ HD+ 90 Гц экран, 5000 мАч батарея, 22.5 Вт зарядтау.'],
      colors: cols(['blk', 'gry', 'gld']), mem: [[4, 128, 59990, 0]],
      s: { net: '4G', scr: 6.75, disp: 'HD+', hz: 90, bat: 5000, chg: 22.5, cpu: '8 ядер · до 1.8 ГГц', cam: '50 Мп, тройная', fr: '', prot: '' },
      tiles: [['Экран', '6.75″ HD+'], ['Батарея', '5000 мАч'], ['Зарядка', '22.5 Вт'], ['Камера', '50 Мп']],
      th: ['#FFFFFF', '#E6F0F8', '#000000', '#6CC4FF', '#0062B0'] },
    { id: 'a765g', name: 'ZTE Blade A76 5G', brand: 'ZTE', series: 'Blade', cat: 'phones', tag: '', isNew: 1, game: 0, bee: 0, pop: 4,
      tl: ['5G на каждый день', 'Күнделікті 5G'], desc: ['Сеть 5G, экран 6.75″ HD+, батарея 5000 мАч, камера 50 Мп.', '5G желісі, 6.75″ HD+ экран, 5000 мАч батарея, 50 Мп камера.'],
      colors: cols(['sdb', 'gbl']), mem: [[4, 128, 74990, 0]],
      s: { net: '5G', scr: 6.75, disp: 'HD+', hz: 0, bat: 5000, chg: 0, cpu: '', cam: '50 Мп, двойная', fr: '', prot: 'IP54*', ramx: 'до 10 ГБ (6+4)*' },
      tiles: [['Экран', '6.75″ HD+'], ['Батарея', '5000 мАч'], ['Сеть', '5G'], ['Камера', '50 Мп']],
      th: ['#DDE1EA', '#A9D6E1', '#0E3A52', '#A6E6F5', '#0B5A7A'] },
    { id: 'auleti', name: 'Kcell activ Auleti', brand: 'Kcell activ', series: 'Partner router', cat: 'routers', tag: '', isNew: 1, game: 0, bee: 0, pop: 2, soon: 1,
      tl: ['Домашний Wi-Fi нового уровня', 'Үйге арналған жаңа деңгейдегі Wi-Fi'], desc: ['Партнёрский роутер Kcell activ: стабильное подключение, простой запуск, стильный дизайн. Характеристики и цена уточняются.', 'Kcell activ серіктестік роутері: тұрақты қосылу, қарапайым іске қосу, стильді дизайн. Сипаттамалары мен бағасы нақтылануда.'],
      colors: [{ id: 'white', ru: 'Белый', kz: 'Ақ', hex: '#F2F3F6' }], mem: [], prio: { c: 0, m: 0 }, s: {}, tiles: [], th: ['#F5F0FA', '#E8DDF3', '#3A1A5C', '#fff', '#8A1F8F'], status: 'published', demo: true, kz: {}, video: '', beeUrl: '', seo: { title: 'Kcell activ Auleti — роутер', desc: 'Партнёрский роутер Kcell activ Auleti.' }, sku: 'KCA-AULETI' },
    { id: 'g5tspro', name: 'ZTE G5TS Pro', brand: 'ZTE', series: 'Connectivity', cat: 'routers', tag: '', isNew: 0, game: 0, bee: 0, pop: 1, soon: 1, noimg: 1,
      tl: ['5G-роутер', '5G роутер'], desc: ['5G-роутер для дома и офиса. Характеристики и цена уточняются.', 'Үй мен офиске арналған 5G роутер. Сипаттамалары мен бағасы нақтылануда.'],
      colors: [], mem: [], s: { net: '5G' }, tiles: [], th: ['#F4F6F9', '#E6EBF2', '#0A1B33', '#8FC2FF', '#0B5ED7'] }
  ];
  P.forEach(function (p) {
    p.status = 'published'; p.demo = true; p.kz = {}; p.video = ''; p.beeUrl = ''; p.seo = { title: p.name + ' — ZTE | nubia Казахстан', desc: p.desc[0] };
    p.sku = 'ZN-' + p.id.toUpperCase();
  });
  var CATS = [
    { id: 'phones', ru: 'Смартфоны', kz: 'Смартфондар', ico: 'phone', visible: 1 },
    { id: 'routers', ru: 'Роутеры', kz: 'Роутерлер', ico: 'router', visible: 1 },
    { id: 'accessories', ru: 'Аксессуары', kz: 'Аксессуарлар', ico: 'acc', visible: 1 }
  ];
  var BANNERS = [
    { id: 'b1', img: 'assets/img/kv-neo5gt.webp', imgM: '', title: 'nubia Neo 5 GT', desc: 'Born to Win. Игровой смартфон нового поколения.', link: 'product.html?id=neo5gt', btn: 'Подробнее', btn2: 'Купить на сайте', link2: 'product.html?id=neo5gt', bee: 1, order: 1, active: 1, from: '', to: '' },
    { id: 'b2', img: 'assets/img/kv-v70design.webp', imgM: '', title: 'nubia V70 Design', desc: 'Sleek and Stylish.', link: 'product.html?id=v70design', btn: 'Подробнее', btn2: 'Купить на сайте', link2: 'product.html?id=v70design', bee: 0, order: 2, active: 1, from: '', to: '' },
    { id: 'b3', img: 'assets/img/kv-a76.webp', imgM: '', title: 'ZTE Blade A76', desc: 'Большой экран, камера 50 Мп, батарея 5000 мАч.', link: 'product.html?id=a76', btn: 'Подробнее', btn2: 'Купить на сайте', link2: 'product.html?id=a76', bee: 0, order: 3, active: 1, from: '', to: '' },
    { id: 'b4', img: 'assets/img/kv-a37e.webp', imgM: '', title: 'nubia A37e', desc: 'Be yourself. Четыре цвета, батарея 5000 мАч.', link: 'product.html?id=a37e', btn: 'Подробнее', btn2: 'Купить на сайте', link2: 'product.html?id=a37e', bee: 1, order: 4, active: 1, from: '', to: '' },
    { id: 'b5', img: 'assets/img/kv-neo3gt.webp', imgM: '', title: 'nubia Neo 3 GT 5G', desc: 'Born to Win. 5000 мАч, OLED 120 Гц.', link: 'product.html?id=neo3gt', btn: 'Подробнее', btn2: 'Купить на сайте', link2: 'product.html?id=neo3gt', bee: 0, order: 5, active: 1, from: '', to: '' }
  ];
  var PROMOS = [
    { id: 'beeline', title: '0 ₸ за nubia A37e при подключении Starlink Семья x6', cat: 'partner', desc: 'Beeline Janymda × ZTE: nubia A37e при подключении Starlink Семья x6. Детали и сроки уточняются у партнёра.', terms: 'Условия не опубликованы: ожидается подтверждение от Beeline.', prods: ['a37e'], from: '', to: '', status: 'published', img: 'assets/img/kv-beeline-a37e.webp' },
    { id: 'newyear', title: 'Сезонная кампания (шаблон)', cat: 'seasonal', desc: 'Шаблон сезонной кампании. Подарки, цены и сроки будут добавлены после согласования.', terms: 'Условия уточняются.', prods: [], from: '', to: '', status: 'published', img: '' },
    { id: 'brand', title: 'Born to Win — кампания бренда (шаблон)', cat: 'launch', desc: 'Информационная кампания бренда nubia. Материалы готовятся.', terms: 'Условия уточняются.', prods: ['neo5gt', 'neo3gt'], from: '', to: '', status: 'published', img: '' },
    { id: 'launch', title: 'Запуск nubia Neo 5 (шаблон)', cat: 'launch', desc: 'Страница запуска новой серии. Содержание готовится.', terms: 'Условия уточняются.', prods: ['neo5gt', 'neo5'], from: '', to: '', status: 'published', img: 'assets/img/kv-neo5gt.webp' },
    { id: 'kcell', title: 'Роутер Kcell activ Auleti', cat: 'partner', desc: 'Домашний Wi-Fi нового уровня: стабильное подключение, простой запуск, стильный дизайн. Информационная страница, оформление покупки не подключено.', terms: 'Условия и цена уточняются у партнёра.', prods: ['auleti'], from: '', to: '', status: 'published', img: 'assets/img/kv-kcell-auleti.webp' },
    { id: 'bundle', title: 'Комплекты устройств (шаблон)', cat: 'bundle', desc: 'Смартфон + аксессуар. Состав комплектов появится после согласования.', terms: 'Условия уточняются.', prods: [], from: '', to: '', status: 'draft', img: '' }
  ];
  var NEWS = [
    ['atp', 'ATP Almaty Open', 'event'], ['digital', 'Digital Bridge', 'event'], ['openday', 'ZTE Open Day', 'event'], ['launch', 'Запуск смартфонов', 'launch'],
    ['blog', 'Сотрудничество с блогерами', 'company'], ['beeline', 'Совместные проекты с Beeline', 'partner'], ['kcell', 'Совместные проекты с Kcell / activ', 'partner'],
    ['training', 'Обучение сотрудников партнёров', 'company'], ['sponsor', 'Спонсорские проекты', 'sponsor'], ['local', 'Локальные мероприятия', 'event']
  ].map(function (n) {
    return { id: n[0], title: n[1], cat: n[2], date: '', img: '', text: 'Материал готовится. Фотографии, дата и текст будут добавлены после получения корпоративных материалов от ZTE Kazakhstan.', status: 'published' };
  });
  var PARTNERS = [
    { id: 'beeline', name: 'Beeline', color: '#FFD100', text: '#000000', on: 1, desc: 'Первый коммерческий партнёр: смартфоны ZTE | nubia с тарифами Beeline.', links: {} },
    { id: 'kcell', name: 'Kcell / activ', color: '#5B1B7B', text: '#FFFFFF', on: 1, desc: 'Информационное партнёрство: роутеры и домашний интернет. Кнопки покупки не подключены.', links: {} }
  ];
  var FAQ = [
    { id: 'f1', g: 'phones', q: 'Как перенести данные на новый смартфон?', a: 'Используйте встроенную функцию переноса данных при первой настройке. Точные шаги зависят от модели — демонстрационный текст, ожидает проверки.' },
    { id: 'f2', g: 'phones', q: 'Смартфон медленно заряжается — что делать?', a: 'Проверьте кабель и адаптер из комплекта, очистите разъём. Если проблема остаётся — обратитесь в сервисный центр. Демонстрационный текст.' },
    { id: 'f3', g: 'phones', q: 'Как обновить программное обеспечение?', a: 'Откройте Настройки → О телефоне → Обновление ПО. Пункты меню зависят от версии системы. Демонстрационный текст.' },
    { id: 'f4', g: 'phones', q: 'Как включить игровой режим?', a: 'Для серии nubia Neo игровые режимы доступны в игровом пространстве. Подробные инструкции будут добавлены.' },
    { id: 'f5', g: 'routers', q: 'Как выполнить первоначальную настройку роутера?', a: 'Подключите питание, вставьте SIM-карту, подключитесь к сети Wi-Fi, указанной на корпусе. Демонстрационный текст.' },
    { id: 'f6', g: 'routers', q: 'Как изменить пароль Wi-Fi?', a: 'Откройте страницу управления роутера, раздел Wi-Fi. Адрес и шаги уточняются для конкретной модели.' },
    { id: 'f7', g: 'routers', q: 'Как сбросить настройки?', a: 'Нажмите и удерживайте кнопку Reset на корпусе. Время удержания уточняется по инструкции модели.' },
    { id: 'f8', g: 'routers', q: 'Где лучше разместить роутер?', a: 'Ближе к центру помещения, на возвышении, вдали от металлических поверхностей и микроволновых печей.' },
    { id: 'f9', g: 'general', q: 'Как действует гарантия?', a: 'Условия гарантии будут опубликованы после согласования с ZTE Kazakhstan.' }
  ];
  var SETTINGS = { siteName: 'ZTE | nubia Казахстан', primary: '#E60020', currency: '₸', langs: 'ru,kz', maintenance: 0, demo: 1,
    contacts: { phone: 'Уточняется', email: 'Уточняется', address: 'Уточняется' }, shipping: 2000, freeFrom: 150000 };
  var CODES = [
    { code: 'DEMO10', type: 'pct', val: 10, on: 1, uses: 0, note: 'Демо: −10%' },
    { code: 'DEMO5000', type: 'fix', val: 5000, on: 1, uses: 0, note: 'Демо: −5 000 ₸' },
    { code: 'GAME5', type: 'pct', val: 5, on: 1, uses: 0, note: 'Демо: −5%' }
  ];
  return { products: P, cats: CATS, banners: BANNERS, promos: PROMOS, news: NEWS, partners: PARTNERS, faq: FAQ, settings: SETTINGS, codes: CODES, NA: NA };
})();
