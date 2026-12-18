(function () {
    'use strict';

    function isRecommendationBlock(cat) {
        var title = (cat.title || '').toLowerCase();
        return title.indexOf('рекомендуем') >= 0 || 
               title.indexOf('рекоменд') >= 0 ||
               title.indexOf('похож') >= 0;
    }

    function makeCard(item) {
        if (!item || !item.id || (!item.poster_path && !item.img && !item.poster)) {
            return null;
        }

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

    function makeWideCard(item) {
        if (!item || !item.id) {
            return null;
        }

        var title = item.title || item.name || 'Без названия';
        var year = ((item.release_date || item.first_air_date || '0000') + '').slice(0, 4);
        var description = item.overview || 'Описание отсутствует';
        
        if (description.length > 150) {
            description = description.substring(0, 150) + '...';
        }

        var imageUrl = '';
        if (item.backdrop_path) {
            imageUrl = Lampa.Api.img(item.backdrop_path, 'w500');
        } else if (item.poster_path) {
            imageUrl = Lampa.Api.img(item.poster_path);
        } else if (item.backdrop) {
            imageUrl = item.backdrop;
        } else if (item.poster) {
            imageUrl = item.poster;
        }

        var card = $(
            '<div class="yoruser-summary-wide-card selector">' +
                '<div class="yoruser-summary-wide-card__image">' +
                    '<img src="' + (imageUrl || './img/img_broken.svg') + '" alt="' + title + '">' +
                '</div>' +
                '<div class="yoruser-summary-wide-card__content">' +
                    '<div class="yoruser-summary-wide-card__title">' + title + '</div>' +
                    (year && year !== '0000' ? '<div class="yoruser-summary-wide-card__year">' + year + '</div>' : '') +
                    '<div class="yoruser-summary-wide-card__description">' + description + '</div>' +
                '</div>' +
            '</div>'
        );

        card.data('item', item);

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

    window.YoruserSummaryBlocks = {
        render: function (body) {
            console.log('[Сводка] Начинаем загрузку блоков...');

            return new Promise(function (resolve, reject) {
                Lampa.Api.main({ page: 1 }, function (data) {
                    body.empty();

                    var categories = Array.isArray(data) ? data : (data.results || []);
                    console.log('[Сводка] Категорий:', categories.length);

                    var recommendationBlocks = [];
                    var regularBlocks = [];

                    categories.forEach(function (cat) {
                        var items = (cat.results || cat.items || []).filter(function (it) {
                            return it && it.id && (it.poster_path || it.img || it.poster || it.backdrop_path);
                        });
                        if (!items.length) return;

                        if (isRecommendationBlock(cat)) {
                            recommendationBlocks.push({ title: cat.title, items: items });
                        } else {
                            regularBlocks.push({ title: cat.title, items: items });
                        }
                    });

                    // Блок рекомендаций с кнопкой "Ещё"
                    recommendationBlocks.forEach(function (cat) {
                        var lineDiv = $(
                            '<div class="yoruser-summary-line yoruser-summary-line--wide">' +
                                '<div class="yoruser-summary-line__title">' + cat.title + '</div>' +
                                '<div class="yoruser-summary-line__cards yoruser-summary-line__cards--wide"></div>' +
                            '</div>'
                        );
                        var wrap = lineDiv.find('.yoruser-summary-line__cards--wide');
                        
                        var VISIBLE_COUNT = 6;
                        var visibleItems = cat.items.slice(0, VISIBLE_COUNT);
                        var hiddenItems = cat.items.slice(VISIBLE_COUNT);

                        visibleItems.forEach(function (item) {
                            var card = makeWideCard(item);
                            if (card) wrap.append(card);
                        });

                        if (hiddenItems.length > 0) {
                            var moreButton = $(
                                '<div class="yoruser-summary-more selector">' +
                                    '<div class="yoruser-summary-more__icon">+</div>' +
                                    '<div class="yoruser-summary-more__text">Ещё (' + hiddenItems.length + ')</div>' +
                                '</div>'
                            );

                            moreButton.on('hover:enter', function () {
                                // Показываем все карточки
                                hiddenItems.forEach(function (item) {
                                    var card = makeWideCard(item);
                                    if (card) wrap.append(card);
                                });
                                moreButton.remove();
                            });

                            wrap.append(moreButton);
                        }

                        body.append(lineDiv);
                    });

                    // Обычные блоки
                    regularBlocks.forEach(function (cat) {
                        if (Lampa.Line) {
                            var line = new Lampa.Line({
                                title: cat.title,
                                items: cat.items,
                                params: {
                                    items: {
                                        mapping: 'line',
                                        view: 7
                                    }
                                }
                            });

                            line.create();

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
                            var lineDiv = $(
                                '<div class="yoruser-summary-line">' +
                                    '<div class="yoruser-summary-line__title">' + cat.title + '</div>' +
                                    '<div class="yoruser-summary-line__cards"></div>' +
                                '</div>'
                            );
                            var wrap = lineDiv.find('.yoruser-summary-line__cards');
                            cat.items.forEach(function (item) {
                                var card = makeCard(item);
                                if (card) wrap.append(card);
                            });
                            body.append(lineDiv);
                        }
                    });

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
