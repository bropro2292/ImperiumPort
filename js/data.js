// ============================================================
// DATA FILE — Вся игровая информация
// ============================================================

// Товары для грузовых накладных
const CARGO_TYPES = [
    { id: 'grain', name: 'Пшеница', category: 'food', legal: true, weight_per_unit: 50 },
    { id: 'textile', name: 'Ткани', category: 'textile', legal: true, weight_per_unit: 10 },
    { id: 'timber', name: 'Древесина', category: 'materials', legal: true, weight_per_unit: 200 },
    { id: 'iron', name: 'Железная руда', category: 'materials', legal: true, weight_per_unit: 300 },
    { id: 'wine', name: 'Вино', category: 'luxury', legal: true, weight_per_unit: 5 },
    { id: 'spice', name: 'Специи', category: 'luxury', legal: true, weight_per_unit: 2 },
    { id: 'tea', name: 'Чай', category: 'food', legal: true, weight_per_unit: 3 },
    { id: 'coal', name: 'Уголь', category: 'materials', legal: true, weight_per_unit: 400 },
    { id: 'weapons', name: 'Оружие', category: 'contraband', legal: false, weight_per_unit: 15 },
    { id: 'opium', name: 'Опиум', category: 'contraband', legal: false, weight_per_unit: 1 },
    { id: 'revolt_pamphlets', name: 'Революционные листовки', category: 'contraband', legal: false, weight_per_unit: 0.5 },
    { id: 'gold', name: 'Золото (незадекларированное)', category: 'contraband', legal: false, weight_per_unit: 0.1 },
    { id: 'medicine', name: 'Медикаменты', category: 'medical', legal: true, weight_per_unit: 2 },
    { id: 'salt', name: 'Соль', category: 'food', legal: true, weight_per_unit: 25 },
    { id: 'silk', name: 'Шёлк', category: 'luxury', legal: true, weight_per_unit: 1 },
    { id: 'gunpowder', name: 'Порох', category: 'contraband', legal: false, weight_per_unit: 10 },
];

// Запрещённые товары (меняется динамически, здесь базовый список)
const BANNED_GOODS_BASE = ['weapons', 'opium', 'revolt_pamphlets', 'gunpowder'];

// Страны
const COUNTRIES = [
    { id: 'empire', name: 'Империя', adjective: 'Имперский' },
    { id: 'northland', name: 'Северное Королевство', adjective: 'Нордландский' },
    { id: 'south_isles', name: 'Южные Острова', adjective: 'Островной' },
    { id: 'eastern_dominion', name: 'Восточный Доминион', adjective: 'Доминионский' },
    { id: 'western_republic', name: 'Западная Республика', adjective: 'Республиканский' },
];

// Порты
const PORTS = [
    { id: 'capital', name: 'Имперская Гавань', country: 'empire' },
    { id: 'northport', name: 'Белый Порт', country: 'northland' },
    { id: 'southport', name: 'Золотой Берег', country: 'south_isles' },
    { id: 'eastport', name: 'Восточный Причал', country: 'eastern_dominion' },
    { id: 'westport', name: 'Западный Бастион', country: 'western_republic' },
];

// Имена кораблей
const SHIP_NAMES = [
    'Морской Орёл', 'Королева Анна', 'Северная Звезда', 'Торговец',
    'Быстрый Ветер', 'Имперская Слава', 'Золотой Дракон', 'Чайный Клипер',
    'Солёный Бриз', 'Старый Кит', 'Железный Герцог', 'Полярная Лилия',
    'Восточный Гость', 'Западный Странник', 'Теневой Бриг', 'Серебряная Рыба'
];

// Имена капитанов
const CAPTAIN_NAMES_FIRST = ['Иван', 'Пётр', 'Алексей', 'Дмитрий', 'Карл', 'Фридрих', 'Джеймс', 'Анри', 'Марко', 'Ханс', 'Людвиг', 'Эдвард', 'Нильс', 'Жан', 'Густав', 'Отто'];
const CAPTAIN_NAMES_LAST = ['Петров', 'Мюллер', 'Смит', 'Дюбуа', 'Росси', 'Шмидт', 'Браун', 'Ларсен', 'Вебер', 'Иванов', 'Ковальски', 'Хендрикс', 'ван Дейк', 'Моро', 'Кляйн', 'Соколов'];
const CAPTAIN_EMOTIONS = ['нейтральный', 'нервный', 'уверенный', 'испуганный', 'злой', 'подозрительный'];

// Персонажи
const CHARACTERS = {
    'ivan': {
        id: 'ivan',
        name: 'Иван Карлович',
        role: 'Старший инспектор',
        faction: 'admin',
        description: 'Старый лоялист, служит Империи уже 25 лет. Строг, но справедлив.',
        greeting: '«Служба — превыше всего. Помните об этом, коллега.»'
    },
    'elena': {
        id: 'elena',
        name: 'Елена',
        role: 'Младший инспектор',
        faction: 'revolution',
        description: 'Молодая женщина с горящими глазами. Шепчет о свободе, когда начальство не слышит.',
        greeting: '«Бывают дни, когда хочется всё изменить. Не находите?»'
    },
    'marko': {
        id: 'marko',
        name: 'Марко',
        role: 'Таможенный брокер',
        faction: 'smugglers',
        description: 'Человек с сомнительными связями. Всегда знает, как "ускорить" процесс.',
        greeting: '«Все мы здесь просто делаем бизнес. Я могу помочь... за небольшой процент.»'
    },
    'petr': {
        id: 'petr',
        name: 'Пётр',
        role: 'Стражник порта',
        faction: 'admin',
        description: 'Верный служака с мускулами. Не любит, когда нарушают порядок.',
        greeting: '«Порядок должен быть. Иначе — хаос. Я за порядок.»'
    },
    'graf': {
        id: 'graf',
        name: 'Граф Нарышкин',
        role: 'Начальник порта',
        faction: 'admin',
        description: 'Аристократ, назначенный Императором. Появляется редко, но каждое его слово — закон.',
        greeting: '«Я ожидаю от вас безупречной работы. Империя не прощает ошибок.»'
    }
};

// Фракции
const FACTIONS = {
    'admin': {
        id: 'admin',
        name: 'Имперская Администрация',
        color: '#c8a060',
        description: 'Верные слуги Империи'
    },
    'revolution': {
        id: 'revolution',
        name: 'Революционный Комитет',
        color: '#cc4444',
        description: 'Борцы за свободу'
    },
    'smugglers': {
        id: 'smugglers',
        name: 'Братство Контрабандистов',
        color: '#6644aa',
        description: 'Теневая сеть порта'
    },
    'foreign': {
        id: 'foreign',
        name: 'Иностранные Посольства',
        color: '#4488cc',
        description: 'Дипломаты и шпионы'
    }
};

// Новостные шаблоны
const NEWS_TEMPLATES = [
    { template: 'Император объявил о новых торговых соглашениях с {country}. Ожидается рост товарооборота.', condition: { stability_min: 50 } },
    { template: 'В столице прошли протесты рабочих. Полиция разогнала демонстрантов с применением силы.', condition: { rev_min: 30 } },
    { template: 'На границе с {country} обнаружена крупная партия контрабанды. Ведётся расследование.', condition: { crime_min: 40 } },
    { template: 'Посольство {country} выразило протест против задержания своих граждан в порту.', condition: { foreign_min: 30 } },
    { template: 'Цены на хлеб выросли на 20%. Горожане недовольны политикой Империи.', condition: { stability_max: 70 } },
    { template: 'Революционные настроения нарастают. Подпольные листовки распространяются по всему городу.', condition: { rev_min: 50 } },
    { template: 'В порту задержана партия контрабандного оружия. Власти усиливают контроль.', condition: {} },
    { template: 'Имперская армия проводит учения вблизи столицы. Демонстрация силы.', condition: { stability_min: 40 } },
    { template: 'Таможенная служба отчиталась о рекордных поступлениях в бюджет.', condition: { stability_min: 60 } },
    { template: 'Иностранные корабли всё чаще заходят в порт. Торговля процветает.', condition: { foreign_max: 60 } },
    { template: 'Слухи о готовящемся перевороте будоражат город. Власти отрицают.', condition: { rev_min: 60 } },
    { template: 'Братство контрабандистов активизировалось. Ночью в порту слышны подозрительные шорохи.', condition: { crime_min: 50 } },
    { template: 'Император подписал указ об амнистии для некоторых политзаключённых.', condition: { stability_min: 70 } },
    { template: 'Граф Нарышкин посетил таможню с внезапной проверкой. Результаты не разглашаются.', condition: {} },
];

// Приказы на день (шаблоны)
const ORDER_TEMPLATES = [
    'Усилить проверку грузов из {port}. Возможна контрабанда.',
    'Особое внимание к декларациям с опечатками. Участились случаи подлога.',
    'Все корабли из {port} подлежат тщательному досмотру.',
    'Приказ Имперской Канцелярии: конфискованный груз сдавать на склад №3.',
    'Проверять сроки виз особенно внимательно. Много просроченных.',
    'Обычный день. Работайте по инструкции.',
    'Капитаны из {port} жалуются на задержки. Ускорьте оформление.',
    'Следить за грузом категории "luxury". Возможна недекларированная роскошь.',
    'Новый запрет: все товары военного назначения подлежат конфискации.',
    'Коллега Елена просит помочь с особой проверкой одного корабля.',
];

// Магазин улучшений
const SHOP_ITEMS = [
    {
        id: 'magnifier',
        name: 'Ювелирная лупа',
        price: 80,
        description: 'Упрощает проверку печатей. Подсвечивает подделки.',
        effect: 'unlock_tool_magnifier'
    },
    {
        id: 'handbook',
        name: 'Справочник кодов',
        price: 60,
        description: 'Ускоряет сверку данных. Показывает подсказки по несоответствиям.',
        effect: 'unlock_tool_handbook'
    },
    {
        id: 'chemistry',
        name: 'Химический набор',
        price: 100,
        description: 'Открывает анализ чернил. Позволяет выявлять поддельные документы.',
        effect: 'unlock_tool_chemistry'
    },
    {
        id: 'pistol',
        name: 'Пистолет',
        price: 150,
        description: 'Для самозащиты. Открывает особые варианты в опасных ситуациях.',
        effect: 'unlock_pistol'
    }
];

// Концовки
const ENDINGS = {
    'fired': {
        title: 'УВОЛЬНЕНИЕ',
        reason: 'Вы допустили слишком много ошибок. Империя не прощает некомпетентности.',
        description: 'Вы собрали вещи и покинули таможню. Что будет с семьёй?'
    },
    'arrested': {
        title: 'АРЕСТ',
        reason: 'Ваша подозрительная деятельность привлекла внимание властей. Вы арестованы за коррупцию.',
        description: 'Тюремная камера стала вашим новым домом. Революция, может быть, освободит вас...'
    },
    'revolution_win': {
        title: 'РЕВОЛЮЦИЯ ПОБЕДИЛА',
        reason: 'Вы помогли революционерам. Империя пала.',
        description: 'Новое правительство назначило вас главой порта. История запомнит вас как героя.'
    },
    'empire_stable': {
        title: 'ИМПЕРИЯ УСТОЯЛА',
        reason: 'Вы остались верны Империи. Революция подавлена.',
        description: 'За верную службу вы получили орден и повышение. Ваша семья в безопасности.'
    },
    'family_died': {
        title: 'ТРАГЕДИЯ',
        reason: 'Ваша семья не пережила лишений. Вы не смогли обеспечить их.',
        description: 'Горькая утрата. Деньги — ничто по сравнению с жизнью близких.'
    }
};