/**
 * Plugin: Interface Fix
 *   v3.2 — фиксированные шрифты в шапке «Стильного интерфейса» + выбор размера
 *   
 *   Что делает:
 *   1. Скрывает постеры в блоках «Недавние/Ближайшие выходы эпизодов»
 *   2. Меню «Фиксы» с тумблером «Сейчас смотрят»
 *   3. Фиксированные размеры шрифтов в шапке (не зависят от масштабирования окна)
 *   4. Выбор размера шапки в настройках (Маленький / Средний / Большой)
 *   
 *   Автор: yoruser
 *   Лицензия: MIT
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    // ============================================================
    // 1. СТИЛИ: скрытие блока «Сейчас смотрят»
    // ============================================================
    var HIDE_CLS = 'iface-hidden-line';
    var HIDE_STYLE_ID = 'iface_fix_hide_style';
    if (!document.getElementById(HIDE_STYLE_ID)) {
        var hideStyle = document.createElement('style');
        hideStyle.id = HIDE_STYLE_ID;
        hideStyle.textContent = '.' + HIDE_CLS + '{display:none!important}';
        document.head.appendChild(hideStyle);
    }

    // ============================================================
    // 2. СТИЛИ: фиксированные размеры шапки «Стильного интерфейса»
    // ============================================================
    var HERO_STYLE_ID = 'iface_fix_hero_style';
    var heroStyleEl = document.getElementById(HERO_STYLE_ID);
    if (!heroStyleEl) {
        heroStyleEl = document.createElement('style');
        heroStyleEl.id = HERO_STYLE_ID;
        document.head.appendChild(heroStyleEl);
    }

    // Размеры шрифтов для каждого варианта (в px, фиксировано)
    var HERO_SIZES = {
        small: {
            title: '28px',
            meta: '14px',
            desc: '14px',
            height: '45vh'
        },
        medium: {
            title: '36px',
            meta: '16px',
            desc: '16px',
            height: '52vh'
        },
        large: {
            title: '44px',
            meta: '18px',
            desc: '18px',
            height: '60vh'
        }
   
