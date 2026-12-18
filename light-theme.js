
(function () {
    'use strict';

    if (window.yoruser_light_theme) return;
    window.yoruser_light_theme = true;

    function applyTheme() {
        var oldStyle = document.getElementById('yoruser-light-theme-css');

        if (oldStyle) {
            oldStyle.parentNode.removeChild(oldStyle);
        }

        var css = [
            /* Основной экран */
            'html, body, #app {',
            '  background: #f3f5f9 !important;',
            '  color: #20232b !important;',
            '}',

            /* Левое меню */
            '.menu, .menu__list, .menu__body,',
            '.menu__content, .menu__layer, .menu__left {',
            '  background: #f3f5f9 !important;',
            '  background-color: #f3f5f9 !important;',
            '  color: #303746 !important;',
            '  box-shadow: none !important;',
            '}',

            /* Правое меню */
            '.right-menu, .menu--right, .menu__right,',
            '.modal__right, .settings__right {',
            '  background: #e7ebf2 !important;',
            '  background-color: #e7ebf2 !important;',
            '  color: #303746 !important;',
            '  box-shadow: none !important;',
            '}',

            /* Пункты левого меню */
            '.menu__item, .menu__item > div {',
            '  background-color: transparent !important;',
            '  color: #303746 !important;',
            '}',

            '.menu__item span, .menu__item i,',
            '.menu__item b, .menu__item strong {',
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

            /* Активный пункт меню */
            '.menu__item.focus, .menu__item.hover,',
            '.menu__item.traverse {',
            '  background: #e1e9f5 !important;',
            '  background-color: #e1e9f5 !important;',
            '  color: #145fc0 !important;',
            '  border-radius: 8px;',
            '}',

            '.menu__item.focus span, .menu__item.hover span,',
            '.menu__item.focus i, .menu__item.hover i,',
            '.menu__item.focus svg, .menu__item.hover svg,',
            '.menu__item.focus svg path, .menu__item.hover svg path {',
            '  color: #145fc0 !important;',
            '  fill: currentColor !important;',
            '  stroke: currentColor !important;',
            '}',

            /* ПАНЕЛЬ НАСТРОЕК — светлый фон */
            '.settings, .settings__content, .settings__body,',
            '.settings__window, .settings__layer, .settings__panel,',
            '.settings__left, .settings__right,',
            '.settings .scroll, .settings .scroll__body,',
            '.settings .scroll__content, .settings .selector,',
            '.settings .settings-param, .settings .settings-folder,',
            '.settings .settings-param__body, .settings .settings-folder__body {',
            '  background: #e7ebf2 !important;',
            '  background-color: #e7ebf2 !important;',
            '  color: #303746 !important;',
            '  box-shadow: none !important;',
            '}',

            /* Общие панели и диалоговые окна */
            '.modal, .modal__content, .modal__body,',
            '.selectbox, .selectbox__content,',
            '.selectbox__body, .activity__body {',
            '  background-color: #e7ebf2 !important;',
            '  color: #303746 !important;',
            '}',

            /* Текст настроек */
            '.settings__title, .settings__head,',
            '.settings-param__name, .settings-param__value,',
            '.settings-param__descr, .settings-folder__title,',
            '.settings-folder, .selectbox__item {',
            '  color: #303746 !important;',
            '}',

            /* Иконки настроек */
            '.settings svg, .settings svg path,',
            '.settings svg circle, .settings svg rect,',
            '.settings i, .settings .icon {',
            '  color: #303746 !important;',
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

            /* Заголовки разделов */
            '.items-line__head, .items-line__title,',
            '.card__title, .full-start__title,',
            '.settings-param__name, .settings-param__descr {',
            '  color: #20232b !important;',
            '}',

            /* Карточки */
            '.card__view {',
            '  border-radius: 9px;',
            '  overflow: hidden;',
            '}',

            '.card.focus .card__view {',
            '  outline: 3px solid #2687ed;',
            '  outline-offset: 2px;',
            '}',

            /* Поля ввода */
            'input, textarea, select {',
            '  background: #ffffff !important;',
            '  color: #20232b !important;',
            '  border-color: #d5dbe5 !important;',
            '}',

            /* Разделители */
            'hr, .divider {',
            '  border-color: #d5dbe5 !important;',
            '}'
        ].join('\n');

        var style = document.createElement('style');
        style.id = 'yoruser-light-theme-css';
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
