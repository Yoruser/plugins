
(function () {
    'use strict';

    if (window.glavnayaPluginStarted) return;
    window.glavnayaPluginStarted = true;

    var STYLE_ID = 'glavnaya-layout-style';
    var INFO_CLASS = 'glavnaya-card-info';
    var timer = null;
    var observer = null;

    function addStyle() {
        if (document.getElementById(STYLE_ID)) return;

        var css = [
            /* Карточка: изображение сверху, описание снизу */
            '.items-line .card.glavnaya-card{',
            'width:190px!important;',
            'min-width:190px!important;',
            'height:auto!important;',
            'display:flex!important;',
            'flex-direction:column!important;',
            'align-self:flex-start!important;',
            'overflow:visible!important;',
            '}',

            '.items-line .card.glavnaya-card .card__view{',
            'position:relative!important;',
            'width:100%!important;',
            'height:auto!important;',
            'aspect-ratio:2/3;',
            'overflow:hidden!important;',
            'border-radius:9px!important;',
            '}',

            '.items-line .card.glavnaya-card .card__img{',
            'width:100%!important;',
            'height:100%!important;',
            'object-fit:cover!important;',
            '}',

            /* Убираем текстовые элементы из области постера */
            '.items-line .card.glavnaya-card .card__view>.card__title,',
            '.items-line .card.glavnaya-card .card__view>.card__age{',
            'display:none!important;',
            '}',

            /* Блок под постером */
            '.glavnaya-card-info{',
            'display:block!important;',
            'width:100%!important;',
            'box-sizing:border-box!important;',
            'padding:8px 2px 12px!important;',
            'white-space:normal!important;',
            'overflow:hidden!important;',
            '}',

            '.glavnaya-card-info__title{',
            'font-size:15px!important;',
            'font-weight:600!important;',
            'line-height:1.3!important;',
            'max-height:2.6em!important;',
            'overflow:hidden!important;',
            'margin-bottom:4px!important;',
            '}',

            '.glavnaya-card-info__meta{',
            'font-size:12px!important;',
            'line-height:1.4!important;',
            'opacity:.75;',
            'margin-bottom:5px!important;',
            '}',

            '.glavnaya-card-info__description{',
            'font-size:12px!important;',
            'line-height:1.4!important;',
            'max-height:4.2em!important;',
            'overflow:hidden!important;',
            'opacity:.85;',
            '}',

            /* Статус в правом верхнем углу постера */
            '.items-line .card.glavnaya-card .card__view>.card__marker{',
            'position:absolute!important;',
            'top:7px!important;',
            'right:7px!important;',
            'left:auto!important;',
            'bottom:auto!important;',
            'z-index:20!important;',
            'max-width:85%!important;',
            'font-size:11px!important;',
            '}',

            /* Рейтинг внизу справа */
            '.items-line .card.glavnaya-card .card__view>.card__vote{',
            'position:absolute!important;',
            'right:7px!important;',
            'bottom:7px!important;',
            'left:auto!important;',
            'top:auto!important;',
            'z-index:10!important;',
            '}',

            /* Сезон и серия внизу слева */
            '.glavnaya-card__episode{',
            'position:absolute!important;',
            'left:7px!important;',
            'bottom:7px!important;',
            'z-index:10!important;',
            'max-width:65%!important;',
            'padding:4px 6px!important;',
            'border-radius:5px!important;',
            'background:rgba(0,0,0,.78)!important;',
            'color:#fff!important;',
            'font-size:11px!important;',
            '}',

            /* Не меняем фон, цвета и оформление темы */
            '.items-line .card.glavnaya-card .card__view img{',
            'object-fit:cover;',
            '}'
        ].join('\n');

        var style = document.createElement('style');
        style.id = STYLE_ID;
        style.type = 'text/css';
        style.appendChild(document.createTextNode(css));
        (document.head || document.documentElement).appendChild(style);
    }

    function textValue(value) {
        if (value === undefined || value === null) return '';
        if (typeof value === 'string' || typeof value === 'number') {
            return String(value);
        }
        return '';
    }

    function getYear(data) {
        var date = data.release_date ||
                   data.first_air_date ||
                   data.release_year ||
                   '';

        var match = String(date).match(/\d{4}/);
        return match ? match[0] : '';
    }

    function getGenres(data) {
        var genres = data.genres;
        var result = [];
        var i;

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

        if (season === undefined && episode === undefined) return '';

        var result = [];

        if (season !== undefined && season !== null && season !== '') {
            result.push('Сезон ' + season);
        }

        if (episode !== undefined && episode !== null && episode !== '') {
            result.push('Серия ' + episode);
        }

        return result.join(' · ');
    }

    function makeInfo(card, data) {
        var info = card.querySelector('.' + INFO_CLASS);

        if (!info) {
            info = document.createElement('div');
            info.className = INFO_CLASS;
            card.appendChild(info);
        }

        var title = textValue(data.title || data.name);
        var year = getYear(data);
        var genres = getGenres(data);
        var description = textValue(data.overview || data.description);
        var meta = [];

        if (year) meta.push(year);
        if (genres) meta.push(genres);

        info.innerHTML = '';

        var titleNode = document.createElement('div');
        titleNode.className = 'glavnaya-card-info__title';
        titleNode.textContent = title;
        info.appendChild(titleNode);

        if (meta.length) {
            var metaNode = document.createElement('div');
            metaNode.className = 'glavnaya-card-info__meta';
            metaNode.textContent = meta.join(' · ');
            info.appendChild(metaNode);
        }

        if (description) {
            var descNode = document.createElement('div');
            descNode.className = 'glavnaya-card-info__description';
            descNode.textContent = description;
            info.appendChild(descNode);
        }

        var view = card.querySelector('.card__view');
        if (!view) return;

        var marker = view.querySelector('.card__marker');

        if (marker) {
            var markerText = (marker.textContent || '').trim().toLowerCase();

            if (markerText.indexOf('continued') !== -1 ||
                markerText.indexOf('смотрю') !== -1) {
                marker.textContent = 'Смотрю';
            } else if (markerText.indexOf('viewed') !== -1 ||
                       markerText.indexOf('просмотрен') !== -1) {
                marker.textContent = 'Просмотрен';
            }
        }

        var episode = getEpisode(data);
        var episodeNode = view.querySelector('.glavnaya-card__episode');

        if (episode) {
            if (!episodeNode) {
                episodeNode = document.createElement('div');
                episodeNode.className = 'glavnaya-card__episode';
                view.appendChild(episodeNode);
            }

            episodeNode.textContent = episode;
        } else if (episodeNode) {
            episodeNode.parentNode.removeChild(episodeNode);
        }
    }

    function scan() {
        timer = null;

        addStyle();

        var cards = document.querySelectorAll('.items-line .card');
        var i;

        for (i = 0; i < cards.length; i++) {
            var card = cards[i];

            if (card.classList.contains('card-parser')) continue;

            var data = card.card_data;

            if (!data) continue;

            card.classList.add('glavnaya-card');
            makeInfo(card, data);
        }
    }

    function scheduleScan() {
        if (timer) clearTimeout(timer);
        timer = setTimeout(scan, 300);
    }

    function init() {
        addStyle();
        scheduleScan();

        if (window.MutationObserver && document.documentElement) {
            observer = new MutationObserver(function () {
                scheduleScan();
            });

            observer.observe(document.documentElement, {
                childList: true,
                subtree: true
            });
        }

        if (window.Lampa &&
            Lampa.Listener &&
            typeof Lampa.Listener.follow === 'function') {
            Lampa.Listener.follow('activity', scheduleScan);
            Lampa.Listener.follow('app', scheduleScan);
        }

        console.log('[glavnaya.js] Обработка карточек запущена');
    }

    if (window.appready) {
        init();
    } else if (window.Lampa &&
               Lampa.Listener &&
               typeof Lampa.Listener.follow === 'function') {
        Lampa.Listener.follow('app', function (event) {
            if (event && event.type === 'ready') init();
        });

        setTimeout(function () {
            if (!document.getElementById(STYLE_ID)) init();
        }, 2000);
    } else {
        setTimeout(init, 1000);
    }
})();
