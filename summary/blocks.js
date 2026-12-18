(function () {
    'use strict';

    // свой JSON с блоками; null — чтобы брать стандартные категории Lampa
    var JSON_URL = 'https://yoruser.github.io/plugins/summary/blocks.json';

    function makeLine(title) {
        return $(
            '<div class="yoruser-summary-line">' +
                '<div class="yoruser-summary-line__title">' + title + '</div>' +
                '<div class="yoruser-summary-line__cards"></div>' +
            '</div>'
        );
    }

    function makeCard(item) {
        var card = Lampa.Template.get('card', item);

        if (Lampa.Favorite && typeof Lampa.Favorite.init === 'function') {
            Lampa.Favorite.init(item, card); // метки «избранное» на карточках
        }

        // Запоминаем последнюю сфокусированную карточку —
        // чтобы после возврата с «full» фокус встал на неё же.
        card.on('hover:focus', function () {
            window.__yoruser_summary_last = card[0];
        });

        card.on('hover:enter', function () {
            Lampa.Activity.push({
                component: 'full',
                id: item.id,
                method: item.name ? 'tv' : 'movie',
                card: item
            });
        });

        return card;
    }

    function fill(line, items) {
        var wrap = line.find('.yoruser-summary-line__cards');
        (items || []).forEach(function (item) {
            if (!item || !item.id)
