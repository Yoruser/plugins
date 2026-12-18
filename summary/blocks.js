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
            if (!item || !item.id) return;
            wrap.append(makeCard(item));
        });
    }

    window.YoruserSummaryBlocks = {
        render: function (body) {
            return new Promise(function (resolve, reject) {
                if (!JSON_URL) return fallback(body, resolve, reject);

                fetch(JSON_URL)
                    .then(function (r) {
                        if (!r.ok) throw new Error('HTTP ' + r.status);
                        return r.json();
                    })
                    .then(function (data) {
                        body.empty();
                        (data.blocks || []).forEach(function (block) {
                            var line = makeLine(block.title);
                            fill(line, block.items);
                            body.append(line);
                        });
                        resolve();
                    })
                    .catch(function () {
                        fallback(body, resolve, reject);
                    });
            });
        }
    };

    function fallback(body, resolve, reject) {
        // стандартные категории Lampa, если своего JSON нет
        Lampa.Api.main({ page: 1 }, function (data) {
            body.empty();
            (data.results || []).forEach(function (cat) {
                var line = makeLine(cat.title);
                fill(line, cat.results || cat.items || []);
                body.append(line);
            });
            resolve();
        }, function () {
            body.empty();
            body.append('<div class="yoruser-summary-empty">' +
                'Не удалось загрузить данные</div>');
            reject();
        });
    }
})();
