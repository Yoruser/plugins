(function () {
    'use strict';

    var genresCache = { movie: [], tv: [] };
    var recNav = { next: function () {}, prev: function () {}, open: function () {} };

    function loadGenres(type, callback) {
        if (genresCache[type].length) { callback(genresCache[type]); return; }
        var network = new Lampa.Reguest();
        var url = Lampa.TMDB.api('genre/' + type + '/list?api_key=' + Lampa.TMDB.key() + '&language=' + (Lampa.Storage.field('tmdb_lang') || 'ru'));
        network.silent(url, function (data) { genresCache[type] = data.genres || []; callback(genresCache[type]); }, function () { callback([]); });
    }

    function isRecommendationBlock(cat) {
        var t = (cat.title || '').toLowerCase();
        return t.indexOf('рекомендуем') >= 0 || t.indexOf('рекоменд') >= 0 || t.indexOf('похож') >= 0;
    }

    function makeCard(item) {
        if (!item || !item.id || (!item.poster_path && !item.img && !item.poster)) return null;
        try {
            if (Lampa.Card) {
                var c = new Lampa.Card(item, {});
                c.onEnter = function (el, d) { Lampa.Activity.push({ component: 'full', id: d.id, method: d.name ? 'tv' : 'movie', card: d }); };
                c.onFocus = function (el) { window.__yoruser_summary_last = el; };
                c.create();
                return c.render(true);
            }
        } catch (e) { console.warn('[Сводка] Lampa.Card:', e.message); }
        item.release_year = ((item.release_date || item.first_air_date || '0000') + '').slice(0, 4);
        var card = Lampa.Template.get('card', item);
        var img = card.find('.card__img')[0] || card.find('img')[0];
        if (img && item.poster_path) { img.onerror = function () { img.src = './img/img_broken.svg'; }; img.src = Lampa.Api.img(item.poster_path); }
        card.on('hover:focus', function () { window.__yoruser_summary_last = card[0]; });
        card.on('hover:enter', function () { Lampa.Activity.push({ component: 'full', id: item.id, method: item.name ? 'tv' : 'movie', card: item }); });
        return card;
    }

    function getGenresText(item) {
        var type = item.name ? 'tv' : 'movie';
        var ids = item.genre_ids || [];
        var genres = genresCache[type] || [];
        if (!ids.length) return '';
        return ids.map(function (id) { var g = genres.find(function (x) { return x.id === id; }); return g ? g.name : ''; }).filter(Boolean).join(', ');
    }
    function getPosterUrl(item) { return item.poster_path ? Lampa.Api.img(item.poster_path, 'w500') : (item.poster || item.img || './img/img_broken.svg'); }
    function getBackgroundUrl(item) {
        if (item.backdrop_path) return Lampa.Api.img(item.backdrop_path, 'w1280');
        if (item.backdrop) return item.backdrop;
        if (item.poster_path) return Lampa.Api.img(item.poster_path, 'w780');
        return '';
    }

    function makeRecommendationSlider(items, blockEl, counterEl) {
        var idx = 0;

        function render() {
            var item = items[idx]; if (!item) return;
            var title = item.title || item.name || 'Без названия';
            var year = ((item.release_date || item.first_air_date || '0000') + '').slice(0, 4);
            var bg = getBackgroundUrl(item);
            slider.find('.yoruser-rec-slider__poster-img').attr('src', getPosterUrl(item)).attr('alt', title);
            slider.find('.yoruser-rec-slider__title').text(title);
            slider.find('.yoruser-rec-slider__year').text(year && year !== '0000' ? year : '');
            slider.find('.yoruser-rec-slider__description').text(item.overview || 'Описание отсутствует');
            slider.find('.yoruser-rec-slider__genres').text(getGenresText(item));
            if (counterEl && counterEl.length) counterEl.text((idx + 1) + ' / ' + items.length);
            if (blockEl && blockEl.length) blockEl.css('background-image', bg ? 'url("' + bg + '")' : 'none');
            slider.data('currentItem', item);
        }
        function goNext() { idx = (idx + 1) % items.length; render(); }
        function goPrev() { idx = (idx - 1 + items.length) % items.length; render(); }
        function openCurrent() {
            var item = slider.data('currentItem');
            if (item && item.id) Lampa.Activity.push({ component: 'full', id: item.id, method: item.name ? 'tv' : 'movie', card: item });
        }

        recNav.next = goNext; recNav.prev = goPrev; recNav.open = openCurrent;

        var slider = $(
            '<div class="yoruser-rec-slider">' +
                '<div class="yoruser-rec-slider__content">' +
                    '<div class="yoruser-rec-slider__poster">' +
                        '<img class="yoruser-rec-slider__poster-img" src="" alt="">' +
                    '</div>' +
                    '<div class="yoruser-rec-slider__info">' +
                        '<div class="yoruser-rec-slider__title"></div>' +
                        '<div class="yoruser-rec-slider__year"></div>' +
                        '<div class="yoruser-rec-slider__description"></div>' +
                        '<div class="yoruser-rec-slider__genres"></div>' +
                    '</div>' +
                '</div>' +
            '</div>'
        );

        slider.find('.yoruser-rec-slider__poster').on('click', openCurrent);
        slider.find('.yoruser-rec-slider__info').on('click', goNext);

        render();
        return slider;
    }

    function registerRecController() {
        if (window.__yoruser_rec_ctrl) return;
        window.__yoruser_rec_ctrl = true;

        Lampa.Controller.add('yoruser_rec', {
            invisible: true,
            toggle: function () {
                Lampa.Controller.collectionSet($('.yoruser-summary-page'));
            },
            left: function () { recNav.prev(); },
            right: function () { recNav.next(); },
            enter: function () { recNav.open(); },
            up: function () {
                Lampa.Controller.toggle('content');
                setTimeout(function () {
                    if (typeof Navigator !== 'undefined' && Navigator.canmove && Navigator.canmove('up')) Navigator.move('up');
                    else Lampa.Controller.toggle('head');
                }, 0);
            },
            down: function () {
                Lampa.Controller.toggle('content');
                setTimeout(function () {
                    if (typeof Navigator !== 'undefined' && Navigator.canmove && Navigator.canmove('down')) Navigator.move('down');
                }, 0);
            },
            back: function () { Lampa.Activity.backward(); }
        });
    }

    window.YoruserSummaryBlocks = {
        render: function (body) {
            return new Promise(function (resolve, reject) {
                Lampa.Api.main({ page: 1 }, function (data) {
                    body.empty();
                    var categories = Array.isArray(data) ? data : (data.results || []);
                    var recBlocks = [], regBlocks = [];
                    categories.forEach(function (cat) {
                        var items = (cat.results || cat.items || []).filter(function (it) { return it && it.id && (it.poster_path || it.img || it.poster || it.backdrop_path); });
                        if (!items.length) return;
                        if (isRecommendationBlock(cat)) recBlocks.push({ title: 'Рекомендации', items: items });
                        else regBlocks.push({ title: cat.title, items: items });
                    });

                    registerRecController();

                    loadGenres('movie', function () {
                        loadGenres('tv', function () {
                            recBlocks.forEach(function (cat) {
                                var lineDiv = $(
                                    '<div class="yoruser-summary-line yoruser-summary-line--rec selector">' +
                                        '<div class="yoruser-rec-zone yoruser-rec-zone--left"></div>' +
                                        '<div class="yoruser-rec-zone yoruser-rec-zone--right"></div>' +
                                        '<div class="yoruser-rec-footer">' +
                                            '<div class="yoruser-rec-footer__title">Рекомендации</div>' +
                                            '<div class="yoruser-rec-footer__counter">1 / ' + cat.items.length + '</div>' +
                                        '</div>' +
                                    '</div>'
                                );
                                var counterEl = lineDiv.find('.yoruser-rec-footer__counter');
                                var slider = makeRecommendationSlider(cat.items, lineDiv, counterEl);
                                lineDiv.find('.yoruser-rec-slider').remove();
                                lineDiv.find('.yoruser-rec-footer').before(slider);

                                lineDiv.find('.yoruser-rec-zone--left').on('click', recNav.prev);
                                lineDiv.find('.yoruser-rec-zone--right').on('click', recNav.next);

                                // КЛЮЧ: запоминаем блок как last, чтобы move('down') шёл от него
                                lineDiv.on('hover:focus', function () {
                                    window.__yoruser_summary_last = lineDiv[0];
                                    Lampa.Controller.toggle('yoruser_rec');
                                });

                                body.append(lineDiv);
                            });

                            regBlocks.forEach(function (cat) {
                                if (Lampa.Line) {
                                    var line = new Lampa.Line({ title: cat.title, items: cat.items, params: { items: { mapping: 'line', view: 7 } } });
                                    line.create();
                                    line.on('instance', function (item, d) {
                                        item.onEnter = function (el, cd) { Lampa.Activity.push({ component: 'full', id: cd.id, method: cd.name ? 'tv' : 'movie', card: cd }); };
                                        item.onFocus = function (el) { window.__yoruser_summary_last = el; };
                                    });
                                    body.append(line.render());
                                } else {
                                    var ld = $('<div class="yoruser-summary-line"><div class="yoruser-summary-line__title">' + cat.title + '</div><div class="yoruser-summary-line__cards"></div></div>');
                                    var wrap = ld.find('.yoruser-summary-line__cards');
                                    cat.items.forEach(function (it) { var c = makeCard(it); if (c) wrap.append(c); });
                                    body.append(ld);
                                }
                            });

                            if (Lampa.Layer && Lampa.Layer.visible) Lampa.Layer.visible(body[0]);
                            resolve();
                        });
                    });
                }, function (err) {
                    console.error('[Сводка] Ошибка:', err);
                    body.empty().append('<div class="yoruser-summary-empty">Не удалось загрузить данные</div>');
                    reject();
                });
            });
        }
    };
})();
