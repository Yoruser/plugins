/**
 * Plugin: Interface Fix  — v0.4 (черновик, до точного источника DOM)
 *   Блоки «Недавние/Ближайшие выходы эпизодов» = штатное Расписание Lampa,
 *   НЕ shikimori.js. Цель: убрать постер И растянуть описание на всю ширину.
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    const HEADING_RE = /выходы\s+эпизодов/i;
    const MARKER = 'iface-fix-episodes';
    const STYLE_ID = 'iface_fix_episodes_style';

    if (!document.getElementById(STYLE_ID)) {
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            /* 1. прячем постер */
            .${MARKER} .card__image,
            .${MARKER} .card__view,
            .${MARKER} .card__poster { display: none !important; }

            /* 2. трогаем ТОЛЬКО карточки, где был постер (плитки-эпизоды не тронем) */
            .${MARKER} .card:has(.card__image),
            .${MARKER} .card:has(.card__view),
            .${MARKER} .card:has(.card__poster) {
                display: block !important;          /* ломаем ряд [постер][текст] */
                width: 100% !important;             /* описание на всю ширину */
                min-height: 0 !important;
            }
            /* 3. сбрасываем смещения/ширины у детей, чтобы текст растянулся */
            .${MARKER} .card:has(.card__image) > *,
            .${MARKER} .card:has(.card__view) > *,
            .${MARKER} .card:has(.card__poster) > * {
                margin-left: 0 !important;
                padding-left: 0 !important;
                width: auto !important;
                max-width: none !important;
                flex: none !important;
                float: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    function tagBlocks(root) {
        const all = (root || document).querySelectorAll('*');
        for (const el of all) {
            if (el.childElementCount !== 0) continue;
            if (!HEADING_RE.test(el.textContent)) continue;
            let node = el.parentElement;
            while (node && node !== document.body) {
                if (node.querySelector('.card__image, .card__view, .card__poster')) {
                    node.classList.add(MARKER);
                    break;
                }
                node = node.parentElement;
            }
        }
    }

    tagBlocks();
    let t = null;
    new MutationObserver(function (ms) {
        clearTimeout(t);
        t = setTimeout(function () { ms.forEach(function (m) { tagBlocks(m.target); }); }, 200);
    }).observe(document.body, { childList: true, subtree: true });
})();
