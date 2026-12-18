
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
            !Lampa.Activity ||
            !Lampa.Menu) return;

        if (window.__yoruser_summary_initialized) return;
        window.__yoruser_summary_initialized = true;

        Lampa.Component.add(COMPONENT, SummaryScreen);

        Lampa.Menu.addButton(
            'home',
            TITLE,
            function () {
                Lampa.Activity.push({
                    url: '',
                    title: TITLE,
                    component: COMPONENT,
                    page: 1
                });
            }
        );
    }

    window.YoruserSummary = {
        init: init
    };
})();
