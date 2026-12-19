/**
 * Plugin: Interface Fix
 *   - v0.1: скрывает постеры сериалов в блоке "Недавние выходы эпизодов",
 *           не трогая верхние плитки-эпизоды (они помечены card--wide).
 * Original: https://bylampa.github.io/interface.js
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    const HEADING_RE = /недавние выходы/i;

    // --- 1. Стили: трогаем только НЕ-широкие карточки ---
    const style = document.createElement('style');
    style.id = 'iface_fix_styles';
    style.textContent = `
        .iface-fix-episodes .card:not(.card--wide) .card__image,
        .iface-fix-episodes .card:not(.card--wide) .card__view {
            display: none !important;
        }
        .iface-fix-episodes .card:not(.card--wide) {
            padding-left: 0 !important;
            min-height: 0 !important;
        }
    `;
    document.head.appendChild(style);

    // --- 2. Самонастройка: от заголовка идём ВВЕРХ, пока не найдём
    //        контейнер, внутри которого реально есть нижние карточки ---
    function tagBlocks(root) {
        const heads = (root || document).querySelectorAll('.new-interface *');
        for (const el of heads) {
            if (el.childElementCount !== 0) continue;          // только «листовой» текст
            if (!HEADING_RE.test(el.textContent)) continue;    // нашли заголовок блока

            let node = el;
            while (node && node !== document.body) {
                if (node.querySelector('.card:not(.card--wide)')) { // контейнер с нижним рядом
                    node.classList.add('iface-fix-episodes');
                    break;
                }
                node = node.parentElement;
            }
        }
    }

    // --- 3. Реагируем на динамическую отрисовку ---
    let t = null;
    new MutationObserver(function (ms) {
        clearTimeout(t);
        t = setTimeout(function () { ms.forEach(function (m) { tagBlocks(m.target); }); }, 150);
    }).observe(document.body, { childList: true, subtree: true });

    tagBlocks();
})();
