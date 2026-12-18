
(function () {
    'use strict';

    var STYLE_ID = 'yoruser-light-theme-css';

    function applyTheme() {
        var old = document.getElementById(STYLE_ID);
        if (old && old.parentNode) {
            old.parentNode.removeChild(old);
        }

        var css = [
            /* =====================================
               ПАЛИТРА И ОСНОВНЫЕ ЭКРАНЫ
               ===================================== */
            'html, body, #app {',
            '  background: #f3f5f9 !important;',
            '  color: #303746 !important;',
            '}',
            'body { color: #303746 !important; }',
            '.wrap, .wrap__content, .content,',
            '.main, .main__content, .activity,',
            '.activity__body, .items-line,',
            '.items-line__body, .items-cards {',
            '  color: #303746;',
            '}',

            /* Общие заголовки и подписи */
            '.items-line__head, .items-line__title,',
            '.items-line__title span, .card__title,',
            '.card__name, .full-start__title,',
            '.full-start__tagline, .full-start__text,',
            '.full-start__details, .full-descr,',
            '.simple-title, .selector__title {',
            '  color: #303746 !important;',
            '}',

            /* =====================================
               ЛЕВОЕ МЕНЮ
               ===================================== */
            '.menu, .menu__list, .menu__body,',
            '.menu__content, .menu__layer,',
            '.menu__left, .menu__list > ul {',
            '  background-color: transparent !important;',
            '  color: #303746 !important;',
            '}',

            '.menu__item {',
            '  color: #303746 !important;',
            '  border-radius: 0.65em;',
            '}',

            '.menu__text, .menu__item span,',
            '.menu__item b, .menu__item strong {',
            '  color: #303746 !important;',
            '  opacity: 1 !important;',
            '}',

            /* Иконки меню: изображения, SVG и шрифтовые */
            '.menu__ico, .menu__ico svg,',
            '.menu__ico i, .menu__ico .icon {',
            '  color: #465166 !important;',
            '  opacity: 1 !important;',
            '}',

            '.menu__ico > img {',
            '  filter: none !important;',
            '  -webkit-filter: none !important;',
            '  opacity: 1 !important;',
            '}',

            '.menu__ico svg [stroke],',
            '.menu__ico svg path, .menu__ico svg line,',
            '.menu__ico svg polyline, .menu__ico svg circle {',
            '  stroke: #465166 !important;',
            '}',

            '.menu__ico svg [fill]:not([fill="none"]) {',
            '  fill: #465166 !important;',
            '}',

            /* Активный пункт — реальные классы ByLampa */
            '.menu__item.focus, .menu__item.traverse,',
            '.menu__item.hover {',
            '  background: #dceaff !important;',
            '  background-color: #dceaff !important;',
            '  color: #155fc0 !important;',
            '}',

            '.menu__item.focus .menu__text,',
            '.menu__item.traverse .menu__text,',
            '.menu__item.hover .menu__text,',
            '.menu__item.focus span,',
            '.menu__item.traverse span,',
            '.menu__item.hover span {',
            '  color: #155fc0 !important;',
            '}',

            '.menu__item.focus .menu__ico,',
            '.menu__item.traverse .menu__ico,',
            '.menu__item.hover .menu__ico,',
            '.menu__item.focus .menu__ico svg,',
            '.menu__item.traverse .menu__ico svg,',
            '.menu__item.hover .menu__ico svg,',
            '.menu__item.focus .menu__ico i,',
            '.menu__item.traverse .menu__ico i,',
            '.menu__item.hover .menu__ico i {',
            '  color: #155fc0 !important;',
            '  opacity: 1 !important;',
            '}',

            '.menu__item.focus .menu__ico > img,',
            '.menu__item.traverse .menu__ico > img,',
            '.menu__item.hover .menu__ico > img {',
            '  filter: none !important;',
            '  -webkit-filter: none !important;',
            '}',

            '.menu__item.focus .menu__ico [stroke],',
            '.menu__item.traverse .menu__ico [stroke],',
            '.menu__item.hover .menu__ico [stroke] {',
            '  stroke: #155fc0 !important;',
            '}',

            '.menu__item.focus .menu__ico [fill]:not([fill="none"]),',
            '.menu__item.traverse .menu__ico [fill]:not([fill="none"]),',
            '.menu__item.hover .menu__ico [fill]:not([fill="none"]) {',
            '  fill: #155fc0 !important;',
            '}',

            /* =====================================
               ШАПКА И КНОПКИ
               ===================================== */
            '.head, .head__body, .head__action,',
            '.head__title, .head__logo {',
            '  color: #303746 !important;',
            '}',

            '.head svg, .head i, .head .icon {',
            '  color: #465166 !important;',
            '}',

            '.head svg [stroke] {',
            '  stroke: #465166 !important;',
            '}',

            '.head svg [fill]:not([fill="none"]) {',
            '  fill: #465166 !important;',
            '}',

            '.button, .selector, .selector__item,',
            '.simple-button, .full-start__button {',
            '  color: #303746;',
            '}',

            '.button.focus, .button.hover,',
            '.selector__item.focus, .simple-button.focus {',
            '  background-color: #dceaff !important;',
            '  color: #155fc0 !important;',
            '}',

            /* =====================================
               ПОИСК И ИСТОРИЯ ПОИСКА
               ===================================== */
            '.search, .search__body, .search__content,',
            '.search__results, .search__history,',
            '.search-history, .search-looking,',
            '.search-looking__text, .search-history-empty {',
            '  color: #303746 !important;',
            '}',

            '.search input, .search textarea,',
            '.search .simple-keyboard input,',
            'input[name="search"], input[type="search"] {',
            '  background: #fff !important;',
            '  color: #20232b !important;',
            '  border: 1px solid #cbd3df !important;',
            '}',

            'input::placeholder, textarea::placeholder {',
            '  color: #737d8d !important;',
            '  opacity: 1 !important;',
            '}',

            '.search-history-key, .search-source {',
            '  background-color: #e6eaf1 !important;',
            '  color: #303746 !important;',
            '  opacity: 1;',
            '}',

            '.search-history-key.focus, .search-source.focus {',
            '  background: #dceaff !important;',
            '  color: #155fc0 !important;',
            '}',

            '.search-source.active {',
            '  background: #dceaff !important;',
            '  color: #155fc0 !important;',
            '}',

            '.search-source__count {',
            '  background: #d0d8e5 !important;',
            '  color: #303746 !important;',
            '}',

            /* =====================================
               ПАНЕЛЬ НАСТРОЕК
               ===================================== */
            '.settings, .settings__layer,',
            '.settings__content, .settings__body,',
            '.settings__window, .settings__panel {',
            '  color: #303746 !important;',
            '}',

            '.settings__content, .settings__body {',
            '  background-color: #e7ebf2 !important;',
            '}',

            '.settings-folder, .settings-param,',
            '.settings-param-text, .settings-param-title {',
            '  color: #303746 !important;',
            '}',

            '.settings-folder__name, .settings-folder__title,',
            '.settings-param__name, .settings-param__value,',
            '.settings-param__descr, .settings-param__label {',
            '  color: #303746 !important;',
            '}',

            '.settings-param__descr {',
            '  opacity: 0.8 !important;',
            '}',

            '.settings-param-title > span {',
            '  color: #687386 !important;',
            '}',

            '.settings-folder.focus, .settings-param.focus {',
            '  background-color: #d6e6fb !important;',
            '  color: #155fc0 !important;',
            '}',

            '.settings-folder.focus *, .settings-param.focus * {',
            '  color: #155fc0 !important;',
            '}',

            '.settings-folder__icon, .settings-param__icon,',
            '.settings-folder__icon svg, .settings-param svg,',
            '.settings-folder i, .settings-param i {',
            '  color: #465166 !important;',
            '}',

            '.settings-folder.focus .settings-folder__icon,',
            '.settings-param.focus .settings-folder__icon {',
            '  filter: none !important;',
            '  -webkit-filter: none !important;',
            '}',

            /* =====================================
               ПОЛЯ, ПЕРЕКЛЮЧАТЕЛИ И СПИСКИ
               ===================================== */
            '.settings input, .settings textarea,',
            '.settings select, .settings-input__input,',
            '.modal input, .modal textarea,',
            '.modal select, .selectbox__search {',
            '  background-color: #fff !important;',
            '  color: #20232b !important;',
            '  border-color: #cbd3df !important;',
            '}',

            '.selectbox, .selectbox__content,',
            '.selectbox__item, .selectbox-item {',
            '  color: #303746 !important;',
            '}',

            '.selectbox__item.focus, .selectbox-item.focus,',
            '.selectbox__item.selected {',
            '  background-color: #dceaff !important;',
            '  color: #155fc0 !important;',
            '}',

            '.selectbox-item.focus::after {',
            '  border-color: #155fc0 !important;',
            '}',

            /* =====================================
               КАРТОЧКИ И ГОРИЗОНТАЛЬНЫЕ РЯДЫ
               ===================================== */
            '.items-line__head, .items-line__title {',
            '  color: #303746 !important;',
            '}',

            '.card__title, .card__name, .card__subtitle,',
            '.card__details, .card__info {',
            '  color: #303746 !important;',
            '}',

            '.card.focus .card__view::after {',
            '  border-color: #2687ed !important;',
            '}',

            '.card.hover .card__view::after {',
            '  border-color: rgba(38,135,237,0.55) !important;',
            '}',

            '.card__age, .card__type {',
            '  color: #fff !important;',
            '}',

            /* =====================================
               СТРАНИЦА ФИЛЬМА / СЕРИАЛА
               ===================================== */
            '.full-start, .full-start__body,',
            '.full-start__details, .full-start__tagline,',
            '.full-start__title, .full-start__text,',
            '.full-descr, .full-review,',
            '.full-person, .full-person__name,',
            '.full-info, .full-info__title,',
            '.full-info__value {',
            '  color: #303746 !important;',
            '}',

            '.full-start__details span, .full-start__details div,',
            '.full-start__tagline, .full-start__text {',
            '  color: #465166 !important;',
            '}',

            '.full-start__button, .full-start__button span {',
            '  color: #303746 !important;',
            '}',

            '.full-start__button.focus,',
            '.full-start__button.hover {',
            '  background-color: #dceaff !important;',
            '  color: #155fc0 !important;',
            '}',

            /* =====================================
               МОДАЛЬНЫЕ ОКНА И ПОДТВЕРЖДЕНИЯ
               ===================================== */
            '.modal, .modal__content, .modal__head,',
            '.modal__body, .modal__footer,',
            '.modal__title, .modal__text,',
            '.modal__button, .modal__descr {',
            '  color: #303746 !important;',
            '}',

            '.modal__content {',
            '  background-color: #f3f5f9 !important;',
            '}',

            '.modal__button.focus, .modal__button.hover {',
            '  background-color: #dceaff !important;',
            '  color: #155fc0 !important;',
            '}',

            '.selectbox, .selectbox__content {',
            '  background-color: #e7ebf2 !important;',
            '}',

            /* =====================================
               ИСТОРИЯ, ИЗБРАННОЕ И ПРОЧИЕ СПИСКИ
               ===================================== */
            '.activity__body, .online, .bookmarks,',
            '.history, .favorites, .empty,',
            '.empty__title, .empty__descr {',
            '  color: #303746 !important;',
            '}',

            '.online__title, .online__name,',
            '.bookmarks__title, .history__title {',
            '  color: #303746 !important;',
            '}',

            /* =====================================
               СКРОЛЛЫ И ОБЩИЕ ПОДПИСИ
               ===================================== */
            '.scroll__body, .scroll__content {',
            '  color: #303746;',
            '}',

            /* Плеер оставляем с исходным тёмным интерфейсом */
            '.player, .player * {',
            '  color: inherit;',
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
