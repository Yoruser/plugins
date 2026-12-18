
(function () {
    'use strict';

    if (window.yoruser_light_theme) return;
    window.yoruser_light_theme = true;

    function applyTheme() {
        if (document.getElementById('yoruser-light-theme-css')) return;

        var css = [
            'body, #app {',
            '  background: #f3f5f9 !important;',
            '  color: #20232b !important;',
            '}',
            '.head, .menu, .settings, .activity__body {',
            '  color: #20232b;',
            '}',
            '.menu__item.focus, .menu__item.hover {',
            '  background: #dceaff !important;',
            '  color: #1264c0 !important;',
            '}',
            '.items-line__head, .card__title,',
            '.full-start__title, .settings-param__name {',
            '  color: #20232b !important;',
            '}',
            '.items-line__body {',
            '  background: transparent;',
            '}',
            '.card__view {',
            '  border-radius: 9px;',
            '  overflow: hidden;',
            '}',
            '.card.focus .card__view {',
            '  outline: 3px solid #2687ed;',
            '  outline-offset: 2px;',
            '}'
        ].join('\n');

        var style = document.createElement('style');
        style.id = 'yoruser-light-theme-css';
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }

    if (window.appready) {
        applyTheme();
    } else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') applyTheme();
        });
    }
})();
