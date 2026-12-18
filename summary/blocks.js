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
        // Добавляем полный URL постера, если его нет
        if (item.poster_path && !item.poster) {
            item.poster = Lampa.Api.img(item.poster_path);
        }

        // Также добавляем backdrop для широких карточек
        if (item.backdrop_path && !item.backdrop) {
            item.backdrop = Lampa.Api.img(item.backdrop_path, 'w780');
        }

        var card = Lampa.Template.get('card', item);

        if (Lampa.Favorite && typeof Lampa.Favorite.init === 'function') {
            Lampa.Favorite.init(item, card);
        }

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
            console.log('[Сводка] Начинаем загрузку блоков...');

            return new Promise(function (resolve, reject) {
                Lampa.Api.main({ page: 1 }, function (data) {
                    console.log('[Сводка] Данные получены:', data);

                    body.empty();

                    var categories = Array.isArray(data) ? data : (data.results || []);
                    console.log('[Сводка] Количество категорий:', categories.length);

                    categories.forEach(function (cat, index) {
                        console.log('[Сводка] Категория ' + index + ':', cat.title, 'элементов:', (cat.results || cat.items || []).length);
                        var line = makeLine(cat.title);
                        fill(line, cat.results || cat.items || []);
                        body.append(line);
                    });

                    console.log('[Сводка] Загрузка завершена, категорий отображено:', categories.length);
                    resolve();
                }, function (error) {
                    console.error('[Сводка] Ошибка загрузки:', error);
                    body.empty();
                    body.append('<div class="yoruser-summary-empty">Не удалось загрузить данные</div>');
                    reject();
                });
            });
        }
    };
})();
