
(function () {
    'use strict';

    var PLUGIN = 'glavnaya';
    var STYLE_ID = 'glavnaya-layout-v2-style';
    var ROOT_ID = 'glavnaya-custom-home';
    var timer = null;
    var observer = null;
    var busy = false;

    function log(message, error) {
        if (window.console && console.log) {
            console.log('[Glavnaya] ' + message, error || '');
        }
    }

    function addStyle() {
        if (document.getElementById(STYLE_ID)) return;

        var css = [
            /* Корневой контейнер новой компоновки */
            '#' + ROOT_ID + '{',
            'display:block;',
            'width:100%;',
            'max-width:100%;',
            'min-width:0;',
            'box-sizing:border-box;',
            'overflow:hidden;',
            'padding:0 0 30px;',
            '}',

            /* Ряды контента */
            '#' + ROOT_ID + ' .items-line,',
            '#' + ROOT_ID + ' .items-line-wrap{',
            'display:block!important;',
            'width:100%!important;',
            'max-width:100%!important;',
            'min-width:0!important;',
            'box-sizing:border-box!important;',
            'overflow:hidden!important;',
            '}',

            '#' + ROOT_ID + ' .items-line__body{',
            'display:flex!important;',
            'flex-direction:row!important;',
            'align-items:flex-start!important;',
            'gap:14px!important;',
            'width:100%!important;',
            'max-width:100%!important;',
            'min-width:0!important;',
            'box-sizing:border-box!important;',
            'overflow-x:auto!important;',
            'overflow-y:hidden!important;',
            'padding:8px 18px 16px!important;',
            'scrollbar-width:none;',
            '}',

            '#' + ROOT_ID + ' .items-line__body::-webkit-scrollbar{',
            'display:none!important;',
            '}',

            /* Карточка */
            '#' + ROOT_ID + ' .card.glavnaya-v2-card{',
            'display:flex!important;',
            'flex:0 0 170px!important;',
            'width:170px!important;',
            'min-width:170px!important;',
            'max-width:170px!important;',
            'height:auto!important;',
            'align-self:flex-start!important;',
            'flex-direction:column!important;',
            'overflow:visible!important;',
            'box-sizing:border-box!important;',
            '}',

            '#' + ROOT_ID + ' .card.glavnaya-v2-card .card__view{',
            'position:relative!important;',
            'width:100%!important;',
            'height:auto!important;',
            'aspect-ratio:2/3;',
            'overflow:hidden!important;',
            'box-sizing:border-box!important;',
            '}',

            '#' + ROOT_ID + ' .card.glavnaya-v2-card .card__img{',
            'width:100%!important;',
            'height:100%!important;',
            'object-fit:cover!important;',
            '}',

            /* Подписи под изображением */
            '#' + ROOT_ID + ' .glavnaya-v2-info{',
            'display:block;',
            'width:100%;',
            'max-width:100%;',
            'min-width:0;',
            'box-sizing:border-box;',
            'padding:8px 1px 12px;',
            'white-space:normal;',
            'overflow-wrap:break-word;',
            '}',

            '#' + ROOT_ID + ' .glavnaya-v2-title{',
            'font-size:14px;',
            'font-weight:600;',
            'line-height:1.35;',
            'max-height:2.7em;',
            'overflow:hidden;',
            'margin-bottom:4px;',
            '}',

            '#' + ROOT_ID + ' .glavnaya-v2-meta{',
            'font-size:12px;',
            'line-height:1.4;',
            'opacity:.75;',
            'margin-bottom:4px;',
            '}',

            '#' + ROOT_ID + ' .glavnaya-v2-description{',
            'font-size:12px;',
            'line-height:1.4;',
            'max-height:4.2em;',
            'overflow:hidden;',
            'opacity:.85;',
            '}',

            /* Светлая плашка статуса справа сверху */
            '#' + ROOT_ID + ' .glavnaya-v2-status{',
            'position:absolute!important;',
            'top:7px!important;',
            'right:7px!important;',
            'left:auto!important;',
            'bottom:auto!important;',
            'z-index:20!important;',
            'max-width:calc(100% - 14px);',
            'box-sizing:border-box;',
            'padding:5px 8px!important;',
            'border-radius:7px!important;',
            'background:rgba(255,255,255,.94)!important;',
            'color:#202020!important;',
            'font-size:11px!important;',
            'font-weight:600!important;',
            'line-height:1.2!important;',
            'white-space:nowrap;',
            '}',

            /* Сезон и серия слева снизу */
            '#' + ROOT_ID + ' .glavnaya-v2-episode{',
            'position:absolute!important;',
            'left:7px!important;',
            'right:auto!important;',
            'bottom:7px!important;',
            'z-index:12!important;',
            'max-width:65%;',
            'padding:4px 6px;',
            'border-radius:5px;',
            'background:rgba(0,0,0,.78);',
            'color:#fff;',
            'font-size:11px;',
            'line-height:1.2;',
            '}',

            /* Рейтинг справа снизу */
            '#' + ROOT_ID + ' .glavnaya-v2-rating{',
            'position:absolute!important;',
            'right:7px!important;',
            'left:auto!important;',
            'bottom:7px!important;',
            'top:auto!important;',
            'z-index:12!important;',
            'padding:4px 6px;',
            'border-radius:5px;',
            'background:rgba(0,0,0,.78);',
            'color:#fff;',
            'font-size:11px;',
            'line-height:1.2;',
            '}',

            /* Скрываем повторяющийся штатный заголовок внутри постера */
            '#' + ROOT_ID + ' .glavnaya-v2-card .card__view > .card__title{',
            'display:none!important;',
            '}',

            /* Защита от горизонтального переполнения */
            '.activity__body,',
            '.activity__body > *{',
            'max-width:100%;',
            'min-width:0;',
            'box-sizing:border-box;',
            '}'
        ].join('\n');

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        (document.head || document.documentElement).appendChild(style);
    }

    function cleanText(value) {
        if (value === undefined || value === null) return '';
        return String(value).replace(/\s+/g, ' ').trim();
    }

    function getData(card) {
        return card.card_data ||
            card.data ||
            card._data ||
            null;
    }

    function getYear(data) {
        var date = data.release_date ||
            data.first_air_date ||
            data.release_year ||
            data.year ||
            '';

        var match = String(date).match(/\d{4}/);
        return match ? match[0] : '';
    }

    function getGenres(data) {
        var genres = data.genres || data.genre;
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

    function getEpisode(data) {
        var season = data.season_number;
        var episode = data.episode_number;

        if (season === undefined) season = data.season;
        if (episode === undefined) episode = data.episode;

        var parts = [];

        if (season !== undefined && season !== null && season !== '') {
            parts.push('Сезон ' + season);
        }

        if (episode !== undefined && episode !== null && episode !== '') {
            parts.push('Серия ' + episode);
        }

        return parts.join(' · ');
    }

    function createText(className, value) {
        var el = document.createElement('div');
        el.className = className;
        el.textContent = value;
        return el;
    }

    function addInfo(card, data) {
        var view = card.querySelector('.card__view');
        if (!view) return;

        var title = cleanText(data.title || data.name);
        var year = getYear(data);
        var genres = getGenres(data);
        var description = cleanText(data.overview || data.description);
        var info = card.querySelector('.glavnaya-v2-info');

        if (!info) {
            info = document.createElement('div');
            info.className = 'glavnaya-v2-info';
            card.appendChild(info);
        }

        info.innerHTML = '';

        if (title) {
            info.appendChild(createText(
                'glavnaya-v2-title',
                title
            ));
        }

        var meta = [];
        if (year) meta.push(year);
        if (genres) meta.push(genres);

        if (meta.length) {
            info.appendChild(createText(
                'glavnaya-v2-meta',
                meta.join(' · ')
            ));
        }

        if (description) {
            info.appendChild(createText(
                'glavnaya-v2-description',
                description
            ));
        }

        /* Не удаляем штатные обработчики карточки */
        var episode = getEpisode(data);
        var episodeNode = view.querySelector('.glavnaya-v2-episode');

        if (episode) {
            if (!episodeNode) {
                episodeNode = document.createElement('div');
                episodeNode.className = 'glavnaya-v2-episode';
                view.appendChild(episodeNode);
            }
            episodeNode.textContent = episode;
        } else if (episodeNode) {
            episodeNode.parentNode.removeChild(episodeNode);
        }

        var rating = parseFloat(
            data.vote_average ||
            data.cub_hundred_rating ||
            data.rating ||
            0
        );

        var ratingNode = view.querySelector('.glavnaya-v2-rating');

        if (rating > 0) {
            if (!ratingNode) {
                ratingNode = document.createElement('div');
                ratingNode.className = 'glavnaya-v2-rating';
                view.appendChild(ratingNode);
            }

            ratingNode.textContent = '★ ' + rating.toFixed(1);
        } else if (ratingNode) {
            ratingNode.parentNode.removeChild(ratingNode);
        }

        /* Используем статус, только если его реально сообщает Lampa */
        var status = cleanText(
            data.watch_status ||
            data.view_status ||
            data.status_view ||
            ''
        );

        var marker = view.querySelector('.card__marker');

        if (!status && marker) {
            var markerText = cleanText(marker.textContent);
            var lower = markerText.toLowerCase();

            if (lower.indexOf('смотрю') !== -1 ||
                lower.indexOf('continued') !== -1) {
                status = 'Смотрю';
            } else if (lower.indexOf('просмотрен') !== -1 ||
                       lower.indexOf('просмотрено') !== -1 ||
                       lower.indexOf('watched') !== -1 ||
                       lower.indexOf('viewed') !== -1) {
                status = 'Просмотрен';
            }
        }

        var statusNode = view.querySelector('.glavnaya-v2-status');

        if (status) {
            if (!statusNode) {
                statusNode = document.createElement('div');
                statusNode.className = 'glavnaya-v2-status';
                view.appendChild(statusNode);
            }
            statusNode.textContent = status;
        } else if (statusNode) {
            statusNode.parentNode.removeChild(statusNode);
        }

        card.classList.add('glavnaya-v2-card');
    }

    function getRoot() {
        var root = document.getElementById(ROOT_ID);
        if (root) return root;

        var body = document.querySelector('.activity__body');
        if (!body) return null;

        root = document.createElement('div');
        root.id = ROOT_ID;

        /*
         * Контент Lampa остаётся источником данных.
         * Перемещаем существующие ряды, а не клонируем их:
         * так сохраняются штатные обработчики карточек.
         */
        body.appendChild(root);
        return root;
    }

    function collectRows() {
        return Array.prototype.slice.call(
            document.querySelectorAll(
                '.activity__body .items-line, ' +
                '.activity__body .items-line-wrap'
            )
        );
    }

    function process() {
        timer = null;

        if (busy || !document.body) return;

        var rows = collectRows();
        if (!rows.length) return;

        var root = getRoot();
        if (!root) return;

        busy = true;

        try {
            rows.forEach(function (row) {
                if (row.id === ROOT_ID ||
                    row.closest('#' + ROOT_ID)) return;

                if (row.parentNode !== root) {
                    root.appendChild(row);
                }

                var cards = row.querySelectorAll('.card');

                Array.prototype.forEach.call(cards, function (card) {
                    var data = getData(card);

                    if (data) addInfo(card, data);
                    else card.classList.add('glavnaya-v2-card');
                });
            });
        } catch (e) {
            log('Ошибка перестройки рядов', e);
        }

        busy = false;
    }

    function schedule() {
        if (timer) clearTimeout(timer);
        timer = setTimeout(process, 350);
    }

    function start() {
        addStyle();
        schedule();

        if (!observer && window.MutationObserver) {
            observer = new MutationObserver(function (mutations) {
                var relevant = false;

                for (var i = 0; i < mutations.length; i++) {
                    if (mutations[i].type === 'childList') {
                        relevant = true;
                        break;
                    }
                }

                if (relevant) schedule();
            });

            observer.observe(document.body || document.documentElement, {
                childList: true,
                subtree: true
            });
        }

        if (window.Lampa &&
            Lampa.Listener &&
            typeof Lampa.Listener.follow === 'function') {
            ['app', 'activity'].forEach(function (name) {
                Lampa.Listener.follow(name, function () {
                    schedule();
                });
            });
        }

        log('Инициализация выполнена');
    }

    if (window.GlavnayaLayoutV2Loaded) return;
    window.GlavnayaLayoutV2Loaded = true;

    if (window.appready) {
        start();
    } else if (window.Lampa &&
               Lampa.Listener &&
               typeof Lampa.Listener.follow === 'function') {
        Lampa.Listener.follow('app', function (event) {
            if (event && event.type === 'ready') start();
        });

        setTimeout(function () {
            if (!document.getElementById(STYLE_ID)) start();
        }, 2000);
    } else {
        setTimeout(start, 1500);
    }
})();
