/**
 * Plugin: Interface Fix
 *   v2.0 — меню «Фиксы» + переключатель «Сейчас смотрят» (блок на главной).
 *   Выключение скрывает строку «Сейчас смотрят» без удаления DOM (обратимо).
 *   Не зависит от interface.js / shikimori.js / tmdb-proxy.js.
 *   Источник DOM: ядро bylampa, главная (items-line / items-line__title).
 * Author: yoruser
 * License: MIT
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var TITLE_RE = /сейчас\s+смотрят/i;   // ищем заголовок блока по тексту
    var HIDE_CLS = 'iface-hidden-line';
    var STYLE_ID = 'iface_fix_styles';

    // 1. Стиль скрытия (вешаем класс на контейнер строки)
    if (!document.getElementById(STYLE_ID)) {
        var s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent = '.' + HIDE_CLS + '{display:none!important}';
        document.head.appendChild(s);
    }

    // 2. Регистрация меню «Фиксы» и переключателя
    function registerSettings() {
        if (!Lampa.SettingsApi || !Lampa.SettingsApi.addComponent) return;
        Lampa.SettingsApi.addComponent({ component: 'fixes', name: 'Фиксы' });
        Lampa.SettingsApi.addParam({
            component: 'fixes',
            param: { name: 'fixes_now_watch', type: 'trigger', default: true },
            field: { name: 'Сейчас смотрят', description: 'Показывать блок «Сейчас смотрят» на главной' }
        });
    }
    // Настройки доступны не сразу — регистрируем по готовности приложения
    if (window.appready) registerSettings();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') registerSettings(); });

    // 3. Найти контейнер строки по её заголовку (поднимаемся вверх)
    function findLineContainer(titleEl) {
        var n = titleEl.parentElement;
        while (n && n !== document.body) {
            // строка = контейнер, внутри которого есть карточки/изображения
            if (n.querySelector('.card, img, .items-line__body')) return n;
            n = n.parentElement;
        }
        return titleEl.parentElement; // запасной вариант
    }

    // 4. Применить состояние: показать или скрыть блок
    function apply() {
        var show = Lampa.Storage.get('fixes_now_watch', true);

        // сначала снимаем скрытие со всех ранее помеченных (чтобы обратимо)
        var hidden = document.querySelectorAll('.' + HIDE_CLS);
        for (var i = 0; i < hidden.length; i++) hidden[i].classList.remove(HIDE_CLS);

        if (show) return; // показывать — больше ничего не делаем

        // иначе ищем заголовок «Сейчас смотрят» и скрываем его строку
        var all = document.querySelectorAll('.items-line__title, h2, h3, div, span');
        for (var j = 0; j < all.length; j++) {
            var el = all[j];
            if (el.childElementCount !== 0) continue;       // только «листовой» текст
            if (!TITLE_RE.test(el.textContent)) continue;
            var line = findLineContainer(el);
            if (line) line.classList.add(HIDE_CLS);
        }
    }

    // 5. Первичный проход + реакция на перерисовку главной (асинхронная загрузка)
    apply();
    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(apply, 250);
    }).observe(document.body, { childList: true, subtree: true });
})();
