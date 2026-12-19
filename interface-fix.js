/**
 * Plugin: Interface Fix
 *   v1.1 — убирает ВСЕ отступы слева в нижнем ряду
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var STYLE_ID = 'iface_fix_episodes_v11';
    if (document.getElementById(STYLE_ID)) return;

    var css = [
        // 1. прячем постер
        '.card-episode__footer .card_imgbox{display:none!important}',
        '.card-episode__footer .card__img{display:none!important}',
        // 2. схлопываем grid/flex резерв
        '.card-episode__footer{grid-template-columns:1fr!important;gap:0!important;justify-content:flex-start!important;align-items:flex-start!important}',
        // 3. убираем ВСЕ возможные отступы
        '.card-episode{padding-left:0!important}',
        '.card-episode__footer{padding-left:0!important;margin-left:0!important}',
        '.card-episode__footer .card__left{margin-left:0!important;padding-left:0!important;width:100%!important;text-indent:0!important}'
    ].join('\n');

    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = css;
    document.head.appendChild(s);
})();
