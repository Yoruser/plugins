
(function () {
    'use strict';

    var PLUGIN_ID = 'yoruser_summary_v2';
    var COMPONENT_ID = 'yoruser_summary_screen_v2';
    var STYLE_ID = 'yoruser_summary_v2_style';
    var MENU_ADDED = false;

    if (window[PLUGIN_ID]) return;
    window[PLUGIN_ID] = true;

    function text(value) {
        if (value === undefined || value === null) return '';
        return String(value).replace(/\s+/g, ' ').trim();
    }

    function htmlEscape(value) {
        return text(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function getTitle(card) {
        return text(card.title || card.name || card.original_title ||
            card.original_name || 'Без названия');
    }

    function getYear(card) {
        var date = card.release_date || card.first_air_date ||
            card.release_year || card.year || '';
        var match = String(date).match(/\d{4}/);
        return match ? match[0] : '';
    }

    function getGenres(card) {
        var genres = card.genres || card.genre || [];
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

    function getRating(card) {
        var rating = parseFloat(
            card.vote_average ||
            card.cub_hundred_rating ||
            card.kp_rating ||
            card.imdb_rating ||
            card.rating ||
            0
        );

        if (!rating || rating < 0) return '';

        /* Некоторые источники отдают рейтинг по шкале 100. */
        if (rating > 10 && rating <= 100) {
            rating = rating / 10;
        }

        if (rating > 10) return '';

        return rating.toFixed(1);
    }

    function getDescription(card) {
        return text(card.overview || card.description || card.plot || '');
    }

    function getImage(card) {
        var image = card.poster_path || card.img ||
            card.poster || card.image || '';

        if (!image) return '';

        if (/^(https?:)?\/\//i.test(image) || image.indexOf('data:') === 0) {
            return image;
        }

        if (window.Lampa && Lampa.TMDB && Lampa.TMDB.image) {
            try {
                return Lampa.TMDB.image(image, 'w342');
            } catch (e) {}
        }

        return image;
    }

    function getEpisode(card) {
        var season = card.season_number;
        var episode = card.episode_number;

        if (season === undefined) season = card.season;
        if (episode === undefined) episode = card.episode;

        var result = [];

        if (season !== undefined && season !== null && season !== '') {
            result.push('С' + season);
        }

        if (episode !== undefined && episode !== null && episode !== '') {
            result.push('Э' + episode);
        }

        return result.join(' · ');
    }

    function getFavoriteCards(type) {
        if (!window.Lampa || !Lampa.Favorite || !Lampa.Favorite.get) {
            return [];
        }

        try {
            var result = Lampa.Favorite.get({ type: type });
            return result && result.length ? result : [];
        } catch (e) {
            return [];
        }
    }

    function getCardsForWatching() {
        var history = getFavoriteCards('history');
        var viewed = getFavoriteCards('viewed');
        var thrown = getFavoriteCards('thrown');

        return history.filter(function (card) {
            var isViewed = viewed.some(function (item) {
                return String(item.id) === String(card.id);
            });

            var isThrown = thrown.some(function (item) {
                return String(item.id) === String(card.id);
            });

            return !isViewed && !isThrown;
        });
    }

    function getStatus(card) {
        if (!window.Lampa || !Lampa.Favorite || !Lampa.Favorite.check) {
            return '';
        }

        try {
            var status = Lampa.Favorite.check(card);

            if (status.viewed) return 'Просмотрен';
            if (status.continued) return 'Смотрю';
            if (status.look) return 'Смотрю';
        } catch (e) {}

        return '';
    }

    function addStyles() {
        if (document.getElementById(STYLE_ID)) return;

        var css = [
            '.ys-summary-page{',
                'display:block;width:100%;max-width:100%;min-width:0;',
                'box-sizing:border-box;padding:24px 0 50px;overflow:hidden;',
            '}',
            '.ys-summary-inner{',
                'width:100%;max-width:1500px;min-width:0;',
                'box-sizing:border-box;margin:0 auto;',
            '}',
            '.ys-summary-header{padding:0 28px 20px;}',
            '.ys-summary-heading{font-size:2.2em;font-weight:600;}',
            '.ys-summary-subheading{opacity:.65;margin-top:5px;}',
            '.ys-summary-section{width:100%;min-width:0;margin:20px 0 30px;}',
            '.ys-summary-section-title{',
                'font-size:1.45em;font-weight:600;padding:0 28px;',
                'margin-bottom:12px;',
            '}',
            '.ys-summary-section-note{',
                'font-size:.9em;opacity:.6;padding:0 28px;margin-top:-5px;',
                'margin-bottom:12px;',
            '}',
            '.ys-summary-row{',
                'display:flex;flex-direction:row;align-items:flex-start;',
                'gap:16px;width:100%;max-width:100%;min-width:0;',
                'box-sizing:border-box;overflow-x:auto;overflow-y:hidden;',
                'padding:4px 28px 16px;scrollbar-width:none;',
                '-webkit-overflow-scrolling:touch;',
            '}',
            '.ys-summary-row::-webkit-scrollbar{display:none;}',
            '.ys-summary-card{',
                'flex:0 0 175px;width:175px;min-width:175px;max-width:175px;',
                'box-sizing:border-box;overflow:hidden;border-radius:8px;',
                'cursor:pointer;',
            '}',
            '.ys-summary-poster{',
                'position:relative;width:100%;aspect-ratio:2/3;',
                'overflow:hidden;border-radius:8px;',
                'background:rgba(127,127,127,.15);',
            '}',
            '.ys-summary-poster img{',
                'display:block;width:100%;height:100%;object-fit:cover;',
            '}',
            '.ys-summary-no-image{',
                'position:absolute;inset:0;display:flex;align-items:center;',
                'justify-content:center;text-align:center;padding:12px;',
                'font-size:13px;opacity:.6;',
            '}',
            '.ys-summary-status{',
                'position:absolute;top:7px;right:7px;z-index:3;',
                'max-width:calc(100% - 14px);box-sizing:border-box;',
                'padding:5px 7px;border-radius:6px;',
                'background:rgba(255,255,255,.95);color:#202020;',
                'font-size:10px;font-weight:700;line-height:1.2;',
                'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;',
            '}',
            '.ys-summary-episode{',
                'position:absolute;left:7px;bottom:7px;z-index:3;',
                'padding:4px 6px;border-radius:5px;',
                'background:rgba(0,0,0,.8);color:#fff;font-size:11px;',
            '}',
            '.ys-summary-rating{',
                'position:absolute;right:7px;bottom:7px;z-index:3;',
                'padding:4px 6px;border-radius:5px;',
                'background:rgba(0,0,0,.8);color:#fff;font-size:11px;',
            '}',
            '.ys-summary-card-info{padding:9px 2px 3px;white-space:normal;}',
            '.ys-summary-card-title{',
                'font-size:14px;font-weight:600;line-height:1.35;',
                'max-height:2.7em;overflow:hidden;',
            '}',
            '.ys-summary-card-meta{',
                'font-size:11px;line-height:1.4;opacity:.7;margin-top:4px;',
                'max-height:2.8em;overflow:hidden;',
            '}',
            '.ys-summary-card-description{',
                'font-size:12px;line-height:1.4;opacity:.8;margin-top:5px;',
                'display:-webkit-box;-webkit-box-orient:vertical;',
                '-webkit-line-clamp:3;overflow:hidden;',
            '}',
            '.ys-summary-card.focus .ys-summary-poster{',
                'outline:3px solid currentColor;outline-offset:-3px;',
            '}',
            '.ys-summary-empty{padding:10px 28px;opacity:.6;font-size:14px;}',
            '.ys-summary-loading{padding:12px 28px;opacity:.65;}',
            '.ys-summary-error{padding:20px 28px;opacity:.8;}',
            '.activity__body{max-width:100%;min-width:0;box-sizing:border-box;}',
            '@media(max-width:700px){',
                '.ys-summary-header{padding-left:16px;padding-right:16px;}',
                '.ys-summary-heading{font-size:1.8em;}',
                '.ys-summary-row{padding-left:16px;padding-right:16px;gap:12px;}',
                '.ys-summary-card{flex-basis:145px;width:145px;min-width:145px;max-width:145px;}',
                '.ys-summary-section-title,.ys-summary-section-note,',
                '.ys-summary-empty,.ys-summary-loading,.ys-summary-error{',
                    'padding-left:16px;padding-right:16px;',
                '}',
            '}'
        ].join('');

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        (document.head || document.documentElement).appendChild(style);
    }

    function createCard(card, statusText) {
        var title = getTitle(card);
        var image = getImage(card);
        var year = getYear(card);
        var genres = getGenres(card);
        var description = getDescription(card);
        var rating = getRating(card);
        var episode = getEpisode(card);

        var meta = [];
        if (year) meta.push(year);
        if (genres) meta.push(genres);

        var item = $(
            '<div class="ys-summary-card selector">' +
                '<div class="ys-summary-poster">' +
                    '<div class="ys-summary-no-image">' +
                        htmlEscape(title) +
                    '</div>' +
                '</div>' +
                '<div class="ys-summary-card-info">' +
                    '<div class="ys-summary-card-title">' +
                        htmlEscape(title) +
                    '</div>' +
                    (meta.length ?
                        '<div class="ys-summary-card-meta">' +
                            htmlEscape(meta.join(' · ')) +
                        '</div>' : '') +
                    (description ?
                        '<div class="ys-summary-card-description">' +
                            htmlEscape(description) +
                        '</div>' : '') +
                '</div>' +
            '</div>'
        );

        var poster = item.find('.ys-summary-poster');
        var noImage = poster.find('.ys-summary-no-image');

        if (image) {
            var img = $('<img loading="lazy">');
            img.attr('src', image);
            img.attr('alt', title);

            img.on('load', function () {
                noImage.hide();
            });

            img.on('error', function () {
                img.remove();
                noImage.show();
            });

            noImage.hide();
            poster.prepend(img);
        }

        if (statusText) {
            poster.append(
                $('<div class="ys-summary-status"></div>').text(statusText)
            );
        }

        if (episode) {
            poster.append(
                $('<div class="ys-summary-episode"></div>').text(episode)
            );
        }

        if (rating) {
            poster.append(
                $('<div class="ys-summary-rating"></div>').text('★ ' + rating)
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

    function renderSection(container, title, note, cards, statusMode) {
        if (!cards || !cards.length) return;

        var section = $('<div class="ys-summary-section"></div>');
        section.append(
            $('<div class="ys-summary-section-title"></div>').text(title)
        );

        if (note) {
            section.append(
                $('<div class="ys-summary-section-note"></div>').text(note)
            );
        }

        var row = $('<div class="ys-summary-row"></div>');

        cards.forEach(function (card) {
            var status = '';

            if (statusMode) {
                status = statusMode === 'watch' ? 'Смотрю' : 'Просмотрен';
            } else {
                status = getStatus(card);
            }

            row.append(createCard(card, status));
        });

        section.append(row);
        container.append(section);
    }

    function SummaryScreen() {
        var html = $(
            '<div class="ys-summary-page">' +
                '<div class="ys-summary-inner">' +
                    '<div class="ys-summary-header">' +
                        '<div class="ys-summary-heading">Сводка</div>' +
                        '<div class="ys-summary-subheading">' +
                            'Твои фильмы и сериалы' +
                        '</div>' +
                    '</div>' +
                    '<div class="ys-summary-content">' +
                        '<div class="ys-summary-loading">' +
                            'Загружаем твою коллекцию…' +
                        '</div>' +
                    '</div>' +
                '</div>' +
            '</div>'
        );

        function refresh() {
            var content = html.find('.ys-summary-content');
            content.empty();

            if (!window.Lampa || !Lampa.Favorite || !Lampa.Favorite.get) {
                content.append(
                    $('<div class="ys-summary-error"></div>').text(
                        'Не удалось получить данные Lampa. Проверь, что плагин запущен после загрузки приложения.'
                    )
                );
                return;
            }

            var watching = getCardsForWatching();
            var viewed = getFavoriteCards('viewed');
            var favorites = getFavoriteCards('like');
            var planned = getFavoriteCards('book');

            renderSection(
                content,
                'Смотрю',
                'Продолжение из истории просмотра',
                watching,
                'watch'
            );

            renderSection(
                content,
                'Просмотрено',
                'Отмеченные как просмотренные',
                viewed,
                'viewed'
            );

            renderSection(
                content,
                'Избранное',
                'Карточки из избранного',
                favorites,
                ''
            );

            renderSection(
                content,
                'Буду смотреть',
                'Сохранённые на потом',
                planned,
                ''
            );

            if (!content.children().length) {
                content.append(
                    $('<div class="ys-summary-empty"></div>').text(
                        'Пока здесь нет карточек. Добавь фильмы или сериалы в историю, избранное или список просмотра.'
                    )
                );
            }
        }

        this.create = function () {
            addStyles();
            refresh();
            return this.render();
        };

        this.render = function () {
            return html;
        };

        this.start = function () {
            refresh();
        };

        this.stop = function () {};

        this.destroy = function () {
            html.remove();
        };
    }

    function addMenuItem() {
        if (MENU_ADDED) return;
        if (!window.Lampa || !Lampa.Menu || !Lampa.Menu.addButton) return;

        MENU_ADDED = true;

        Lampa.Menu.addButton(
            'view_module',
            'Сводка',
            function () {
                Lampa.Activity.push({
                    url: '',
                    title: 'Сводка',
                    component: COMPONENT_ID,
                    page: 1
                });
            }
        );
    }

    function init() {
        if (!window.Lampa || !Lampa.Component || !Lampa.Activity) return;

        addStyles();

        if (!Lampa.Component.get(COMPONENT_ID)) {
            Lampa.Component.add(COMPONENT_ID, SummaryScreen);
        }

        addMenuItem();
    }

    if (window.appready) {
        init();
    } else if (window.Lampa && Lampa.Listener && Lampa.Listener.follow) {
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

            if (attempts > 40) clearInterval(wait);
        }, 500);
    }
})();
