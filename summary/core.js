
(function () {
    'use strict';

    var COMPONENT = 'yoruser_summary_screen';
    var TITLE = 'Сводка';

    function SummaryScreen() {
        var html = $(
            '<div class="yoruser-summary-page"></div>'
        );

        this.create = function () {
            var css = window.YoruserSummaryStyles;

            if (css && !document.getElementById(
                'yoruser-summary-style'
            )) {
                var style = document.createElement('style');

                style.id = 'yoruser-summary-style';
                style.type = 'text/css';
                style.appendChild(
                    document.createTextNode(css)
                );

                document.head.appendChild(style);
            }

            return this.render();
        };

        this.start = function () {};
        this.stop = function () {};

        this.render = function () {
            return html;
        };

        this.destroy = function () {
            html.remove();
        };
    }

    function init() {
        if (!window.Lampa ||
            !Lampa.Component ||
            !Lampa.Activity) return;

        if (window.__yoruser_summary_initialized) return;
        window.__yoruser_summary_initialized = true;

        Lampa.Component.add(COMPONENT, SummaryScreen);

        function addMenu() {
            var list = $('.menu .menu__list').eq(0);

            if (!list.length) {
                window.__yoruser_summary_initialized = false;
                return;
            }

            if (list.find('.yoruser-summary-menu').length) return;

            var button = $(
                '<li class="menu__item selector yoruser-summary-menu">' +
                    '<div class="menu__ico">' +
                        '<svg xmlns="http://www.w3.org/2000/svg" ' +
                        'viewBox="0 0 24 24" width="24" height="24">' +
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

        if (window.appready) {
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
