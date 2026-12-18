
(function () {
    'use strict';

    var COMPONENT = 'yoruser_summary_screen_v4';
    var STYLE_ID = 'yoruser_summary_standalone_style_v4';
    var MENU_CLASS = 'yoruser-summary-menu-item';
    var MENU_TITLE = 'Сводка';
    var initialized = false;

    function addStyles() {
        if (document.getElementById(STYLE_ID)) return;

        var css = [
            '.summary-screen { box-sizing:border-box; width:100%; padding:20px 3.5%; }',
            '.summary-section { margin:0 0 34px; }',
            '.summary-section__title { font-size:22px; font-weight:500; margin:0 0 16px; }',
            '.summary-section__empty { opacity:.65; padding:8px 0 16px; }',
            '.summary-row { display:flex; gap:16px; overflow-x:auto; overflow-y:hidden; width:100%; box-sizing:border-box; padding:2px 2px 12px; scrollbar-width:thin; }',
            '.summary-card { flex:0 0 260px; width:260px; min-width:0; cursor:pointer; box-sizing:border-box; overflow:hidden; }',
            '.summary-card__poster { width:100%; aspect-ratio:16/9; position:relative; overflow:hidden; border-radius:8px; background:rgba(127,127,127,.12); }',
            '.summary-card__image { width:100%; height:100%; display:block; object-fit:cover; }',
            '.summary-card__placeholder { width:100%; height:100%; display:flex; align-items:center; justify-content:center; padding:12px; box-sizing:border-box; text-align:center; opacity:.6; }',
            '.summary-card__status { position:absolute; top:8px; right:8px; z-index:2; max-width:calc(100% - 16px); border-radius:4px; background:rgba(255,255,255,.94); color:#222; padding:4px 7px; font-size:11px; line-height:1.2; }',
            '.summary-card__episode { position:absolute; left:8px; bottom:8px; z-index:2; max-width:72%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; border-radius:4px; padding:4px 7px; background:rgba(0,0,0,.72); color:#fff; font-size:11px; }',
            '.summary-card__rating { position:absolute; right:8px; bottom:8px; z-index:2; border-radius:4px; padding:4px 7px; background:rgba(0,0,0,.72); color:#fff; font-size:11px; }',
            '.summary-card__info { padding:9px 2px 0; box-sizing:border-box; }',
            '.summary-card__title { font-size:15px; font-weight:500; line-height:1.35; margin:0 0 4px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }',
            '.summary-card__year { font-size:12px; opacity:.7; margin:0 0 5px; }',
            '.summary-card__description { font-size:12px; line-height:1.4; opacity:.78; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }',
            '.summary-menu-icon { width:22px; height:22px; display:flex; align-items:center; justify-content:center; }',
            '.summary-menu-icon svg { width:100%; height:100%; display:block; }',
            '@media (min-width:1200px) { .summary-card { flex-basis:300px; width:300px; } }',
            '@media (max-width:600px) { .summary-screen { padding:14px 12px; } .summary-section__title { font-size:19px; } .summary-row { gap:12px; } .summary-card { flex-basis:220px; width:220px; } }'
        ].join('\n');

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        document.head.appendChild(style);
    }

    function escapeHtml(value) {
        if (value === undefined || value === null) return '';

        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function titleOf(card) {
        return String(
            card.title ||
            card.name ||
            card.original_title ||
            card.original_name ||
            'Без названия'
        );
    }

    function yearOf(card) {
        var date = card.release_date || card.first_air_date || card.date;

        if (date) return String(date).substring(0, 4);

        return card.year ? String(card.year) : '';
    }

    function descriptionOf(card) {
        return String(card.overview || card.description || '');
    }

    function imageOf(card) {
        var image = card.poster_path || card.poster || card.img || card.image || '';

        if (image && typeof image === 'object') {
            image = image.url || image.src || image.path || '';
        }

        image = String(image || '');

        if (!image) return '';

        if (/^https?:\/\//i.test(image)) return image;

        if (image.charAt(0) !== '/') image = '/' + image;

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

    function ratingOf(card) {
        var rating = card.vote_average;

        if (rating === undefined || rating === null || rating === '') {
            rating = card.rating;
        }

        rating = parseFloat(rating);

        if (isNaN(rating) || rating <= 0) return '';

        return rating.toFixed(1);
    }

    function episodeOf(card) {
        if (card.season !== undefined && card.episode !== undefined) {
            return 'S' + card.season + ' · E' + card.episode;
        }

        if (card.last_episode_to_air) {
            var last = card.last_episode_to_air;

            if (last.season_number !== undefined &&
                last.episode_number !== undefined) {
                return 'S' + last.season_number + ' · E' + last.episode_number;
            }
        }

        return card.episode_name ? String(card.episode_name) : '';
    }

    function getId(card) {
        return card.id || card.movie_id || card.kinopoisk_id || card.imdb_id || '';
    }

    function openCard(card) {
        if (!card || !Lampa.Activity) return;

        var item = {};
        var key;

        for (key in card) {
            if (Object.prototype.hasOwnProperty.call(card, key)) {
                item[key] = card[key];
            }
        }

        if (!item.source) item.source = 'tmdb';

        var mediaType = item.media_type;

        if (!mediaType) {
            mediaType = item.name || item.first_air_date ? 'tv' : 'movie';
        }

        try {
            Lampa.Activity.push({
                url: '',
                title: titleOf(card),
                component: 'full',
                id: getId(card),
                method: mediaType === 'tv' ? 'tv' : 'movie',
                card: item,
                page: 1
            });
        } catch (e) {
            if (window.console && console.log) console.log(e);
        }
    }

    function favoriteList(type) {
        try {
            if (Lampa.Favorite && typeof Lampa.Favorite.get === 'function') {
                var data = Lampa.Favorite.get(type);

                if (Array.isArray(data)) return data;
                if (data && Array.isArray(data.results)) return data.results;
            }
        } catch (e) {}

        return [];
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
        var title = titleOf(card);
        var image = imageOf(card);
        var year = yearOf(card);
        var description = descriptionOf(card);
        var rating = ratingOf(card);
        var episode = episodeOf(card);

        var html = '<div class="summary-card selector">';

        html += '<div class="summary-card__poster">';

        if (image) {
            html += '<img class="summary-card__image" src="' +
                escapeHtml(image) + '" alt="' +
                escapeHtml(title) + '" loading="lazy">';
        } else {
            html += '<div class="summary-card__placeholder">' +
                escapeHtml(title) + '</div>';
        }

        if (status) {
            html += '<div class="summary-card__status">' +
                escapeHtml(status) + '</div>';
        }

        if (episode) {
            html += '<div class="summary-card__episode">' +
                escapeHtml(episode) + '</div>';
        }

        if (rating) {
            html += '<div class="summary-card__rating">★ ' +
                escapeHtml(rating) + '</div>';
        }

        html += '</div>';
        html += '<div class="summary-card__info">';
        html += '<div class="summary-card__title">' +
            escapeHtml(title) + '</div>';

        if (year) {
            html += '<div class="summary-card__year">' +
                escapeHtml(year) + '</div>';
        }

        if (description) {
            html += '<div class="summary-card__description">' +
                escapeHtml(description) + '</div>';
        }

        html += '</div></div>';

        return html;
    }

    function renderSection(section, index) {
        var html = '<div class="summary-section">';
        html += '<div class="summary-section__title">' +
            escapeHtml(section.title) + '</div>';

        if (!section.items || !section.items.length) {
            html += '<div class="summary-section__empty">Нет данных</div>';
        } else {
            html += '<div class="summary-row" data-section="' + index + '">';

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
        var sections = [];

        this.create = function () {
            addStyles();

            sections = collectSections();

            var html = '<div class="summary-screen">';

            for (var i = 0; i < sections.length; i++) {
                html += renderSection(sections[i], i);
            }

            html += '</div>';

            self.activity.render(html);

            self.bindCards();
        };

        this.bindCards = function () {
            var root = self.activity.render();
            var rows = root.find('.summary-row');

            rows.each(function () {
                var row = this;
                var sectionIndex = parseInt(row.getAttribute('data-section'), 10);
                var cards = row.querySelectorAll('.summary-card');

                if (!sections[sectionIndex]) return;

                for (var i = 0; i < cards.length; i++) {
                    (function (node, card) {
                        node.addEventListener('hover:enter', function () {
                            openCard(card);
                        });

                        node.addEventListener('click', function () {
                            openCard(card);
                        });
                    })(cards[i], sections[sectionIndex].items[i]);
                }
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
        if (!window.Lampa || !Lampa.Activity) return;

        Lampa.Activity.push({
            url: '',
            title: MENU_TITLE,
            component: COMPONENT,
            page: 1
        });
    }

    function menuIcon() {
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
            '<rect x="3" y="3" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
            '<rect x="13" y="3" width="8" height="5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
            '<rect x="13" y="10" width="8" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
            '<rect x="3" y="13" width="8" height="8" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
            '</svg>';
    }

    function addSummaryMenuItem() {
        var menu = document.querySelector('.menu .menu__list');

        if (!menu) {
            menu = document.querySelector('.menu__list');
        }

        if (!menu) return false;

        if (menu.querySelector('.' + MENU_CLASS)) return true;

        var item = document.createElement('li');
        item.className = 'menu__item selector ' + MENU_CLASS;

        item.innerHTML =
            '<div class="menu__ico summary-menu-icon">' +
                menuIcon() +
            '</div>' +
            '<div class="menu__text">' + MENU_TITLE + '</div>';

        item.addEventListener('hover:enter', function () {
            openSummary();
        });

        item.addEventListener('click', function () {
            openSummary();
        });

        menu.appendChild(item);

        return true;
    }

    function init() {
        if (initialized || !window.Lampa) return;

        initialized = true;

        addStyles();

        if (Lampa.Component && typeof Lampa.Component.add === 'function') {
            Lampa.Component.add(COMPONENT, SummaryScreen);
        }

        addSummaryMenuItem();

        if (Lampa.Listener && typeof Lampa.Listener.follow === 'function') {
            Lampa.Listener.follow('app', function (event) {
                if (event.type === 'ready') {
                    addSummaryMenuItem();
                }
            });
        }
    }

    if (window.Lampa) {
        init();
    } else {
        document.addEventListener('lampa:ready', init);
    }
})();
