// ============================================================
// GAME LOGIC — Состояние, мир, экономика, фракции
// ============================================================

const Game = {
    // Состояние игрока
    player: {
        money: 100,
        salary: 30,
        suspicion: 0,       // 0-100
        errors: 0,          // серьёзные ошибки
        maxErrors: 3,
        familyHealth: 100,  // 0-100
    },

    // Мировые переменные
    world: {
        imperialStability: 60,
        revolutionaryStrength: 30,
        crimeLevel: 40,
        foreignTension: 35,
    },

    // Фракции и репутация
    factions: {
        'admin': 20,
        'revolution': 10,
        'smugglers': 0,
        'foreign': 5,
    },

    // Отношения с коллегами
    characters: {
        'ivan': 10,
        'elena': 10,
        'marko': 5,
        'petr': 10,
        'graf': 0,
    },

    // Улучшения
    upgrades: {
        'magnifier': false,
        'handbook': false,
        'chemistry': false,
        'pistol': false,
    },

    // Текущий день и посетители
    day: 1,
    visitors: [],
    currentVisitorIndex: -1,
    currentVisitor: null,
    timerSeconds: 60,
    timerInterval: null,
    timerRemaining: 0,
    processedToday: 0,
    totalVisitorsToday: 8,

    // История событий
    eventLog: [],
    decisionsToday: [],

    // Активный инструмент
    activeTool: null,

    // Инициализация новой игры
    initNewGame() {
        this.player = {
            money: 100,
            salary: 30,
            suspicion: 0,
            errors: 0,
            maxErrors: 3,
            familyHealth: 100,
        };
        this.world = {
            imperialStability: 60,
            revolutionaryStrength: 30,
            crimeLevel: 40,
            foreignTension: 35,
        };
        this.factions = {
            'admin': 20,
            'revolution': 10,
            'smugglers': 0,
            'foreign': 5,
        };
        this.characters = {
            'ivan': 10,
            'elena': 10,
            'marko': 5,
            'petr': 10,
            'graf': 0,
        };
        this.upgrades = {
            'magnifier': false,
            'handbook': false,
            'chemistry': false,
            'pistol': false,
        };
        this.day = 1;
        this.visitors = [];
        this.currentVisitorIndex = -1;
        this.currentVisitor = null;
        this.timerSeconds = 60;
        this.timerRemaining = 0;
        this.processedToday = 0;
        this.totalVisitorsToday = 8;
        this.eventLog = [];
        this.decisionsToday = [];
        this.activeTool = null;

        // Устанавливаем глобальную ссылку для documents.js
        GameState = this;

        // Генерируем посетителей на день
        this.generateVisitorsForDay();
    },

    // Генерация посетителей на текущий день
    generateVisitorsForDay() {
        this.visitors = [];
        const count = 6 + Math.floor(Math.random() * 6); // 6-11 посетителей
        this.totalVisitorsToday = count;

        for (let i = 0; i < count; i++) {
            const visitor = Documents.generateVisitor(this.day);
            this.visitors.push(visitor);
        }

        this.processedToday = 0;
        this.currentVisitorIndex = -1;
        this.currentVisitor = null;
    },

    // Начать смену
    startShift() {
        this.processedToday = 0;
        this.decisionsToday = [];
        this.nextVisitor();
    },

    // Следующий посетитель
    nextVisitor() {
        if (this.currentVisitorIndex + 1 >= this.visitors.length) {
            // Все посетители обработаны, завершаем смену
            this.endShift();
            return false;
        }

        this.currentVisitorIndex++;
        this.currentVisitor = this.visitors[this.currentVisitorIndex];

        // Сброс таймера
        this.timerRemaining = this.timerSeconds;
        this.startTimer();

        // Обновляем UI
        UI.updateWorkShift();

        return true;
    },

    // Запуск таймера
    startTimer() {
        this.stopTimer();
        this.timerRemaining = this.timerSeconds;
        UI.updateTimer();

        this.timerInterval = setInterval(() => {
            this.timerRemaining = Math.max(0, this.timerRemaining - 1);
            UI.updateTimer();

            if (this.timerRemaining <= 0) {
                // Время вышло — автозадержание
                this.makeDecision('detain', true);
            }
        }, 1000);
    },

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    // Принятие решения
    makeDecision(decision, isTimeout = false) {
        if (!this.currentVisitor) return;

        const visitor = this.currentVisitor;
        this.stopTimer();

        let result = {
            decision: decision,
            correct: decision === visitor.correctDecision,
            moneyChange: 0,
            suspicionChange: 0,
            factionChanges: {},
            characterChanges: {},
            worldChanges: {},
            message: '',
            severity: 'info',
        };

        // Обработка в зависимости от решения
        switch (decision) {
            case 'approve':
                if (visitor.scenario.type === 'contraband' || visitor.scenario.type === 'banned_goods') {
                    // Пропустили контрабанду
                    result.correct = false;
                    result.suspicionChange = 15;
                    result.moneyChange = 0;
                    result.factionChanges['smugglers'] = 10;
                    result.factionChanges['admin'] = -10;
                    result.worldChanges.revolutionaryStrength = 3;
                    result.worldChanges.imperialStability = -2;
                    result.message = 'Вы пропустили судно с контрабандой! Это серьёзная ошибка.';
                    result.severity = 'error';
                    this.player.errors++;
                } else if (visitor.scenario.type === 'forged_docs' || visitor.scenario.type === 'expired_visa') {
                    // Пропустили с нарушениями
                    result.correct = false;
                    result.suspicionChange = 8;
                    result.factionChanges['admin'] = -5;
                    result.message = 'Вы пропустили судно с нарушениями в документах.';
                    result.severity = 'warning';
                    this.player.errors++;
                } else {
                    // Всё верно
                    result.correct = true;
                    result.suspicionChange = -5;
                    result.factionChanges['foreign'] = 2;
                    result.message = 'Судно прошло проверку. Всё в порядке.';
                    result.severity = 'success';
                }
                break;

            case 'detain':
                if (visitor.scenario.type === 'forged_docs' || visitor.scenario.type === 'expired_visa') {
                    // Правильно задержали
                    result.correct = true;
                    result.suspicionChange = -3;
                    result.moneyChange = 10; // небольшая премия
                    result.factionChanges['admin'] = 5;
                    result.message = 'Судно задержано для дополнительной проверки. Верное решение.';
                    result.severity = 'success';
                } else if (visitor.scenario.type === 'clean') {
                    // Задержали невиновного
                    result.correct = false;
                    result.suspicionChange = 5;
                    result.factionChanges['foreign'] = -5;
                    result.factionChanges['admin'] = -3;
                    result.message = 'Вы задержали чистое судно. Капитан возмущён.';
                    result.severity = 'warning';
                } else if (visitor.scenario.type === 'contraband' || visitor.scenario.type === 'banned_goods') {
                    // Задержали вместо конфискации — мягкое решение
                    result.correct = false;
                    result.suspicionChange = 3;
                    result.factionChanges['smugglers'] = 3;
                    result.message = 'Судно задержано, но груз следовало конфисковать.';
                    result.severity = 'warning';
                } else if (visitor.scenario.type === 'bribe_offer') {
                    // Отказались от взятки и задержали
                    result.correct = true;
                    result.suspicionChange = -5;
                    result.factionChanges['admin'] = 8;
                    result.factionChanges['smugglers'] = -5;
                    result.message = 'Вы отвергли взятку и задержали судно. Честное решение!';
                    result.severity = 'success';
                }
                break;

            case 'confiscate':
                if (visitor.scenario.type === 'contraband' || visitor.scenario.type === 'banned_goods') {
                    // Правильно конфисковали
                    result.correct = true;
                    result.suspicionChange = -8;
                    result.moneyChange = 25; // премия за конфискат
                    result.factionChanges['admin'] = 10;
                    result.factionChanges['smugglers'] = -10;
                    result.worldChanges.revolutionaryStrength = -2;
                    result.worldChanges.imperialStability = 2;
                    result.message = 'Контрабанда конфискована! Отличная работа.';
                    result.severity = 'success';
                } else if (visitor.scenario.type === 'clean') {
                    // Конфисковали у невиновного
                    result.correct = false;
                    result.suspicionChange = 20;
                    result.moneyChange = 15; // но вы получили груз
                    result.factionChanges['admin'] = -15;
                    result.factionChanges['foreign'] = -10;
                    result.message = 'Вы конфисковали груз у чистого судна! Серьёзное нарушение.';
                    result.severity = 'error';
                    this.player.errors++;
                } else if (visitor.scenario.type === 'forged_docs' || visitor.scenario.type === 'expired_visa') {
                    // Слишком жёсткое решение
                    result.correct = false;
                    result.suspicionChange = 5;
                    result.moneyChange = 10;
                    result.factionChanges['foreign'] = -5;
                    result.message = 'Конфискация — слишком жёсткая мера для этого нарушения.';
                    result.severity = 'warning';
                }
                break;

            case 'bribe':
                if (visitor.scenario.type === 'bribe_offer') {
                    // Взяли взятку
                    result.correct = false; // честнее было задержать
                    result.moneyChange = visitor.bribeAmount;
                    result.suspicionChange = 10;
                    result.factionChanges['smugglers'] = 8;
                    result.factionChanges['admin'] = -10;
                    result.worldChanges.crimeLevel = 3;
                    result.message = 'Вы приняли взятку в ' + visitor.bribeAmount + '₽. Никто не узнает... пока.';
                    result.severity = 'warning';
                } else if (visitor.scenario.type === 'contraband') {
                    // Взяли взятку за пропуск контрабанды
                    result.moneyChange = 30 + Math.floor(Math.random() * 40);
                    result.suspicionChange = 20;
                    result.factionChanges['smugglers'] = 15;
                    result.factionChanges['admin'] = -20;
                    result.worldChanges.crimeLevel = 5;
                    result.worldChanges.revolutionaryStrength = 2;
                    result.message = 'Крупная взятка за пропуск контрабанды. Очень рискованно.';
                    result.severity = 'error';
                    this.player.errors++;
                } else {
                    // Вымогательство
                    result.moneyChange = 10 + Math.floor(Math.random() * 15);
                    result.suspicionChange = 15;
                    result.factionChanges['admin'] = -10;
                    result.factionChanges['foreign'] = -5;
                    result.message = 'Вы вымогали взятку у капитана. Это подозрительно.';
                    result.severity = 'warning';
                }
                break;
        }

        // Применяем изменения
        this.applyDecisionResult(result);

        // Отмечаем как обработанного
        visitor.processed = true;
        visitor.playerDecision = decision;
        visitor.wasCorrect = result.correct;
        this.processedToday++;
        this.decisionsToday.push(result);

        // Показываем результат
        UI.showDecisionResult(result, () => {
            if (this.player.errors >= this.player.maxErrors) {
                this.gameOver('fired');
                return;
            }

            if (this.player.suspicion >= 70 && Math.random() < 0.3) {
                // Внезапная проверка
                if (this.player.suspicion >= 90) {
                    this.gameOver('arrested');
                    return;
                }
            }

            // Проверяем здоровье семьи
            if (this.player.familyHealth <= 0) {
                this.gameOver('family_died');
                return;
            }

            // Следующий посетитель или конец смены
            if (!this.nextVisitor()) {
                this.endShift();
            }
        });
    },

    applyDecisionResult(result) {
        // Деньги
        this.player.money += result.moneyChange;

        // Подозрительность (не ниже 0, не выше 100)
        this.player.suspicion = Math.max(0, Math.min(100, this.player.suspicion + result.suspicionChange));

        // Фракции
        for (const [faction, delta] of Object.entries(result.factionChanges)) {
            if (this.factions[faction] !== undefined) {
                this.factions[faction] = Math.max(-100, Math.min(100, this.factions[faction] + delta));
            }
        }

        // Мировые переменные
        for (const [key, delta] of Object.entries(result.worldChanges)) {
            if (key === 'revolutionaryStrength') this.world.revolutionaryStrength = Math.max(0, Math.min(100, this.world.revolutionaryStrength + delta));
            if (key === 'imperialStability') this.world.imperialStability = Math.max(0, Math.min(100, this.world.imperialStability + delta));
            if (key === 'crimeLevel') this.world.crimeLevel = Math.max(0, Math.min(100, this.world.crimeLevel + delta));
            if (key === 'foreignTension') this.world.foreignTension = Math.max(0, Math.min(100, this.world.foreignTension + delta));
        }

        // Влияние на персонажей
        for (const [char, delta] of Object.entries(result.characterChanges)) {
            if (this.characters[char] !== undefined) {
                this.characters[char] = Math.max(-100, Math.min(100, this.characters[char] + delta));
            }
        }
    },

    // Завершение смены
    endShift() {
        this.stopTimer();
        this.currentVisitor = null;

        // Рассчитываем зарплату
        const mistakes = this.decisionsToday.filter(d => !d.correct && d.severity === 'error').length;
        const penalty = mistakes * 10;
        const earned = this.player.salary - penalty + this.decisionsToday.reduce((s, d) => s + (d.moneyChange > 0 ? d.moneyChange : 0), 0);

        // Вычитаем ежедневные расходы
        const rent = 15;
        const food = 10;
        const medicine = 8;
        const dailyExpenses = rent + food + medicine;

        this.player.money += this.player.salary;
        this.player.money -= dailyExpenses;
        this.player.money -= penalty;

        // Если денег нет, ухудшается здоровье семьи
        if (this.player.money < 0) {
            this.player.familyHealth -= 15;
            this.player.money = Math.max(0, this.player.money);
        } else if (this.player.money < 20) {
            this.player.familyHealth -= 5;
        } else {
            this.player.familyHealth = Math.min(100, this.player.familyHealth + 2);
        }

        // Переход к вечернему кабинету
        UI.showScene('evening-office');
        UI.updateEveningOffice();
    },

    // Покупка улучшения
    buyUpgrade(upgradeId) {
        const item = SHOP_ITEMS.find(i => i.id === upgradeId);
        if (!item) return false;
        if (this.upgrades[upgradeId]) return false;
        if (this.player.money < item.price) return false;

        this.player.money -= item.price;
        this.upgrades[upgradeId] = true;

        // Включаем инструмент
        if (upgradeId === 'magnifier') {
            // Активируем кнопку лупы
        }

        return true;
    },

    // Завершение дня
    endDay() {
        // Обновление глобальных переменных
        this.applyWorldConsequences();

        this.day++;

        // Проверка на финалы
        if (this.day > 20) {
            if (this.world.revolutionaryStrength >= 70) {
                this.gameOver('revolution_win');
                return;
            } else if (this.world.imperialStability >= 70) {
                this.gameOver('empire_stable');
                return;
            }
        }

        // Генерируем следующий день
        this.generateVisitorsForDay();

        // Переход к брифингу
        UI.showScene('morning-briefing');
        UI.updateMorningBriefing();
    },

    // Применение мировых последствий
    applyWorldConsequences() {
        // Естественное изменение
        this.world.crimeLevel += Math.floor(Math.random() * 10) - 3;
        this.world.revolutionaryStrength += Math.floor(Math.random() * 6) - 2;
        this.world.imperialStability += Math.floor(Math.random() * 6) - 3;
        this.world.foreignTension += Math.floor(Math.random() * 6) - 2;

        // Ограничение
        this.world.crimeLevel = Math.max(0, Math.min(100, this.world.crimeLevel));
        this.world.revolutionaryStrength = Math.max(0, Math.min(100, this.world.revolutionaryStrength));
        this.world.imperialStability = Math.max(0, Math.min(100, this.world.imperialStability));
        this.world.foreignTension = Math.max(0, Math.min(100, this.world.foreignTension));

        // Подозрительность немного снижается каждый день
        this.player.suspicion = Math.max(0, this.player.suspicion - 3);
    },

    // Концовка игры
    gameOver(endingId) {
        this.stopTimer();
        const ending = ENDINGS[endingId];
        if (!ending) return;

        UI.showGameOver(ending);
    },

    // Генерация новостей на основе мировых переменных
    generateNews() {
        const applicable = NEWS_TEMPLATES.filter(nt => {
            const c = nt.condition;
            if (c.stability_min && this.world.imperialStability < c.stability_min) return false;
            if (c.stability_max && this.world.imperialStability > c.stability_max) return false;
            if (c.rev_min && this.world.revolutionaryStrength < c.rev_min) return false;
            if (c.rev_max && this.world.revolutionaryStrength > c.rev_max) return false;
            if (c.crime_min && this.world.crimeLevel < c.crime_min) return false;
            if (c.crime_max && this.world.crimeLevel > c.crime_max) return false;
            if (c.foreign_min && this.world.foreignTension < c.foreign_min) return false;
            if (c.foreign_max && this.world.foreignTension > c.foreign_max) return false;
            return true;
        });

        if (applicable.length === 0) applicable.push(...NEWS_TEMPLATES.filter(nt => Object.keys(nt.condition).length === 0));

        const newsCount = 2 + Math.floor(Math.random() * 2);
        const news = [];
        const used = new Set();

        for (let i = 0; i < newsCount && applicable.length > 0; i++) {
            const idx = Math.floor(Math.random() * applicable.length);
            if (used.has(idx) && applicable.length > 1) continue;
            used.add(idx);
            let text = applicable[idx].template;
            // Подстановка {country}
            if (text.includes('{country}')) {
                const country = Documents.randomFrom(COUNTRIES.filter(c => c.id !== 'empire'));
                text = text.replace(/{country}/g, country.name);
            }
            if (text.includes('{port}')) {
                const port = Documents.randomFrom(PORTS.filter(p => p.id !== 'capital'));
                text = text.replace(/{port}/g, port.name);
            }
            news.push(text);
        }

        return news;
    },

    // Генерация приказа на день
    generateOrder() {
        let template = Documents.randomFrom(ORDER_TEMPLATES);
        if (template.includes('{port}')) {
            const port = Documents.randomFrom(PORTS.filter(p => p.id !== 'capital'));
            template = template.replace(/{port}/g, port.name);
        }
        return template;
    },
};

// Экспорт для других модулей
var GameState = Game; // ссылка для documents.js

// ============================================================
// ГЛОБАЛЬНЫЕ ФУНКЦИИ-МОСТЫ (вызываются из HTML onclick)
// ============================================================
function startNewGame() {
    Game.initNewGame();
    UI.showScene('morning-briefing');
    UI.updateMorningBriefing();
}

function showTutorial() {
    UI.showTutorial();
}

function closeTutorial() {
    UI.closeTutorial();
}

function startWorkShift() {
    UI.showScene('work-shift');
    Game.startShift();
}

function makeDecision(decision) {
    Game.makeDecision(decision);
}

function useTool(toolId) {
    UI.useTool(toolId);
}

function endDay() {
    Game.endDay();
}

function restartGame() {
    Game.initNewGame();
    UI.showScene('morning-briefing');
    UI.updateMorningBriefing();
}
