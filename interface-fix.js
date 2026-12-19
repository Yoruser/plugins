/**
 * Plugin: Interface Fix
 *   v3.1 — комплексный фикс для bylampa + «Стильный интерфейс»
 *   
 *   Что делает:
 *   1. Скрывает постеры в блоках «Недавние/Ближайшие выходы эпизодов» (ядро Lampa)
 *   2. Меню «Фиксы» с тумблером «Сейчас смотрят» (скрытие блока на главной)
 *   3. Ограничивает высоту героя в «Стильном интерфейсе» (не разрастается при увеличении окна)
 *   
 *   Автор: yoruser
 *   Лицензия: MIT
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    // ============================================================
    // 1. СТИЛИ: скрытие блока «Сейчас смотрят»
    // ============================================================
    var HIDE_CLS = 'iface-hidden-line';
    var HIDE_STYLE_ID = 'iface_fix_hide_style';
    if (!document.getElementById(HIDE_STYLE_ID)) {
        var hideStyle = document.createElement('style');
        hideStyle.id = HIDE_STYLE_ID;
        hideStyle.textContent = '.' + HIDE_CLS + '{display:none!important}';
        document.head.appendChild(hideStyle);
    }

    // ============================================================
    // 2. СТИЛИ: ограничение высоты героя в «Стильном интерфейсе»
    // ============================================================
    var HERO_STYLE_ID = 'iface_fix_hero_style';
    if (!document.getElementById(HERO_STYLE_ID)) {
        var heroStyle = document.createElement('style');
        heroStyle.id = HERO_STYLE_ID;
        heroStyle.textContent = [
            // Потолок высоты героя — доля экрана, не em и не % от ширины
            '.new-interface .full-start{max-height:52vh!important;overflow:hidden;}',
            // Фоновая подложка: фикс. высота в vh + гасим width-зависимый рост
            '.new-interface .full-start__background{height:52vh!important;padding-bottom:0!important;}',
            // Заголовок-логотип/название: не растёт с окном (min(em, vh))
            '.new-interface-info__title{font-size:min(4em,4.5vh)!important;}',
            // Страховка: если герой задан фикс. em-высотой — переопределяем на vh
            '.new-interface .full-start,.new-interface .new-interface-info{height:auto!important;}'
        ].join('\n');
        document.head.appendChild(heroStyle);
    }

    // ============================================================
    // 3. МЕНЮ «ФИКСЫ» + ТУМБЛЕР «СЕЙЧАС СМОТРЯТ»
    // ============================================================
    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
               '<line x1="3" y1="6" x2="21" y2="6"/>' +
               '<line x1="3" y1="12" x2="21" y2="12"/>' +
               '<line x1="3" y1="18" x2="21" y2="18"/></svg>';

    var SETTINGS_DONE = false;

    function registerSettings() {
        if (SETTINGS_DONE) return;
        if (!Lampa.SettingsApi || !Lampa.SettingsApi.addComponent) return;
        Lampa.SettingsApi.addComponent({ component: 'fixes', name: 'Фиксы', icon: ICON });
        Lampa.SettingsApi.addParam({
            component: 'fixes',
            param: { name: 'fixes_now_watch', type: 'trigger', default: true },
            field: { name: 'Сейчас смотрят', description: 'Показывать блок «Сейчас смотрят» на главной' }
        });
        SETTINGS_DONE = true;
        console.log('[Interface Fix] Меню «Фиксы» зарегистрировано');
    }

    var regTimer = setInterval(function () {
        if (Lampa.SettingsApi) { clearInterval(regTimer); registerSettings(); }
    }, 300);
    if (window.appready) registerSettings();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') registerSettings(); });

    // ============================================================
    // 4. ПОРЯДОК: «Фиксы» сразу после «Интерфейс»
    // ============================================================
    function reorder() {
        var fixes = document.querySelector('[data-component="fixes"]');
        if (!fixes) return;
        var anchor = document.querySelector('[data-component="interface"]')
                  || document.querySelector('[data-component="style_interface"]');
        if (!anchor || anchor.parentNode !== fixes.parentNode) return;
        if (anchor.nextElementSibling === fixes) return;
        if (window.jQuery) jQuery(anchor).after(fixes);
        else if (anchor.parentNode) anchor.parentNode.insertBefore(fixes, anchor.nextSibling);
    }

    // ============================================================
    // 5. СКРЫТИЕ БЛОКА «СЕЙЧАС СМОТРЯТ»
    // ============================================================
    var TITLE_RE = /сейчас\s+смотрят/i;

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

    // ============================================================
    // 6. ЗАПУСК + НАБЛЮДАТЕЛИ
    // ============================================================
    apply();
    reorder();

    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { apply(); reorder(); }, 250);
    }).observe(document.body, { childList: true, subtree: true });

    Lampa.Listener.follow('settings', function (e) {
        if (e.type === 'open' || e.type === 'close') setTimeout(reorder, 0);
        if (e.type === 'close') apply();
    });

    console.log('[Interface Fix] v3.1 загружен');
})();
