/**
 * Plugin: Interface Fix
 *   v2.5 — раздел-подменю «Фиксы» (как «Стильный интерфейс») + переключатель
 *          «Сейчас смотрят». Раздел вставляется сразу после «Стильный интерфейс»,
 *          а не в конец списка. Иконка — гамбургер.
 * Источник DOM: ядро bylampa (items-line / card-episode / data-component в настройках).
 * Author: yoruser | License: MIT
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var TITLE_RE  = /сейчас\s+смотрят/i;
    var HIDE_CLS  = 'iface-hidden-line';
    var STYLE_ID  = 'iface_fix_styles';
    var ORDER_ID  = 'iface_fix_order';
    var DONE      = false;

    // Иконка: три параллельные линии
    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
               '<line x1="3" y1="6" x2="21" y2="6"/>' +
               '<line x1="3" y1="12" x2="21" y2="12"/>' +
               '<line x1="3" y1="18" x2="21" y2="18"/></svg>';

    // 1. Стиль скрытия блока
    if (!document.getElementById(STYLE_ID)) {
        var s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = '.' + HIDE_CLS + '{display:none!important}';
        document.head.appendChild(s);
    }

    // 2. Раздел «Фиксы» + переключатель внутри него
    function register() {
        if (DONE) return;
        if (!Lampa.SettingsApi || !Lampa.SettingsApi.addComponent) return;
        Lampa.SettingsApi.addComponent({ component: 'fixes', name: 'Фиксы', icon: ICON });
        Lampa.SettingsApi.addParam({
            component: 'fixes',
            param: { name: 'fixes_now_watch', type: 'trigger', default: true },
            field: { name: 'Сейчас смотрят', description: 'Показывать блок «Сейчас смотрят» на главной' }
        });
        DONE = true;
    }
    var regTimer = setInterval(function () {
        if (Lampa.SettingsApi) { clearInterval(regTimer); register(); }
    }, 300);
    if (window.appready) register();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') register(); });

    // 3. Порядок: ставим «Фиксы» сразу после «Стильный интерфейс»
    function reorder() {
        var fixes  = document.querySelector('[data-component="fixes"]');
        if (!fixes) return;
        var anchor = document.querySelector('[data-component="style_interface"]')
                  || document.querySelector('[data-component="interface"]');
        if (!anchor || anchor.parentNode !== fixes.parentNode) return;
        if (anchor.nextElementSibling === fixes) return;   // уже на месте — не трогаем
        if (window.jQuery) jQuery(anchor).after(fixes);
        else if (anchor.parentNode) anchor.parentNode.insertBefore(fixes, anchor.nextSibling);
    }

    // 4. Скрытие «Сейчас смотрят» (строго по .items-line — без тёмного фона)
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
    reorder();

    // 5. Реакция на перерисовку главной и на открытие/закрытие настроек
    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { apply(); reorder(); }, 250);
    }).observe(document.body, { childList: true, subtree: true });

    Lampa.Listener.follow('settings', function (e) {
        if (e.type === 'open' || e.type === 'close') setTimeout(reorder, 0);
        if (e.type === 'close') apply();
    });
})();
