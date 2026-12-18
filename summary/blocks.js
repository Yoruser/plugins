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
        // Пропускаем элементы без id или poster_path
        if (!item || !item.id || !item.poster_path) {
            console.log('[Сводка] Пропуск элемента:', item.title || item.name || '(без названия)');
            return;
        }

        // Добавляем source, как это делает Utils.addSource() на основной странице
        if (!item.source) {
            item.source = 'tmdb';
        }

        console.log('[Сводка] makeCard:', item.title || item.name, '| poster_path:', item.poster_path);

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
            var card = makeCard(item);
            if (card) wrap.append(card);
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
                        var items = cat.results || cat.items || [];
                        console.log('[Сводка] Категория ' + index + ':', cat.title, 'элементов:', items.length);
                        
                        // Пропускаем категории без элементов или без poster_path
                        var validItems = items.filter(function(item) {
                            return item && item.id && item.poster_path;
                        });
                        
                        if (validItems.length > 0) {
                            var line = makeLine(cat.title);
                            fill(line, validItems);
                            body.append(line);
                        } else {
                            console.log('[Сводка] Категория "' + cat.title + '" пропущена (нет валидных элементов)');
                        }
                    });

                    console.log('[Сводка] Загрузка завершена');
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
