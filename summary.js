
(function () {
    'use strict';

    var PLUGIN_KEY = 'yoruser_summary_standalone_v3';
    var COMPONENT = 'yoruser_summary_screen_v3';
    var STYLE_ID = 'yoruser_summary_standalone_style';
    var MENU_TITLE = 'Сводка';

    function addStyles() {
        if (document.getElementById(STYLE_ID)) return;

        var css = [
            '.summary-screen { padding: 20px 3.5%; box-sizing: border-box; width: 100%; }',
            '.summary-section { margin: 0 0 34px; }',
            '.summary-section__title { font-size: 22px; font-weight: 500; margin: 0 0 16px; }',
            '.summary-section__empty { opacity: .65; padding: 8px 0 16px; }',
            '.summary-row { display: flex; flex-direction: row; gap: 16px; overflow-x: auto; overflow-y: hidden; padding: 2px 2px 12px; box-sizing: border-box; width: 100%; scrollbar-width: thin; }',
            '.summary-row::-webkit-scrollbar { height: 5px; }',
            '.summary-card { flex: 0 0 260px; width: 260px; min-width: 0; cursor: pointer; box-sizing: border-box; overflow: hidden; }',
            '.summary-card__poster { width: 100%; aspect-ratio: 16 / 9; position: relative; overflow: hidden; border-radius: 8px; background: rgba(127,127,127,.12); }',
            '.summary-card__image { width: 100%; height: 100%; display: block; object-fit: cover; }',
            '.summary-card__placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; padding: 12px; box-sizing: border-box; text-align: center; opacity: .6; }',
            '.summary-card__status { position: absolute; top: 8px; right: 8px; z-index: 2; max-width: calc(100% - 16px); border-radius: 4px; background: rgba(255,255,255,.94); color: #222; padding: 4px 7px; font-size: 11px; line-height: 1.2; }',
            '.summary-card__episode { position: absolute; left: 8px; bottom: 8px; z-index: 2; max-width: 72%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-radius: 4px; padding: 4px 7px; background: rgba(0,0,0,.72); color: #fff; font-size: 11px; }',
            '.summary-card__rating { position: absolute; right: 8px; bottom: 8px; z-index: 2; border-radius: 4px; padding: 4px 7px; background: rgba(0,0,0,.72); color: #fff; font-size: 11px; }',
            '.summary-card__info { padding: 9px 2px 0; box-sizing: border-box; }',
            '.summary-card__title { font-size: 15px; font-weight: 500; line-height: 1.35; margin: 0 0 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }',
            '.summary-card__year { font-size: 12px; opacity: .7; margin: 0 0 5px; }',
            '.summary-card__description { font-size: 12px; line-height: 1.4; opacity: .78; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }',
            '.summary-loading { padding: 20px 0; opacity: .7; }',
            '@media (min-width: 1200px) { .summary-card { flex-basis: 300px; width: 300px; } }',
            '@media (max-width: 600px) { .summary-screen { padding: 14px 12px; } .summary-section__title { font-size: 19px; } .summary-row { gap: 12px; } .summary-card { flex-basis: 220px; width: 220px; } }'
        ].join('\n');

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }

    function text(value) {
        if (value === undefined || value === null) return '';
        return String(value);
    }

    function escapeHtml(value) {
        return text(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function cardTitle(card) {
        return text(card.title || card.name || card.original_title || card.original_name || 'Без названия');
    }

    function cardYear(card) {
        var date = card.release_date || card.first_air_date || card.date;
        if (date) return text(date).substring(0, 4);
        return text(card.year || '');
    }

    function cardDescription(card) {
        return text(card.overview || card.description || '');
    }

    function cardImage(card) {
        var image = card.poster || card.img || card.image || card.poster_path || '';

        if (image && typeof image === 'object') {
            image = image.url || image.src || image.path || '';
        }

        image = text(image);

        if (!image) return '';

        if (image.indexOf('http://') === 0 || image.indexOf('https://') === 0) {
            return image;
        }

        if (image.charAt(0) !== '/') {
            image = '/' + image;
        }

        try {
            if (Lampa.Api && typeof Lampa.Api.img === 'function') {
                return Lampa.Api.img(image);
            }
        } catch (e) {}

        try {
            if (Lampa.TMDB && typeof Lampa.TMDB.image === 'function') {
                return Lampa.TMDB.image(image, 'w780');
            }
        } catch (e) {}

        return 'https://image.tmdb.org/t/p/w780' + image;
    }

    function cardRating(card) {
        var rating = card.vote_average;

        if (rating === undefined || rating === null || rating === '') {
            rating = card.rating;
        }

        if (rating === undefined || rating === null || rating === '') {
            return '';
        }

        rating = parseFloat(rating);

        if (isNaN(rating) || rating <= 0) return '';

        return rating.toFixed(1);
    }

    function cardEpisode(card) {
        var episode = '';

        if (card.season !== undefined && card.episode !== undefined) {
            episode = 'S' + card.season + ' · E' + card.episode;
        } else if (card.last_episode_to_air) {
            var last = card.last_episode_to_air;
            if (last.season_number !== undefined && last.episode_number !== undefined) {
                episode = 'S' + last.season_number + ' · E' + last.episode_number;
            }
        } else if (card.episode_name) {
            episode = text(card.episode_name);
        }

        return episode;
    }

    function getCardId(card) {
        return card.id || card.movie_id || card.kinopoisk_id || card.imdb_id || '';
    }

    function openCard(card) {
        if (!card) return;

        try {
            if (Lampa.Activity && typeof Lampa.Activity.push === 'function') {
                var item = {};

                for (var key in card) {
                    if (Object.prototype.hasOwnProperty.call(card, key)) {
                        item[key] = card[key];
                    }
                }

                if (!item.source) item.source = 'tmdb';

                Lampa.Activity.push({
                    url: '',
                    title: cardTitle(card),
                    component: 'full',
                    id: getCardId(card),
                    method: 'tv' === card.media_type ? 'tv' : 'movie',
                    card: item,
                    page: 1
                });
            }
        } catch (e) {
            if (window.console && console.log) console.log(e);
        }
    }

    function favoriteList(type) {
        var result = [];

        try {
            if (Lampa.Favorite && typeof Lampa.Favorite.get === 'function') {
                var data = Lampa.Favorite.get(type);

                if (Array.isArray(data)) result = data;
                else if (data && Array.isArray(data.results)) result = data.results;
            }
        } catch (e) {}

        return result;
    }

    function collectSections() {
        return [
            {
                title: 'Продолжаю смотреть',
                status: 'Смотрю',
                items: favoriteList('wath')
            },
            {
                title: 'Продолжить',
                status: 'Смотрю',
                items: favoriteList('cont')
            },
            {
                title: 'Просмотренные',
                status: 'Просмотрен',
                items: favoriteList('viewed')
            },
            {
                title: 'Избранное',
                status: '',
                items: favoriteList('like')
            },
            {
                title: 'Буду смотреть',
                status: '',
                items: favoriteList('book')
            },
            {
                title: 'История',
                status: '',
                items: favoriteList('hist')
            }
        ];
    }

    function makeCard(card, status) {
        var title = cardTitle(card);
        var year = cardYear(card);
        var description = cardDescription(card);
        var image = cardImage(card);
        var rating = cardRating(card);
        var episode = cardEpisode(card);

        var html = '<div class="summary-card">';

        html += '<div class="summary-card__poster">';

        if (image) {
            html += '<img class="summary-card__image" src="' + escapeHtml(image) + '" alt="' + escapeHtml(title) + '" loading="lazy">';
        } else {
            html += '<div class="summary-card__placeholder">' + escapeHtml(title) + '</div>';
        }

        if (status) {
            html += '<div class="summary-card__status">' + escapeHtml(status) + '</div>';
        }

        if (episode) {
            html += '<div class="summary-card__episode">' + escapeHtml(episode) + '</div>';
        }

        if (rating) {
            html += '<div class="summary-card__rating">★ ' + escapeHtml(rating) + '</div>';
        }

        html += '</div>';

        html += '<div class="summary-card__info">';
        html += '<div class="summary-card__title">' + escapeHtml(title) + '</div>';

        if (year) {
            html += '<div class="summary-card__year">' + escapeHtml(year) + '</div>';
        }

        if (description) {
            html += '<div class="summary-card__description">' + escapeHtml(description) + '</div>';
        }

        html += '</div>';
        html += '</div>';

        return html;
    }

    function renderSection(section) {
        var html = '<div class="summary-section">';
        html += '<div class="summary-section__title">' + escapeHtml(section.title) + '</div>';

        if (!section.items || !section.items.length) {
            html += '<div class="summary-section__empty">Нет данных</div>';
        } else {
            html += '<div class="summary-row">';

            for (var i = 0; i < section.items.length; i++) {
                html += makeCard(section.items[i], section.status);
            }

            html += '</div>';
        }

        html += '</div>';

        return html;
    }

    function SummaryScreen() {
        var self = this;

        this.create = function () {
            addStyles();

            self.activity.loader(false);
            self.activity.rendered = true;

            var sections = collectSections();
            var html = '<div class="summary-screen">';

            for (var i = 0; i < sections.length; i++) {
                html += renderSection(sections[i]);
            }

            html += '</div>';

            self.activity.render(html);

            self.bindCards();
        };

        this.bindCards = function () {
            var cards = self.activity.render().find('.summary-card');

            cards.each(function (index) {
                var sectionIndex = 0;
                var cardIndex = index;
                var node = this;

                while (node && node.parentNode) {
                    if (node.className && String(node.className).indexOf('summary-section') !== -1) {
                        break;
                    }
                    node = node.parentNode;
                }

                var all = self.activity.render().find('.summary-card');
                var cardNode = all[index];
                if (!cardNode) return;

                var row = cardNode.parentNode;
                var sectionNode = row && row.parentNode;
                var sectionNodes = self.activity.render().find('.summary-section');

                for (var s = 0; s < sectionNodes.length; s++) {
                    if (sectionNodes[s] === sectionNode) {
                        sectionIndex = s;
                        break;
                    }
                }

                var sections = collectSections();
                if (!sections[sectionIndex] || !sections[sectionIndex].items) return;

                var item = sections[sectionIndex].items[cardIndex];
                if (!item) {
                    var localCards = sectionNode.querySelectorAll('.summary-card');
                    var localIndex = 0;

                    for (var j = 0; j < localCards.length; j++) {
                        if (localCards[j] === cardNode) {
                            localIndex = j;
                            break;
                        }
                    }

                    item = sections[sectionIndex].items[localIndex];
                }

                if (!item) return;

                Lampa.Controller.enable('content');

                cardNode.addEventListener('hover:enter', function () {
                    openCard(item);
                });

                cardNode.addEventListener('click', function () {
                    openCard(item);
                });
            });
        };

        this.start = function () {
            self.create();
        };

        this.pause = function () {};

        this.stop = function () {};

        this.render = function () {
            return '';
        };
    }

    function openSummary() {
        Lampa.Activity.push({
            url: '',
            title: MENU_TITLE,
            component: COMPONENT,
            page: 1
        });
    }

    function init() {
        if (!window.Lampa) return;

        addStyles();

        Lampa.Component.add(COMPONENT, SummaryScreen);

        if (Lampa.Menu && typeof Lampa.Menu.addButton === 'function') {
            Lampa.Menu.addButton({
                title: MENU_TITLE,
                icon: 'view-dashboard',
                component: COMPONENT
            });
        }

        if (Lampa.Settings && Lampa.Settings.listener) {
            Lampa.Settings.listener.follow('open', function () {
                addStyles();
            });
        }
    }

    if (window.Lampa && Lampa.Listener) {
        init();
    } else if (window.Lampa) {
        init();
    } else {
        document.addEventListener('lampa:ready', init);
    }
})();
