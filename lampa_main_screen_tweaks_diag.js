
(function () {
    'use strict';

    var COMPONENT = 'main_screen_tweaks_diag';
    var PARAM = 'diagnostic_toggle';

    var registered = false;
    var readyListenerAdded = false;
    var retryTimer = null;

    function log(message, error) {
        try {
            if (error) {
                console.error(
                    '[Main Screen Tweaks DIAG] ' + message,
                    error
                );
            } else {
                console.log(
                    '[Main Screen Tweaks DIAG] ' + message
                );
            }
        } catch (e) {}
    }

    function registerSettings() {
        if (registered) return true;

        if (!window.Lampa) {
            log('WAIT: window.Lampa is not available');
            return false;
        }

        if (
            !Lampa.SettingsApi ||
            typeof Lampa.SettingsApi.addComponent !== 'function' ||
            typeof Lampa.SettingsApi.addParam !== 'function'
        ) {
            log('WAIT: SettingsApi is not ready');
            return false;
        }

        try {
            Lampa.SettingsApi.addComponent({
                component: COMPONENT,
                name: 'Проверка плагина',
                icon:
                    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
                    '<path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/>' +
                    '</svg>'
            });

            Lampa.SettingsApi.addParam({
                component: COMPONENT,
                param: PARAM,
                field: {
                    name: 'Диагностический переключатель',
                    description:
                        'Появление этого пункта подтверждает регистрацию настроек.',
                    type: 'trigger',
                    default: true
                }
            });

            registered = true;
            log('SUCCESS: component and toggle registered');

            if (retryTimer) {
                clearInterval(retryTimer);
                retryTimer = null;
            }

            return true;
        } catch (e) {
            log('ERROR: settings registration failed', e);
            return false;
        }
    }

    function onAppEvent(event) {
        if (event && event.type === 'ready') {
            log('App ready event received');
            registerSettings();
        }
    }

    function init() {
        log('Plugin loaded');

        if (window.appready) {
            log('window.appready is true');
            registerSettings();
        }

        if (
            window.Lampa &&
            Lampa.Listener &&
            typeof Lampa.Listener.follow === 'function' &&
            !readyListenerAdded
        ) {
            readyListenerAdded = true;

            Lampa.Listener.follow('app', onAppEvent);

            log('Subscribed to app readiness event');
        }

        // Повторяем попытку, если API настроек ещё не готов.
        var attempts = 0;

        retryTimer = setInterval(function () {
            attempts++;

            if (registerSettings()) {
                return;
            }

            if (attempts >= 40) {
                clearInterval(retryTimer);
                retryTimer = null;

                log(
                    'FAILED: could not register settings within 20 seconds'
                );
            }
        }, 500);
    }

    try {
        // Защита от повторного выполнения этого файла.
        if (window.__mainScreenTweaksDiagLoaded) {
            log('Duplicate execution skipped');
            return;
        }

        window.__mainScreenTweaksDiagLoaded = true;

        init();
    } catch (e) {
        log('FATAL: initialization error', e);
    }
}());
