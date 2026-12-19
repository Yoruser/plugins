/**
 * Plugin: Interface Fix
 *   v2.0 — полная замена нижнего ряда в блоках «Недавние/Ближайшие выходы эпизодов»
 *   Скрываем оригинальный footer и создаём свой с текстом на всю ширину.
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var STYLE_ID = 'iface_fix_episodes_v2';
    if (document.getElementById(STYLE_ID)) return;

    // 1. Стили: скрываем оригинальный footer полностью
    var css = [
        '.card-episode__footer{display:none!important}'
    ].join('\n');
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = css;
    document.head.appendChild(s);

    // 2. Функция замены: для каждой карточки создаём свой блок с текстом
    function fixEpisodes() {
        var cards = document.querySelectorAll('.card-episode');
        for (var i = 0; i < cards.length; i++) {
            var card = cards[i];
            var footer = card.querySelector('.card-episode__footer');
            if (!footer || footer.dataset.fixed) continue;

            // Извлекаем данные из оригинала
            var titleEl = footer.querySelector('.card__title');
            var ageEl = footer.querySelector('.card__age');
            if (!titleEl) continue;

            var title = titleEl.textContent.trim();
            var year = ageEl ? ageEl.textContent.trim() : '';

            // Создаём свой блок
            var customBlock = document.createElement('div');
            customBlock.className = 'iface-custom-episode-info';
            customBlock.style.cssText = 'width:100%;padding:0.5em 0;text-align:left;';

            var titleDiv = document.createElement('div');
            titleDiv.textContent = title;
            titleDiv.style.cssText = 'font-size:1em;margin-bottom:0.3em;';

            customBlock.appendChild(titleDiv);

            if (year) {
                var yearDiv = document.createElement('div');
                yearDiv.textContent = year;
                yearDiv.style.cssText = 'font-size:0.85em;opacity:0.7;';
                customBlock.appendChild(yearDiv);
            }

            // Вставляем после body (верхней плитки)
            var body = card.querySelector('.card-episode__body');
            if (body && body.nextSibling) {
                card.insertBefore(customBlock, body.nextSibling);
            } else {
                card.appendChild(customBlock);
            }

            footer.dataset.fixed = 'true';
        }
    }

    // 3. Запускаем сразу и следим за динамическим контентом
    fixEpisodes();
    var t = null;
    new MutationObserver(function () {
        clearTimeout(t);
        t = setTimeout(fixEpisodes, 300);
    }).observe(document.body, { childList: true, subtree: true });
})();
