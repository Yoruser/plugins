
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
            '  color: #303746 !important;',
            '}',

            /* Левое меню */
            '.menu, .menu__list, .menu__body,',
            '.menu__content, .menu__layer, .menu__left {',
            '  background-color: transparent !important;',
            '  color: #303746 !important;',
            '}',

            /* Обычные пункты левого меню */
            '.menu__item, .menu__item span,',
            '.menu__item b, .menu__item strong,',
            '.menu__item i, .menu__item .icon {',
            '  color: #303746 !important;',
            '  opacity: 1 !important;',
            '}',

            /* Обычные SVG-иконки */
            '.menu__item svg {',
            '  color: #303746 !important;',
            '  opacity: 1 !important;',
            '}',

            '.menu__item svg path,',
            '.menu__item svg circle,',
            '.menu__item svg rect,',
            '.menu__item svg polygon,',
            '.menu__item svg line,',
            '.menu__item svg polyline {',
            '  stroke: #303746 !important;',
            '}',

            '.menu__item svg path[fill]:not([fill="none"]),',
            '.menu__item svg circle[fill]:not([fill="none"]),',
            '.menu__item svg rect[fill]:not([fill="none"]),',
            '.menu__item svg polygon[fill]:not([fill="none"]) {',
            '  fill: #303746 !important;',
            '}',

            /* Выделенный пункт меню */
            '.menu__item.focus,',
            '.menu__item.hover,',
            '.menu__item.traverse,',
            '.menu__item.selected,',
            '.menu__item.active,',
            '.menu__item.focused,',
            '.menu__item:focus {',
            '  background: #d6e6fb !important;',
            '  background-color: #d6e6fb !important;',
            '  color: #155fc0 !important;',
            '  border-radius: 8px;',
            '  opacity: 1 !important;',
            '}',

            /* Текст выделенного пункта */
            '.menu__item.focus *,',
            '.menu__item.hover *,',
            '.menu__item.traverse *,',
            '.menu__item.selected *,',
            '.menu__item.active *,',
            '.menu__item.focused *,',
            '.menu__item:focus * {',
            '  color: #155fc0 !important;',
            '  opacity: 1 !important;',
            '}',

            /* Иконки выделенного пункта */
            '.menu__item.focus svg,',
            '.menu__item.hover svg,',
            '.menu__item.traverse svg,',
            '.menu__item.selected svg,',
            '.menu__item.active svg,',
            '.menu__item.focused svg,',
            '.menu__item:focus svg {',
            '  color: #155fc0 !important;',
            '  opacity: 1 !important;',
            '}',

            '.menu__item.focus svg path,',
            '.menu__item.focus svg circle,',
            '.menu__item.focus svg rect,',
            '.menu__item.focus svg polygon,',
            '.menu__item.focus svg line,',
            '.menu__item.focus svg polyline,',
            '.menu__item.hover svg path,',
            '.menu__item.hover svg circle,',
            '.menu__item.hover svg rect,',
            '.menu__item.hover svg polygon,',
            '.menu__item.hover svg line,',
            '.menu__item.hover svg polyline,',
            '.menu__item.traverse svg path,',
            '.menu__item.selected svg path,',
            '.menu__item.active svg path,',
            '.menu__item.focused svg path,',
            '.menu__item:focus svg path {',
            '  fill: #155fc0 !important;',
            '  stroke: #155fc0 !important;',
            '}',

            /* Верхняя панель */
            '.head, .head__body, .head__action {',
            '  color: #303746 !important;',
            '}',

            '.head svg, .head svg path,',
            '.head svg circle, .head svg line {',
            '  color: #303746 !important;',
            '  stroke: #303746 !important;',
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

            /* Правая панель настроек */
            '.settings, .settings__content,',
            '.settings__body, .settings__window,',
            '.settings__panel,',
            '.settings .scroll__body,',
            '.settings .scroll__content {',
            '  background-color: #e7ebf2 !important;',
            '  color: #303746 !important;',
            '}',

            /* Текст в настройках */
            '.settings-param,',
            '.settings-param__name,',
            '.settings-param__value,',
            '.settings-param__descr,',
            '.settings-folder,',
            '.settings-folder__title,',
            '.selectbox__item {',
            '  color: #303746 !important;',
            '}',

            /* Иконки в настройках */
            '.settings svg, .settings i,',
            '.settings .icon {',
            '  color: #303746 !important;',
            '  opacity: 1 !important;',
            '}',

            '.settings svg path,',
            '.settings svg circle,',
            '.settings svg line,',
            '.settings svg polyline {',
            '  stroke: #303746 !important;',
            '}',

            /* Поля в настройках */
            '.settings input,',
            '.settings textarea,',
            '.settings select {',
            '  background-color: #ffffff !important;',
            '  color: #20232b !important;',
            '  border-color: #cbd3df !important;',
            '}',

            /* Фокус карточки */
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
