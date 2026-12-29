(function () {
    'use strict';

    var PLUGIN_ID = 'online_mod_autoplay';
    var PLUGIN_VERSION = '1.1.0';
    var ARM_TTL_MS = 25000;
    var BYPASS_TTL_MS = 2500;
    var DEEP_LINK_TTL_MS = 45000;
    var CARD_WAIT_INTERVAL_MS = 120;
    var CARD_WAIT_TIMEOUT_MS = 8000;
    var CLICK_DELAY_MS = 150;

    var autoplayArmedAt = 0;
    var bypassNextSelectAt = 0;
    var bypassNextOnlineModAt = 0;
    var pendingDeepLink = null;
    var armedFullCard = null;
    var lastConsumedDeepLinkRef = null;
    var deepLinkWatcherInstalled = false;

    function now() {
        return Date.now ? Date.now() : new Date().getTime();
    }

    function log() {
        try {
            var args = Array.prototype.slice.call(arguments);
            args.unshift('[OnlineModAutoplay]');
            console.log.apply(console, args);
        } catch (e) {}
    }

    function getBoolSetting(name, defaultValue) {
        try {
            if (window.Lampa && Lampa.Storage) {
                if (typeof Lampa.Storage.field === 'function') {
                    var fieldVal = Lampa.Storage.field(name);
                    if (typeof fieldVal === 'boolean') return fieldVal;
                    if (fieldVal === 'true') return true;
                    if (fieldVal === 'false') return false;
                }
                if (typeof Lampa.Storage.get === 'function') {
                    var rawVal = Lampa.Storage.get(name, defaultValue);
                    if (typeof rawVal === 'boolean') return rawVal;
                    if (rawVal === 'true') return true;
                    if (rawVal === 'false') return false;
                }
            }
        } catch (e) {}
        return defaultValue;
    }

    function getStringSetting(name, defaultValue) {
        try {
            if (window.Lampa && Lampa.Storage) {
                if (typeof Lampa.Storage.field === 'function') {
                    var fieldVal = Lampa.Storage.field(name);
                    if (typeof fieldVal === 'string' && fieldVal.length) return fieldVal;
                }
                if (typeof Lampa.Storage.get === 'function') {
                    var rawVal = Lampa.Storage.get(name, defaultValue);
                    if (typeof rawVal === 'string' && rawVal.length) return rawVal;
                }
            }
        } catch (e) {}
        return defaultValue;
    }

    function isEnabled() {
        return getBoolSetting('online_mod_autoplay_enabled', true);
    }

    function getCardAutoplayMode() {
        var mode = getStringSetting('online_mod_autoplay_card_open', 'off');
        if (mode === 'deeplink' || mode === 'always') return mode;
        return 'off';
    }

    function extractCardId(obj, data) {
        if (obj) {
            if (obj.id !== undefined && obj.id !== null && obj.id !== '') return String(obj.id);
            if (obj.card && obj.card.id !== undefined && obj.card.id !== null && obj.card.id !== '') return String(obj.card.id);
            if (obj.movie && obj.movie.id !== undefined && obj.movie.id !== null && obj.movie.id !== '') return String(obj.movie.id);
        }
        if (data && data.movie && data.movie.id !== undefined && data.movie.id !== null && data.movie.id !== '') {
            return String(data.movie.id);
        }
        return '';
    }

    function extractMethod(obj, data) {
        if (obj && typeof obj.method === 'string' && obj.method) return obj.method;
        if (data && data.movie) {
            return (data.movie.number_of_seasons || data.movie.first_air_date) ? 'tv' : 'movie';
        }
        return '';
    }

    function recordDeepLink(val) {
        if (!val || typeof val !== 'object') return;
        if (val.component && val.component !== 'full') return;

        var cardId = extractCardId(val);
        if (!cardId) return;

        pendingDeepLink = {
            id: cardId,
            method: extractMethod(val),
            ref: val,
            at: now(),
            consumed: false
        };
        log('Captured deep link for card:', cardId, pendingDeepLink.method || '');
    }

    function recordUrlDeepLink() {
        try {
            var loc = window.location;
            if (!loc) return;
            var combined = String(loc.search || '') + '&' + String(loc.hash || '');
            var cardMatch = combined.match(/(?:^|[?&#])card=(\d+)/);
            if (!cardMatch || !cardMatch[1]) return;

            var mediaMatch = combined.match(/(?:^|[?&#])media=(movie|tv)/);
            pendingDeepLink = {
                id: String(cardMatch[1]),
                method: mediaMatch && mediaMatch[1] ? mediaMatch[1] : '',
                ref: null,
                at: now(),
                consumed: false
            };
            log('Captured URL deep link for card:', pendingDeepLink.id, pendingDeepLink.method || '');
        } catch (e) {}
    }

    function installDeepLinkWatcher() {
        if (deepLinkWatcherInstalled) return;
        deepLinkWatcherInstalled = true;

        try {
            if (window.start_deep_link && typeof window.start_deep_link === 'object') {
                recordDeepLink(window.start_deep_link);
            } else {
                recordUrlDeepLink();
            }
        } catch (e) {}

        try {
            var currentDeepLink = window.start_deep_link;
            Object.defineProperty(window, 'start_deep_link', {
                configurable: true,
                enumerable: true,
                get: function () {
                    return currentDeepLink;
                },
                set: function (val) {
                    currentDeepLink = val;
                    if (val && typeof val === 'object') {
                        recordDeepLink(val);
                    }
                }
            });
        } catch (e) {
            log('start_deep_link defineProperty fallback active');
        }
    }

    function syncDeepLinkFromGlobal() {
        try {
            var dl = window.start_deep_link;
            if (dl && typeof dl === 'object' && dl !== lastConsumedDeepLinkRef) {
                if (!pendingDeepLink || pendingDeepLink.ref !== dl) {
                    recordDeepLink(dl);
                }
            }
        } catch (e) {}
    }

    function matchesCard(entry, obj, data) {
        if (!entry) return false;
        var cardId = extractCardId(obj, data);
        if (!cardId || cardId !== entry.id) return false;
        var method = extractMethod(obj, data);
        if (entry.method && method && entry.method !== method) return false;
        return true;
    }

    function consumePendingDeepLink(obj, data) {
        syncDeepLinkFromGlobal();
        if (!pendingDeepLink || pendingDeepLink.consumed) return false;

        if (now() - pendingDeepLink.at > DEEP_LINK_TTL_MS) {
            pendingDeepLink = null;
            return false;
        }

        if (!matchesCard(pendingDeepLink, obj, data)) return false;

        pendingDeepLink.consumed = true;
        if (pendingDeepLink.ref) {
            lastConsumedDeepLinkRef = pendingDeepLink.ref;
        }
        return true;
    }

    function consumeArmedFullCard(obj, data) {
        if (!armedFullCard) return false;
        if (now() - armedFullCard.at > DEEP_LINK_TTL_MS) {
            armedFullCard = null;
            return false;
        }
        if (!matchesCard(armedFullCard, obj, data)) return false;

        armedFullCard = null;
        return true;
    }

    function armAutoplay() {
        autoplayArmedAt = now();
    }

    function consumeArmedAutoplay() {
        if (!autoplayArmedAt) return false;
        var active = now() - autoplayArmedAt <= ARM_TTL_MS;
        autoplayArmedAt = 0;
        return active;
    }

    function consumeBypassSelect() {
        if (!bypassNextSelectAt) return false;
        var active = now() - bypassNextSelectAt <= BYPASS_TTL_MS;
        bypassNextSelectAt = 0;
        return active;
    }

    function consumeBypassOnlineMod() {
        if (!bypassNextOnlineModAt) return false;
        var active = now() - bypassNextOnlineModAt <= BYPASS_TTL_MS;
        bypassNextOnlineModAt = 0;
        return active;
    }

    function initLang() {
        if (!Lampa.Lang || typeof Lampa.Lang.add !== 'function') return;

        Lampa.Lang.add({
            oma_title: {
                ru: 'Автозапуск Онлайн Мод',
                uk: 'Автозапуск Онлайн Мод',
                be: 'Аўтазапуск Анлайн Мод',
                en: 'Online Mod Autoplay',
                de: 'Online Mod Autoplay',
                es: 'Online Mod Autoplay'
            },
            oma_enabled: {
                ru: 'Включить автозапуск',
                uk: 'Увімкнути автозапуск',
                be: 'Уключыць аўтазапуск',
                en: 'Enable autoplay',
                de: 'Autoplay aktivieren',
                es: 'Activar reproducción automática'
            },
            oma_enabled_descr: {
                ru: 'При нажатии «Смотреть» сразу открывать Онлайн Мод и запускать первый перевод. Долгое нажатие на «Смотреть» открывает выбор источника.',
                uk: 'При натисканні «Дивитися» одразу відкривати Онлайн Мод і запускати перший переклад. Довге натискання на «Дивитися» відкриває вибір джерела.',
                be: 'Пры націску «Глядзець» адразу адкрываць Анлайн Мод і запускаць першы пераклад. Доўгі націск адкрывае выбар крыніцы.',
                en: 'Pressing Watch immediately opens Online Mod and plays the first translation. Long-press Watch to open the source menu.',
                de: 'Ein Klick auf Ansehen öffnet sofort Online Mod und startet die erste Übersetzung. Langer Druck öffnet das Quellen-Menü.',
                es: 'Al pulsar Ver se abre Online Mod y se reproduce la primera traducción. Pulsación larga abre el menú de fuentes.'
            },
            oma_card_open: {
                ru: 'Автонажатие «Смотреть» на карточке',
                uk: 'Автонатискання «Дивитися» на картці',
                be: 'Аўтанаціск «Глядзець» на картцы',
                en: 'Auto-press Watch on card open',
                de: '„Ansehen“ auf Filmkarte automatisch drücken',
                es: 'Pulsar «Ver» automáticamente al abrir ficha'
            },
            oma_card_open_descr: {
                ru: 'Автоматически нажимает «Смотреть» при открытии карточки. Режим «Только по ссылке» срабатывает при открытии через ADB / внешнюю ссылку (например, TMDB), не мешая обычному просмотру каталога.',
                uk: 'Автоматично натискає «Дивитися» при відкритті картки. Режим «Тільки за посиланням» спрацьовує при відкритті через ADB / зовнішнє посилання (наприклад, TMDB), не заважаючи звичайному перегляду каталогу.',
                be: 'Аўтаматычна націскае «Глядзець» пры адкрыцці карткі. Рэжым «Толькі па спасылцы» спрацоўвае пры адкрыцці праз ADB / знешнюю спасылку (напрыклад, TMDB), не замінаючы звычайнаму прагляду каталога.',
                en: 'Automatically presses Watch when a card opens. "Deep links only" triggers on external/ADB links (e.g., TMDB URLs) without affecting normal catalog browsing.',
                de: 'Drückt beim Öffnen einer Karte automatisch auf „Ansehen“. „Nur über Link“ reagiert auf ADB-/Deep-Links (z. B. TMDB), ohne das normale Stöbern zu stören.',
                es: 'Pulsa «Ver» automáticamente al abrir una ficha. «Solo enlaces externos» se activa con enlaces ADB / Deep Link (p. ej., TMDB) sin afectar la navegación normal.'
            },
            oma_card_open_off: {
                ru: 'Выкл',
                uk: 'Вимк',
                be: 'Выкл',
                en: 'Off',
                de: 'Aus',
                es: 'Desactivado'
            },
            oma_card_open_deeplink: {
                ru: 'Только по ссылке (ADB / Deep Link)',
                uk: 'Тільки за посиланням (ADB / Deep Link)',
                be: 'Толькі па спасылцы (ADB / Deep Link)',
                en: 'Deep links only (ADB / URL)',
                de: 'Nur über Link (ADB / Deep Link)',
                es: 'Solo enlaces externos (ADB / Deep Link)'
            },
            oma_card_open_always: {
                ru: 'Всегда при открытии карточки',
                uk: 'Завжди при відкритті картки',
                be: 'Заўсёды пры адкрыцці карткі',
                en: 'Always on card open',
                de: 'Immer beim Öffnen einer Karte',
                es: 'Siempre al abrir una ficha'
            },
            oma_single_folder: {
                ru: 'Автовыбор единственной папки',
                uk: 'Автовибір єдиної папки',
                be: 'Аўтавыбар адзінай папкі',
                en: 'Auto-enter single folder',
                de: 'Einzelnen Ordner automatisch öffnen',
                es: 'Abrir carpeta única automáticamente'
            },
            oma_single_folder_descr: {
                ru: 'Если балансер вернул одну папку с фильмом, автоматически открывать её и запускать первый перевод.',
                uk: 'Якщо балансер повернув одну папку з фільмом, автоматично відкривати її та запускати перший переклад.',
                be: 'Калі балансір вярнуў адну папку з фільмам, аўтаматычна адкрываць яе і запускаць першы пераклад.',
                en: 'If a balancer returns a single matching movie folder, open it automatically and play the first translation.',
                de: 'Wenn ein Balancer genau einen Filmordner zurückgibt, wird dieser automatisch geöffnet und abgespielt.',
                es: 'Si un balanceador devuelve una sola carpeta, se abre automáticamente y reproduce la primera traducción.'
            },
            oma_serial_resume: {
                ru: 'Сериалы: последняя просмотренная серия',
                uk: 'Серіали: остання переглянута серія',
                be: 'Серыялы: апошняя прагледжаная серыя',
                en: 'TV series: resume last viewed episode',
                de: 'Serien: zuletzt gesehene Episode fortsetzen',
                es: 'Series: reanudar último episodio visto'
            },
            oma_serial_resume_descr: {
                ru: 'Если выключено — всегда запускается первый элемент в списке. Если включено — для сериалов выбирается последняя просмотренная серия.',
                uk: 'Якщо вимкнено — завжди запускається перший елемент у списку. Якщо увімкнено — для серіалів вибирається остання переглянута серія.',
                be: 'Калі выключана — заўсёды запускаецца першы элемент у спісе. Калі ўключана — для серыялаў выбіраецца апошняя прагледжаная серыя.',
                en: 'When off, always plays the first item in the list. When on, resumes the last viewed episode for TV series.',
                de: 'Aus: immer der erste Eintrag. Ein: zuletzt gesehene Episode bei Serien fortsetzen.',
                es: 'Desactivado: siempre el primer elemento. Activado: reanuda el último episodio visto en series.'
            },
            oma_noty: {
                ru: 'Показывать уведомление при запуске',
                uk: 'Показувати сповіщення при запуску',
                be: 'Паказваць апавяшчэнне пры запуску',
                en: 'Show toast on autoplay',
                de: 'Benachrichtigung beim Start anzeigen',
                es: 'Mostrar notificación al iniciar'
            },
            oma_launching: {
                ru: 'Автозапуск: Онлайн Мод',
                uk: 'Автозапуск: Онлайн Мод',
                be: 'Аўтазапуск: Анлайн Мод',
                en: 'Autoplay: Online Mod',
                de: 'Autoplay: Online Mod',
                es: 'Autoplay: Online Mod'
            }
        });
    }

    function initSettings() {
        if (!Lampa.SettingsApi || typeof Lampa.SettingsApi.addComponent !== 'function') return;
        if (typeof Lampa.SettingsApi.getComponent === 'function' && Lampa.SettingsApi.getComponent(PLUGIN_ID)) return;

        var icon = '<svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">' +
            '<circle cx="64" cy="64" r="54" stroke="currentColor" stroke-width="12"/>' +
            '<path d="M52 40L94 64L52 88V40Z" fill="currentColor"/>' +
            '</svg>';

        Lampa.SettingsApi.addComponent({
            component: PLUGIN_ID,
            icon: icon,
            name: Lampa.Lang.translate('oma_title')
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'online_mod_autoplay_enabled',
                type: 'trigger',
                'default': true
            },
            field: {
                name: Lampa.Lang.translate('oma_enabled'),
                description: Lampa.Lang.translate('oma_enabled_descr')
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'online_mod_autoplay_card_open',
                type: 'select',
                values: {
                    off: Lampa.Lang.translate('oma_card_open_off'),
                    deeplink: Lampa.Lang.translate('oma_card_open_deeplink'),
                    always: Lampa.Lang.translate('oma_card_open_always')
                },
                'default': 'off'
            },
            field: {
                name: Lampa.Lang.translate('oma_card_open'),
                description: Lampa.Lang.translate('oma_card_open_descr')
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'online_mod_autoplay_single_folder',
                type: 'trigger',
                'default': true
            },
            field: {
                name: Lampa.Lang.translate('oma_single_folder'),
                description: Lampa.Lang.translate('oma_single_folder_descr')
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'online_mod_autoplay_serial_resume',
                type: 'trigger',
                'default': false
            },
            field: {
                name: Lampa.Lang.translate('oma_serial_resume'),
                description: Lampa.Lang.translate('oma_serial_resume_descr')
            }
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: {
                name: 'online_mod_autoplay_noty',
                type: 'trigger',
                'default': false
            },
            field: {
                name: Lampa.Lang.translate('oma_noty')
            }
        });
    }

    function isSourceSelectMenu(params) {
        if (!params || !Array.isArray(params.items) || !params.items.length) return false;

        var hasButtonItem = false;
        for (var i = 0; i < params.items.length; i++) {
            var item = params.items[i];
            if (item && item.btn && typeof item.btn.hasClass === 'function' && item.btn.hasClass('full-start__button')) {
                hasButtonItem = true;
                break;
            }
        }

        if (!hasButtonItem) return false;

        var sourceTitle = Lampa.Lang && typeof Lampa.Lang.translate === 'function'
            ? Lampa.Lang.translate('settings_rest_source')
            : '';

        if (sourceTitle && params.title === sourceTitle) return true;

        // Fallback for custom localizations: every non-add_source item carries a card button
        for (var j = 0; j < params.items.length; j++) {
            var entry = params.items[j];
            if (!entry) return false;
            if (!entry.add_source && !(entry.btn && typeof entry.btn.hasClass === 'function' && entry.btn.hasClass('full-start__button'))) {
                return false;
            }
        }

        return true;
    }

    function findOnlineModItem(items) {
        var i, item, subtitle, attrSubtitle;

        // Primary match: exact online_mod button class
        for (i = 0; i < items.length; i++) {
            item = items[i];
            if (item && item.btn && typeof item.btn.hasClass === 'function' && item.btn.hasClass('view--online_mod')) {
                return item;
            }
        }

        // Secondary match: data-subtitle / subtitle starts with or contains online_mod
        for (i = 0; i < items.length; i++) {
            item = items[i];
            if (!item || !item.btn) continue;

            subtitle = typeof item.subtitle === 'string' ? item.subtitle.toLowerCase() : '';
            attrSubtitle = typeof item.btn.attr === 'function' ? String(item.btn.attr('data-subtitle') || '').toLowerCase() : '';

            if (subtitle.indexOf('online_mod') !== -1 || attrSubtitle.indexOf('online_mod') !== -1) {
                return item;
            }
        }

        return null;
    }

    function hookSelectShow() {
        if (!Lampa.Select || typeof Lampa.Select.show !== 'function') return;
        if (Lampa.Select.show.__oma_wrapped) return;

        var origShow = Lampa.Select.show;

        var wrappedShow = function (params) {
            try {
                if (isEnabled() && isSourceSelectMenu(params)) {
                    if (consumeBypassSelect()) {
                        // User explicitly requested the Source menu via long-press on Watch.
                        // If they manually pick Online Mod from this menu, don't force autoplay.
                        if (typeof params.onSelect === 'function') {
                            var origOnSelect = params.onSelect;
                            var clonedParams = Object.assign ? Object.assign({}, params) : params;
                            clonedParams.onSelect = function (selected) {
                                bypassNextOnlineModAt = now();
                                return origOnSelect.apply(this, arguments);
                            };
                            return origShow.call(this, clonedParams);
                        }
                        return origShow.apply(this, arguments);
                    }

                    var onlineModItem = findOnlineModItem(params.items);
                    if (onlineModItem && typeof params.onSelect === 'function') {
                        log('Intercepted source menu -> selecting online_mod');
                        armAutoplay();
                        params.onSelect(onlineModItem);
                        return;
                    }
                }
            } catch (e) {
                log('Select.show hook error:', e);
            }

            return origShow.apply(this, arguments);
        };

        wrappedShow.__oma_wrapped = true;
        Lampa.Select.show = wrappedShow;
    }

    function isInstanceActive(instance) {
        try {
            var active = Lampa.Activity && typeof Lampa.Activity.active === 'function'
                ? Lampa.Activity.active()
                : null;
            if (!active || active.activity !== instance.activity) return false;
            if (typeof instance.inActivity === 'function' && !instance.inActivity()) return false;
            return true;
        } catch (e) {
            return false;
        }
    }

    function pickTargetItem(instance, object, appendedItems) {
        var useSerialResume = getBoolSetting('online_mod_autoplay_serial_resume', false);

        if (useSerialResume && object && object.movie && object.movie.number_of_seasons) {
            try {
                var rendered = typeof instance.render === 'function' ? instance.render() : null;
                if (rendered && rendered.length) {
                    var lastViewed = rendered.find('.selector.online').find('.torrent-item__viewed').parent().last();
                    if (lastViewed && lastViewed.length) {
                        return lastViewed.eq(0);
                    }
                }
            } catch (e) {}
        }

        if (appendedItems && appendedItems.length) {
            return appendedItems[0];
        }

        try {
            var html = typeof instance.render === 'function' ? instance.render() : null;
            if (html && html.length) {
                var first = html.find('.selector.online').eq(0);
                if (first && first.length) return first;
            }
        } catch (e) {}

        return null;
    }

    function attachAutoplayToInstance(instance, object) {
        if (!instance || !isEnabled()) return;

        var pendingPlay = consumeArmedAutoplay();
        if (!pendingPlay) return;

        log('Armed autoplay for online_mod activity');

        var destroyed = false;
        var autoEnteredFolder = false;
        var appendedItems = [];
        var timer = null;

        function clearTimer() {
            if (timer) {
                clearTimeout(timer);
                timer = null;
            }
        }

        function cancelAutoplay() {
            pendingPlay = false;
            clearTimer();
        }

        function schedule(fn, delay) {
            clearTimer();
            timer = setTimeout(function () {
                timer = null;
                fn();
            }, delay);
        }

        if (typeof instance.reset === 'function') {
            var origReset = instance.reset;
            instance.reset = function () {
                appendedItems = [];
                return origReset.apply(this, arguments);
            };
        }

        if (typeof instance.append === 'function') {
            var origAppend = instance.append;
            instance.append = function (item) {
                if (item && item.length) {
                    appendedItems.push(item);
                }
                return origAppend.apply(this, arguments);
            };
        }

        if (typeof instance.changeBalanser === 'function') {
            var origChangeBalanser = instance.changeBalanser;
            instance.changeBalanser = function () {
                // User manually changed balancer — stop auto-triggering
                cancelAutoplay();
                return origChangeBalanser.apply(this, arguments);
            };
        }

        if (typeof instance.empty === 'function') {
            var origEmpty = instance.empty;
            instance.empty = function () {
                cancelAutoplay();
                return origEmpty.apply(this, arguments);
            };
        }

        if (typeof instance.similars === 'function') {
            var origSimilars = instance.similars;
            instance.similars = function (json) {
                var res = origSimilars.apply(this, arguments);

                if (
                    pendingPlay &&
                    !destroyed &&
                    !autoEnteredFolder &&
                    getBoolSetting('online_mod_autoplay_single_folder', true) &&
                    Array.isArray(json) &&
                    json.length === 1 &&
                    appendedItems.length === 1
                ) {
                    autoEnteredFolder = true;
                    var folderItem = appendedItems[0];
                    log('Single folder returned by balancer -> entering automatically');
                    schedule(function () {
                        if (!pendingPlay || destroyed || !isInstanceActive(instance)) return;
                        folderItem.trigger('hover:enter');
                    }, CLICK_DELAY_MS);
                }

                return res;
            };
        }

        if (typeof instance.start === 'function') {
            var origStart = instance.start;
            instance.start = function (first_select) {
                var res = origStart.apply(this, arguments);

                if (pendingPlay && first_select && !destroyed && isInstanceActive(instance)) {
                    var targetItem = pickTargetItem(instance, object, appendedItems);
                    if (targetItem && targetItem.length) {
                        // Disarm immediately so pressing Back from Player never loops
                        pendingPlay = false;

                        log('Triggering playback on first translation');
                        schedule(function () {
                            if (destroyed || !isInstanceActive(instance)) return;

                            if (getBoolSetting('online_mod_autoplay_noty', false) && Lampa.Noty && typeof Lampa.Noty.show === 'function') {
                                Lampa.Noty.show(Lampa.Lang.translate('oma_launching'));
                            }

                            targetItem.trigger('hover:enter');
                        }, CLICK_DELAY_MS);
                    }
                }

                return res;
            };
        }

        if (typeof instance.back === 'function') {
            var origBack = instance.back;
            instance.back = function () {
                cancelAutoplay();
                return origBack.apply(this, arguments);
            };
        }

        if (typeof instance.pause === 'function') {
            var origPause = instance.pause;
            instance.pause = function () {
                clearTimer();
                return origPause.apply(this, arguments);
            };
        }

        if (typeof instance.destroy === 'function') {
            var origDestroy = instance.destroy;
            instance.destroy = function () {
                destroyed = true;
                cancelAutoplay();
                return origDestroy.apply(this, arguments);
            };
        }
    }

    function wrapOnlineModComponent(comp) {
        if (typeof comp !== 'function' || comp.__oma_wrapped) return comp;

        var WrappedOnlineMod = function (object) {
            var instance = new comp(object);
            try {
                attachAutoplayToInstance(instance, object);
            } catch (e) {
                log('Failed to attach autoplay to online_mod instance:', e);
            }
            return instance;
        };

        WrappedOnlineMod.__oma_wrapped = true;
        return WrappedOnlineMod;
    }

    function hookComponentAdd() {
        if (!Lampa.Component || typeof Lampa.Component.add !== 'function') return;
        if (Lampa.Component.add.__oma_wrapped) return;

        var origAdd = Lampa.Component.add;

        var wrappedAdd = function (name, comp) {
            if (name === 'online_mod' && typeof comp === 'function') {
                comp = wrapOnlineModComponent(comp);
            }
            return origAdd.call(this, name, comp);
        };

        wrappedAdd.__oma_wrapped = true;
        Lampa.Component.add = wrappedAdd;

        // If online_mod was already registered before this plugin loaded, wrap it immediately
        try {
            if (typeof Lampa.Component.get === 'function') {
                var existing = Lampa.Component.get('online_mod');
                if (typeof existing === 'function' && !existing.__oma_wrapped) {
                    Lampa.Component.add('online_mod', existing);
                }
            }
        } catch (e) {}
    }

    function isMinimalDeepLinkCard(obj) {
        if (!obj || obj.component !== 'full') return false;
        if (!obj.card || typeof obj.card !== 'object') return false;
        if (obj.card.id === undefined || obj.card.id === null || obj.card.id === '') return false;
        if (
            obj.card.title ||
            obj.card.name ||
            obj.card.original_title ||
            obj.card.original_name ||
            obj.card.poster_path ||
            obj.card.backdrop_path ||
            obj.card.overview ||
            obj.card.release_date ||
            obj.card.first_air_date
        ) {
            return false;
        }
        return true;
    }

    function hookActivityPush() {
        if (!Lampa.Activity || typeof Lampa.Activity.push !== 'function') return;
        if (Lampa.Activity.push.__oma_wrapped) return;

        var origPush = Lampa.Activity.push;

        var wrappedPush = function (object) {
            try {
                if (object && object.component === 'full') {
                    var isDeepLink = consumePendingDeepLink(object) || isMinimalDeepLinkCard(object);
                    if (isDeepLink && isEnabled() && getCardAutoplayMode() !== 'off') {
                        object.__oma_deeplink = true;
                        armedFullCard = {
                            id: extractCardId(object),
                            method: extractMethod(object),
                            at: now()
                        };
                        log('Matched deep link in Activity.push for full card:', armedFullCard.id);
                    }
                }

                if (isEnabled() && object && object.component === 'online_mod') {
                    if (consumeBypassOnlineMod()) {
                        autoplayArmedAt = 0;
                    } else if (!autoplayArmedAt) {
                        var active = typeof Lampa.Activity.active === 'function' ? Lampa.Activity.active() : null;
                        if (active && active.component === 'full') {
                            log('Detected online_mod launch from full card -> arming autoplay');
                            armAutoplay();
                        }
                    }
                }
            } catch (e) {
                log('Activity.push hook error:', e);
            }

            return origPush.apply(this, arguments);
        };

        wrappedPush.__oma_wrapped = true;
        Lampa.Activity.push = wrappedPush;
    }

    function isElementVisible(el) {
        try {
            if (!el || !el.length) return false;
            var dom = el[0];
            if (!dom) return false;
            if (dom.offsetParent !== null) return true;
            if (typeof el.is === 'function') return el.is(':visible');
        } catch (e) {}
        return false;
    }

    function isFullActivityActive(activity) {
        try {
            if (!activity) return false;
            var active = Lampa.Activity && typeof Lampa.Activity.active === 'function'
                ? Lampa.Activity.active()
                : null;
            if (!active || active.component !== 'full' || active.activity !== activity) return false;
            return true;
        } catch (e) {
            return false;
        }
    }

    function findOnlineModButtonInCard(render) {
        if (!render || !render.length) return null;

        var primary = render.find('.view--online_mod').eq(0);
        if (primary && primary.length) return primary;

        var buttons = render.find('.full-start__button');
        for (var i = 0; i < buttons.length; i++) {
            var btn = buttons.eq(i);
            var subtitle = String(btn.attr('data-subtitle') || '').toLowerCase();
            if (subtitle.indexOf('online_mod') !== -1) {
                return btn;
            }
        }

        return null;
    }

    function shouldAutoOpenCard(object, data) {
        if (!isEnabled()) return false;

        var mode = getCardAutoplayMode();
        if (mode === 'off') return false;

        if (mode === 'always') {
            consumeArmedFullCard(object, data);
            consumePendingDeepLink(object, data);
            return true;
        }

        if (mode === 'deeplink') {
            if (object && object.__oma_deeplink) {
                object.__oma_deeplink = false;
                consumeArmedFullCard(object, data);
                return true;
            }
            if (consumeArmedFullCard(object, data)) return true;
            if (consumePendingDeepLink(object, data)) return true;
        }

        return false;
    }

    function triggerCardAutoPlay(activity) {
        if (!activity || activity.__oma_card_auto_triggered) return;
        activity.__oma_card_auto_triggered = true;

        var startedAt = now();
        log('Scheduled auto-press Watch on full card');

        function attempt() {
            if (!isEnabled() || getCardAutoplayMode() === 'off') return;
            if (!isFullActivityActive(activity)) return;

            var render = typeof activity.render === 'function' ? activity.render() : null;
            var onlineBtn = findOnlineModButtonInCard(render);

            if (onlineBtn && onlineBtn.length) {
                var playBtn = render.find('.button--play').eq(0);
                armAutoplay();

                if (playBtn && playBtn.length && isElementVisible(playBtn)) {
                    log('Online Mod ready on card -> pressing Watch button');
                    playBtn.trigger('hover:enter');
                } else {
                    log('Online Mod ready on card -> pressing online_mod button directly');
                    onlineBtn.trigger('hover:enter');
                }
                return;
            }

            if (now() - startedAt < CARD_WAIT_TIMEOUT_MS) {
                setTimeout(attempt, CARD_WAIT_INTERVAL_MS);
            } else {
                log('Timed out waiting for online_mod button on card');
            }
        }

        setTimeout(attempt, CLICK_DELAY_MS);
    }

    function bindFullCardLongPress(activity, render) {
        if (!activity || !render || !render.length || activity.__oma_longpress_bound) return;
        activity.__oma_longpress_bound = true;

        // Long-press on Watch button opens the regular Source menu (Trailers, Shots, etc.)
        render.on('hover:long', '.button--play', function () {
            if (!isEnabled()) return;
            bypassNextSelectAt = now();
            $(this).trigger('hover:enter');
        });
    }

    function checkActiveFullCardOnStart() {
        try {
            var active = Lampa.Activity && typeof Lampa.Activity.active === 'function'
                ? Lampa.Activity.active()
                : null;
            if (!active || active.component !== 'full' || !active.activity) return;

            var render = typeof active.activity.render === 'function' ? active.activity.render() : null;
            if (render && render.length) {
                bindFullCardLongPress(active.activity, render);
            }

            var hasButtons = render && render.length && (
                render.find('.button--play').length > 0 ||
                render.find('.view--online_mod').length > 0
            );

            if (hasButtons && shouldAutoOpenCard(active, active.card ? { movie: active.card } : null)) {
                triggerCardAutoPlay(active.activity);
            }
        } catch (e) {
            log('Active full card check error:', e);
        }
    }

    function hookFullCard() {
        if (!Lampa.Listener || typeof Lampa.Listener.follow !== 'function') return;

        Lampa.Listener.follow('full', function (e) {
            if (!e || e.type !== 'complite') return;

            try {
                var activity = e.object && e.object.activity ? e.object.activity : null;
                var render = activity && typeof activity.render === 'function'
                    ? activity.render()
                    : null;

                if (!render || !render.length) return;

                bindFullCardLongPress(activity, render);

                if (shouldAutoOpenCard(e.object, e.data)) {
                    triggerCardAutoPlay(activity);
                }
            } catch (err) {
                log('Full card listener error:', err);
            }
        });
    }

    function registerManifest() {
        try {
            if (!Lampa.Manifest) return;
            var manifest = {
                type: 'other',
                version: PLUGIN_VERSION,
                name: Lampa.Lang.translate('oma_title'),
                description: Lampa.Lang.translate('oma_enabled_descr'),
                component: PLUGIN_ID
            };
            Lampa.Manifest.plugins = manifest;
        } catch (e) {}
    }

    function startPlugin() {
        if (window.plugin_online_mod_autoplay_ready) return;
        window.plugin_online_mod_autoplay_ready = true;

        installDeepLinkWatcher();
        initLang();
        initSettings();
        registerManifest();
        hookSelectShow();
        hookActivityPush();
        hookComponentAdd();
        hookFullCard();
        checkActiveFullCardOnStart();

        log('Initialized v' + PLUGIN_VERSION);
    }

    installDeepLinkWatcher();

    if (window.appready) {
        startPlugin();
    } else if (window.Lampa && Lampa.Listener && typeof Lampa.Listener.follow === 'function') {
        Lampa.Listener.follow('app', function (e) {
            if (e && e.type === 'ready') startPlugin();
        });
    }
})();
