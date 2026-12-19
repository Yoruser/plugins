/**
 * Plugin: Interface Fix
 *   v1.0 — блоки «Недавние/Ближайшие выходы эпизодов» (штатная Lampa: items-line / card-episode)
 *          скрывает постер сериала в нижнем ряду И растягивает описание на всю ширину.
 *   Не зависит от interface.js и shikimori.js.
 * Original screens: Lampa «Расписание» (items-line__title = «…выходы эпизодов»)
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var RE     = /выходы\s+эпизодов/i;        // ловит и «Недавние», и «Ближайшие»
    var MARKER = 'iface-fix-episodes';
    var STYLE_ID = 'iface_fix_episodes_style';

    // 1. Стили: схлопываем строку footer в block, прячем постер, растягиваем текст
    if (!document.getElementById(STYLE_ID)) {
        var s = document.createElement('style');
        s.id = STYLE_ID;
        s.textContent =
            '.iface-fix-episodes .card-episode__footer{display:block!important;}' +
            '.iface-fix-episodes .card-episode__footer .card_imgbox{display:none!important;}' +
            '.iface-fix-episodes .card-episode__footer .card__left{' +
                'width:100%!important;max-width:100%!important;' +
                'margin:0!important;padding-left:0!important;float:none!important;' +
            '}';
        document.head.appendChild(s);
    }

    // 2. Помечаем контейнер items-line, у которого заголовок = «…выходы эпизодов»
    function closestLine(el) {                       // fallback для старых webview без closest()
        var n = el;
        while (n && n !== document.body) {
            if (n.classList && n.classList.contains('items-line')) return n;
            n = n.parentElement;
        }
        return null;
    }
    function tagBlocks(root) {
        var titles = (root || document).querySelectorAll('.items-line__title');
        for (var i = 0; i < titles.length; i++) {
            if (!RE.test(titles[i].textContent)) continue;
            var line = closestLine(titles[i]);
            if (line) line.classList.add(MARKER);
        }
    }

    // 3. Первичный проход + ожидание асинхронной загрузки расписания
    tagBlocks();
    var t = null;
    new MutationObserver(function (ms) {
        clearTimeout(t);
        t = setTimeout(function () {
            for (var i = 0; i < ms.length; i++) tagBlocks(ms[i].target);
        }, 200);
    }).observe(document.body, { childList: true, subtree: true });
})();
