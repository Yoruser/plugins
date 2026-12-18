
(function () {
    'use strict';

    var STYLE_ID = 'yoruser-light-theme-css';

    function applyTheme() {
        var oldStyle = document.getElementById(STYLE_ID);

        if (oldStyle && oldStyle.parentNode) {
            oldStyle.parentNode.removeChild(oldStyle);
        }

        var css = [
            /* Основной фон */
            'html, body, #app {',
            '  background-color: #f3f5f9 !important;',
            '  color: #303746 !important;',
            '}',

            /* Основной текст */
            'body, #app,',
            '.items-line__head, .items-line__title,',
            '.card__title, .full-start__title {',
            '  color: #303746;',
            '}',

            /* Левое меню: прозрачный фон */
            '.menu, .menu__list, .menu__body,',
            '.menu__content, .menu__layer, .menu__left {',
            '  background-color: transparent !important;',
            '  color: #303746 !important;',
            '}',

            /* Пункты левого меню */
            '.menu__item, .menu__item span,',
            '.menu__item i, .menu__item b,',
            '.menu__item strong {',
            '  color: #303746 !important;',
            '}',

            /* Иконки левого меню */
            '.menu__item svg, .menu__item svg path,',
            '.menu__item svg circle, .menu__item svg rect,',
            '.menu__item svg polygon, .menu__item svg line,',
            '.menu__item svg polyline {',
            '  color: #303746 !important;',
            '  fill: currentColor !important;',
            '  stroke: currentColor !important;',
            '}',

            /* Активный пункт */
            '.menu__item.focus, .menu__item.hover,',
            '.menu__item.traverse {',
            '  background-color: #e1e9f5 !important;',
            '  color: #145fc0 !important;',
            '  border-radius: 8px;',
            '}',

            '.menu__item.focus span, .menu__item.hover span,',
            '.menu__item.focus svg, .menu__item.hover svg,',
            '.menu__item.focus svg path, .menu__item.hover svg path {',
            '  color: #145fc0 !important;',
            '  fill: currentColor !important;',
            '  stroke: currentColor !important;',
            '}',

            /* Верхняя панель */
            '.head, .head__body, .head__action {',
            '  color: #303746 !important;',
            '}',

            '.head svg, .head svg path {',
            '  color: #303746 !important;',
            '  fill: currentColor !important;',
            '  stroke: currentColor !important;',
            '}',

            /* Поиск */
            '.search, .search__body, .search__content {',
            '  color: #303746 !important;',
            '}',

            '.search input, .search textarea,',
            'input[name="search"], input[type="search"] {',
            '  background-color: #ffffff !important;',
            '  color: #20232b !important;',
            '  border: 1px solid #cbd3df !important;',
            '}',

            'input::placeholder, textarea::placeholder {',
            '  color: #737d8d !important;',
            '}',

            /* Панель настроек */
            '.settings, .settings__content, .settings__body,',
            '.settings__window, .settings__panel,',
            '.settings .scroll__body, .settings .scroll__content {',
            '  background-color: #e7ebf2 !important;',
            '  color: #303746 !important;',
            '}',

            /* Текст настроек */
            '.settings-param, .settings-param__name,',
            '.settings-param__value, .settings-param__descr,',
            '.settings-folder, .settings-folder__title,',
            '.selectbox__item {',
            '  color: #303746 !important;',
            '}',

            /* Иконки настроек */
            '.settings svg, .settings svg path,',
            '.settings i, .settings .icon {',
            '  color: #303746 !important;',
            '  fill: currentColor !important;',
            '  stroke: currentColor !important;',
            '}',

            /* Поля настроек */
            '.settings input, .settings textarea,',
            '.settings select {',
            '  background-color: #ffffff !important;',
            '  color: #20232b !important;',
            '  border-color: #cbd3df !important;',
            '}',

            /* Карточки */
            '.card.focus .card__view {',
            '  outline: 2px solid #2687ed;',
            '  outline-offset: 2px;',
            '}'
        ].join('\n');

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }

    function start() {
        applyTheme();
    }

    if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') {
                start();
            }
        });
    }

    if (document.readyState === 'complete' ||
        document.readyState === 'interactive') {
        start();
    } else {
        document.addEventListener('DOMContentLoaded', start);
    }
})();
