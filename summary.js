```javascript
(function () {
    'use strict';

    var PLUGIN_KEY = 'yoruser_summary_standalone_v3';
    var COMPONENT = 'yoruser_summary_screen_v3';
    var STYLE_ID = 'yoruser_summary_standalone_style';
    var MENU_TITLE = 'Сводка';

    if (window[PLUGIN_KEY]) return;
    window[PLUGIN_KEY] = true;

    function str(value) {
        if (value === undefined || value === null) return '';
        return String(value).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    }

    function esc(value) {
        return str(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function firstValue(card, keys) {
        var i;
        if (!card) return '';

        for (i = 0; i < keys.length; i++) {
            if (card[keys[i]] !== undefined &&
                card[keys[i]] !== null &&
                card[keys[i]] !== '') {
                return card[keys[i]];
            }
        }

        return '';
    }

    function cardTitle(card) {
        return str(firstValue(card, [
            'title', 'name', 'original_title', 'original_name'
        ])) || 'Без названия';
    }

    function cardYear(card) {
        var date = firstValue(card, [
            'release_date', 'first_air_date', 'release_year', 'year'
        ]);
        var match = String(date).match(/\d{4}/);
        return match ? match[0] : '';
    }

    function cardGenres(card) {
        var genres = firstValue(card, ['genres', 'genre']);
        var result = [];
        var i;

        if (typeof genres === 'string') return genres;
        if (!genres || !genres.length) return '';

        for (i = 0; i < genres.length; i++) {
            if (typeof genres[i] === 'string') {
                result.push(genres[i]);
            } else if (genres[i] && genres[i].name) {
                result.push(genres[i].name);
            }
        }

        return result.join(', ');
    }

    function cardDescription(card) {
        return str(firstValue(card, [
            'overview', 'description', 'plot'
        ]));
    }

    function cardRating(card) {
        var value = firstValue(card, [
            'vote_average', 'kp_rating', 'imdb_rating',
            'rating', 'cub_hundred_rating'
        ]);
        var rating = parseFloat(value);

        if (!isFinite(rating) || rating <= 0) return '';

        if (rating > 10 && rating <= 100) rating = rating / 10;
        if (rating > 10) return '';

        return rating.toFixed(1);
    }

    function cardImage(card) {
        var image = firstValue(card, [
            'img', 'poster', 'image', 'poster_path'
        ]);
        var result;

        if (!image) {
            if (card && card.card_data) return cardImage(card.card_data);
            if (card && card.data) return cardImage(card.data);
            return '';
        }

        image = str(image);

        if (/^(https?:)?\/\//i.test(image)) {
            if (image.indexOf('//') === 0) {
                return (window.location.protocol || 'https:') + image;
            }
            return image;
        }

        if (/^data:/i.test(image)) return image;

        if (window.Lampa && Lampa.Api && Lampa.Api.img) {
            try {
                result = Lampa.Api.img(image);
                if (validImageUrl(result)) return normalizeUrl(result);
            } catch (e) {}
        }

        if (window.Lampa && Lampa.TMDB && Lampa.TMDB.image) {
            try {
                result = Lampa.TMDB.image(image, 'w780');
                if (validImageUrl(result)) return normalizeUrl(result);
            } catch (e2) {}
        }

        if (image.charAt(0) === '/') {
            return 'https://image.tmdb.org/t/p/w780' + image;
        }

        return '';
    }

    function validImageUrl(url) {
        return typeof url === 'string' &&
            (/^https?:\/\//i.test(url) || url.indexOf('//') === 0);
    }

    function normalizeUrl(url) {
        if (typeof url !== 'string') return '';

        if (url.indexOf('//') === 0) {
            return (window.location.protocol || 'https:') + url;
        }

        return url;
    }

    function favoriteList(type) {
        if (!window.Lampa || !Lampa.Favorite ||
            typeof Lampa.Favorite.get !== 'function') {
            return [];
        }

        try {
            var result = Lampa.Favorite.get({ type: type });

            if (Object.prototype.toString.call(result) === '[object Array]') {
                return result;
            }

            if (result && result.results &&
                Object.prototype.toString.call(result.results) === '[object Array]') {
                return result.results;
            }
        } catch (e) {}

        return [];
    }

    function uniqueCards(cards) {
        var seen = {};
        var result = [];

        cards.forEach(function (card) {
            if (!card) return;

            var key = str(card.id) || cardTitle(card);
            if (seen[key]) return;

            seen[key] = true;
            result.push(card);
        });

        return result;
    }

    function episodeInfo(card) {
        var season = firstValue(card, [
            'season_number', 'season', 'last_season'
        ]);
        var episode = firstValue(card, [
            'episode_number', 'episode', 'last_episode'
        ]);
        var parts = [];

        if (season !== '') parts.push('Сезон ' + season);
        if (episode !== '') parts.push('Серия ' + episode);

        return parts.join(' · ');
    }

    function addStyles() {
        var oldStyle = document.getElementById(STYLE_ID);

        if (oldStyle) oldStyle.parentNode.removeChild(oldStyle);

        var css = [
            '.ysv3-page{',
                'width:100%;max-width:100%;min-width:0;',
                'box-sizing:border-box;padding:24px 0 48px;',
                'overflow-x:hidden;',
            '}',

            '.ysv3-header{padding:0 28px 20px;}',
            '.ysv3-heading{font-size:2.2em;font-weight:600;}',
            '.ysv3-subheading{opacity:.65;margin-top:5px;}',

            '.ysv3-section{',
                'width:100%;max-width:100%;min-width:0;',
                'margin:20px 0 30px;',
                'box-sizing:border-box;overflow:hidden;',
            '}',

            '.ysv3-section-title{',
                'font-size:1.45em;font-weight:600;',
                'padding:0 28px;margin-bottom:12px;',
                'box-sizing:border-box;',
            '}',

            '.ysv3-row{',
                'display:flex;flex-direction:row;align-items:flex-start;',
                'gap:16px;width:100%;max-width:100%;min-width:0;',
                'box-sizing:border-box;overflow-x:auto;overflow-y:hidden;',
                'padding:4px 28px 16px;',
                '-webkit-overflow-scrolling:touch;',
                'scrollbar-width:none;',
            '}',

            '.ysv3-row::-webkit-scrollbar{display:none;}',

            '.ysv3-card{',
                'display:flex;flex-direction:column;align-items:stretch;',
                'flex:0 0 400px;width:400px;',
                'min-width:400px;max-width:400px;',
                'gap:0;padding:0;box-sizing:border-box;',
                'border-radius:8px;background:transparent;',
                'overflow:hidden;cursor:pointer;',
            '}',

            '.ysv3-poster{',
                'position:relative;display:block;flex:none;',
                'width:100%;height:auto;aspect-ratio:16/9;',
                'border-radius:7px;overflow:hidden;',
                'background:rgba(127,127,127,.16);',
            '}',

            '.ysv3-poster img{',
                'position:absolute;inset:0;',
                'display:block;width:100%;height:100%;',
                'object-fit:cover;',
            '}',

            '.ysv3-poster-placeholder{',
                'position:absolute;inset:0;',
                'display:flex;align-items:center;',
                'justify-content:center;text-align:center;',
                'padding:8px;font-size:12px;opacity:.65;',
                'overflow-wrap:anywhere;',
            '}',

            '.ysv3-status{',
                'position:absolute;top:8px;right:8px;z-index:2;',
                'max-width:calc(100% - 16px);',
                'padding:5px 8px;box-sizing:border-box;',
                'border-radius:5px;background:#fff;color:#222;',
                'font-size:11px;font-weight:700;',
                'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;',
            '}',

            '.ysv3-episode{',
                'position:absolute;left:8px;bottom:8px;z-index:2;',
                'max-width:calc(100% - 70px);padding:5px 7px;',
                'border-radius:4px;',
                'background:rgba(0,0,0,.82);color:#fff;',
                'font-size:11px;overflow:hidden;text-overflow:ellipsis;',
                'white-space:nowrap;',
            '}',

            '.ysv3-rating{',
                'position:absolute;right:8px;bottom:8px;z-index:2;',
                'padding:5px 7px;border-radius:4px;',
                'background:rgba(0,0,0,.82);color:#fff;',
                'font-size:11px;',
            '}',

            '.ysv3-info{',
                'display:block;flex:none;width:100%;min-width:0;',
                'padding:10px 2px 4px;box-sizing:border-box;',
            '}',

            '.ysv3-title{',
                'font-size:15px;font-weight:600;line-height:1.4;',
                'display:-webkit-box;-webkit-box-orient:vertical;',
                '-webkit-line-clamp:2;overflow:hidden;',
                'overflow-wrap:anywhere;',
            '}',

            '.ysv3-meta{',
                'font-size:12px;line-height:1.45;',
                'opacity:.7;margin-top:5px;',
                'display:-webkit-box;-webkit-box-orient:vertical;',
                '-webkit-line-clamp:2;overflow:hidden;',
            '}',

            '.ysv3-description{',
                'font-size:13px;line-height:1.5;',
                'opacity:.82;margin-top:7px;',
                'display:-webkit-box;-webkit-box-orient:vertical;',
                '-webkit-line-clamp:3;overflow:hidden;',
                'overflow-wrap:anywhere;',
            '}',

            '.ysv3-card.focus{outline:2px solid currentColor;outline-offset:3px;}',
            '.ysv3-empty{padding:10px 28px;opacity:.65;}',
            '.ysv3-error{padding:14px 28px;line-height:1.5;}',

            '@media(max-width:700px){',
                '.ysv3-page{padding-top:16px;}',
                '.ysv3-header{padding-left:16px;padding-right:16px;}',
                '.ysv3-heading{font-size:1.8em;}',
                '.ysv3-row{padding-left:16px;padding-right:16px;gap:12px;}',
                '.ysv3-section-title,.ysv3-empty,.ysv3-error{',
                    'padding-left:16px;padding-right:16px;',
                '}',
                '.ysv3-card{',
                    'flex:0 0 330px;width:330px;',
                    'min-width:330px;max-width:330px;',
                '}',
            '}'
        ].join('');

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        (document.head || document.documentElement).appendChild(style);
    }

    function makeCard(card, status) {
        var title = cardTitle(card);
        var image = cardImage(card);
        var year = cardYear(card);
        var genres = cardGenres(card);
        var description = cardDescription(card);
        var rating = cardRating(card);
        var episode = episodeInfo(card);
        var meta = [];

        if (year) meta.push(year);
        if (genres) meta.push(genres);

        var item = $(
            '<div class="ysv3-card selector">' +
                '<div class="ysv3-poster">' +
                    '<div class="ysv3-poster-placeholder">' +
                        esc(title) +
                    '</div>' +
                '</div>' +
                '<div class="ysv3-info">' +
                    '<div class="ysv3-title">' + esc(title) + '</div>' +
                    (meta.length ?
                        '<div class="ysv3-meta">' +
                            esc(meta.join(' · ')) +
                        '</div>' : '') +
                    (description ?
                        '<div class="ysv3-description">' +
                            esc(description) +
                        '</div>' : '') +
                '</div>' +
            '</div>'
        );

        var poster = item.find('.ysv3-poster');
        var placeholder = poster.find('.ysv3-poster-placeholder');

        if (image) {
            var img = $('<img loading="lazy">');
            img.attr('src', image);
            img.attr('alt', title);

            img.on('load', function () {
                placeholder.hide();
            });

            img.on('error', function () {
                img.remove();
                placeholder.show();
            });

            placeholder.hide();
            poster.prepend(img);
        }

        if (status) {
            poster.append(
                $('<div class="ysv3-status"></div>').text(status)
            );
        }

        if (episode) {
            poster.append(
                $('<div class="ysv3-episode"></div>').text(episode)
            );
        }

        if (rating) {
            poster.append(
                $('<div class="ysv3-rating"></div>').text('★ ' + rating)
            );
        }

        function openCard() {
            if (window.Lampa && Lampa.Router && Lampa.Router.call) {
                Lampa.Router.call('full', card);
            }
        }

        item.on('hover:enter', openCard);
        item.on('click', openCard);

        return item;
    }

    function renderSection(parent, title, cards, status) {
        if (!cards || !cards.length) return;

        var section = $('<section class="ysv3-section"></section>');
        section.append(
            $('<div class="ysv3-section-title"></div>').text(title)
        );

        var row = $('<div class="ysv3-row"></div>');

        cards.forEach(function (card) {
            row.append(makeCard(card, status || ''));
        });

        section.append(row);
        parent.append(section);
    }

    function SummaryScreen() {
        var html = $(
            '<div class="ysv3-page">' +
                '<div class="ysv3-header">' +
                    '<div class="ysv3-heading">Сводка</div>' +
                    '<div class="ysv3-subheading">Твои фильмы и сериалы</div>' +
                '</div>' +
                '<div class="ysv3-content"></div>' +
            '</div>'
        );

        function refresh() {
            var content = html.find('.ysv3-content');
            content.empty();

            if (!window.Lampa || !Lampa.Favorite ||
                typeof Lampa.Favorite.get !== 'function') {
                content.append(
                    $('<div class="ysv3-error"></div>').text(
                        'В этой сборке Lampa недоступен API закладок.'
                    )
                );
                return;
            }

            var watching = uniqueCards(
                favoriteList('wath').concat(favoriteList('cont'))
            );
            var viewed = uniqueCards(
                favoriteList('view').concat(favoriteList('viewed'))
            );
            var favorites = uniqueCards(favoriteList('like'));
            var planned = uniqueCards(favoriteList('book'));
            var history = uniqueCards(favoriteList('hist'));

            renderSection(content, 'Смотрю', watching, 'Смотрю');
            renderSection(content, 'Просмотрено', viewed, 'Просмотрен');
            renderSection(content, 'Избранное', favorites, '');
            renderSection(content, 'Буду смотреть', planned, '');
            renderSection(content, 'История', history, '');

            if (!content.children().length) {
                content.append(
                    $('<div class="ysv3-empty"></div>').text(
                        'В списках пока нет карточек.'
                    )
                );
            }
        }

        this.create = function () {
            addStyles();
            refresh();
            return this.render();
        };

        this.start = function () {
            refresh();
        };

        this.stop = function () {};

        this.render = function () {
            return html;
        };

        this.destroy = function () {
            html.remove();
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
        if (!window.Lampa || !Lampa.Component ||
            !Lampa.Activity || !Lampa.Menu) return;

        addStyles();

        try {
            Lampa.Component.add(COMPONENT, SummaryScreen);
        } catch (e) {}

        if (!window[PLUGIN_KEY + '_menu_added'] &&
            typeof Lampa.Menu.addButton === 'function') {
            window[PLUGIN_KEY + '_menu_added'] = true;
            Lampa.Menu.addButton('view_module', MENU_TITLE, openSummary);
        }
    }

    if (window.appready) {
        init();
    } else if (window.Lampa && Lampa.Listener &&
        typeof Lampa.Listener.follow === 'function') {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    } else {
        var attempts = 0;
        var wait = setInterval(function () {
            attempts++;

            if (window.Lampa && window.appready) {
                clearInterval(wait);
                init();
            }

            if (attempts >= 40) clearInterval(wait);
        }, 500);
    }
})();
```
