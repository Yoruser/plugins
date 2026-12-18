(function () {
    'use strict';

    var PLUGIN = 'main_screen_tweaks_test';
    var STYLE_ID = 'lmst-safe-style';

    var initialized = false;
    var settingsComponentAdded = false;
    var settingsParamsAdded = {};
    var observerStarted = false;
    var scanTimer = null;
    var settingsTimer = null;

    var OPTIONS = [
        {
            key: 'hide_reactions',
            name: 'Скрыть блок реакций',
            description: 'Убирает блоки реакций с главного экрана.',
            defaultValue: false
        },
        {
            key: 'hide_recent_episodes',
            name: 'Скрыть недавние выходы эпизодов',
            description: 'Убирает блоки с недавними выходами серий.',
            defaultValue: false
        },
        {
            key: 'hide_recommendations',
            name: 'Скрыть рекомендации',
            description: 'Убирает рекомендательные блоки на главном экране.',
            defaultValue: false
        }
    ];

    function log(message, error) {
        if (window.console && typeof console.log === 'function') {
            if (error) {
                console.error('[Main Screen Tweaks] ' + message, error);
            } else {
                console.log('[Main Screen Tweaks] ' + message);
            }
        }
    }

    function getLampa() {
        return window.Lampa || null;
    }

    function storageKey(key) {
        return PLUGIN + '_' + key;
    }

    function enabled(key) {
        var L = getLampa();

        try {
            if (L && L.Storage && typeof L.Storage.get === 'function') {
                var value = L.Storage.get(storageKey(key));

                if (value !== undefined && value !== null) {
                    return value === true || value === 'true' || value === 1;
                }
            }

            if (L && L.Storage && typeof L.Storage.field === 'function') {
                var stored = L.Storage.field(storageKey(key));

                if (stored !== undefined && stored !== null) {
                    return stored === true ||
                        stored === 'true' ||
                        stored === 1;
                }
            }
        } catch (e) {
            log('Не удалось прочитать настройку ' + key, e);
        }

        var option = OPTIONS.filter(function (item) {
            return item.key === key;
        })[0];

        return option ? option.defaultValue : false;
    }

    function addStyle() {
        if (document.getElementById(STYLE_ID)) return;

        var style = document.createElement('style');
        style.id = STYLE_ID;

        style.textContent = [
            'body.lmst-hide-reactions .reactios,',
            'body.lmst-hide-reactions [class*="reactios"],',
            'body.lmst-hide-reactions [class*="reactions"] {',
            '    display: none !important;',
            '}',

            '[data-lmst-hidden="1"] {',
            '    display: none !important;',
            '}'
        ].join('\n');

        (document.head || document.documentElement).appendChild(style);
    }

    function normalizeText(element) {
        if (!element) return '';

        return String(element.textContent || '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    function getBlock(element) {
        if (!element || typeof element.closest !== 'function') {
            return null;
        }

        return element.closest(
            '.items-line, ' +
            '.items-line-wrap, ' +
            '.home__line, ' +
            '.category-full, ' +
            'section'
        );
    }

    function hasCards(element) {
        if (!element || typeof element.querySelector !== 'function') {
            return false;
        }

        return !!element.querySelector(
            '.card, .card--wide, .card--collection, .items-line'
        );
    }

    function matchesAny(text, terms) {
        return terms.some(function (term) {
            return text.indexOf(term) !== -1;
        });
    }

    function scan() {
        if (!document.body) return;

        var hideReactions = enabled('hide_reactions');
        var hideEpisodes = enabled('hide_recent_episodes');
        var hideRecommendations = enabled('hide_recommendations');

        document.body.classList.toggle(
            'lmst-hide-reactions',
            hideReactions
        );

        var previouslyHidden = document.querySelectorAll(
            '[data-lmst-hidden="1"]'
        );

        Array.prototype.forEach.call(previouslyHidden, function (element) {
            element.removeAttribute('data-lmst-hidden');
        });

        if (!hideEpisodes && !hideRecommendations) return;

        var headings = document.querySelectorAll(
            '.items-line__title, ' +
            '.items-line__head, ' +
            '.category__title, ' +
            '.title, h1, h2, h3'
        );

        var episodeTerms = [
            'недавние выходы эпизодов',
            'недавние выходы серий',
            'новые эпизоды',
            'новые серии',
            'последние эпизоды',
            'последние серии',
            'recent episodes',
            'latest episodes',
            'new episodes'
        ];

        var recommendationTerms = [
            'рекомендации',
            'рекомендуем',
            'вам может понравиться',
            'похожие фильмы',
            'похожие сериалы',
            'similar movies',
            'similar series',
            'recommendations',
            'recommended for you'
        ];

        var hiddenBlocks = [];

        Array.prototype.forEach.call(headings, function (heading) {
            var text = normalizeText(heading);
            if (!text) return;

            var shouldHide =
                (hideEpisodes && matchesAny(text, episodeTerms)) ||
                (hideRecommendations &&
                    matchesAny(text, recommendationTerms));

            if (!shouldHide) return;

            var block = getBlock(heading);

            if (!block || !hasCards(block)) return;

            // Не обрабатываем один и тот же блок несколько раз.
            if (hiddenBlocks.indexOf(block) !== -1) return;

            hiddenBlocks.push(block);
            block.setAttribute('data-lmst-hidden', '1');
        });
    }

    function scheduleScan() {
        if (scanTimer) {
            clearTimeout(scanTimer);
        }

        scanTimer = setTimeout(function () {
            scanTimer = null;

            try {
                scan();
            } catch (e) {
                log('Ошибка сканирования главного экрана', e);
            }
        }, 300);
    }

    function addSettings() {
        var L = getLampa();

        if (!L || !L.SettingsApi) return false;

        var api = L.SettingsApi;

        if (
            typeof api.addComponent !== 'function' ||
            typeof api.addParam !== 'function'
        ) {
            return false;
        }

        if (!settingsComponentAdded) {
            try {
                api.addComponent({
                    component: PLUGIN,
                    name: 'Главный экран',
                    icon:
                        '<svg xmlns="http://www.w3.org/2000/svg" ' +
                        'width="24" height="24" viewBox="0 0 24 24">' +
                        '<path fill="currentColor" d="' +
                        'M3 3h8v8H3zm10 0h8v5h-8zm0 7h8v11h-8z' +
                        'M3 13h8v8H3z"/></svg>'
                });

                settingsComponentAdded = true;
            } catch (e) {
                log('Не удалось создать раздел настроек', e);
                return false;
            }
        }

        OPTIONS.forEach(function (option) {
            if (settingsParamsAdded[option.key]) return;

            try {
                api.addParam({
                    component: PLUGIN,

                    param: {
                        name: storageKey(option.key),
                        type: 'trigger',
                        default: option.defaultValue
                    },

                    field: {
                        name: option.name,
                        description: option.description
                    },

                    onChange: function () {
                        scheduleScan();
                    }
                });

                settingsParamsAdded[option.key] = true;
            } catch (e) {
                log('Не удалось добавить настройку ' + option.key, e);
            }
        });

        var allAdded = OPTIONS.every(function (option) {
            return settingsParamsAdded[option.key] === true;
        });

        if (allAdded) {
            log('Раздел настроек зарегистрирован');
        }

        return allAdded;
    }

    function setupObserver() {
        if (observerStarted) return;

        if (typeof MutationObserver !== 'undefined') {
            try {
                var observer = new MutationObserver(function () {
                    scheduleScan();
                });

                observer.observe(document.documentElement, {
                    childList: true,
                    subtree: true
                });

                observerStarted = true;
            } catch (e) {
                log('Не удалось запустить наблюдение за страницей', e);
            }
        }

        var L = getLampa();

        if (
            L &&
            L.Listener &&
            typeof L.Listener.follow === 'function'
        ) {
            ['app', 'activity', 'full'].forEach(function (eventName) {
                try {
                    L.Listener.follow(eventName, function () {
                        scheduleScan();
                    });
                } catch (e) {
                    log('Не удалось подписаться на событие ' + eventName, e);
                }
            });
        }
    }

    function initialize() {
        var L = getLampa();

        if (!L) return;

        try {
            addStyle();
            addSettings();
            setupObserver();
            scan();

            initialized = true;
        } catch (e) {
            log('Ошибка инициализации', e);
        }
    }

    function retrySettings() {
        if (settingsTimer) return;

        var attempts = 0;
        var maxAttempts = 40;

        settingsTimer = setInterval(function () {
            attempts++;

            var L = getLampa();

            if (L) {
                initialize();

                if (
                    settingsComponentAdded &&
                    OPTIONS.every(function (option) {
                        return settingsParamsAdded[option.key] === true;
                    })
                ) {
                    clearInterval(settingsTimer);
                    settingsTimer = null;
                    return;
                }
            }

            if (attempts >= maxAttempts) {
                clearInterval(settingsTimer);
                settingsTimer = null;

                if (!settingsComponentAdded) {
                    log(
                        'Не удалось зарегистрировать настройки. ' +
                        'Проверь доступность SettingsApi.'
                    );
                }
            }
        }, 500);
    }

    function start() {
        initialize();
        retrySettings();
    }

    // Не запускаем плагин повторно, если файл подключён дважды.
    if (window.LampaMainScreenTweaksLoaded) {
        return;
    }

    window.LampaMainScreenTweaksLoaded = true;

    var L = getLampa();

    // Если приложение уже готово — запускаемся сразу.
    if (window.appready) {
        start();
    } else if (
        L &&
        L.Listener &&
        typeof L.Listener.follow === 'function'
    ) {
        // Ожидаем готовности приложения, а не только объекта Lampa.
        try {
            L.Listener.follow('app', function (event) {
                if (event && event.type === 'ready') {
                    start();
                }
            });
        } catch (e) {
            log('Не удалось подписаться на готовность приложения', e);
        }

        // Резервный запуск, если событие ready уже прошло
        // или в конкретной сборке оно не приходит.
        start();
    } else {
        start();
    }
})();
