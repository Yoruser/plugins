/**
 * Plugin: Interface Fix
 *   v1.3 — ядро bylampa, блоки «Недавние/Ближайшие выходы эпизодов» (card-episode).
 *   Скрывает постер в нижнем ряду и растягивает описание.
 *   НЕ трогает display/layout родителей → блок не исчезает.
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var STYLE_ID = 'iface_fix_episodes_v13';
    if (document.getElementById(STYLE_ID)) return;

    var css = [
        // 1. прячем постер (обёртку и саму картинку — двойная страховка)
        '.card-episode__footer .card_imgbox{display:none!important}',
        '.card-episode__footer .card__img{display:none!important}',
        // 2. схлопываем резерв места: если футер grid — одна колонка; если flex — gap в 0
        '.card-episode__footer{grid-template-columns:1fr!important;gap:0!important}',
        // 3. убираем отступы, если дыра шла от них
        '.card-episode__footer{padding-left:0!important;margin-left:0!important}',
        '.card-episode__footer .card__left{margin-left:0!important;padding-left:0!important;width:100%!important}'
    ].join('\n');

    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = css;
    document.head.appendChild(s);
})();
