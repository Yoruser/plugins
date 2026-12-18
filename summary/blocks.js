(function () {
    'use strict';

    // Проверяем, является ли блок "рекомендациями" (можно настроить по названию)
    function isRecommendationBlock(cat) {
        var title = (cat.title || '').toLowerCase();
        return title.indexOf('рекомендуем') >= 0 || 
               title.indexOf('рекоменд') >= 0 ||
               title.indexOf('похож') >= 0;
    }

    // Обычная карточка (вертикальная)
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

    // Горизонтальная карточка с описанием (для блока рекомендаций)
    function makeWideCard(item) {
        if (!item || !item.id) return null;

        var title = item.title || item.name || 'Без названия';
        var year = ((item.release_date || item.first_air_date || '0000') + '').slice(0, 4);
        var description = item.overview || 'Описание отсутствует';
        
        // Обрезаем описание до 200 символов
        if (description.length > 200) {
            description = description.substring(0, 200) + '...';
        }

        // Используем backdrop_path для широкого изображения
        var imageUrl = '';
        if (item.backdrop_path) {
            imageUrl = Lampa.Api.img(item.backdrop_path, 'w780');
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

        // Сохраняем данные
        card.data('item', item);

        // Обработчики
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
                Lampa.Api.main({ page:
