(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var HIDE_CLS = 'iface-hidden-line';
    var HIDE_STYLE_ID = 'iface_fix_hide_style';
    var HERO_STYLE_ID = 'iface_fix_hero_style';
    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
               '<line x1="3" y1="6" x2="21" y2="6"/>' +
               '<line x1="3" y1="12" x2="21" y2="12"/>' +
               '<line x1="3" y1="18" x2="21" y2="18"/></svg>';

    if (!document.getElementById(HIDE_STYLE_ID)) {
        var hs = document.createElement('style');
        hs.id = HIDE_STYLE_ID;
        hs.textContent = '.' + HIDE_CLS + '{display:none!important}';
        document.head.appendChild(hs);
    }

    var heroStyleEl = document.getElementById(HERO_STYLE_ID);
    if (!heroStyleEl) {
        heroStyleEl = document.createElement('style');
        heroStyleEl.id = HERO_STYLE_ID;
        document.head.appendChild(heroStyleEl);
    }

    var HERO_SIZES = {
        small:  { title: '28px', meta: '14px', height: '45vh' },
        medium: { title: '36px', meta: '16px', height: '52vh' },
        large:  { title: '44px', meta: '18px', height: '60vh' }
    };

    function applyHeroSize(name) {
        var s = HERO_SIZES[name] || HERO_SIZES.medium;
        // Селекторы теперь строго внутри .new-interface .full-start (только шапка карточки)
        heroStyleEl.textContent =
            '.new-interface .full-start{max-height:' + s.height + '!important;overflow:hidden;}' +
            '.new-interface .full-start__background{height:' + s.height + '!important;padding-bottom:0!important;}' +
            '.new-interface .full-start .new-interface-info__title{font-size:' + s.title + '!important;line-height:1.2!important;}' +
            '.new-interface .full-start .new-interface-info__head,' +
            '.new-interface .full-start .new-interface-info__details,' +
            '.new-interface .full-start .new-interface-info__split{font-size:' + s.meta + '!important;}' +
            '.new-interface .full-start,.new-interface .full-start .new-interface-info{height:auto!important;}';
    }

    var DONE = false;
    function register() {
        if (DONE) return;
        if (!Lampa.SettingsApi || !Lampa.SettingsApi.addComponent) return;
        Lampa.SettingsApi.addComponent({ component: 'fixes', name: 'Фиксы', icon: ICON });
        Lampa.SettingsApi.addParam({
            component: 'fixes',
            param: { name: 'fixes_now_watch', type: 'trigger', default: true },
            field: { name: 'Сейчас смотрят', description: 'Показывать блок на главной' }
        });
        Lampa.SettingsApi.addParam({
            component: 'fixes',
            param: { name: 'fixes_hero_size', type: 'select',
                values: { small: 'Маленький', medium: 'Средний', large: 'Большой' },
                default: 'medium' },
            field: { name: 'Размер шапки', description: 'Шрифты верхней части карточки' }
        });
        DONE = true;
    }

    var rt = setInterval(function () {
        if (Lampa.SettingsApi) { clearInterval(rt); register(); }
    }, 300);
    if (window.appready) register();
    else if (Lampa.Listener) Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') register(); });

    function reorder() {
        var f = document.querySelector('[data-component="fixes"]');
        if (!f) return;
        var a = document.querySelector('[data-component="interface"]') ||
                document.querySelector('[data-component="style_interface"]');
        if (!a || a.parentNode !== f.parentNode) return;
        if (a.nextElementSibling === f) return;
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
    applyHeroSize(Lampa.Storage.get('fixes_hero_size', 'medium'));

    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(function () { apply(); reorder(); }, 250);
    }).observe(document.body, { childList: true, subtree: true });

    if (Lampa.Listener) Lampa.Listener.follow('settings', function (e) {
        if (e.type === 'open' || e.type === 'close') {
            setTimeout(reorder, 0);
            applyHeroSize(Lampa.Storage.get('fixes_hero_size', 'medium'));
        }
        if (e.type === 'close') apply();
    });
})();
