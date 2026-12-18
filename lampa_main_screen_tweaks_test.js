
/**
 * Lampa Main Screen Tweaks — TEST BUILD 0.1.1
 * Скрытие блоков главного экрана Lampa MOD
 */
(function () {
    'use strict';

    var PLUGIN = 'main_screen_tweaks_test';
    var STYLE_ID = 'lampa-main-screen-tweaks-test-style';

    function getBool(key) {
        try {
            var value = Lampa.Storage.field(PLUGIN + '_' + key);
            return value === true || value === 'true';
        } catch (e) {
            return false;
        }
    }

    function addStyle() {
        if (document.getElementById(STYLE_ID)) return;

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent =
            'body.lmst-hide-reactions .reactios,' +
            'body.lmst-hide-reactions [class*="reactios"],' +
            'body.lmst-hide-reactions [class*="reactions"] {' +
            'display:none!important}' +
            '[data-lmst-hidden="1"]{display:none!important}';

        (document.head || document.documentElement)
            .appendChild(style);
    }

    function getText(el) {
        return (el.innerText || el.textContent || '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    function findBlock(el) {
        var selectors = [
            '.items-line',
            '.items-line-wrap',
            '.home__line',
            '.category',
            '.category-full',
            'section'
        ];

        for (var i = 0; i < selectors.length; i++) {
            var block = el.closest(selectors[i]);

            if (block && block !== document.body &&
                block.querySelector(
                    '.card,.card--wide,.items-line__body,.items-line__content'
                )) {
                return block;
            }
        }

        return null;
    }

    function scan() {
        addStyle();

        // Сначала возвращаем блоки, скрытые предыдущим сканированием.
        document.querySelectorAll('[data-lmst-hidden="1"]')
            .forEach(function (el) {
                el.removeAttribute('data-lmst-hidden');
            });

        var hideEpisodes = getBool('hide_recent_episodes');
        var hideRecommendations = getBool('hide_recommendations');
        var hideReactions = getBool('hide_reactions');

        var headings = document.querySelectorAll(
            '.items-line__title,.items-line__head,' +
            '.category__title,.title,h1,h2,h3,' +
            '.selector__title,.activity__title'
        );

        var episodeWords = [
            'недавние выходы эпизодов',
            'новые серии',
            'последние серии',
            'recent episode releases',
            'new episodes',
            'latest episodes'
        ];

        var recommendationWords = [
            'рекомендации',
            'вам может понравиться',
            'похожие фильмы',
            'recommendations',
            'you may like'
        ];

        headings.forEach(function (heading) {
            var text = getText(heading);
            if (!text || text.length > 100) return;

            var matchEpisode = hideEpisodes &&
                episodeWords.some(function (word) {
                    return text.indexOf(word) !== -1;
                });

            var matchRecommendation = hideRecommendations &&
                recommendationWords.some(function (word) {
                    return text.indexOf(word) !== -1;
                });

            if (matchEpisode || matchRecommendation) {
                var block = findBlock(heading);
                if (block) {
                    block.setAttribute('data-lmst-hidden', '1');
                }
            }
        });

        document.body.classList.toggle(
            'lmst-hide-reactions',
            hideReactions
        );
    }

    var queued = false;

    function scheduleScan() {
        if (queued) return;
        queued = true;

        setTimeout(function () {
            queued = false;
            try {
                scan();
            } catch (e) {
                console.error('[Main Screen Tweaks]', e);
            }
        }, 300);
    }

    function addSettings() {
        if (!window.Lampa || !Lampa.SettingsApi) return;

        try {
            if (!Lampa.SettingsApi.getComponent(PLUGIN)) {
                Lampa.SettingsApi.addComponent({
                    component: PLUGIN,
                    name: 'Главный экран — тест',
                    icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M3 4h18v3H3zm0 6h11v3H3zm0 6h18v3H3z"/></svg>',
                    after: 'interface'
                });
            }

            var settings = [
                {
                    key: 'hide_reactions',
                    title: 'Скрыть блок реакций',
                    description: 'Не удаляет данные реакций.'
                },
                {
                    key: 'hide_recent_episodes',
                    title: 'Скрыть «Недавние выходы эпизодов»',
                    description: 'Скрывает соответствующий ряд главного экрана.'
                },
                {
                    key: 'hide_recommendations',
                    title: 'Скрыть рекомендации',
                    description: 'Скрывает ряды рекомендаций.'
                }
            ];

            settings.forEach(function (item) {
                var name = PLUGIN + '_' + item.key;

                if (Lampa.SettingsApi.getParam &&
                    Lampa.SettingsApi.getParam(name)) return;

                Lampa.SettingsApi.addParam({
                    component: PLUGIN,
                    param: {
                        name: name,
                        type: 'trigger',
                        default: false
                    },
                    field: {
                        name: item.title,
                        description: item.description
                    },
                    onChange: scheduleScan
                });
            });
        } catch (e) {
            console.error('[Main Screen Tweaks] Settings error', e);
        }
    }

    function start() {
        if (start.done || !window.Lampa) return;
        start.done = true;

        addSettings();
        scan();

        try {
            new MutationObserver(scheduleScan).observe(
                document.documentElement,
                { childList: true, subtree: true }
            );
        } catch (e) {}

        try {
            if (Lampa.Listener && Lampa.Listener.follow) {
                ['app', 'activity', 'full'].forEach(function (eventName) {
                    Lampa.Listener.follow(eventName, function (event) {
                        if (!event || event.type === 'ready') {
                            addSettings();
                        }
                        scheduleScan();
                    });
                });
            }
        } catch (e) {}
    }

    var attempts = 0;
    var timer = setInterval(function () {
        attempts++;

        if (window.Lampa) {
            clearInterval(timer);
            start();
        } else if (attempts >= 40) {
            clearInterval(timer);
        }
    }, 500);
})();
