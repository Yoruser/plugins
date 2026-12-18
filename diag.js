
(function () {
    'use strict';

    // Защита от повторного запуска
    if (window.MainScreenTweaksDiagV2) return;
    window.MainScreenTweaksDiagV2 = true;

    var COMPONENT = 'main_screen_tweaks_diag_v2';
    var PARAM = 'main_screen_tweaks_diag_v2_toggle';

    var componentAdded = false;
    var paramAdded = false;
    var attempts = 0;
    var retryTimer = null;

    function log(message, error) {
        if (error) {
            console.error('[MainScreenTweaksDiagV2] ' + message, error);
        } else {
            console.log('[MainScreenTweaksDiagV2] ' + message);
        }
    }

    function registerSettings() {
        if (!window.Lampa) {
            log('WAIT: Lampa is not available');
            return false;
        }

        if (
            !Lampa.SettingsApi ||
            typeof Lampa.SettingsApi.addComponent !== 'function' ||
            typeof Lampa.SettingsApi.addParam !== 'function'
        ) {
            log('WAIT: SettingsApi is not available');
            return false;
        }

        try {
            if (!componentAdded) {
                Lampa.SettingsApi.addComponent({
                    component: COMPONENT,
                    name: 'Диагностика главного экрана',
                    icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-2h2zm0-4h-2V6h2z"/></svg>',
                    after: 'interface'
                });

                componentAdded = true;
                log('OK: settings component added');
            }

            if (!paramAdded) {
                Lampa.SettingsApi.addParam({
                    component: COMPONENT,

                    // ВАЖНО: param должен быть объектом, не строкой.
                    param: {
                        name: PARAM,
                        type: 'trigger',
                        default: true
                    },

                    field: {
                        name: 'Тестовый переключатель',
                        description: 'Проверка регистрации настроек плагина.'
                    },

                    onChange: function () {
                        try {
                            log(
                                'Toggle changed: ' +
                                Lampa.Storage.field(PARAM)
                            );
                        } catch (e) {
                            log('Could not read toggle value', e);
                        }
                    }
                });

                paramAdded = true;
                log('SUCCESS: diagnostic toggle registered');
            }

            return componentAdded && paramAdded;
        } catch (e) {
            log('ERROR: registration failed', e);
            return false;
        }
    }

    function stopRetry() {
        if (retryTimer) {
            clearInterval(retryTimer);
            retryTimer = null;
        }
    }

    function init() {
        log('Plugin script executed');

        function attempt() {
            attempts++;

            if (registerSettings()) {
                stopRetry();
                return;
            }

            if (attempts >= 60) {
                stopRetry();
                log('FAILED: registration timed out after 30 seconds');
            }
        }

        attempt();

        if (!paramAdded) {
            retryTimer = setInterval(attempt, 500);
        }
    }

    try {
        init();
    } catch (e) {
        log('FATAL: initialization error', e);
    }
}());
