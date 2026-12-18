
(function () {
    'use strict';

    if (window.MainScreenTweaksLoaded) return;
    window.MainScreenTweaksLoaded = true;

    var COMPONENT = 'main_screen_tweaks';
    var PREFIX = 'mst_';
    var STYLE_ID = 'mst-main-screen-style';

    var registered = false;
    var scanTimer = null;
    var retryTimer = null;

    var OPTIONS = [
        {
            key: 'hide_reactions',
            name: 'Скрывать реакции'
        },
        {
            key: 'hide_recent_episodes',
            name: 'Скрывать «Недавние выходы эпизодов»'
        },
        {
            key: 'hide_recommendations',
            name: 'Скрывать рекомендации'
        }
    ];

    function log(message, error) {
        if (error) {
            console.error('[Main Screen Tweaks] ' + message, error);
        } else {
            console.log('[Main Screen Tweaks] ' + message);
        }
    }

    function enabled(key) {
        try {
            return !!Lampa.Storage.field(PREFIX + key);
        } catch (e) {
            return false;
        }
    }

    function prepareReactions() {
        try {
            if (
                window.Lampa &&
                Lampa.Storage &&
                typeof Lampa.Storage.set === 'function'
            ) {
                Lampa.Storage.set('card_interfice_reactions', true);
            }
        } catch (e) {
            log('Could not enable built-in reactions setting', e);
        }
    }

    function addStyle() {
        if (document.getElementById(STYLE_ID)) return;

        var style = document.createElement('style');
        style.id = STYLE_ID;

        style.textContent = [
            'body.mst-hide-reactions .reactios,',
            'body.mst-hide-reactions [class*="reactios"],',
            'body.mst-hide-reactions [class*="reactions"],',
            'body.mst-hide-reactions [class*="reaction"],',
            'body.mst-hide-reactions .card__reactions,',
            'body.mst-hide-reactions .card__reaction',
            '{display:none!important}',
            '[data-mst-hidden="1"]{display:none!important}'
        ].join('\n');

        (document.head || document.documentElement).appendChild(style);
    }

    function headingMatches(text, kind) {
        text = String(text || '')
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();

        if (kind === 'recent') {
            return (
                text.indexOf('недавние выходы эпизодов') !== -1 ||
                text.indexOf('недавние выходы') !== -1 ||
                text.indexOf('recent episode releases') !== -1 ||
                text.indexOf('recent episodes') !== -1
            );
        }

        if (kind === 'recommendations') {
            return (
                text === 'рекомендации' ||
                text.indexOf('рекомендуем') !== -1 ||
                text.indexOf('вам может понравиться') !== -1 ||
                text.indexOf('может понравиться') !== -1 ||
                text === 'recommendations' ||
                text === 'recommended for you' ||
                text === 'you may also like'
            );
        }

        return false;
    }

    function findSection(heading) {
        var selectors = [
            '.items-line',
            '.items-line-wrap',
            '.home__line',
            '.category',
            '.category-full',
            'section'
        ];

        var current = heading;

        for (var i = 0; i < 6 && current; i++) {
            for (var j = 0; j < selectors.length; j++) {
                if (
                    current.matches &&
                    current.matches(selectors[j]) &&
                    current.querySelector(
                        '.card, .card--wide, .items-line__body'
                    )
                ) {
                    return current;
                }
            }

            current = current.parentElement;
        }

        return null;
    }

    function hideSection(section, hide) {
        if (!section) return;

        if (hide) {
            section.setAttribute('data-mst-hidden', '1');
        } else {
            section.removeAttribute('data-mst-hidden');
        }
    }

    function scan() {
        if (!document.body) return;

        var hideReactions = enabled('hide_reactions');

        document.body.classList.toggle(
            'mst-hide-reactions',
            hideReactions
        );

        var previouslyHidden = document.querySelectorAll(
            '[data-mst-hidden="1"]'
        );

        previouslyHidden.forEach(function (element) {
            element.removeAttribute('data-mst-hidden');
        });

        var hideRecent = enabled('hide_recent_episodes');
        var hideRecommendations = enabled('hide_recommendations');

        if (!hideRecent && !hideRecommendations) return;

        var headings = document.querySelectorAll(
            'h1, h2, h3, h4, ' +
            '.items-line__title, .items-line__head, .category__title'
        );

        headings.forEach(function (heading) {
            var text = heading.textContent || '';

            var recent =
                hideRecent && headingMatches(text, 'recent');

            var recommendations =
                hideRecommendations &&
                headingMatches(text, 'recommendations');

            if (!recent && !recommendations) return;

            var section = findSection(heading);

            if (section) {
                hideSection(section, true);
            }
        });
    }

    function scheduleScan() {
        if (scanTimer) clearTimeout(scanTimer);

        scanTimer = setTimeout(function () {
            scanTimer = null;

            try {
                scan();
            } catch (e) {
                log('Scan failed', e);
            }
        }, 250);
    }

    function addSettings() {
        if (registered) return true;

        if (
            !window.Lampa ||
            !Lampa.SettingsApi ||
            typeof Lampa.SettingsApi.addComponent !== 'function' ||
            typeof Lampa.SettingsApi.addParam !== 'function'
        ) {
            return false;
        }

        try {
            Lampa.SettingsApi.addComponent({
                component: COMPONENT,
                name: 'Главный экран',
                icon:
                    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
                    '<path fill="currentColor" d="M3 3h8v8H3zm10 0h8v5h-8zm0 7h8v11h-8zM3 13h8v8H3z"/>' +
                    '</svg>',
                after: 'interface'
            });

            OPTIONS.forEach(function (option) {
                Lampa.SettingsApi.addParam({
                    component: COMPONENT,
                    param: {
                        name: PREFIX + option.key,
                        type: 'trigger',
                        default: false
                    },
                    field: {
                        name: option.name
                    },
                    onChange: function () {
                        scheduleScan();
                    }
                });
            });

            registered = true;
            log('Settings registered');

            return true;
        } catch (e) {
            log('Settings registration failed', e);
            return false;
        }
    }

    function init() {
        prepareReactions();
        addStyle();
        addSettings();
        scheduleScan();

        if (typeof MutationObserver !== 'undefined') {
            var observer = new MutationObserver(scheduleScan);

            observer.observe(document.documentElement, {
                childList: true,
                subtree: true
            });
        }

        if (
            window.Lampa &&
            Lampa.Listener &&
            typeof Lampa.Listener.follow === 'function'
        ) {
            ['app', 'activity', 'full'].forEach(function (eventName) {
                Lampa.Listener.follow(eventName, scheduleScan);
            });
        }

        var attempts = 0;

        retryTimer = setInterval(function () {
            attempts++;

            if (addSettings() || attempts >= 40) {
                clearInterval(retryTimer);
                retryTimer = null;
            }
        }, 500);

        log('Plugin initialized');
    }

    try {
        if (window.appready) {
            init();
        } else if (
            window.Lampa &&
            Lampa.Listener &&
            typeof Lampa.Listener.follow === 'function'
        ) {
            Lampa.Listener.follow('app', function (event) {
                if (event && event.type === 'ready') {
                    init();
                }
            });

            setTimeout(function () {
                if (!registered) init();
            }, 1000);
        } else {
            setTimeout(init, 500);
        }
    } catch (e) {
        log('Initialization failed', e);
    }
}());
