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
        // Приоритет источников изображения:
        // 1. Готовый URL в item.poster (абсолютный адрес)
        // 2. Готовый URL в item.img
        // 3. Относительный путь item.poster_path → преобразуем через Lampa.Api.img()

        if (item.poster_path && !item.poster && !item.img) {
            var posterUrl = Lampa.Api.img(item.poster_path);
            if (posterUrl) {
                item.poster = posterUrl;
            }
        }

        // То же для backdrop (широкий фон карточки)
        if (item.backdrop_path && !item.backdrop) {
            var backdropUrl = Lampa.Api.img(item.backdrop_path, 'w780');
            if (backdropUrl) {
                item.backdrop = backdropUrl;
            }
        }

        console.log('[Сводка] makeCard:', item.title || item.name,
                    '| poster:', item.poster || '(нет)',
                    '| img:', item.img || '(нет)',
                    '| poster_path:', item.poster_path || '(нет)');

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
                        console.log('[Сводка] Категория ' + index + ':', cat.title,
                                  'элементов:', (cat.results || cat.items || []).length);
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
