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

    // Основной путь — через Lampa.Card (тот же механизм, что на главной)
    function makeCardViaLampa(item) {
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

        cardObj.create();          // build() + image() + слушатели hover/visible
        return cardObj.render(true); // DOM-элемент карточки
    }

    // Fallback — если Lampa.Card недоступен: Template + ручной img.src
    function makeCardFallback(item) {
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

    function makeCard(item) {
        if (!item || !item.id || (!item.poster_path && !item.img && !item.poster)) return null;

        try {
            if (Lampa.Card) return makeCardViaLampa(item);
        } catch (e) {
            console.warn('[Сводка] Lampa.Card не сработал, fallback:', e.message);
        }
        return makeCardFallback(item);
    }

    function fill(line, items) {
        var wrap = line.find('.yoruser-summary-line__cards');
        (items || []).forEach(function (item) {
            var card = makeCard(item);
            if (card) wrap.append(card);
        });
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

                        var line = makeLine(cat.title);
                        fill(line, items);
                        body.append(line);
                    });

                    // КЛЮЧЕВОЙ ШАГ: запустить ленивую загрузку постеров,
                    // как это делает Line/Main на главной странице
                    if (Lampa.Layer && Lampa.Layer.visible) {
                        Lampa.Layer.visible(body[0]);
                    }

                    console.log('[Сводка] Готово, постеры запрошены через Layer.visible');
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
