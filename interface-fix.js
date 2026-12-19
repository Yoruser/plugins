/**
 * Plugin: Interface Fix
 *   v4.8 — с диагностическими логами для поиска проблемы
 *
 *   Автор: yoruser | Лицензия: MIT
 */
(function () {
    'use strict';
    console.log('[Interface Fix] Плагин загружен');
    
    if (typeof Lampa === 'undefined') {
        console.log('[Interface Fix] Lampa не определена, выход');
        return;
    }
    console.log('[Interface Fix] Lampa найдена');

    var HIDE_CLS = 'iface-hidden-line';
    var STYLE_ID = 'iface_fix_styles';
    var MENU_CLS = 'iface-quick-menu';
    var OFF_CLS = 'iface-menu-off';

    if (!document.getElementById(STYLE_ID)) {
        var s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = [
            '.' + HIDE_CLS + '{display:none!important}',
            '.card-episode__footer .card_imgbox{display:none!important}',
            '.card-episode__footer .card__img{display:none!important}',
            '.card-episode__footer{grid-template-columns:1fr!important;gap:0!important}',
            '.card-episode__footer{padding-left:0!important;margin-left:0!important}',
            '.card-episode__footer .card__left{margin-left:0!important;padding-left:0!important;width:100%!important}',
            '.' + MENU_CLS + ' .iface-quick-item.focus{background:rgba(255,255,255,.22);border-color:#fff;}',
            '.' + OFF_CLS + '{display:none!important}'
        ].join('\n');
        document.head.appendChild(s);
        console.log('[Interface Fix] Стили добавлены');
    }

    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
               '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/>' +
               '<line x1="3" y1="18" x2="21" y2="18"/></svg>';

    var DONE = false;
    function register() {
        console.log('[Interface Fix] register() вызван, DONE =', DONE);
        if (DONE) return;
        if (!Lampa.SettingsApi || !Lampa.SettingsApi.addComponent) {
            console.log('[Interface Fix] SettingsApi не готов');
            return;
        }
        Lampa.SettingsApi.addComponent({ component: 'fixes', name: 'Фиксы', icon: ICON });
        Lampa.SettingsApi.addParam({ component: 'fixes',
            param: { name: 'fixes_now_watch', type: 'trigger', default: true },
            field: { name: 'Сейчас смотрят', description: 'Показывать блок на главной' } });
        Lampa.SettingsApi.addParam({ component: 'fixes',
            param: { name: 'fixes_quick_menu', type: 'trigger', default: true },
            field: { name: 'Быстрое меню', description: 'Показывать меню в шапке карточки' } });
        DONE = true;
        console.log('[Interface Fix] Меню Фиксы зарегистрировано');
    }
    
    var rt = setInterval(function () { 
        if (Lampa.SettingsApi) { 
            clearInterval(rt); 
            register(); 
        } 
    }, 300);
    
    if (window.appready) {
        console.log('[Interface Fix] appready = true, вызываю register()');
        register();
    } else if (Lampa.Listener) {
        console.log('[Interface Fix] Жду app:ready');
        Lampa.Listener.follow('app', function (e) { 
            if (e.type === 'ready') register(); 
        });
    }

    function reorder() {
        var f = document.querySelector('[data-component="fixes"]');
        if (!f) return;
        var a = document.querySelector('[data-component="interface"]') ||
                document.querySelector('[data-component="style_interface"]');
        if (!a || a.parentNode !== f.parentNode || a.nextElementSibling === f) return;
        if (window.jQuery) jQuery(a).after(f);
        else if (a.parentNode) a.parentNode.insertBefore(f, a.nextSibling);
    }

    var RE = /сейчас\s+смотрят/i;
    function apply() {
        var show = Lampa.Storage.get('fixes_now_watch', true);
        var hidden = document.querySelectorAll('.' + HIDE_CLS);
        for (var i = 0; i < hidden.length; i++) hidden[i].classList.remove(HIDE_CLS);
        if (show) return;
        var titles = document.querySelectorAll('.items-line__title');
        for (var j = 0; j < titles.length; j++) {
            if (!RE.test(titles[j].textContent)) continue;
            var line = titles[j].closest ? titles[j].closest('.items-line') : null;
            if (!line) { line = titles[j].parentElement;
                while (line && line !== document.body && !line.classList.contains('items-line')) line = line.parentElement; }
            if (line) line.classList.add(HIDE_CLS);
        }
    }

    var NAV = [
        { label: 'Избранное', component: 'bookmarks' },
        { label: 'История',   component: 'history' }
    ];

    var lastNav = 0;
    function go(item) {
        var now = Date.now();
        if (now - lastNav < 400) return;
        lastNav = now;
        try { Lampa.Activity.push({ url: '', component: item.component, title: item.label }); }
        catch (e) { console.error('[Interface Fix] nav error', e); }
    }

    function injectMenu() {
        console.log('[Interface Fix] injectMenu() вызван');
        var hero = document.querySelector('.full-start');
        if (!hero) {
            console.log('[Interface Fix] .full-start не найден');
            return;
        }
        console.log('[Interface Fix] .full-start найден:', hero);
        
        if (hero.querySelector('.' + MENU_CLS)) {
            console.log('[Interface Fix] Меню уже есть');
            return;
        }

        var box = document.createElement('div');
        box.className = MENU_CLS;
        box.style.cssText = 'position:absolute;top:1.2em;right:1.2em;z-index:9999;' +
            'display:flex;flex-direction:column;gap:.5em;';

        for (var k = 0; k < NAV.length; k++) {
            (function (item) {
                var el = document.createElement('div');
                el.className = 'iface-quick-item selector';
                el.textContent = item.label;
                el.style.cssText = 'padding:.5em 1.1em;border-radius:.5em;' +
                    'background:rgba(0,0,0,.7);color:#fff;font-size:1em;cursor:pointer;' +
                    'border:1px solid rgba(255,255,255,.3);white-space:nowrap;';
                el.addEventListener('click', function () { go(item); });
                if (window.jQuery) jQuery(el).on('hover:enter', function () { go(item); });
                box.appendChild(el);
            })(NAV[k]);
        }

        hero.style.position = 'relative';
        hero.appendChild(box);
        console.log('[Interface Fix] Меню вставлено');
    }

    function toggleMenu() {
        var raw = Lampa.Storage.get('fixes_quick_menu', true);
        console.log('[Interface Fix] toggleMenu() raw =', raw, 'type =', typeof raw);
        var enabled = raw !== false && raw !== 'false';
        console.log('[Interface Fix] enabled =', enabled);
        
        var menus = document.querySelectorAll('.' + MENU_CLS);
        console.log('[Interface Fix] Найдено меню:', menus.length);
        for (var i = 0; i < menus.length; i++) {
            if (enabled) {
                menus[i].classList.remove(OFF_CLS);
                console.log('[Interface Fix] Класс удалён с меню', i);
            } else {
                menus[i].classList.add(OFF_CLS);
                console.log('[Interface Fix] Класс добавлен к меню', i);
            }
        }
    }

    console.log('[Interface Fix] Запуск apply/reorder/injectMenu/toggleMenu');
    apply(); 
    reorder(); 
    injectMenu(); 
    toggleMenu();

    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { apply(); reorder(); injectMenu(); toggleMenu(); }, 250);
    }).observe(document.body, { childList: true, subtree: true });

    if (Lampa.Listener) Lampa.Listener.follow('settings', function (e) {
        if (e.type === 'open' || e.type === 'close') setTimeout(reorder, 0);
        if (e.type === 'close') { apply(); toggleMenu(); }
    });
    
    console.log('[Interface Fix] Инициализация завершена');
})();
