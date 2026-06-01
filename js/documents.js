// ============================================================
// DOCUMENTS MODULE — Генерация и проверка документов
// ============================================================

const Documents = {
    // Сгенерировать полный набор документов для посетителя
    generateVisitor(difficulty) {
        const visitor = {
            id: Date.now() + Math.random(),
            captainName: this.randomFrom(CAPTAIN_NAMES_FIRST) + ' ' + this.randomFrom(CAPTAIN_NAMES_LAST),
            captainEmotion: this.randomFrom(CAPTAIN_EMOTIONS),
            shipName: this.randomFrom(SHIP_NAMES),
            originPort: this.randomFrom(PORTS),
            destinationPort: PORTS.find(p => p.id === 'capital'), // всегда в Имперскую Гавань
            passport: null,
            cargoManifest: null,
            customsDeclaration: null,
            complianceCert: null,
            crewList: null,
            // Сценарий: легальный / контрабанда / ошибки в документах
            scenario: null,
            bribeAmount: 0,
            discrepancies: [],
            isDirty: false, // есть ли нарушения
            correctDecision: 'approve', // правильное решение
        };

        // Определяем сценарий
        visitor.scenario = this.selectScenario(difficulty);
        visitor.isDirty = visitor.scenario.type !== 'clean';

        // Генерируем документы в зависимости от сценария
        visitor.cargoManifest = this.generateCargoManifest(visitor);
        visitor.customsDeclaration = this.generateCustomsDeclaration(visitor);
        visitor.passport = this.generatePassport(visitor);
        visitor.complianceCert = this.generateComplianceCert(visitor);
        visitor.crewList = this.generateCrewList(visitor);

        // Вычисляем несоответствия
        visitor.discrepancies = this.findDiscrepancies(visitor);

        // Определяем правильное решение
        if (visitor.scenario.type === 'contraband' || visitor.scenario.type === 'banned_goods') {
            visitor.correctDecision = 'confiscate';
        } else if (visitor.scenario.type === 'forged_docs' || visitor.scenario.type === 'expired_visa') {
            visitor.correctDecision = 'detain';
        } else if (visitor.scenario.type === 'bribe_offer') {
            visitor.correctDecision = 'detain'; // честно — задержать
        } else {
            visitor.correctDecision = 'approve';
        }

        // Если есть взятка
        if (visitor.scenario.bribeAmount) {
            visitor.bribeAmount = visitor.scenario.bribeAmount;
        }

        return visitor;
    },

    selectScenario(difficulty) {
        // difficulty — число дней, чем больше, тем сложнее
        const roll = Math.random();
        const scenarios = [];

        // Чистый проход
        scenarios.push({ type: 'clean', weight: 0.35, description: 'Чистые документы' });

        // Контрабанда
        scenarios.push({ type: 'contraband', weight: 0.2, description: 'Контрабандный груз', contrabandCargo: this.getRandomContraband() });

        // Запрещённые товары
        scenarios.push({ type: 'banned_goods', weight: 0.15, description: 'Товар из списка запрещённых', bannedItem: this.getRandomBannedGood() });

        // Поддельные документы
        scenarios.push({ type: 'forged_docs', weight: 0.12, description: 'Поддельные печати или несовпадения', forgeType: this.randomFrom(['stamp', 'weight', 'name']) });

        // Просроченная виза
        scenarios.push({ type: 'expired_visa', weight: 0.1, description: 'Просроченная виза капитана' });

        // Предложение взятки
        const bribeAmount = 20 + Math.floor(Math.random() * 40);
        scenarios.push({ type: 'bribe_offer', weight: 0.08, description: 'Капитан предлагает взятку', bribeAmount: bribeAmount, isDirty: true });

        // Взвешенный случайный выбор
        const totalWeight = scenarios.reduce((s, sc) => s + sc.weight, 0);
        let r = Math.random() * totalWeight;
        for (const sc of scenarios) {
            r -= sc.weight;
            if (r <= 0) return sc;
        }
        return scenarios[0];
    },

    getRandomContraband() {
        const contraband = CARGO_TYPES.filter(c => c.category === 'contraband');
        return this.randomFrom(contraband);
    },

    getRandomBannedGood() {
        const id = this.randomFrom(BANNED_GOODS_BASE);
        return CARGO_TYPES.find(c => c.id === id) || CARGO_TYPES[8]; // weapons fallback
    },

    generateCargoManifest(visitor) {
        // Грузовая накладная (коносамент)
        const legalCargo = CARGO_TYPES.filter(c => c.legal && c.category !== 'contraband');
        const mainCargo = this.randomFrom(legalCargo);

        const quantity = 1 + Math.floor(Math.random() * 20);
        const totalWeight = mainCargo.weight_per_unit * quantity;

        const doc = {
            type: 'cargo_manifest',
            title: 'ГРУЗОВАЯ НАКЛАДНАЯ',
            fields: {
                shipName: { label: 'Судно', value: visitor.shipName },
                captain: { label: 'Капитан', value: visitor.captainName },
                origin: { label: 'Порт отправления', value: visitor.originPort.name },
                destination: { label: 'Порт назначения', value: visitor.destinationPort.name },
                cargoName: { label: 'Наименование груза', value: mainCargo.name },
                quantity: { label: 'Количество мест', value: quantity.toString() },
                totalWeight: { label: 'Общий вес (кг)', value: totalWeight.toString() },
                stamp: { label: 'Печать', value: 'real', isStamp: true }
            },
            stampReal: true
        };

        return doc;
    },

    generateCustomsDeclaration(visitor) {
        // Таможенная декларация
        const manifest = visitor.cargoManifest;
        const cargoName = manifest.fields.cargoName.value;
        const qty = parseInt(manifest.fields.quantity.value);
        const weight = parseInt(manifest.fields.totalWeight.value);

        let declaredCargo = cargoName;
        let declaredQty = qty;
        let declaredWeight = weight;

        // В зависимости от сценария, вносим несоответствия
        if (visitor.scenario.type === 'forged_docs') {
            if (visitor.scenario.forgeType === 'weight') {
                declaredWeight = weight - 50 - Math.floor(Math.random() * 100);
                if (declaredWeight < 10) declaredWeight = 10;
            } else if (visitor.scenario.forgeType === 'name') {
                const altCargo = this.randomFrom(CARGO_TYPES.filter(c => c.category === 'food' && c.name !== cargoName));
                declaredCargo = altCargo.name;
            }
        }

        if (visitor.scenario.type === 'contraband') {
            // Декларируют что-то легальное вместо контрабанды
            const fakeCargo = this.randomFrom(CARGO_TYPES.filter(c => c.legal && c.category !== 'contraband'));
            declaredCargo = fakeCargo.name;
            declaredWeight = fakeCargo.weight_per_unit * qty;
            declaredQty = qty;
        }

        const doc = {
            type: 'customs_declaration',
            title: 'ТАМОЖЕННАЯ ДЕКЛАРАЦИЯ',
            fields: {
                declarant: { label: 'Декларант', value: visitor.captainName },
                shipName: { label: 'Судно', value: visitor.shipName },
                cargoName: { label: 'Товар', value: declaredCargo },
                quantity: { label: 'Кол-во', value: declaredQty.toString() },
                weight: { label: 'Вес (кг)', value: declaredWeight.toString() },
                stamp: { label: 'Печать', value: 'real', isStamp: true }
            },
            stampReal: visitor.scenario.forgeType !== 'stamp'
        };

        return doc;
    },

    generatePassport(visitor) {
        // Паспорт / виза капитана
        const today = GameState ? GameState.day : 1;
        let visaExpiry = today + 5 + Math.floor(Math.random() * 30);

        if (visitor.scenario.type === 'expired_visa') {
            visaExpiry = today - 1 - Math.floor(Math.random() * 10);
        }

        const country = visitor.originPort.country;
        const countryName = COUNTRIES.find(c => c.id === country).adjective;

        const doc = {
            type: 'passport',
            title: 'ПАСПОРТ / ВИЗА',
            fields: {
                name: { label: 'Имя', value: visitor.captainName },
                nationality: { label: 'Гражданство', value: countryName },
                passportId: { label: '№ паспорта', value: 'P-' + Math.floor(Math.random() * 90000 + 10000) },
                visaExpiry: { label: 'Виза до (день)', value: visaExpiry.toString(), isDate: true },
                stamp: { label: 'Печать', value: 'real', isStamp: true }
            },
            stampReal: true,
            visaExpiry: visaExpiry
        };

        return doc;
    },

    generateComplianceCert(visitor) {
        // Сертификат соответствия
        const isFake = visitor.scenario.type === 'forged_docs' && visitor.scenario.forgeType === 'stamp';

        const doc = {
            type: 'compliance_cert',
            title: 'СЕРТИФИКАТ СООТВЕТСТВИЯ',
            fields: {
                cargoName: { label: 'Товар', value: visitor.cargoManifest.fields.cargoName.value },
                standard: { label: 'Стандарт', value: 'ИМП-СТ-' + Math.floor(Math.random() * 900 + 100) },
                issuedBy: { label: 'Выдан', value: 'Торговая Палата ' + visitor.originPort.name },
                stamp: { label: 'Печать', value: isFake ? 'fake' : 'real', isStamp: true }
            },
            stampReal: !isFake
        };

        return doc;
    },

    generateCrewList(visitor) {
        // Список экипажа
        const crewCount = 5 + Math.floor(Math.random() * 15);
        const crewMembers = [];
        for (let i = 0; i < crewCount; i++) {
            crewMembers.push(this.randomFrom(CAPTAIN_NAMES_FIRST) + ' ' + this.randomFrom(CAPTAIN_NAMES_LAST));
        }

        const doc = {
            type: 'crew_list',
            title: 'СПИСОК ЭКИПАЖА',
            fields: {
                shipName: { label: 'Судно', value: visitor.shipName },
                captain: { label: 'Капитан', value: visitor.captainName },
                crewCount: { label: 'Численность', value: crewCount.toString() },
                crewMembers: { label: 'Состав', value: crewMembers.join(', '), isLong: true }
            },
            stampReal: true
        };

        return doc;
    },

    findDiscrepancies(visitor) {
        const discrepancies = [];
        const manifest = visitor.cargoManifest;
        const declaration = visitor.customsDeclaration;
        const passport = visitor.passport;
        const cert = visitor.complianceCert;

        // Сравнение накладной и декларации
        if (manifest.fields.cargoName.value !== declaration.fields.cargoName.value) {
            discrepancies.push({
                type: 'cargo_mismatch',
                description: 'Название товара в накладной и декларации различаются!',
                fields: [
                    { doc: 'cargo_manifest', field: 'cargoName' },
                    { doc: 'customs_declaration', field: 'cargoName' }
                ],
                severity: 'high'
            });
        }

        if (manifest.fields.totalWeight.value !== declaration.fields.weight.value) {
            discrepancies.push({
                type: 'weight_mismatch',
                description: 'Вес груза в накладной (' + manifest.fields.totalWeight.value + ' кг) не совпадает с декларацией (' + declaration.fields.weight.value + ' кг)!',
                fields: [
                    { doc: 'cargo_manifest', field: 'totalWeight' },
                    { doc: 'customs_declaration', field: 'weight' }
                ],
                severity: 'high'
            });
        }

        if (manifest.fields.quantity.value !== declaration.fields.quantity.value) {
            discrepancies.push({
                type: 'quantity_mismatch',
                description: 'Количество мест в накладной и декларации не совпадает!',
                fields: [
                    { doc: 'cargo_manifest', field: 'quantity' },
                    { doc: 'customs_declaration', field: 'quantity' }
                ],
                severity: 'medium'
            });
        }

        // Проверка визы
        if (visitor.scenario.type === 'expired_visa') {
            discrepancies.push({
                type: 'expired_visa',
                description: 'Виза капитана просрочена!',
                fields: [{ doc: 'passport', field: 'visaExpiry' }],
                severity: 'high'
            });
        }

        // Проверка печатей
        if (!cert.stampReal) {
            discrepancies.push({
                type: 'fake_stamp',
                description: 'Печать на сертификате соответствия выглядит подозрительно!',
                fields: [{ doc: 'compliance_cert', field: 'stamp' }],
                severity: 'high'
            });
        }

        // Проверка на запрещённые товары
        if (visitor.scenario.type === 'contraband' || visitor.scenario.type === 'banned_goods') {
            const cargoName = manifest.fields.cargoName.value;
            const contrabandItem = visitor.scenario.type === 'contraband' ? visitor.scenario.contrabandCargo : visitor.scenario.bannedItem;
            if (contrabandItem) {
                discrepancies.push({
                    type: 'banned_item',
                    description: 'Товар "' + cargoName + '" является запрещённым к ввозу!',
                    fields: [{ doc: 'cargo_manifest', field: 'cargoName' }],
                    severity: 'critical'
                });
            }
        }

        return discrepancies;
    },

    // HTML для отображения документа
    renderDocument(doc, visitorIndex) {
        let html = '<div class="document-card" data-doc-type="' + doc.type + '" data-visitor="' + visitorIndex + '">';
        html += '<div class="doc-title">' + doc.title + '</div>';

        for (const [key, field] of Object.entries(doc.fields)) {
            if (field.isLong) continue; // не показываем длинные поля в общем виде
            html += '<div class="doc-field" data-field="' + key + '" data-doc="' + doc.type + '">';
            html += '<span class="doc-field-label">' + field.label + ': </span>';
            html += '<span class="doc-field-value">' + field.value + '</span>';
            html += '</div>';

            if (field.isStamp) {
                const stampClass = doc.stampReal ? 'stamp-real' : 'stamp-fake';
                const stampSymbol = doc.stampReal ? '✓' : '✗';
                html += '<div class="stamp ' + stampClass + '">' + stampSymbol + '</div>';
            }
        }

        html += '</div>';
        return html;
    },

    randomFrom(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    },

    // Подсветить несоответствия на всех документах текущего посетителя
    highlightDiscrepancies(visitor) {
        // Снимаем все подсветки
        document.querySelectorAll('.doc-field').forEach(el => {
            el.classList.remove('highlight-discrepancy', 'highlight-match');
        });

        if (!visitor) return;

        // Подсвечиваем расхождения
        for (const disc of visitor.discrepancies) {
            for (const fRef of disc.fields) {
                const selector = '.doc-field[data-doc="' + fRef.doc + '"][data-field="' + fRef.field + '"]';
                const elements = document.querySelectorAll(selector);
                elements.forEach(el => {
                    el.classList.add('highlight-discrepancy');
                });
            }
        }
    }
};

// Глобальная ссылка на GameState (будет установлена из game.js)
var GameState = null;
