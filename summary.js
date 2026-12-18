
(function () {
    'use strict';

    var COMPONENT = 'yoruser_summary_screen_v4';
    var STYLE_ID = 'yoruser_summary_standalone_style_v4';
    var MENU_CLASS = 'yoruser-summary-menu-item';
    var MENU_TITLE = 'Сводка';

    function addStyles() {
        if (document.getElementById(STYLE_ID)) return;

        var css = ''
            + '.summary-screen{width:100%;box-sizing:border-box;padding:20px 3.5% 50px;overflow:hidden;}'
            + '.summary-section{margin:0 0 34px 0;min-width:0;overflow:hidden;}'
            + '.summary-section__title{font-size:1.55em;font-weight:600;margin:0 0 16px 0;}'
            + '.summary-section__empty{opacity:.65;font-size:1em;padding:8px 0;}'
            + '.summary-row{display:flex;flex-direction:row;gap:18px;overflow-x:auto;overflow-y:hidden;'
            + 'padding:4px 2px 12px;scrollbar-width:none;max-width:100%;box-sizing:border-box;}'
            + '.summary-row::-webkit-scrollbar{display:none;}'
            + '.summary-card{flex:0 0 230px;width:230px;max-width:230px;min-width:0;'
            + 'box-sizing:border-box;cursor:pointer;outline:none;}'
            + '.summary-card__poster-wrap{position:relative;width:100%;aspect-ratio:16/9;'
            + 'overflow:hidden;border-radius:8px;background:rgba(127,127,127,.15);}'
            + '.summary-card__poster{display:block;width:100%;height:100%;object-fit:cover;}'
            + '.summary-card__status{position:absolute;top:8px;right:8px;max-width:80%;'
            + 'padding:5px 8px;border-radius:5px;background:rgba(255,255,255,.92);'
            + 'color:#222;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
            + '.summary-card__episode{position:absolute;left:8px;bottom:8px;max-width:70%;'
            + 'padding:5px 7px;border-radius:4px;background:rgba(0,0,0,.72);color:#fff;'
            + 'font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}'
            + '.summary-card__rating{position:absolute;right:8px;bottom:8px;padding:5px 7px;'
            + 'border-radius:4px;background:rgba(0,0,0,.72);color:#fff;font-size:12px;font-weight:600;}'
            + '.summary-card__info{padding:9px 2px 0;min-width:0;}'
            + '.summary-card__title{font-size:1em;font-weight:600;line-height:1.3;'
            + 'white-space:normal;overflow-wrap:anywhere;margin:0 0 4px 0;}'
            + '.summary-card__year{font-size:.88em;opacity:.7;margin-bottom:5px;}'
            + '.summary-card__description{font-size:.85em;opacity:.78;line-height:1.35;'
            + 'display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;'
            + 'overflow:hidden;white-space:normal;overflow-wrap:anywhere;}'
            + '.summary-card.focus,.summary-card:focus{transform:scale(1.025);}'
            + '.summary-card.focus .summary-card__poster-wrap{box-shadow:0 0 0 2px currentColor;}'
            + '.' + MENU_CLASS + ' .menu__ico{display:none;}'
            + '@media(max-width:700px){.summary-card{flex-basis:185px;width:185px;max-width:185px;}'
            + '.summary-row{gap:12px;}}';

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }

    function getValue(obj, keys) {
        var i;
        if (!obj) return '';

        for (i = 0; i < keys.length; i++) {
            if (obj[keys[i]] !== undefined &&
                obj[keys[i]] !== null &&
                obj[keys[i]] !== '') {
                return obj[keys[i]];
            }
        }

        return '';
    }

    function escapeHtml(value) {
        return String(value === undefined || value === null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getTitle(item) {
        return getValue(item, [
            'title',
            'name',
            'original_title',
            'original_name'
        ]) || 'Без названия';
    }

    function getYear(item) {
        var year = getValue(item, ['release_date', 'first_air_date', 'year']);

        if (typeof year === 'string' && year.length >= 4) {
            return year.substring(0, 4);
        }

        if (typeof year === 'number') {
            return String(year);
        }

        return '';
    }

    function getDescription(item) {
        return getValue(item, [
            'overview',
            'description',
            'plot',
            'desc'
        ]);
    }

    function getPoster(item) {
        var poster = getValue(item, [
            'backdrop_path',
            'img',
            'poster_path',
            'poster',
            'cover'
        ]);

        if (!poster) return '';

        if (typeof poster !== 'string') return '';

        if (poster.indexOf('http://') === 0 ||
            poster.indexOf('https://') === 0) {
            return poster;
        }

        if (poster.charAt(0) === '/') {
            return 'https://image.tmdb.org/t/p/w780' + poster;
        }

        return poster;
    }

    function getRating(item) {
        var rating = getValue(item, [
            'vote_average',
            'rating',
            'kp_rating',
            'imdb_rating'
        ]);

        if (rating === '') return '';

        rating = parseFloat(rating);

        if (isNaN(rating) || rating <= 0) return '';

        return rating.toFixed(1);
    }

    function getEpisode(item) {
        var season = getValue(item, [
            'season',
            'season_number',
            'last_season'
        ]);

        var episode = getValue(item, [
            'episode',
            'episode_number',
            'last_episode'
        ]);

        if (item && item.seasons && item.seasons.length) {
            var lastSeason = item.seasons[item.seasons.length - 1];

            if (!season && lastSeason) {
                season = getValue(lastSeason, ['season_number', 'number']);
            }

            if (!episode && lastSeason) {
                episode = getValue(lastSeason, [
                    'episode_number',
                    'last_episode_number'
                ]);
            }
        }

        if (season !== '' && episode !== '') {
            return 'Сезон ' + season + ' · Серия ' + episode;
        }

        if (episode !== '') {
            return 'Серия ' + episode;
        }

        return '';
    }

    function normalizeItem(item) {
        if (!item || typeof item !== 'object') return null;

        var data = item;

        if (item.card && typeof item.card === 'object') {
            data = item.card;
        } else if (item.movie && typeof item.movie === 'object') {
            data = item.movie;
        }

        var title = getTitle(data);
        var poster = getPoster(data);

        if (!poster && item !== data) {
            poster = getPoster(item);
        }

        if (!title && item !== data) {
            title = getTitle(item);
        }

        return {
            data: data,
            original: item,
            title: title,
            year: getYear(data) || getYear(item),
            description: getDescription(data) || getDescription(item),
            poster: poster,
            rating: getRating(data) || getRating(item),
            episode: getEpisode(data) || getEpisode(item)
        };
    }

    function readFavorite(type) {
        var result = [];

        try {
            if (Lampa.Favorite && typeof Lampa.Favorite.get === 'function') {
                var items = Lampa.Favorite.get(type);

                if (items && typeof items.length === 'number') {
                    for (var i = 0; i < items.length; i++) {
                        var item = normalizeItem(items[i]);

                        if (item && item.poster) {
                            result.push(item);
                        }
                    }
                }
            }
        } catch (e) {}

        return result;
    }

    function collectSections() {
        var sections = [];
        var watched = readFavorite('wath');
        var continueWatching = readFavorite('cont');
        var viewed = readFavorite('viewed');
        var favorites = readFavorite('like');
        var bookmarks = readFavorite('book');
        var history = readFavorite('hist');

        if (continueWatching.length) {
            sections.push({
                title: 'Продолжить просмотр',
                status: 'Смотрю',
                items: continueWatching
            });
        }

        if (watched.length) {
            sections.push({
                title: 'Смотрю',
                status: 'Смотрю',
                items: watched
            });
        }

        if (viewed.length) {
            sections.push({
                title: 'Просмотрено',
                status: 'Просмотрен',
                items: viewed
            });
        }

        if (favorites.length) {
            sections.push({
                title: 'Избранное',
                status: '',
                items: favorites
            });
        }

        if (bookmarks.length) {
            sections.push({
                title: 'Буду смотреть',
                status: '',
                items: bookmarks
            });
        }

        if (history.length) {
            sections.push({
                title: 'История',
                status: '',
                items: history
            });
        }

        return sections;
    }

    function renderSection(section, index) {
        var html = '<section class="summary-section">';

        html += '<div class="summary-section__title">';
        html += escapeHtml(section.title);
        html += '</div>';

        if (!section.items || !section.items.length) {
            html += '<div class="summary-section__empty">Нет записей</div>';
        } else {
            html += '<div class="summary-row" data-section="' + index + '">';

            for (var i = 0; i < section.items.length; i++) {
                html += makeCard(section.items[i], section.status, i);
            }

            html += '</div>';
        }

        html += '</section>';

        return html;
    }

    function makeCard(card, status, index) {
        var html = '';
        var title = card.title || 'Без названия';

        html += '<div class="summary-card selector" tabindex="0"';
        html += ' data-card-index="' + index + '">';

        html += '<div class="summary-card__poster-wrap">';

        if (card.poster) {
            html += '<img class="summary-card__poster" src="';
            html += escapeHtml(card.poster);
            html += '" alt="" loading="lazy" onerror="this.style.display=\'none\'">';
        }

        if (status) {
            html += '<div class="summary-card__status">';
            html += escapeHtml(status);
            html += '</div>';
        }

        if (card.episode) {
            html += '<div class="summary-card__episode">';
            html += escapeHtml(card.episode);
            html += '</div>';
        }

        if (card.rating) {
            html += '<div class="summary-card__rating">';
            html += '★ ' + escapeHtml(card.rating);
            html += '</div>';
        }

        html += '</div>';

        html += '<div class="summary-card__info">';
        html += '<div class="summary-card__title">' + escapeHtml(title) + '</div>';

        if (card.year) {
            html += '<div class="summary-card__year">';
            html += escapeHtml(card.year);
            html += '</div>';
        }

        if (card.description) {
            html += '<div class="summary-card__description">';
            html += escapeHtml(card.description);
            html += '</div>';
        }

        html += '</div>';
        html += '</div>';

        return html;
    }

    function openCard(card) {
        if (!card || !card.data) return;

        var data = card.data;
        var original = card.original || data;

        try {
            if (Lampa.Activity && typeof Lampa.Activity.push === 'function') {
                var object = {};

                for (var key in data) {
                    if (Object.prototype.hasOwnProperty.call(data, key)) {
                        object[key] = data[key];
                    }
                }

                if (!object.title) object.title = card.title;
                if (!object.name) object.name = card.title;

                if (original && original.card && !object.id) {
                    object.id = original.card.id;
                }

                Lampa.Activity.push({
                    component: 'full',
                    id: object.id,
                    method: object.method,
                    card: object,
                    source: object.source,
                    movie: object
                });
            }
        } catch (e) {
            if (window.console && console.log) {
                console.log('Summary: не удалось открыть карточку', e);
            }
        }
    }

    function SummaryScreen(object) {
        var self = this;
        var html = $('<div class="summary-screen"></div>');
        var sections = [];

        this.create = function () {
            addStyles();

            sections = collectSections();

            var content = '';

            if (!sections.length) {
                content += '<section class="summary-section">';
                content += '<div class="summary-section__title">Сводка</div>';
                content += '<div class="summary-section__empty">';
                content += 'Пока нет данных для отображения.';
                content += '</div></section>';
            } else {
                for (var i = 0; i < sections.length; i++) {
                    content += renderSection(sections[i], i);
                }
            }

            html.html(content);
            self.bindCards();

            return self.render();
        };

        this.bindCards = function () {
            html.find('.summary-row').each(function () {
                var row = this;
                var index = parseInt(row.getAttribute('data-section'), 10);
                var cards = row.querySelectorAll('.summary-card');

                if (!sections[index]) return;

                for (var i = 0; i < cards.length; i++) {
                    (function (node, card) {
                        node.addEventListener('hover:enter', function () {
                            openCard(card);
                        });

                        node.addEventListener('click', function () {
                            openCard(card);
                        });

                        node.addEventListener('keydown', function (event) {
                            if (event.key === 'Enter' || event.keyCode === 13) {
                                openCard(card);
                            }
                        });
                    })(cards[i], sections[index].items[i]);
                }
            });
        };

        this.start = function () {};

        this.pause = function () {};

        this.stop = function () {};

        this.destroy = function () {
            html.remove();
        };

        this.render = function () {
            return html;
        };
    }

    function openSummary() {
        try {
            Lampa.Activity.push({
                url: '',
                title: MENU_TITLE,
                component: COMPONENT,
                page: 1
            });
        } catch (e) {
            if (window.console && console.log) {
                console.log('Summary: ошибка открытия страницы', e);
            }
        }
    }

    function addMenuItem() {
        var menu = document.querySelector('.menu .menu__list') ||
            document.querySelector('.menu__list');

        if (!menu) return;

        if (menu.querySelector('.' + MENU_CLASS)) return;

        var item = document.createElement('li');
        item.className = 'menu__item selector ' + MENU_CLASS;
        item.setAttribute('tabindex', '0');

        item.innerHTML = '<div class="menu__ico"></div>'
            + '<div class="menu__text">' + escapeHtml(MENU_TITLE) + '</div>';

        item.addEventListener('hover:enter', function () {
            openSummary();
        });

        item.addEventListener('click', function () {
            openSummary();
        });

        item.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.keyCode === 13) {
                openSummary();
            }
        });

        menu.appendChild(item);
    }

    function init() {
        if (!window.Lampa || !Lampa.Component || !Lampa.Activity) return;

        try {
            Lampa.Component.add(COMPONENT, SummaryScreen);
        } catch (e) {}

        addStyles();

        addMenuItem();

        if (window.MutationObserver) {
            var observer = new MutationObserver(function () {
                addMenuItem();
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        }
    }

    if (window.Lampa && Lampa.Listener) {
        init();
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }
})();
