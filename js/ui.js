// ============================================================
// UI MODULE — Управление интерфейсом
// ============================================================

const UI = {
    // Переключение сцен
    showScene(sceneId) {
        document.querySelectorAll('.scene').forEach(s => s.classList.add('hidden'));
        const scene = document.getElementById(sceneId);
        if (scene) {
            scene.classList.remove('hidden');
        }
    },

    // ============ ГЛАВНОЕ МЕНЮ ============
    showMainMenu() {
        this.showScene('main-menu');
    },

    // ============ ОБУЧЕНИЕ ============
    showTutorial() {
        this.showScene('tutorial');
    },

    closeTutorial() {
        this.showScene('main-menu');
    },

    // ============ УТРЕННИЙ БРИФИНГ ============
    updateMorningBriefing() {
        document.getElementById('briefing-day').textContent = Game.day;

        // Новости
        const news = Game.generateNews();
        const newsContent = document.getElementById('news-content');
        newsContent.innerHTML = news.map(n => '<p style="margin-bottom:6px;">' + n + '</p>').join('');

        const newsDate = document.getElementById('news-date');
        newsDate.textContent = 'День ' + Game.day + ', альтернативный XIX век';

        // Приказы
        const order = Game.generateOrder();
        document.getElementById('orders-text').textContent = '• ' + order;

        // Статистика
        const ordersEl = document.getElementById('briefing-orders');
        const statsHTML = '<div style="font-size:7px; color:#6a8a6a; margin-top:8px;">' +
            '<div>Подозрительность: ' + Game.player.suspicion + '/100 | Ошибки: ' + Game.player.errors + '/' + Game.player.maxErrors + '</div>' +
            '<div>Деньги: ' + Game.player.money + '₽ | Здоровье семьи: ' + Game.player.familyHealth + '%</div>' +
            '</div>';
        ordersEl.innerHTML = '<h3>ПРИКАЗЫ НА СЕГОДНЯ</h3><p id="orders-text">• ' + order + '</p>' + statsHTML;
    },

    // ============ РАБОЧАЯ СМЕНА ============
    updateWorkShift() {
        const visitor = Game.currentVisitor;

        // Обновляем номер дня и счётчик
        document.getElementById('ws-day').textContent = Game.day;
        document.getElementById('ws-visitors').textContent = Game.processedToday + '/' + Game.totalVisitorsToday;

        // Обновляем очередь
        this.updateQueue();

        // Обновляем окно капитана
        this.updateCaptainWindow(visitor);

        // Обновляем документы
        this.updateDocuments(visitor);

        // Обновляем кнопку взятки
        this.updateBribeButton(visitor);

        // Обновляем инструменты
        this.updateTools();

        // Обновляем информацию
        this.updateDiscrepancyInfo(visitor);

        // НЕ подсвечиваем несоответствия автоматически — игрок должен найти их сам
        // Подсветка работает только при использовании инструментов (лупа, справочник, хим. набор)
    },

    updateQueue() {
        const queueList = document.getElementById('queue-list');
        let html = '';

        for (let i = 0; i < Game.visitors.length; i++) {
            const v = Game.visitors[i];
            let className = 'queue-item';
            if (i === Game.currentVisitorIndex) {
                className += ' active';
            } else if (v.processed) {
                className += ' processed';
                if (!v.wasCorrect) className += ' wrong';
            }

            html += '<div class="' + className + '" onclick="UI.selectVisitor(' + i + ')">';
            html += v.shipName;
            html += '<br><span style="font-size:5px;">' + v.captainName + '</span>';
            if (v.processed) {
                html += '<br><span style="font-size:5px;">' + (v.wasCorrect ? '✓' : '✗') + '</span>';
            }
            html += '</div>';
        }

        queueList.innerHTML = html;
    },

    selectVisitor(index) {
        // Если выбранный посетитель ещё не обработан, переключаемся
        if (Game.visitors[index] && !Game.visitors[index].processed) {
            Game.currentVisitorIndex = index - 1;
            Game.stopTimer();
            Game.nextVisitor();
        }
    },

    updateCaptainWindow(visitor) {
        const canvas = document.getElementById('captain-portrait');
        const emotionEl = document.getElementById('captain-emotion');
        const nameEl = document.getElementById('captain-name');

        if (!visitor) {
            canvas.style.display = 'none';
            emotionEl.textContent = '';
            nameEl.textContent = 'Нет посетителя';
            return;
        }

        canvas.style.display = 'block';
        nameEl.textContent = 'Капитан: ' + visitor.captainName;
        emotionEl.textContent = '[' + visitor.captainEmotion + ']';

        // Рисуем пиксельный портрет
        this.drawPortrait(canvas, visitor);
    },

    drawPortrait(canvas, visitor) {
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Фон
        ctx.fillStyle = '#2a1a1a';
        ctx.fillRect(0, 0, w, h);

        // Генерируем псевдослучайный портрет на основе имени капитана
        const seed = visitor.captainName.split('').reduce((s, c) => s + c.charCodeAt(0), 0);
        const rng = (n) => (seed * (n + 1) * 7 + n * 13) % 256;

        // Базовая фигура (стилизованный пиксель-арт портрет)
        // Лицо
        const skinTone = ['#d4a574', '#c49464', '#e4b584', '#b48454', '#d4b594'][rng(1) % 5];
        const hairColor = ['#3a2a1a', '#1a1a1a', '#5a3a2a', '#4a2a1a', '#8a6a4a'][rng(2) % 5];

        // Форма лица (овал в пикселях)
        ctx.fillStyle = skinTone;
        for (let y = 20; y < 72; y++) {
            const faceWidth = 20 + Math.sin((y - 20) / 52 * Math.PI) * 18;
            const leftX = 48 - faceWidth;
            ctx.fillRect(leftX, y, faceWidth * 2, 2);
        }

        // Волосы
        ctx.fillStyle = hairColor;
        for (let y = 16; y < 38; y++) {
            const hairWidth = 22 + Math.sin((y - 16) / 22 * Math.PI) * 10;
            const leftX = 48 - hairWidth;
            ctx.fillRect(leftX, y, hairWidth * 2, 2);
        }

        // Глаза
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(36, 32, 10, 6);
        ctx.fillRect(50, 32, 10, 6);
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(39, 33, 4, 4);
        ctx.fillRect(53, 33, 4, 4);

        // Брови
        ctx.fillStyle = hairColor;
        ctx.fillRect(35, 30, 12, 2);
        ctx.fillRect(49, 30, 12, 2);

        // Нос
        ctx.fillStyle = '#a07050';
        ctx.fillRect(46, 40, 4, 6);

        // Рот
        const mouthY = 52;
        ctx.fillStyle = '#8a4a4a';
        const emotion = visitor.captainEmotion;
        if (emotion === 'злой' || emotion === 'подозрительный') {
            ctx.fillRect(42, mouthY + 2, 12, 2);
        } else if (emotion === 'радостный' || emotion === 'уверенный') {
            ctx.fillRect(42, mouthY, 12, 2);
            ctx.fillRect(40, mouthY + 2, 4, 2);
            ctx.fillRect(52, mouthY + 2, 4, 2);
        } else if (emotion === 'испуганный') {
            ctx.fillRect(44, mouthY, 8, 4);
        } else {
            // нейтральный
            ctx.fillRect(42, mouthY, 12, 2);
        }

        // Одежда (воротник)
        ctx.fillStyle = '#2a3a4a';
        ctx.fillRect(36, 68, 24, 16);
        ctx.fillRect(30, 68, 8, 8);
        ctx.fillRect(58, 68, 8, 8);

        // Усы/борода для некоторых
        if (rng(3) % 3 === 0) {
            ctx.fillStyle = hairColor;
            ctx.fillRect(42, 48, 12, 3);
        }
    },

    updateDocuments(visitor) {
        const area = document.getElementById('documents-area');

        if (!visitor) {
            area.innerHTML = '<div style="color:#6a5a4a; font-size:8px; text-align:center; padding-top:40px;">Ожидание посетителя...</div>';
            return;
        }

        const docs = [
            visitor.cargoManifest,
            visitor.customsDeclaration,
            visitor.passport,
            visitor.complianceCert,
            visitor.crewList
        ];

        let html = '';
        for (const doc of docs) {
            if (doc) {
                html += Documents.renderDocument(doc, Game.currentVisitorIndex);
            }
        }
        area.innerHTML = html;

        // Добавляем обработчики наведения
        area.querySelectorAll('.doc-field').forEach(el => {
            el.addEventListener('mouseenter', () => {
                const fieldName = el.getAttribute('data-field');
                const docType = el.getAttribute('data-doc');
                const info = document.getElementById('discrepancy-info');
                const docTitle = docs.find(d => d.type === docType);
                if (docTitle) {
                    const field = docTitle.fields[fieldName];
                    if (field) {
                        info.textContent = field.label + ': ' + field.value;
                    }
                }
            });

            el.addEventListener('click', () => {
                // При клике с активной лупой показываем детали
                if (Game.activeTool === 'magnifier' && Game.upgrades.magnifier) {
                    this.showMagnifierDetail(el, visitor);
                }
            });
        });
    },

    showMagnifierDetail(element, visitor) {
        const fieldName = element.getAttribute('data-field');
        let detailText = '';

        // Проверяем, есть ли расхождения по этому полю
        for (const disc of visitor.discrepancies) {
            for (const fRef of disc.fields) {
                if (fRef.field === fieldName) {
                    detailText += '⚠ ' + disc.description + '\n';
                }
            }
        }

        if (!detailText) detailText = 'Поле выглядит нормально.';

        const info = document.getElementById('discrepancy-info');
        info.textContent = 'ЛУПА: ' + detailText;
    },

    updateBribeButton(visitor) {
        const bribeBtn = document.getElementById('bribe-btn');
        if (!visitor) {
            bribeBtn.classList.add('hidden');
            return;
        }

        // Показываем кнопку взятки если она предложена или игрок может вымогать
        if (visitor.scenario.type === 'bribe_offer' || visitor.scenario.type === 'contraband') {
            bribeBtn.classList.remove('hidden');
            const amount = visitor.scenario.type === 'bribe_offer' ? visitor.bribeAmount : (30 + Math.floor(Math.random() * 40));
            document.getElementById('bribe-amount').textContent = amount;
            visitor.bribeAmount = amount;
        } else {
            bribeBtn.classList.add('hidden');
        }
    },

    updateTools() {
        document.getElementById('tool-magnifier').disabled = !Game.upgrades.magnifier;
        document.getElementById('tool-handbook').disabled = !Game.upgrades.handbook;
        document.getElementById('tool-chemistry').disabled = !Game.upgrades.chemistry;

        // Снимаем активный класс со всех
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active-tool'));
        if (Game.activeTool) {
            const activeBtn = document.getElementById('tool-' + Game.activeTool);
            if (activeBtn) activeBtn.classList.add('active-tool');
        }
    },

    updateDiscrepancyInfo(visitor) {
        const info = document.getElementById('discrepancy-info');
        if (!visitor) {
            info.textContent = 'Ожидание посетителя...';
            return;
        }

        if (visitor.scenario.type === 'bribe_offer') {
            info.textContent = '⚠ Капитан предлагает взятку в ' + visitor.bribeAmount + '₽ за пропуск судна.';
            return;
        }

        if (visitor.discrepancies.length === 0) {
            info.textContent = '✓ Все документы выглядят правильно. Наведите курсор на поля для проверки.';
            if (Game.upgrades.handbook) {
                info.textContent += '\n\n📖 СПРАВОЧНИК: Данные совпадают.';
            }
        } else {
            let discText = '⚠ НАЙДЕНЫ НЕСООТВЕТСТВИЯ:\n\n';
            for (const disc of visitor.discrepancies) {
                discText += '• ' + disc.description + '\n';
            }
            info.textContent = discText;
        }
    },

    updateTimer() {
        const timerBar = document.getElementById('timer-bar');
        const timerText = document.getElementById('timer-text');
        const remaining = Game.timerRemaining;
        const total = Game.timerSeconds;
        const pct = (remaining / total) * 100;

        timerBar.style.width = pct + '%';
        timerText.textContent = remaining;

        // Классы для цвета
        timerBar.classList.remove('warning', 'danger');
        if (remaining <= 15) {
            timerBar.classList.add('danger');
        } else if (remaining <= 30) {
            timerBar.classList.add('warning');
        }
    },

    // ============ РЕЗУЛЬТАТ РЕШЕНИЯ ============
    showDecisionResult(result, callback) {
        const popup = document.getElementById('decision-result');
        const content = document.getElementById('decision-result-content');

        let icon = '';
        let color = '#8a7a6a';
        let titleText = '';

        switch (result.severity) {
            case 'success':
                icon = '✓';
                color = '#6aaa6a';
                titleText = 'ВЕРНО';
                break;
            case 'warning':
                icon = '⚠';
                color = '#aaaa6a';
                titleText = 'ВНИМАНИЕ';
                break;
            case 'error':
                icon = '✗';
                color = '#aa6a6a';
                titleText = 'ОШИБКА';
                break;
            default:
                icon = '→';
                color = '#8a7a6a';
                titleText = 'ПРИНЯТО';
        }

        let html = '<h3 style="color:' + color + ';">' + icon + ' ' + titleText + '</h3>';
        html += '<p>' + result.message + '</p>';

        if (result.moneyChange !== 0) {
            const sign = result.moneyChange > 0 ? '+' : '';
            html += '<p style="color:' + (result.moneyChange > 0 ? '#6aaa6a' : '#aa6a6a') + ';">' + sign + result.moneyChange + '₽</p>';
        }

        if (result.suspicionChange !== 0) {
            const sign = result.suspicionChange > 0 ? '+' : '';
            const sColor = result.suspicionChange > 0 ? '#aa6a6a' : '#6aaa6a';
            html += '<p style="color:' + sColor + ';">Подозрительность: ' + sign + result.suspicionChange + '</p>';
        }

        html += '<button class="popup-btn" onclick="UI.closeDecisionResult()">ПРОДОЛЖИТЬ</button>';
        content.innerHTML = html;
        popup.classList.remove('hidden');

        // Сохраняем callback
        this._decisionCallback = callback;
    },

    closeDecisionResult() {
        document.getElementById('decision-result').classList.add('hidden');
        if (this._decisionCallback) {
            const cb = this._decisionCallback;
            this._decisionCallback = null;
            setTimeout(cb, 100);
        }
    },

    // ============ ВЕЧЕРНИЙ КАБИНЕТ ============
    updateEveningOffice() {
        document.getElementById('ev-day').textContent = Game.day;

        // Финансовый отчёт
        const report = document.getElementById('evening-report');
        const decisions = Game.decisionsToday;
        const correctCount = decisions.filter(d => d.correct).length;
        const wrongCount = decisions.filter(d => !d.correct && d.severity === 'error').length;
        const moneyEarned = decisions.reduce((s, d) => s + (d.moneyChange > 0 ? d.moneyChange : 0), 0);
        const penalties = wrongCount * 10;

        let reportHTML = '<h3>ФИНАНСОВЫЙ ОТЧЁТ</h3>';
        reportHTML += '<div class="report-line">Базовая зарплата: ' + Game.player.salary + '₽</div>';
        reportHTML += '<div class="report-line positive">Премии: +' + moneyEarned + '₽</div>';
        if (penalties > 0) {
            reportHTML += '<div class="report-line negative">Штрафы за ошибки: -' + penalties + '₽</div>';
        }
        reportHTML += '<div class="report-line negative">Расходы (аренда, еда, лекарства): -33₽</div>';
        const dayTotal = Game.player.salary + moneyEarned - penalties - 33;
        reportHTML += '<div class="report-total">Итого за день: ' + (dayTotal >= 0 ? '+' : '') + dayTotal + '₽</div>';
        reportHTML += '<div class="report-line">Баланс: ' + Game.player.money + '₽</div>';
        reportHTML += '<div class="report-line">Верных решений: ' + correctCount + '/' + decisions.length + '</div>';
        report.innerHTML = reportHTML;

        // Семья
        document.getElementById('family-health-text').textContent = Game.player.familyHealth + '%';
        const healthBar = document.getElementById('family-health-bar');
        healthBar.style.width = Game.player.familyHealth + '%';
        healthBar.classList.remove('warning', 'danger');
        if (Game.player.familyHealth <= 30) {
            healthBar.classList.add('danger');
        } else if (Game.player.familyHealth <= 50) {
            healthBar.classList.add('warning');
        }

        // Магазин
        this.updateShop();
    },

    updateShop() {
        const shop = document.getElementById('shop-items');
        let html = '';

        for (const item of SHOP_ITEMS) {
            const owned = Game.upgrades[item.id];
            html += '<div class="shop-item' + (owned ? ' owned' : '') + '"';
            if (!owned) {
                html += ' onclick="UI.buyUpgrade(\'' + item.id + '\')"';
                if (Game.player.money < item.price) {
                    html += ' style="opacity:0.5; cursor:not-allowed;"';
                }
            }
            html += '>';
            html += '<div class="shop-item-name">' + item.name + '</div>';
            html += '<div style="font-size:5px; color:#6a5a4a; margin-bottom:4px;">' + item.description + '</div>';
            html += '<div class="shop-item-price">' + item.price + '₽</div>';
            html += '</div>';
        }

        shop.innerHTML = html;
    },

    buyUpgrade(upgradeId) {
        if (Game.buyUpgrade(upgradeId)) {
            this.updateEveningOffice();
        }
    },

    // ============ КОНЕЦ ИГРЫ ============
    showGameOver(ending) {
        this.showScene('game-over');
        document.getElementById('gameover-title').textContent = ending.title;
        document.getElementById('gameover-reason').textContent = ending.reason;

        const stats = document.getElementById('gameover-stats');
        stats.innerHTML = 'Дней пройдено: ' + Game.day + '<br>' +
            'Баланс: ' + Game.player.money + '₽<br>' +
            'Здоровье семьи: ' + Game.player.familyHealth + '%<br>' +
            'Репутация Администрации: ' + Game.factions['admin'] + '<br>' +
            'Революционная сила: ' + Game.world.revolutionaryStrength;
    },

    // ============ ИНСТРУМЕНТЫ ============
    useTool(toolId) {
        if (Game.activeTool === toolId) {
            // Отключаем инструмент
            Game.activeTool = null;
        } else {
            Game.activeTool = toolId;
        }
        this.updateTools();

        const info = document.getElementById('discrepancy-info');
        if (Game.activeTool === 'magnifier') {
            info.textContent = '🔍 ЛУПА АКТИВНА. Кликните на поле документа для детального осмотра.';
        } else if (Game.activeTool === 'handbook') {
            info.textContent = '📖 СПРАВОЧНИК АКТИВЕН. Проверяет коды и стандарты.';
            // Автоматически показываем все несоответствия
            if (Game.currentVisitor) {
                Documents.highlightDiscrepancies(Game.currentVisitor);
                this.updateDiscrepancyInfo(Game.currentVisitor);
            }
        } else if (Game.activeTool === 'chemistry') {
            info.textContent = '🧪 ХИМ. НАБОР АКТИВЕН. Анализ чернил на печатях...';
            // Подсвечиваем поддельные печати
            if (Game.currentVisitor) {
                this.detectFakeStamps();
            }
        }
    },

    detectFakeStamps() {
        if (!Game.currentVisitor) return;
        const visitor = Game.currentVisitor;

        // Подсвечиваем поддельные печати
        document.querySelectorAll('.stamp-fake').forEach(el => {
            el.style.animation = 'highlight-blink 0.3s 5';
            setTimeout(() => { el.style.animation = ''; }, 1500);
        });

        const info = document.getElementById('discrepancy-info');
        info.textContent = '🧪 АНАЛИЗ ЧЕРНИЛ: ';
        if (!visitor.complianceCert.stampReal || !visitor.customsDeclaration.stampReal) {
            info.textContent += 'ОБНАРУЖЕНЫ ПОДДЕЛЬНЫЕ ПЕЧАТИ! Чернила не соответствуют стандарту.';
            // Добавляем несоответствие в список, если его там нет
            const hasFakeStamp = visitor.discrepancies.some(d => d.type === 'fake_stamp');
            if (!hasFakeStamp) {
                visitor.discrepancies.push({
                    type: 'fake_stamp_detected',
                    description: 'Химический анализ выявил поддельную печать!',
                    fields: [
                        { doc: 'compliance_cert', field: 'stamp' },
                        { doc: 'customs_declaration', field: 'stamp' }
                    ],
                    severity: 'high'
                });
                Documents.highlightDiscrepancies(visitor);
            }
        } else {
            info.textContent += 'Все печати подлинные.';
        }
    },

    // ============ ОСМОТР ТРЮМА ============
    openCargoInspection() {
        const visitor = Game.currentVisitor;
        if (!visitor) return;

        document.getElementById('cargo-ship-name').textContent = visitor.shipName;
        this.generateCargoGrid(visitor);
        document.getElementById('cargo-inspection').classList.remove('hidden');
    },

    closeCargoInspection() {
        document.getElementById('cargo-inspection').classList.add('hidden');
    },

    generateCargoGrid(visitor) {
        const hold = document.getElementById('cargo-hold');
        hold.innerHTML = '';

        const cargo = visitor.cargoManifest.fields.cargoName.value;
        const isContraband = visitor.scenario.type === 'contraband' || visitor.scenario.type === 'banned_goods';
        // Слот с контрабандой (от 2 до 5 ячеек — случайно)
        const contrabandSlot = isContraband ? Math.floor(Math.random() * 18) + 2 : -1;

        const items = [
            '🧱', '📦', '🪵', '🍷', '🍵', '🧂', '🪨', '⚱️', '🪵', '📦',
            '🧱', '🍷', '🍵', '🧂', '🪨', '⚱️', '🪵', '📦', '🧱', '🍷'
        ];

        const contrabandIcons = ['🔫', '💊', '📜', '💣', '🪙'];

        for (let i = 0; i < 20; i++) {
            const slot = document.createElement('div');
            slot.className = 'cargo-slot';
            slot.setAttribute('data-slot', i);

            // Скрытый значок (вопросительный знак)
            slot.innerHTML = '<span class="slot-hidden-icon">?</span>';

            // Сохраняем данные что в слоте
            slot._cargoType = 'unknown';
            slot._isContraband = (i === contrabandSlot);
            slot._itemIcon = slot._isContraband
                ? contrabandIcons[Math.floor(Math.random() * contrabandIcons.length)]
                : items[Math.floor(Math.random() * items.length)];

            slot.addEventListener('click', () => {
                if (slot.classList.contains('inspected')) return;

                slot.classList.add('inspected');
                slot.innerHTML = slot._itemIcon;

                if (slot._isContraband) {
                    slot.classList.add('contraband-found');
                    document.getElementById('cargo-info').innerHTML =
                        '<span style="color:#aa6a6a;">⚠ ОБНАРУЖЕНА КОНТРАБАНДА! ' + slot._itemIcon + '</span> — это запрещённый груз!';

                    // Добавляем несоответствие для посетителя
                    const disc = {
                        type: 'cargo_inspection_contraband',
                        description: 'При осмотре трюма обнаружена контрабанда! ' + slot._itemIcon,
                        fields: [{ doc: 'cargo_manifest', field: 'cargoName' }],
                        severity: 'critical'
                    };
                    visitor.discrepancies.push(disc);
                    Documents.highlightDiscrepancies(visitor);
                } else {
                    document.getElementById('cargo-info').textContent =
                        'Ячейка ' + (i + 1) + ': ' + slot._itemIcon + ' — обычный груз.';
                }
            });

            hold.appendChild(slot);
        }
    },

    // ============ АВТОМАСШТАБИРОВАНИЕ ============
    initScaling() {
        const container = document.getElementById('game-container');
        const GAME_WIDTH = 1280;
        const GAME_HEIGHT = 720;
        const ASPECT = GAME_WIDTH / GAME_HEIGHT;

        function updateScale() {
            const windowWidth = window.innerWidth;
            const windowHeight = window.innerHeight;

            let scale;
            if (windowWidth / windowHeight > ASPECT) {
                // Окно шире, чем игра — масштабируем по высоте
                scale = windowHeight / GAME_HEIGHT;
            } else {
                // Окно у же — масштабируем по ширине
                scale = windowWidth / GAME_WIDTH;
            }

            // Не масштабируем больше 100% для сохранения чёткости пиксель-арта
            scale = Math.min(scale, 1.0);
            // Не меньше 25% — иначе нечитаемо
            scale = Math.max(scale, 0.25);

            container.style.transform = 'scale(' + scale + ')';
            container.style.width = GAME_WIDTH + 'px';
            container.style.height = GAME_HEIGHT + 'px';
        }

        updateScale();
        window.addEventListener('resize', updateScale);
        window.addEventListener('orientationchange', () => {
            setTimeout(updateScale, 100);
        });
    }
};

// Автозапуск масштабирования при загрузке
window.addEventListener('DOMContentLoaded', () => {
    UI.initScaling();
});
