
(function () {
    'use strict';

    var STYLE_ID = 'glavnaya-light-theme-style';
    var started = false;
    var observer = null;
    var timer = null;

    function addStyle() {
        if (!document.body) return;

        document.body.classList.add('glavnaya-light');

        var style = document.getElementById(STYLE_ID);

        if (!style) {
            style = document.createElement('style');
            style.id = STYLE_ID;
            style.type = 'text/css';

            (document.head || document.documentElement)
                .appendChild(style);
        }

        style.textContent = [
            /* Светлый фон интерфейса */
            'body.glavnaya-light,',
            'body.glavnaya-light .app,',
            'body.glavnaya-light .wrap,',
            'body.glavnaya-light .main,',
            'body.glavnaya-light .content,',
            'body.glavnaya-light .activity,',
            'body.glavnaya-light .activity__body,',
            'body.glavnaya-light .items-line,',
            'body.glavnaya-light .items-line__body,',
            'body.glavnaya-light .category,',
            'body.glavnaya-light .category__body',
            '{background:#f4f6fb!important;color:#18233b!important;}',

            /* Заголовки */
            'body.glavnaya-light .items-line__title,',
            'body.glavnaya-light .category__title,',
            'body.glavnaya-light .head__title,',
            'body.glavnaya-light .card__title,',
            'body.glavnaya-light .full-start__title',
            '{color:#18233b!important;}',

            /* Описания */
            'body.glavnaya-light .card__subtitle,',
            'body.glavnaya-light .card__descr,',
            'body.glavnaya-light .full-start__details,',
            'body.glavnaya-light .items-line__info',
            '{color:#596780!important;}',

            /* Карточки */
            'body.glavnaya-light .card,',
            'body.glavnaya-light .card__view,',
            'body.glavnaya-light .card__img,',
            'body.glavnaya-light .card__promo',
            '{border-radius:10px!important;}',

            /* Статус просмотра в правом верхнем углу */
            'body.glavnaya-light .card__viewed,',
            'body.glavnaya-light .card__status,',
            'body.glavnaya-light .card__watched,',
            'body.glavnaya-light [data-watch-status]',
            '{',
            'position:absolute!important;',
            'top:7px!important;',
            'right:7px!important;',
            'left:auto!important;',
            'z-index:10!important;',
            'padding:4px 7px!important;',
            'border-radius:6px!important;',
            'background:rgba(15,23,42,.85)!important;',
            'color:#fff!important;',
            'font-size:12px!important;',
            '}',

            /* Рейтинг поверх постера */
            'body.glavnaya-light .card__vote,',
            'body.glavnaya-light .card__rating',
            '{z-index:8!important;}',

            /* Не меняем оригинальные изображения */
            'body.glavnaya-light .card__img img,',
            'body.glavnaya-light .card img',
            '{object-fit:cover;}'
        ].join('\n');
    }

    function scheduleUpdate() {
        if (timer) clearTimeout(timer);

        timer = setTimeout(function () {
            timer = null;
            addStyle();
        }, 250);
    }

    function start() {
        if (started) return;
        started = true;

        addStyle();

        if (window.MutationObserver && document.documentElement) {
            observer = new MutationObserver(function () {
                if (!document.getElementById(STYLE_ID)) {
                    addStyle();
                } else if (document.body &&
                           !document.body.classList.contains('glavnaya-light')) {
                    document.body.classList.add('glavnaya-light');
                }
            });

            observer.observe(document.documentElement, {
                childList: true,
                subtree: true
            });
        }

        console.log('[Главная страница] Плагин запущен');
    }

    function boot() {
        if (document.body) {
            start();
        } else {
            setTimeout(boot, 300);
        }
    }

    try {
        if (window.Lampa &&
            Lampa.Listener &&
            typeof Lampa.Listener.follow === 'function') {

            Lampa.Listener.follow('app', function (event) {
                if (event && event.type === 'ready') {
                    start();
                }
            });

            setTimeout(function () {
                if (!started) boot();
            }, 1500);
        } else {
            boot();
        }
    } catch (error) {
        console.log('[Главная страница] Ошибка:', error);
        boot();
    }
})();
