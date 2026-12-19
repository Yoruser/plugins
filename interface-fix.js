/**
 * Plugin: Interface Fix
 *   - v0.2: скрывает постеры сериалов в блоках «Недавние/Ближайшие выходы эпизодов»
 *   - Работает на стандартном экране Lampa, независимо от плагина «Стильный интерфейс»
 * Original: https://bylampa.github.io/interface.js
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    // Ищем заголовки, содержащие «выходы эпизодов» (регистронезависимо)
    const HEADING_RE = /выходы\s+эпизодов/i;
    const MARKER = 'iface-fix-episodes';
    const STYLE_ID = 'iface_fix_episodes_style';

    // --- 1. Инжектим стили один раз ---
    if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            /* Скрываем постер у карточек внутри помеченного блока */
            .${MARKER} .card__image,
            .${MARKER} .card__view,
            .${MARKER} .card__poster {
                display: none !important;
            }
            /* Убираем резервирование места под постер */
            .${MARKER} .card {
                padding-left: 0 !important;
                min-height: auto !important;
            }
            /* Текст карточки (название + год) оставляем как есть */
        `;
        document.head.appendChild(style);
    }

    // --- 2. Поиск и пометка блоков ---
    function tagBlocks(root) {
        const all = (root || document).querySelectorAll('*');
        for (const el of all) {
            // Только «листовой» текст — заголовок без вложенных элементов
            if (el.childElementCount !== 0) continue;
            if (!HEADING_RE.test(el.textContent)) continue;

            // Поднимаемся вверх, ищем ближайший контейнер с карточками
            let node = el.parentElement;
            while (node && node !== document.body) {
                // Проверяем, что внутри есть хотя бы одна карточка с постером
                const hasCards = node.querySelector('.card__image, .card__view, .card__poster');
                if (hasCards && !node.classList.contains(MARKER)) {
                    node.classList.add(MARKER);
                }
                // Останавливаемся на первом подходящем контейнере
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
