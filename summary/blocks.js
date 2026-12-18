(function () {
    'use strict';

    function makeCard(item) {
        if (!item || !item.id || (!item.poster_path && !item.img && !item.poster)) return null;

        try {
            if (Lampa.Card) {
                var cardObj = new Lampa.Card(item, {});

                cardObj.onEnter = function (cardEl, data) {
                    Lampa.Activity.push({
                        component: 'full',
                        id: data.id,
                        method: data.name ? 'tv' : 'movie',
                        card: data
                    });
                };

                cardObj.onFocus = function (cardEl) {
                    window.__yoruser_summary_last = cardEl;
                };

                cardObj.create();
                return cardObj.render(true);
            }
        } catch (e) {
            console.warn('[Сводка] Lampa.Card не сработал:', e.message);
        }

        // Fallback
        item.release_year = ((item.release_date || item.first_air_date || '0000') + '').slice(0, 4);
        var card = Lampa.Template.get('card', item);
        var img = card.find('.card__img')[0] || card.find('img')[0];
        if (img && item.poster_path) {
            img.onerror = function () { img.src = './img/img_broken.svg'; };
            img.src = Lampa.Api.img(item.poster_path);
        }
        card.on('hover:focus', function () { window.__yoruser_summary_last = card[0]; });
        card.on('hover:enter', function () {
            Lampa.Activity.push({
                component: 'full', id: item.id,
                method: item.name ? 'tv' : 'movie', card: item
            });
        });
        return card;
    }

    window.YoruserSummaryBlocks = {
        render: function (body) {
            console.log('[Сводка] Начинаем загрузку блоков...');

            return new Promise(function (resolve, reject) {
                Lampa.Api.main({ page: 1 }, function (data) {
                    body.empty();

                    var categories = Array.isArray(data) ? data : (data.results || []);
                    console.log('[Сводка] Категорий:', categories.length);

                    categories.forEach(function (cat) {
                        var items = (cat.results || cat.items || []).filter(function (it) {
                            return it && it.id && (it.poster_path || it.img || it.poster);
                        });
                        if (!items.length) return;

                        // Создаём строку через Lampa.Line (как на главной)
                        if (Lampa.Line) {
                            var line = new Lampa.Line({
                                title: cat.title,
                                items: items,
                                params: {
                                    items: {
                                        mapping: 'line',
                                        view: 7
                                    }
                                }
                            });

                            line.create();

                            // Добавляем обработчики для карточек
                            line.on('instance', function (item, data) {
                                item.onEnter = function (cardEl, cardData) {
                                    Lampa.Activity.push({
                                        component: 'full',
                                        id: cardData.id,
                                        method: cardData.name ? 'tv' : 'movie',
                                        card: cardData
                                    });
                                };
                                item.onFocus = function (cardEl) {
                                    window.__yoruser_summary_last = cardEl;
                                };
                            });

                            body.append(line.render());
                        } else {
                            // Fallback: ручное создание
                            var lineDiv = $(
                                '<div class="yoruser-summary-line">' +
                                    '<div class="yoruser-summary-line__title">' + cat.title + '</div>' +
                                    '<div class="yoruser-summary-line__cards"></div>' +
                                '</div>'
                            );
                            var wrap = lineDiv.find('.yoruser-summary-line__cards');
                            items.forEach(function (item) {
                                var card = makeCard(item);
                                if (card) wrap.append(card);
                            });
                            body.append(lineDiv);
                        }
                    });

                    // Запустить ленивую загрузку постеров
                    if (Lampa.Layer && Lampa.Layer.visible) {
                        Lampa.Layer.visible(body[0]);
                    }

                    console.log('[Сводка] Готово');
                    resolve();
                }, function (error) {
                    console.error('[Сводка] Ошибка:', error);
                    body.empty();
                    body.append('<div class="yoruser-summary-empty">Не удалось загрузить данные</div>');
                    reject();
                });
            });
        }
    };
})();
