(function () {
    'use strict';

    var COMPONENT = 'yoruser_summary_screen';
    var TITLE = 'Сводка';

    function SummaryScreen(object) {
        var scroll = new Lampa.Scroll({ mask: true, over: true });
        var body = $('<div class="yoruser-summary-page"></div>');

        function injectStyles() {
            var css = window.YoruserSummaryStyles;
            if (!css || document.getElementById('yoruser-summary-style')) return;

            var style = document.createElement('style');
            style.id = 'yoruser-summary-style';
            style.appendChild(document.createTextNode(css));
            document.head.appendChild(style);
        }

        function enableController() {
            Lampa.Controller.collectionSet(scroll.render());
            body.find('.yoruser-summary-line__cards').each(function () {
                Lampa.Controller.collectionAppend($(this));
            });
            Lampa.Controller.enable(COMPONENT);
        }

        this.create = function () {
            injectStyles();
            scroll.append(body);

            if (window.YoruserSummaryBlocks &&
                typeof window.YoruserSummaryBlocks.render === 'function') {
                // блоки рисуются асинхронно; колбэк через then, а не молчаливый пустой экран
                window.YoruserSummaryBlocks.render(body)
                    .then(enableController, enableController);
            } else {
                body.append('<div class="yoruser-summary-empty">Блоки не загружены</div>');
                enableController();
            }

            return this.render();
        };

        this.render = function () { return scroll.render(); };
        this.back = function () { Lampa.Activity.backward(); };
        this.pause = function () {};
        this.resume = function () {};

        this.destroy = function () {
            scroll.destroy();
            body.remove();
        };
    }

    function init() {
        if (!window.Lampa || !Lampa.Component || !Lampa.Activity) return;
        if (window.__yoruser_summary_initialized) return;
        window.__yoruser_summary_initialized = true;

        Lampa.Component.add(COMPONENT, SummaryScreen);

        function addMenu() {
            var list = $('.menu .menu__list').eq(0);

            if (!list.length) {
                // было: молчаливая сдача. Стало: повторная попытка
                setTimeout(addMenu, 500);
                return;
            }

            if (list.find('.yoruser-summary-menu').length) return;

            var button = $(
                '<li class="menu__item selector yoruser-summary-menu">' +
                    '<div class="menu__ico">' +
                        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
                            '<path fill="currentColor" d="' +
                            'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>' +
                        '</svg>' +
                    '</div>' +
                    '<div class="menu__text">Сводка</div>' +
                '</li>'
            );

            button.on('hover:enter click', function () {
                Lampa.Activity.push({
                    url: '',
                    title: TITLE,
                    component: COMPONENT,
                    page: 1
                });
            });

            list.append(button);
        }

        // флаг готовности в разных сборках называется по-разному
        if (window.appready || window.app_ready) {
            addMenu();
        } else if (Lampa.Listener &&
                   typeof Lampa.Listener.follow === 'function') {
            Lampa.Listener.follow('app', function (event) {
                if (event.type === 'ready') addMenu();
            });
        }
    }

    window.YoruserSummary = {
        init: init
    };
})();
