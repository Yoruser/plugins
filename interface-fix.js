/**
 * Plugin: Interface Fix
 *   v1.2 — блоки «Недавние/Ближайшие выходы эпизодов» (ядро bylampa: card-episode)
 *          скрывает постер в нижнем ряду (__footer) и растягивает описание.
 *          НЕ меняет display/layout контейнеров → блок не схлопнется.
 *          Верхние плитки (__body / full-episode) не затронуты.
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    var STYLE_ID = 'iface_fix_episodes_v12';
    if (document.getElementById(STYLE_ID)) return;

    var css = [
        // 1. прячем постер нижнего ряда (display:none у листа флекса/грида убирает и его gap)
        '.card-episode__footer .card_imgbox{display:none!important}',
        // 2. если футер — grid, схлопываем колонку поста (безопасно: для flex просто игнорируется)
        '.card-episode__footer{grid-template-columns:1fr!important}',
        // 3. если дыра была от margin/padding текста — убираем их (display НЕ трогаем)
        '.card-episode__footer .card__left{margin-left:0!important;padding-left:0!important}'
    ].join('\n');

    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = css;
    document.head.appendChild(s);

    console.log('[Interface Fix] v1.2 loaded (safe mode)');
})();
