(function () {
    'use strict';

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
            Lampa.Favorite.init(item, card);
        }

        // Запоминаем последнюю сфокусированную карточку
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
            if (!item || !item.id) return;
            wrap.append(makeCard(item));
        });
    }

    window.YoruserSummaryBlocks = {
        render: function (body) {
            return new Promise(function (resolve, reject) {
                // Используем тот же API, что и главная страница Lampa
                Lampa.Api.main({ page: 1 }, function (data) {
                    body.empty();

                    // data.results — массив категорий: [{title: "...", results: [...]}]
                    (data.results || []).forEach(function (cat) {
                        var line = makeLine(cat.title);
                        fill(line, cat.results || cat.items || []);
                        body.append(line);
                    });

                    resolve();
                }, function () {
                    body.empty();
                    body.append('<div class="yoruser-summary-empty">Не удалось загрузить данные</div>');
                    reject();
                });
            });
        }
    };
})();
