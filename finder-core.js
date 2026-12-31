/* ZTE | nubia Smart Product Finder — ядро (загружается на всех страницах):
   конфигурация, тексты на 4 языках, иконки, события аналитики, баннеры. Без внешних сервисов. */
(function () {
  'use strict';
  var ZN = window.ZN, db = ZN.db;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var LI = { ru: 0, kz: 1, en: 2, cn: 3 };
  function L(a) { if (!a) return ''; if (typeof a === 'string') return a; var i = LI[ZN.lang()]; return a[i] || a[0] || ''; }
  function fmt(s, v) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : ''; }); }

  /* ---------- иконки (линейные, 24×24) ---------- */
  var IC = {
    game: '<path d="M6 8h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5.2 2L15 14H9l-1.8 2A3 3 0 0 1 2 14v-2a4 4 0 0 1 4-4z"/><path d="M7 10.5v3M5.5 12h3"/><circle cx="16" cy="11" r=".7"/><circle cx="18" cy="13" r=".7"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
    social: '<path d="M4 5h16v11H9l-5 4z"/><path d="M10 8.5l5 2.5-5 2.5z"/>',
    work: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',
    daily: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    perf: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M7 12h6"/>',
    charge: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M11 9l-2 3h4l-2 3"/>',
    screen: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 19h4M9 7l6 0M9 10h6"/>',
    design: '<path d="M12 3l2.5 5.5L20 9.3l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.8z"/>',
    price: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
    net: '<path d="M4.5 10a11 11 0 0 1 15 0M8 13.5a6 6 0 0 1 8 0"/><circle cx="12" cy="17.5" r="1.2"/>',
    memory: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6M12 17h.01"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    spark: '<path d="M11 2l1.9 5.6L18.5 9.5l-5.6 1.9L11 17l-1.9-5.6L3.5 9.5l5.6-1.9z"/><path d="M19 15l.8 2.2 2.2.8-2.2.8L19 21l-.8-2.2-2.2-.8 2.2-.8z"/>',
    wallet: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l2-3h12M16 13.5h2"/>',
    star: '<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3 1.3-6.2L3 9.5l6.3-.7z"/>',
    compare: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>'
  };
  var ICON_NAMES = Object.keys(IC).filter(function (k) { return k !== 'compare' && k !== 'heart'; });
  function icon(n, s) { return '<svg class="fi" width="' + (s || 28) + '" height="' + (s || 28) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || IC.help) + '</svg>'; }

  /* ---------- тексты интерфейса (RU / KZ / EN / CN) ---------- */
  var UI = {
    q_of: ['Вопрос {n} из {m}', 'Сұрақ {n} / {m}', 'Question {n} of {m}', '问题 {n} / {m}'],
    next: ['Далее', 'Әрі қарай', 'Next', '下一步'],
    back: ['Назад', 'Артқа', 'Back', '返回'],
    skip: ['Пропустить', 'Өткізіп жіберу', 'Skip', '跳过'],
    restart: ['Начать заново', 'Қайта бастау', 'Start over', '重新开始'],
    cont: ['Продолжить', 'Жалғастыру', 'Continue', '继续'],
    mins: ['5 вопросов · около минуты', '5 сұрақ · шамамен бір минут', '5 questions · about a minute', '5个问题 · 约1分钟'],
    pickMax: ['Выбери до {n}', '{n} дейін таңда', 'Choose up to {n}', '最多选择 {n} 项'],
    picked: ['Выбрано: {n} из {m}', 'Таңдалды: {n} / {m}', 'Selected: {n} of {m}', '已选：{n} / {m}'],
    custom: ['Свой максимум, ₸', 'Өз шегің, ₸', 'Your own maximum, ₸', '自定义上限，₸'],
    customPh: ['например, 160000', 'мысалы, 160000', 'e.g. 160000', '例如 160000'],
    customErr: ['Введите сумму от 10 000 до 2 000 000 ₸', '10 000 – 2 000 000 ₸ аралығындағы соманы енгізіңіз', 'Enter an amount from 10,000 to 2,000,000 ₸', '请输入 10 000 至 2 000 000 ₸ 之间的金额'],
    models: ['моделей: {n}', 'модель: {n}', 'models: {n}', '{n} 款'],
    noModels: ['пока нет моделей', 'әзірге модель жоқ', 'no models yet', '暂无机型'],
    hintTitle: ['4G и 5G — в чём разница', '4G және 5G — айырмашылығы', '4G vs 5G — what is the difference', '4G 与 5G 有何区别'],
    hintBody: ['5G даёт более высокую скорость и меньшую задержку, но работает только там, где есть покрытие оператора. 4G доступен почти везде и подходит для звонков, соцсетей и видео. Если не уверен — выбирай «Желательно»: тогда 5G-модели получат приоритет, но остальные не исключаются.', '5G жылдамдығы жоғары, кідірісі аз, бірақ оператор қамтуы бар жерде ғана жұмыс істейді. 4G барлық жерде дерлік қолжетімді, қоңырау, әлеуметтік желі және бейне үшін жеткілікті. Күмәнің болса — «Қалауымша» таңда: 5G модельдері басымдық алады, қалғандары алынып тасталмайды.', '5G offers higher speed and lower latency but only works where your operator has coverage. 4G is available almost everywhere and is fine for calls, social media and video. If unsure, choose “Preferably”: 5G models get priority but the others are not excluded.', '5G 速度更快、延迟更低，但仅在运营商覆盖的区域可用。4G 几乎随处可用，足以应对通话、社交和视频。如果不确定，请选择“最好有”：5G 机型优先，其他机型不会被排除。'],
    proc: ['Подбираем модели под твои потребности…', 'Қажеттілігіңе сай модельдерді іріктеудеміз…', 'Finding models that match your needs…', '正在为你匹配合适的机型…'],
    best: ['Твой лучший выбор', 'Сенің үздік таңдауың', 'Your best choice', '为你推荐的最佳选择'],
    other: ['Ещё подходящие модели', 'Тағы сәйкес модельдер', 'More matching models', '其他适合的机型'],
    cheaper: ['Более доступная альтернатива', 'Қолжетімдірек балама', 'More affordable alternative', '更实惠的选择'],
    batt: ['Больше автономности', 'Көбірек автономдылық', 'Longer battery life', '续航更长'],
    photo: ['Для мобильной фотографии', 'Мобильді фотосурет үшін', 'For mobile photography', '适合手机摄影'],
    why: ['Почему эта модель', 'Неге бұл модель', 'Why this model', '推荐理由'],
    lead: ['Эта модель подходит тебе благодаря: ', 'Бұл модель саған мына себептерден сай келеді: ', 'This model suits you thanks to: ', '这款手机适合你，因为：'],
    buy: ['Купить на сайте', 'Сайттан сатып алу', 'Buy on site', '在线购买'],
    bee: ['Оформить в Beeline', 'Beeline-да рәсімдеу', 'Order with Beeline', '通过 Beeline 办理'],
    details: ['Подробнее о модели', 'Модель туралы толығырақ', 'Model details', '查看详情'],
    cmp: ['Сравнить', 'Салыстыру', 'Compare', '对比'],
    wish: ['В избранное', 'Таңдаулыға', 'Favourite', '收藏'],
    cmpAll: ['Сравнить рекомендации', 'Ұсыныстарды салыстыру', 'Compare recommendations', '对比推荐机型'],
    change: ['Изменить ответы', 'Жауаптарды өзгерту', 'Change answers', '修改答案'],
    again: ['Пройти заново', 'Қайта өту', 'Take the quiz again', '重新测试'],
    toCat: ['Вернуться в каталог', 'Каталогқа оралу', 'Back to catalogue', '返回目录'],
    share: ['Поделиться результатом', 'Нәтижемен бөлісу', 'Share result', '分享结果'],
    shared: ['Ссылка скопирована', 'Сілтеме көшірілді', 'Link copied', '链接已复制'],
    cfgL: ['Конфигурация', 'Конфигурация', 'Configuration', '配置'],
    colorL: ['Цвет', 'Түсі', 'Colour', '颜色'],
    inStock: ['В наличии', 'Қолда бар', 'In stock', '有货'],
    demo: ['демо', 'демо', 'demo', '演示'],
    gb: ['ГБ', 'ГБ', 'GB', 'GB'], hz: ['Гц', 'Гц', 'Hz', 'Hz'], mah: ['мАч', 'мАч', 'mAh', 'mAh'], w: ['Вт', 'Вт', 'W', 'W'], mp: ['Мп', 'Мп', 'MP', 'MP'],
    note: ['Фото иллюстративное: цвет может отличаться', 'Фото суреттік: түсі өзгеше болуы мүмкін', 'Illustrative photo: colour may differ', '图片仅供参考：颜色可能有所不同'],
    off: ['Инструмент временно недоступен', 'Құрал уақытша қолжетімсіз', 'The tool is temporarily unavailable', '该工具暂时不可用'],
    soonTool: ['Этот помощник скоро появится', 'Бұл көмекші жақында қолжетімді болады', 'This assistant is coming soon', '该助手即将上线'],
    noHint: ['Не соответствует: ', 'Сәйкес емес: ', 'Does not match: ', '不符合：'],
    noOpts: ['Что можно изменить', 'Нені өзгертуге болады', 'What you can change', '可以调整的内容'],
    chBud: ['Изменить бюджет', 'Бюджетті өзгерту', 'Change budget', '修改预算'],
    chMem: ['Изменить объём памяти', 'Жад көлемін өзгерту', 'Change memory', '修改存储容量'],
    chPri: ['Изменить приоритеты', 'Басымдықтарды өзгерту', 'Change priorities', '修改优先项'],
    try4g: ['Рассмотреть 4G-модели', '4G модельдерін қарастыру', 'Consider 4G models', '考虑 4G 机型'],
    nearest: ['Ближайшие альтернативы (не соответствуют всем требованиям)', 'Ең жақын баламалар (барлық талаптарға сәйкес емес)', 'Closest alternatives (do not meet all requirements)', '最接近的备选（未满足全部要求）'],
    rBud: ['цена {p} выше бюджета {b}', 'бағасы {p} бюджеттен {b} жоғары', 'price {p} is above your budget of {b}', '价格 {p} 高于预算 {b}'],
    rMem: ['нет конфигурации с памятью от {m} ГБ', '{m} ГБ-тан бастап жады бар конфигурация жоқ', 'no configuration with {m} GB or more', '没有 {m} GB 及以上的配置'],
    r5g: ['нет подтверждённой поддержки 5G', '5G қолдауы расталмаған', '5G support is not confirmed', '未确认支持 5G'],
    prevL: ['Предыдущий вопрос', 'Алдыңғы сұрақ', 'Previous question', '上一题'],
    kicker: ['Smartphone Finder', 'Smartphone Finder', 'Smartphone Finder', 'Smartphone Finder'],
    bTitleL: ['Подбор за 1 минуту', '1 минутта таңдау', 'Find yours in a minute', '1分钟找到适合你的手机']
  };
  /* фразы-причины для пояснений */
  var RS = {
    game: ['игровой смартфон', 'ойын смартфоны', 'a gaming smartphone', '游戏手机'],
    trig: ['игровые триггеры', 'ойын триггерлері', 'gaming triggers', '游戏肩键'],
    cool: ['система охлаждения', 'салқындату жүйесі', 'a cooling system', '散热系统'],
    hz: ['экран {v} Гц', '{v} Гц экран', '{v} Hz display', '{v} Hz 屏幕'],
    scr: ['экран {v}″', '{v}″ экран', '{v}″ display', '{v}″ 屏幕'],
    disp: ['{v}-экран', '{v}-экран', '{v} display', '{v} 屏幕'],
    bat: ['батарея {v} мАч', '{v} мАч батарея', '{v} mAh battery', '{v} mAh 电池'],
    chg: ['зарядка {v} Вт', '{v} Вт зарядтау', '{v} W charging', '{v}W 快充'],
    cam: ['основная камера {v}', 'негізгі камера {v}', 'main camera {v}', '主摄 {v}'],
    ram: ['{v} ГБ оперативной памяти', '{v} ГБ жедел жады', '{v} GB RAM', '{v} GB 运行内存'],
    rom: ['{v} ГБ встроенной памяти', '{v} ГБ ішкі жад', '{v} GB storage', '{v} GB 存储'],
    g5: ['поддержка 5G', '5G қолдауы', '5G support', '支持 5G'],
    bud: ['цена {p} укладывается в бюджет', 'бағасы {p} бюджетке сыяды', 'the price of {p} fits your budget', '价格 {p} 在预算范围内'],
    bud2: ['цена {p}', 'бағасы {p}', 'priced at {p}', '价格 {p}'],
    col: ['доступно цветов: {v}', 'түстер саны: {v}', '{v} colours available', '可选颜色：{v}'],
    val: ['хорошее сочетание цены и характеристик', 'баға мен сипаттамалардың жақсы үйлесімі', 'a good balance of price and specs', '性价比良好'],
    nw: ['новинка линейки', 'желінің жаңалығы', 'a new release', '系列新品'],
    cfg: ['конфигурация {v} ГБ', '{v} ГБ конфигурациясы', '{v} GB configuration', '{v} GB 配置'],
    ser: ['серия {v}', '{v} сериясы', '{v} series', '{v} 系列']
  };

  /* ---------- конфигурация по умолчанию ---------- */
  function Q(id, type, ru, kz, en, cn, extra) { var q = { id: id, type: type, on: true, q: [ru, kz, en, cn], opts: [] }; for (var k in extra) q[k] = extra[k]; return q; }
  function O(k, ico, ru, kz, en, cn) { return { k: k, ico: ico, on: true, l: [ru, kz, en, cn] }; }
  function defaults() {
    return {
      on: true,
      tool: ['ZTE | nubia Smart Product Finder', 'ZTE | nubia Smart Product Finder', 'ZTE | nubia Smart Product Finder', 'ZTE | nubia Smart Product Finder'],
      h1: ['Твой смартфон. Твои правила.', 'Сенің смартфонын. Сенің ережелерің.', 'Your Phone. Your Rules.', '你的手机，你做主。'],
      sub: ['Ответь на 5 простых вопросов, и мы подберём смартфон, который подходит именно тебе', 'Бес қарапайым сұраққа жауап бер — біз саған дәл сәйкес келетін смартфонды таңдап береміз', 'Answer 5 simple questions to find the smartphone that fits your lifestyle', '回答5个简单问题，我们为你找到最适合你生活方式的智能手机'],
      btn: ['Подобрать смартфон', 'Смартфон таңдау', 'Find My Smartphone', '为我选手机'],
      catText: ['Не знаешь, какой смартфон выбрать? Поможем найти подходящую модель', 'Қай смартфонды таңдарыңды білмейсің бе? Сәйкес модельді табуға көмектесеміз', 'Not sure which smartphone to choose? We will help you find the right model', '不知道选哪款手机？我们帮你找到合适的型号'],
      resT: ['Мы нашли смартфоны, которые подходят именно тебе', 'Біз саған дәл сәйкес келетін смартфондарды таптық', 'We found the smartphones that fit you best', '我们为你找到了最适合的手机'],
      resS: ['Рекомендации подобраны на основании твоих ответов и доступных конфигураций', 'Ұсыныстар жауаптарыңа және қолда бар конфигурацияларға негізделген', 'Recommendations are based on your answers and the configurations available', '推荐基于你的回答和当前可购买的配置'],
      noT: ['Пока мы не нашли смартфон, который соответствует всем твоим требованиям', 'Әзірге барлық талаптарыңа сәйкес келетін смартфон таппадық', 'We have not yet found a smartphone that meets all your requirements', '暂时没有找到满足你全部要求的手机'],
      weights: { purpose: 40, prio: 35, value: 15, extra: 10 },
      budgets: [50000, 80000, 120000, 150000, 200000],
      rules: { boostNew: 1, boostBee: 0, seriesAff: { Neo: ['game'], Focus: ['photo'], 'V Series': ['design', 'social'], Blade: ['daily'], 'A Series': ['daily'] } },
      types: { phones: true, routers: false, accessories: false, bundles: false },
      questions: [
        Q('purpose', 'single', 'Для чего ты чаще всего используешь смартфон?', 'Смартфонды көбіне не үшін қолданасың?', 'What do you use your smartphone for most?', '你最常用手机做什么？', {
          req: true, opts: [
            O('game', 'game', 'Мобильные игры', 'Мобильді ойындар', 'Mobile games', '手机游戏'),
            O('photo', 'camera', 'Фото и видео', 'Фото және бейне', 'Photo and video', '拍照和视频'),
            O('social', 'social', 'Социальные сети и контент', 'Әлеуметтік желі және контент', 'Social media and content', '社交媒体与内容'),
            O('work', 'work', 'Работа и учёба', 'Жұмыс және оқу', 'Work and study', '工作与学习'),
            O('daily', 'daily', 'Повседневное использование', 'Күнделікті қолдану', 'Everyday use', '日常使用')]
        }),
        Q('prio', 'multi', 'Что для тебя самое важное в смартфоне?', 'Смартфонда сен үшін ең маңыздысы не?', 'What matters most to you in a smartphone?', '你最看重手机的什么？', {
          max: 2, req: false, opts: [
            O('perf', 'perf', 'Максимальная производительность', 'Максималды өнімділік', 'Maximum performance', '极致性能'),
            O('battery', 'battery', 'Долгая работа без зарядки', 'Зарядсыз ұзақ жұмыс', 'Long battery life', '超长续航'),
            O('camera', 'camera', 'Качественная камера', 'Сапалы камера', 'Great camera', '出色相机'),
            O('charge', 'charge', 'Быстрая зарядка', 'Жылдам зарядтау', 'Fast charging', '快速充电'),
            O('screen', 'screen', 'Большой и яркий экран', 'Үлкен әрі жарық экран', 'Large, bright display', '大屏高亮'),
            O('design', 'design', 'Стильный дизайн', 'Сәнді дизайн', 'Stylish design', '时尚设计'),
            O('value', 'price', 'Оптимальное соотношение цены и характеристик', 'Баға мен сипаттамалардың оңтайлы қатынасы', 'Best value for money', '最佳性价比')]
        }),
        Q('budget', 'single', 'На какой бюджет ты рассчитываешь?', 'Қандай бюджетке есептейсің?', 'What is your budget?', '你的预算是多少？', { req: true, opts: [] }),
        Q('net', 'single', 'Нужна ли тебе поддержка 5G?', '5G қолдауы қажет пе?', 'Do you need 5G support?', '你需要支持 5G 吗？', {
          req: false, opts: [
            O('must', 'net', 'Да, обязательно', 'Иә, міндетті', 'Yes, definitely', '是，必须'),
            O('prefer', 'net', 'Желательно', 'Қалауымша', 'Preferably', '最好有'),
            O('any', 'net', 'Не принципиально', 'Маңызды емес', 'Not important', '无所谓'),
            O('unknown', 'help', 'Не знаю, в чём разница', 'Айырмашылығын білмеймін', 'I do not know the difference', '不清楚有什么区别')]
        }),
        Q('mem', 'single', 'Сколько памяти тебе необходимо?', 'Саған қанша жад қажет?', 'How much storage do you need?', '你需要多大存储？', {
          req: false, opts: [
            O('64', 'memory', '64 ГБ — базовые задачи', '64 ГБ — негізгі міндеттер', '64 GB — basic tasks', '64 GB — 基础使用'),
            O('128', 'memory', '128 ГБ — повседневное использование', '128 ГБ — күнделікті қолдану', '128 GB — everyday use', '128 GB — 日常使用'),
            O('256', 'memory', '256 ГБ — игры, фотографии и видео', '256 ГБ — ойындар, фото және бейне', '256 GB — games, photos and video', '256 GB — 游戏、照片和视频'),
            O('512', 'memory', '512 ГБ и больше', '512 ГБ және одан көп', '512 GB or more', '512 GB 及以上'),
            O('unknown', 'help', 'Не знаю, помогите выбрать', 'Білмеймін, таңдауға көмектесіңіз', 'Not sure — help me choose', '不确定，请帮我选')]
        })
      ]
    };
  }
  var DEF = defaults();

  function cfg() {
    var s = db.get('finderCfg', null), d = defaults();
    if (!s) return d;
    ['on', 'tool', 'h1', 'sub', 'btn', 'catText', 'resT', 'resS', 'noT', 'weights', 'budgets', 'types'].forEach(function (k) { if (s[k] != null) d[k] = s[k]; });
    if (s.rules) { d.rules.boostNew = s.rules.boostNew; d.rules.boostBee = s.rules.boostBee; if (s.rules.seriesAff) d.rules.seriesAff = s.rules.seriesAff; }
    if (s.questions && s.questions.length) d.questions = s.questions;
    return d;
  }
  function saveCfg(c) { db.set('finderCfg', c); }
  function enabled(type) { var c = cfg(); return !!c.on && (!type || c.types[type] !== false); }

  /* ---------- прохождение теста (сохраняется в браузере, без персональных данных) ---------- */
  function newId() { return 'fr' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function rk() { return ZN.finder && ZN.finder.preview ? 'finderRunP' : 'finderRun'; }
  function run() { var r = db.get(rk(), null); if (!r || !r.id) r = { id: newId(), a: {}, step: 0, started: 0, done: 0, ctr: 0 }; return r; }
  function saveRun(r) { db.set(rk(), r); }
  function ev(type, data) {
    if (ZN.finder.preview) return;
    var r = run(), d = { fr: r.id, ft: 'phones' }; if (data) for (var k in data) d[k] = data[k];
    ZN.track(type, d);
  }

  /* ---------- баннер на главной и карточка в каталоге ---------- */
  function url(extra) { return 'finder.html?type=phones' + (extra || ''); }
  function banner() {
    if (!enabled('phones')) return '';
    var c = cfg(), ps = ['neo5gt', 'focus2', 'v70design'].map(ZN.product).filter(function (p) { return p && p.status === 'published'; });
    var im = ps.map(function (p, i) { return '<img class="fb-p fb-p' + i + '" src="assets/img/p-' + p.id + '.webp" alt="' + esc(p.name) + '" loading="lazy">'; }).join('');
    return '<section class="fbn" aria-label="' + esc(L(c.tool)) + '"><div class="wrap fbn-in"><div class="fbn-t"><span class="fbn-k">' + icon('spark', 18) + ' ' + esc(L(c.tool)) + '</span><h2>' + esc(L(c.h1)) + '</h2><p>' + esc(L(c.sub)) + '</p><a class="btn btn-r" href="' + url('&src=home') + '">' + esc(L(c.btn)) + '</a></div><div class="fbn-i" aria-hidden="true">' + im + '</div></div></section>';
  }
  function catCard(where) {
    if (!enabled('phones')) return '';
    var c = cfg();
    return '<div class="fcc"><span class="fcc-i">' + icon('spark', 26) + '</span><div class="fcc-t"><b>' + esc(L(c.catText)) + '</b></div><a class="btn btn-k" href="' + url('&src=' + (where || 'catalog')) + '">' + esc(L(c.btn)) + '</a></div>';
  }

  /* ---------- привязка заказа к тесту (для воронки) ---------- */
  function onOrder(lines) {
    var map = db.get('finderSkus', {}), done = {};
    lines.forEach(function (l) { var fr = map[l.v.sku]; if (fr && !done[fr + l.v.sku]) { done[fr + l.v.sku] = 1; ZN.track('finder_order', { fr: fr, ft: 'phones', pid: l.p.id, sku: l.v.sku }); } });
  }
  function markSku(sku) { var m = db.get('finderSkus', {}); m[sku] = run().id; db.set('finderSkus', m); }

  ZN.finder = {
    DEF: DEF, UI: UI, RS: RS, IC: IC, ICON_NAMES: ICON_NAMES, preview: false,
    cfg: cfg, saveCfg: saveCfg, resetCfg: function () { db.set('finderCfg', null); }, enabled: enabled,
    L: L, U: function (k, v) { return fmt(L(UI[k]), v); }, R: function (k, v) { return fmt(L(RS[k]), v); }, fmt: fmt, esc: esc, icon: icon,
    run: run, saveRun: saveRun, newId: newId, ev: ev, url: url, banner: banner, catCard: catCard, onOrder: onOrder, markSku: markSku
  };
})();
