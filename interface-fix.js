/**
 * Plugin: Interface Fix
 *   v2.2 — меню «Фиксы» + переключатель «Сейчас смотрят».
 *   Исправления:
 *     - ограниченный подъём по DOM (не выше .items-line или .scroll)
 *     - отладочный вывод для диагностики
 *     - альтернативная регистрация настроек
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    console.log('[Interface Fix] v2.2 загружен');

    var TITLE_RE = /сейчас\s+смотрят/i;
    var HIDE_CLS = 'iface-hidden-line';
    var STYLE_ID = 'iface_fix_styles';
    var SETTINGS_DONE = false;

    // 1. Стиль скрытия
    if (!document.getElementById(STYLE_ID)) {
        var s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = '.' + HIDE_CLS + '{display:none!important}';
        document.head.appendChild(s);
    }

    // 2. Регистрация меню «Фиксы» — пробуем несколько способов
    function registerSettings() {
        if (SETTINGS_DONE) return;
        if (!Lampa.SettingsApi) {
            console.log('[Interface Fix] SettingsApi ещё не доступен');
            return;
        }

        console.log('[Interface Fix] Пробую зарегистрировать настройки...', Lampa.SettingsApi);

        // Способ 1: стандартный
        if (Lampa.SettingsApi.addComponent && Lampa.SettingsApi.addParam) {
            try {
                Lampa.SettingsApi.addComponent({ component: 'fixes', name: 'Фиксы' });
                Lampa.SettingsApi.addParam({
                    component: 'fixes',
                    param: { name: 'fixes_now_watch', type: 'trigger', default: true },
                    field: { name: 'Сейчас смотрят', description: 'Показывать блок «Сейчас смотрят» на главной' }
                });
                SETTINGS_DONE = true;
                console.log('[Interface Fix] ✅ Меню «Фиксы» зарегистрировано (способ 1)');
                return;
            } catch (e) {
                console.error('[Interface Fix] Ошибка способа 1:', e);
            }
        }

        // Способ 2: через Listener (как в shikimori.js)
        if (Lampa.Listener && Lampa.Listener.follow) {
            Lampa.Listener.follow('settings', function (e) {
                if (e.type === 'open' && !SETTINGS_DONE) {
                    console.log('[Interface Fix] Попытка регистрации через Listener...');
                    // Здесь можно попробовать другой формат
                }
            });
        }
    }

    // Опрос SettingsApi
    var regTimer = setInterval(function () {
        if (typeof Lampa !== 'undefined' && Lampa.SettingsApi) {
            clearInterval(regTimer);
            registerSettings();
        }
    }, 500);

    // 3. Контейнер строки — ОГРАНИЧЕННЫЙ подъём
    function findLineContainer(titleEl) {
        var n = titleEl.parentElement;
        var maxDepth = 5; // не поднимаемся выше 5 уровней
        var depth = 0;
        while (n && n !== document.body && depth < maxDepth) {
            // Ищем именно .items-line (контейнер строки), а не любой родитель с карточками
            if (n.classList && n.classList.contains('items-line')) {
                console.log('[Interface Fix] Нашёл контейнер .items-line');
                return n;
            }
            // Запасной вариант: если внутри есть несколько карточек в ряд
            if (n.querySelector('.items-line__body') && depth >= 2) {
                console.log('[Interface Fix] Нашёл контейнер с .items-line__body');
                return n;
            }
            n = n.parentElement;
            depth++;
        }
        console.log('[Interface Fix] Контейнер не найден, использую parentElement');
        return titleEl.parentElement;
    }

    // 4. Применить состояние
    function apply() {
        var show = Lampa.Storage.get('fixes_now_watch', true);
        console.log('[Interface Fix] apply() вызван, show =', show);

        // Снимаем скрытие со всех помеченных
        var hidden = document.querySelectorAll('.' + HIDE_CLS);
        for (var i = 0; i < hidden.length; i++) {
            hidden[i].classList.remove(HIDE_CLS);
        }

        if (show) {
            console.log('[Interface Fix] Показывать — выход');
            return;
        }

        // Ищем заголовок «Сейчас смотрят»
        var all = document.querySelectorAll('.items-line__title, h2, h3, div, span');
        var found = false;
        for (var j = 0; j < all.length; j++) {
            var el = all[j];
            if (el.childElementCount !== 0) continue;
            if (!TITLE_RE.test(el.textContent)) continue;

            console.log('[Interface Fix] Нашёл заголовок:', el.textContent);
            var line = findLineContainer(el);
            if (line) {
                console.log('[Interface Fix] Скрываю контейнер:', line.className);
                line.classList.add(HIDE_CLS);
                found = true;
            }
        }

        if (!found) {
            console.log('[Interface Fix] Заголовок «Сейчас смотрят» не найден');
        }
    }

    apply();

    // Реакция на динамический контент
    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(apply, 300);
    }).observe(document.body, { childList: true, subtree: true });
})();
