
(function () {
    'use strict';

    var PLUGIN = 'main_screen_tweaks_test';
    var STYLE_ID = 'lmst-safe-style';
    var initialized = false;
    var settingsAdded = false;
    var scanQueued = false;

    function enabled(key) {
        try {
            return !!(
                window.Lampa &&
                Lampa.Storage &&
                Lampa.Storage.field(PLUGIN + '_' + key)
            );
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
            'body.lmst-hide-reactions [class*="reactions"]{' +
            'display:none!important}' +
            '[data-lmst-hidden="1"]{display:none!important}';

        (document.head || document.documentElement).appendChild(style);
    }

    function textOf(el) {
        return (el.innerText || el.textContent || '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    function scan() {
        if (!document.body) return;

        addStyle();

        document.querySelectorAll('[data-lmst-hidden="1"]')
            .forEach(function (el) {
                el.removeAttribute('data-lmst-hidden');
            });

        var hideEpisodes = enabled('hide_recent_episodes');
        var hideRecommendations = enabled('hide_recommendations');
        var hideReactions = enabled('hide_reactions');

        document.body.classList.toggle(
            'lmst-hide-reactions',
            hideReactions
        );

        var headings = document.querySelectorAll(
            '.items-line__title,.items-line__head,' +
            '.category__title,.title,h1,h2,h3'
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
            var title = textOf(heading);
            if (!title || title.length > 100) return;

            var matchEpisode = hideEpisodes &&
                episodeWords.some(function (word) {
                    return title.indexOf(word) !== -1;
                });

            var matchRecommendation = hideRecommendations &&
                recommendationWords.some(function (word) {
                    return title.indexOf(word) !== -1;
                });

            if (!matchEpisode && !matchRecommendation) return;

            var block = heading.closest(
                '.items-line,.items-line-wrap,.home__line,' +
                '.category,.category-full,section'
            );

            if (block && block !== document.body &&
                block.querySelector('.card,.card--wide')) {
                block.setAttribute('data-lmst-hidden', '1');
            }
        });
    }

    function scheduleScan() {
        if (scanQueued) return;
        scanQueued = true;

        setTimeout(function () {
            scanQueued = false;
            try {
                scan();
            } catch (e) {
                console.error('[Main Screen Tweaks] Scan error:', e);
            }
        }, 300);
    }

    function addSettings() {
        if (settingsAdded) return;

        if (!window.Lampa || !Lampa.SettingsApi ||
            typeof Lampa.SettingsApi.addComponent !== 'function' ||
            typeof Lampa.SettingsApi.addParam !== 'function') {
            return;
        }

        try {
            Lampa.SettingsApi.addComponent({
                component: PLUGIN,
                name: 'Главный экран',
                icon: '<svg width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M3 4h18v3H3zm0 6h11v3H3zm0 6h18v3H3z"/></svg>',
                after: 'interface'
            });

            var options = [
                {
                    key: 'hide_reactions',
                    title: 'Скрыть блок реакций'
                },
                {
                    key: 'hide_recent_episodes',
                    title: 'Скрыть «Недавние выходы эпизодов»'
                },
                {
                    key: 'hide_recommendations',
                    title: 'Скрыть рекомендации'
                }
            ];

            options.forEach(function (item) {
                Lampa.SettingsApi.addParam({
                    component: PLUGIN,
                    param: {
                        name: PLUGIN + '_' + item.key,
                        type: 'trigger',
                        default: false
                    },
                    field: {
                        name: item.title
                    },
                    onChange: scheduleScan
                });
            });

            settingsAdded = true;
        } catch (e) {
            console.error('[Main Screen Tweaks] Settings error:', e);
        }
    }

    function start() {
        if (initialized || !window.Lampa) return;
        initialized = true;

        try {
            addStyle();
            addSettings();
            scan();

            if (typeof MutationObserver !== 'undefined') {
                new MutationObserver(scheduleScan).observe(
                    document.documentElement,
                    { childList: true, subtree: true }
                );
            }

            if (Lampa.Listener &&
                typeof Lampa.Listener.follow === 'function') {
                ['app', 'activity', 'full'].forEach(function (eventName) {
                    Lampa.Listener.follow(eventName, scheduleScan);
                });
            }
        } catch (e) {
            console.error('[Main Screen Tweaks] Init error:', e);
        }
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
