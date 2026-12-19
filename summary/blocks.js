(function () {
    'use strict';

    var genresCache = { movie: [], tv: [] };

    function loadGenres(type, callback) {
        if (genresCache[type].length) {
            callback(genresCache[type]);
            return;
        }

        var network = new Lampa.Reguest();
        var url = Lampa.TMDB.api(
            'genre/' + type + '/list?api_key=' + Lampa.TMDB.key() + 
            '&language=' + (Lampa.Storage.field('tmdb_lang') || 'ru')
        );
        
        network.silent(url, function (data) {
            genresCache[type] = data.genres || [];
            callback(genresCache[type]);
        }, function () {
            callback([]);
        });
    }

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
                        component: 'full', id: data.id,
                        method: data.name ? 'tv' : 'movie', card: data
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

    function getGenresText(item) {
        var type = item.name ? 'tv' : 'movie';
        var ids = item.genre_ids || [];
        var genres = genresCache[type] || [];
        
        if (!ids.length) return '';
        
        return ids.map(function (id) {
            var genre = genres.find(function (g) { return g.id === id; });
            return genre ? genre.name : '';
        }).filter(Boolean).join(', ');
    }

    function getPosterUrl(item) {
        if (item.poster_path) return Lampa.Api.img(item.poster_path, 'w500');
        if (item.poster) return item.poster;
        if (item.img) return item.img;
        return './img/img_broken.svg';
    }

    function getBackgroundUrl(item) {
        if (item.backdrop_path) return Lampa.Api.img(item.backdrop_path, 'w1280');
        if (item.backdrop) return item.backdrop;
        if (item.poster_path) return Lampa.Api.img(item.poster_path, 'w780');
        return '';
    }

    function makeRecommendationSlider(items, blockEl, counterEl) {
        var currentIndex = 0;

        function renderSlider() {
            var item = items[currentIndex];
            if (!item) return;

            var title = item.title || item.name || 'Без названия';
            var year = ((item.release_date || item.first_air_date || '0000') + '').slice(0, 4);
            var genres = getGenresText(item);
            var description = item.overview || 'Описание отсутствует';
            var posterUrl = getPosterUrl(item);
            var bgUrl = getBackgroundUrl(item);

            slider.find('.yoruser-rec-slider__poster-img')
                .attr('src', posterUrl).attr('alt', title);
            slider.find('.yoruser-rec-slider__title').text(title);
            slider.find('.yoruser-rec-slider__year').text(year && year !== '0000' ? year : '');
            slider.find('.yoruser-rec-slider__description').text(description);
            slider.find('.yoruser-rec-slider__genres').text(genres);

            if (counterEl && counterEl.length) {
                counterEl.text((currentIndex + 1) + ' / ' + items.length);
            }

            if (blockEl && blockEl.length) {
                if (bgUrl) {
                    blockEl.css('background-image', 'url("' + bgUrl + '")');
                } else {
                    blockEl.css('background-image', 'none');
                }
            }

            slider.data('currentItem', item);
        }

        function goNext() {
            currentIndex = (currentIndex + 1) % items.length;
            renderSlider();
        }

        function goPrev() {
            currentIndex = (currentIndex - 1 + items.length) % items.length;
            renderSlider();
        }

        function openCurrent() {
            var item = slider.data('currentItem');
            if (item && item.id) {
                Lampa.Activity.push({
                    component: 'full', id: item.id,
                    method: item.name ? 'tv' : 'movie', card: item
                });
            }
        }

        var slider = $(
            '<div class="yoruser-rec-slider">' +
                '<div class="yoruser-rec-slider__nav selector" data-dir="prev">' +
                    '<div class="yoruser-rec-slider__nav-arrow">◄</div>' +
                '</div>' +
                '<div class="yoruser-rec-slider__content">' +
                    '<div class="yoruser-rec-slider__poster selector">' +
                        '<img class="yoruser-rec-slider__poster-img" src="" alt="">' +
                    '</div>' +
                    '<div class="yoruser-rec-slider__info">' +
                        '<div class="yoruser-rec-slider__title"></div>' +
                        '<div class="yoruser-rec-slider__year"></div>' +
                        '<div class="yoruser-rec-slider__description"></div>' +
                        '<div class="yoruser-rec-slider__genres"></div>' +
                    '</div>' +
                '</div>' +
                '<div class="yoruser-rec-slider__nav selector" data-dir="next">' +
                    '<div class="yoruser-rec-slider__nav-arrow">►</div>' +
                '</div>' +
            '</div>'
        );

        slider.find('.yoruser-rec-slider__poster').on('hover:enter', openCurrent);
        slider.find('.yoruser-rec-slider__info').on('hover:enter', goNext);
        
        // Боковые зоны навигации
        slider.find('.yoruser-rec-slider__nav[data-dir="prev"]').on('hover:enter', goPrev);
        slider.find('.yoruser-rec-slider__nav[data-dir="next"]').on('hover:enter', goNext);

        renderSlider();

        return {
            element: slider,
            goNext: goNext,
            goPrev: goPrev
        };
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
                            recommendationBlocks.push({ title: 'Рекомендации', items: items });
                        } else {
                            regularBlocks.push({ title: cat.title, items: items });
                        }
                    });

                    loadGenres('movie', function () {
                        loadGenres('tv', function () {
                            recommendationBlocks.forEach(function (cat) {
                                var lineDiv = $(
                                    '<div class="yoruser-summary-line yoruser-summary-line--rec">' +
                                        '<div class="yoruser-rec-footer">' +
                                            '<div class="yoruser-rec-footer__title">Рекомендации</div>' +
                                            '<div class="yoruser-rec-footer__counter">1 / ' + cat.items.length + '</div>' +
                                        '</div>' +
                                    '</div>'
                                );

                                var counterEl = lineDiv.find('.yoruser-rec-footer__counter');
                                var sliderObj = makeRecommendationSlider(cat.items, lineDiv, counterEl);
                                lineDiv.append(sliderObj.element);

                                body.append(lineDiv);
                            });

                            regularBlocks.forEach(function (cat) {
                                if (Lampa.Line) {
                                    var line = new Lampa.Line({
                                        title: cat.title,
                                        items: cat.items,
                                        params: { items: { mapping: 'line', view: 7 } }
                                    });
                                    line.create();
                                    line.on('instance', function (item, data) {
                                        item.onEnter = function (cardEl, cardData) {
                                            Lampa.Activity.push({
                                                component: 'full', id: cardData.id,
                                                method: cardData.name ? 'tv' : 'movie', card: cardData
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
                        });
                    });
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
