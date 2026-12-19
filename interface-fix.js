/**
 * Plugin: Interface Fix
 *   v2.3 — меню «Фиксы» + переключатель «Сейчас смотрят».
 *   Фиксы: иконка undefined убрана; скрытие строго по .items-line (без тёмного фона);
 *          повтор применения при закрытии настроек.
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var TITLE_RE = /сейчас\s+смотрят/i;
    var HIDE_CLS = 'iface-hidden-line';
    var STYLE_ID = 'iface_fix_styles';
    var SETTINGS_DONE = false;

    // 1. Стиль
    if (!document.getElementById(STYLE_ID)) {
        var s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = '.' + HIDE_CLS + '{display:none!important}';
        document.head.appendChild(s);
    }

    // 2. Регистрация меню — icon обязателен, иначе лезет "undefined"
    function registerSettings() {
        if (SETTINGS_DONE) return;
        if (!Lampa.SettingsApi || !Lampa.SettingsApi.addComponent) return;
        Lampa.SettingsApi.addComponent({ component: 'fixes', name: 'Фиксы', icon: '' });
        Lampa.SettingsApi.addParam({
            component: 'fixes',
            param: { name: 'fixes_now_watch', type: 'trigger', default: true },
            field: { name: 'Сейчас смотрят', description: 'Показывать блок «Сейчас смотрят» на главной' }
        });
        SETTINGS_DONE = true;
    }
    var regTimer = setInterval(function () {
        if (Lampa.SettingsApi) { clearInterval(regTimer); registerSettings(); }
    }, 300);
    if (window.appready) registerSettings();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') registerSettings(); });

    // 3. Скрытие: поднимаемся строго до ближайшего .items-line — выше не идём
    function apply() {
        var show = Lampa.Storage.get('fixes_now_watch', true);

        // снять старое скрытие (обратимость)
        var hidden = document.querySelectorAll('.' + HIDE_CLS);
        for (var i = 0; i < hidden.length; i++) hidden[i].classList.remove(HIDE_CLS);
        if (show) return;

        // найти заголовок блока
        var titles = document.querySelectorAll('.items-line__title');
        for (var j = 0; j < titles.length; j++) {
            if (!TITLE_RE.test(titles[j].textContent)) continue;
            var line = titles[j].closest ? titles[j].closest('.items-line') : null;
            if (!line) { // fallback для старых webview без closest()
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

    // 4. Мгновенное применение при выходе из настроек
    Lampa.Listener.follow('settings', function (e) {
        if (e.type === 'close') apply();
    });
})();
