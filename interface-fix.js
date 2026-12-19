/**
 * Plugin: Interface Fix
 *   v2.4 — параметры внутри раздела "Интерфейс" + иконка-гамбургер
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var TITLE_RE = /сейчас\s+смотрят/i;
    var HIDE_CLS = 'iface-hidden-line';
    var STYLE_ID = 'iface_fix_styles';
    var SETTINGS_DONE = false;

    // Иконка "три параллельные линии" (гамбургер)
    var FIXES_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
        '<line x1="3" y1="6" x2="21" y2="6"/>' +
        '<line x1="3" y1="12" x2="21" y2="12"/>' +
        '<line x1="3" y1="18" x2="21" y2="18"/>' +
        '</svg>';

    // 1. Стиль
    if (!document.getElementById(STYLE_ID)) {
        var s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = '.' + HIDE_CLS + '{display:none!important}';
        document.head.appendChild(s);
    }

    // 2. Регистрация — добавляем параметр в существующий раздел "Интерфейс"
    function registerSettings() {
        if (SETTINGS_DONE) return;
        if (!Lampa.SettingsApi || !Lampa.SettingsApi.addParam) return;

        // Пробуем добавить в компонент "interface" (штатный раздел "Интерфейс")
        // Если не сработает — создаём отдельный раздел с иконкой
        try {
            Lampa.SettingsApi.addParam({
                component: 'interface',  // штатный раздел "Интерфейс"
                param: { name: 'fixes_now_watch', type: 'trigger', default: true },
                field: { name: 'Сейчас смотрят', description: 'Показывать блок «Сейчас смотрят» на главной', icon: FIXES_ICON }
            });
            SETTINGS_DONE = true;
            console.log('[Interface Fix] ✅ Параметр добавлен в раздел "Интерфейс"');
        } catch (e) {
            console.error('[Interface Fix] Не удалось добавить в "interface", создаю отдельный раздел:', e);
            // Запасной вариант: отдельный раздел с иконкой
            if (Lampa.SettingsApi.addComponent) {
                Lampa.SettingsApi.addComponent({ component: 'fixes', name: 'Фиксы', icon: FIXES_ICON });
                Lampa.SettingsApi.addParam({
                    component: 'fixes',
                    param: { name: 'fixes_now_watch', type: 'trigger', default: true },
                    field: { name: 'Сейчас смотрят', description: 'Показывать блок «Сейчас смотрят» на главной' }
                });
                SETTINGS_DONE = true;
                console.log('[Interface Fix] ✅ Создан отдельный раздел "Фиксы" с иконкой');
            }
        }
    }

    var regTimer = setInterval(function () {
        if (Lampa.SettingsApi) { clearInterval(regTimer); registerSettings(); }
    }, 300);
    if (window.appready) registerSettings();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') registerSettings(); });

    // 3. Скрытие
    function apply() {
        var show = Lampa.Storage.get('fixes_now_watch', true);
        var hidden = document.querySelectorAll('.' + HIDE_CLS);
        for (var i = 0; i < hidden.length; i++) hidden[i].classList.remove(HIDE_CLS);
        if (show) return;

        var titles = document.querySelectorAll('.items-line__title');
        for (var j = 0; j < titles.length; j++) {
            if (!TITLE_RE.test(titles[j].textContent)) continue;
            var line = titles[j].closest ? titles[j].closest('.items-line') : null;
            if (!line) {
                line = titles[j].parentElement;
                while (line && line !== document.body && !line.classList.contains('items-line'))
                    line = line.parentElement;
            }
            if (line) line.classList.add(HIDE_CLS);
        }
    }

    apply();
    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(apply, 250);
    }).observe(document.body, { childList: true, subtree: true });

    Lampa.Listener.follow('settings', function (e) {
        if (e.type === 'close') apply();
    });
})();
