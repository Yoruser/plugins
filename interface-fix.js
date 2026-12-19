/**
 * Plugin: Interface Fix
 *   - v0.3: скрывает постеры сериалов в блоках «Недавние/Ближайшие выходы эпизодов»
 *           и растягивает текст на всю ширину карточки
 *   - Работает на стандартном экране Lampa, независимо от плагина «Стильный интерфейс»
 * Original: https://bylampa.github.io/interface.js
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    const HEADING_RE = /выходы\s+эпизодов/i;
    const MARKER = 'iface-fix-episodes';
    const STYLE_ID = 'iface_fix_episodes_style';

    // --- 1. Инжектим стили один раз ---
    if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            /* Скрываем постер */
            .${MARKER} .card__image,
            .${MARKER} .card__view,
            .${MARKER} .card__poster {
                display: none !important;
            }
            
            /* Растягиваем карточку на всю ширину */
            .${MARKER} .card {
                width: 100% !important;
                max-width: 100% !important;
            }
            
            /* Убираем фиксированную раскладку */
            .${MARKER} .card__body,
            .${MARKER} .card__content,
            .${MARKER} .card__info {
                width: 100% !important;
                max-width: 100% !important;
                flex: 1 1 100% !important;
                margin-left: 0 !important;
                padding-left: 0 !important;
            }
            
            /* Центрируем текст */
            .${MARKER} .card__title,
            .${MARKER} .card__footer,
            .${MARKER} .card__description {
                text-align: center !important;
                width: 100% !important;
            }
            
            /* Если карточка использует flex */
            .${MARKER} .card {
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
            }
        `;
        document.head.appendChild(style);
    }

    // --- 2. Поиск и пометка блоков ---
    function tagBlocks(root) {
        const all = (root || document).querySelectorAll('*');
        for (const el of all) {
            if (el.childElementCount !== 0) continue;
            if (!HEADING_RE.test(el.textContent)) continue;

            let node = el.parentElement;
            while (node && node !== document.body) {
                const hasCards = node.querySelector('.card__image, .card__view, .card__poster');
                if (hasCards && !node.classList.contains(MARKER)) {
                    node.classList.add(MARKER);
                }
                if (hasCards) break;
                node = node.parentElement;
            }
        }
    }

    // --- 3. Первичный проход + реакция на динамическую отрисовку ---
    tagBlocks();

    let t = null;
    new MutationObserver(function (ms) {
        clearTimeout(t);
        t = setTimeout(function () {
            for (const m of ms) tagBlocks(m.target);
        }, 200);
    }).observe(document.body, { childList: true, subtree: true });

})();
