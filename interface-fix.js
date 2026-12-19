/**
 * Plugin: Interface Fix
 *   v3.2 — фиксированные шрифты в шапке «Стильного интерфейса» + выбор размера
 *   
 *   Что делает:
 *   1. Скрывает постеры в блоках «Недавние/Ближайшие выходы эпизодов»
 *   2. Меню «Фиксы» с тумблером «Сейчас смотрят»
 *   3. Фиксированные размеры шрифтов в шапке (не зависят от масштабирования окна)
 *   4. Выбор размера шапки в настройках (Маленький / Средний / Большой)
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
    // 2. СТИЛИ: фиксированные размеры шапки «Стильного интерфейса»
    // ============================================================
    var HERO_STYLE_ID = 'iface_fix_hero_style';
    var heroStyleEl = document.getElementById(HERO_STYLE_ID);
    if (!heroStyleEl) {
        heroStyleEl = document.createElement('style');
        heroStyleEl.id = HERO_STYLE_ID;
        document.head.appendChild(heroStyleEl);
    }

    // Размеры шрифтов для каждого варианта (в px, фиксировано)
    var HERO_SIZES = {
        small: {
            title: '28px',
            meta: '14px',
            desc: '14px',
            height: '45vh'
        },
        medium: {
            title: '36px',
            meta: '16px',
            desc: '16px',
            height: '52vh'
        },
        large: {
            title: '44px',
            meta: '18px',
            desc: '18px',
            height: '60vh'
        }
    };

    function applyHeroSize(sizeName) {
        var size = HERO_SIZES[sizeName] || HERO_SIZES.medium;
        heroStyleEl.textContent = [
            // Ограничение высоты героя
            '.new-interface .full-start{max-height:' + size.height + '!important;overflow:hidden;}',
            '.new-interface .full-start__background{height:' + size.height + '!important;padding-bottom:0!important;}',
            // Фиксированные шрифты (px вместо em)
            '.new-interface-info__title{font-size:' + size.title + '!important;line-height:1.2!important;}',
            '.new-interface-info__head,.new-interface-info__details{font-size:' + size.meta + '!important;}',
            '.new-interface-info__split{font-size:' + size.meta + '!important;}',
            // Сброс em-зависимостей
            '.new-interface .full-start,.new-interface .new-interface-info{height:auto!important;}',
            '.new-interface-info__title,.new-interface-info__head,.new-interface-info__details{font-size:' + size.title + '!important;}'
        ].join('\n');
    }

    // ============================================================
    // 3. МЕНЮ «ФИКСЫ» + ПАРАМЕТРЫ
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
        
        // Тумблер «Сейчас смотрят»
        Lampa.SettingsApi.addParam({
            component: 'fixes',
            param: { name: 'fixes_now_watch', type: 'trigger', default: true },
            field: { name: 'Сейчас смотрят', description: 'Показывать блок «Сейчас смотрят» на главной' }
        });
        
        // Выбор размера шапки
        Lampa.SettingsApi.addParam({
            component: 'fixes',
            param: { 
                name: 'fixes_hero_size', 
                type: 'select', 
                values: { small: 'Маленький', medium: 'Средний', large: 'Большой' },
                default: 'medium'
            },
            field: { name: 'Размер шапки', description: 'Размер шрифтов в верхней части карточки (Стильный интерфейс)' }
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
    applyHeroSize(Lampa.Storage.get('fixes_hero_size', 'medium'));

    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { apply(); reorder(); }, 250);
    }).observe(document.body, { childList: true, subtree: true });

    Lampa.Listener.follow('settings', function (e) {
        if (e.type === 'open' || e.type === 'close') {
            setTimeout(reorder, 0);
            applyHeroSize(Lampa.Storage.get('fixes_hero_size', 'medium'));
        }
        if (e.type === 'close') apply();
    });

    console.log('[Interface Fix] v3.2 загружен');
})();
