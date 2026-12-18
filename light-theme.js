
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
            /* Основной фон приложения */
            'html, body, #app {',
            '  background: #f3f5f9 !important;',
            '  color: #20232b !important;',
            '}',

            /* Левое меню: фон в тон экрану */
            '.menu, .menu__list, .menu__body,',
            '.menu__content, .menu__layer,',
            '.menu__left, .menu__right {',
            '  background: #f3f5f9 !important;',
            '  background-color: #f3f5f9 !important;',
            '  color: #303746 !important;',
            '  box-shadow: none !important;',
            '}',

            /* Убираем белые подложки у пунктов */
            '.menu__item, .menu__item > div {',
            '  background-color: transparent !important;',
            '  color: #303746 !important;',
            '}',

            /* Текст пунктов меню */
            '.menu__item span, .menu__item i,',
            '.menu__item b, .menu__item strong {',
            '  color: #303746 !important;',
            '}',

            /* Иконки меню */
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

            /* Верхняя панель */
            '.head, .head__body, .head__action {',
            '  color: #303746 !important;',
            '}',

            '.head svg, .head svg path {',
            '  color: #303746 !important;',
            '  fill: currentColor !important;',
            '  stroke: currentColor !important;',
            '}',

            /* Заголовки и карточки */
            '.items-line__head, .items-line__title,',
            '.card__title, .full-start__title,',
            '.settings-param__name, .settings-param__descr {',
            '  color: #20232b !important;',
            '}',

            '.card__view {',
            '  border-radius: 9px;',
            '  overflow: hidden;',
            '}',

            '.card.focus .card__view {',
            '  outline: 3px solid #2687ed;',
            '  outline-offset: 2px;',
            '}',

            /* Настройки и окна */
            '.settings, .settings__content,',
            '.settings__body, .modal, .modal__content,',
            '.selectbox, .selectbox__content {',
            '  color: #20232b;',
            '}',

            '.settings-param, .selectbox__item {',
            '  color: #303746;',
            '}',

            /* Поля ввода */
            'input, textarea, select {',
            '  background: #ffffff !important;',
            '  color: #20232b !important;',
            '  border-color: #d5dbe5 !important;',
            '}',

            /* Разделители */
            'hr, .divider {',
            '  border-color: #e1e5ec !important;',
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
