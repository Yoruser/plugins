(function () {
    'use strict';

    var COMPONENT = 'yoruser_summary_screen';
    var TITLE = 'Сводка';

    function SummaryScreen(object) {
        var self = this;
        var scroll = new Lampa.Scroll({ mask: true, over: true });
        var body = $('<div class="yoruser-summary-page"></div>');
        var ready = false; // блоки отрисованы

        function injectStyles() {
            var css = window.YoruserSummaryStyles;
            if (!css || document.getElementById('yoruser-summary-style')) return;

            var style = document.createElement('style');
            style.id = 'yoruser-summary-style';
            style.appendChild(document.createTextNode(css));
            document.head.appendChild(style);
        }

        // активен ли наш экран в стеке активностей
        function isActive() {
            if (!self.activity) return true;
            var act = Lampa.Activity.active();
            return !act || !act.activity || act.activity === self.activity;
        }

        // пересборка коллекции .selector-элементов для навигации
        function buildCollection() {
            Lampa.Controller.collectionSet(scroll.render());
            Lampa.Controller.collectionFocus(
                window.__yoruser_summary_last || false, scroll.render());
        }

        this.create = function () {
            injectStyles();
            scroll.append(body);

            if (window.YoruserSummaryBlocks &&
                typeof window.YoruserSummaryBlocks.render === 'function') {

                if (this.activity) this.activity.loader(true);

                // блоки рисуются асинхронно: по готовности снимаем спиннер
                // и обновляем коллекцию, если экран уже активен
                window.YoruserSummaryBlocks.render(body).then(done, done);
            } else {
                body.append('<div class="yoruser-summary-empty">Блоки не загружены</div>');
                ready = true;
            }

            function done() {
                ready = true;
                if (self.activity) self.activity.loader(false);
                if (isActive()) buildCollection();
            }

            return this.render();
        };

        // ОБЯЗАТЕЛЕН: ActivitySlide.start() вызывает component.start() без проверки
        this.start = function () {
            if (!isActive()) return;

            Lampa.Controller.add('content', {
                invisible: true,
                toggle: buildCollection,
                left: function () {
                    if (Navigator.canmove('left')) Navigator.move('left');
                    else Lampa.Controller.toggle('menu');
                },
                right: function () { Navigator.move('right'); },
                up: function () {
                    if (Navigator.canmove('up')) Navigator.move('up');
                    else Lampa.Controller.toggle('head');
                },
                down: function () {
                    if (Navigator.canmove('down')) Navigator.move('down');
                },
                back: function () { Lampa.Activity.backward(); }
            });

            Lampa.Controller.toggle('content');
        };

        this.render = function () { return scroll.render(); };
        this.pause = function () {};
        this.stop = function () {};
        this.back = function () { Lampa.Activity.backward(); };

        this.destroy = function () {
            scroll.destroy();
            body.remove();
            window.__yoruser_summary_last = false;
        };
    }

    function init() {
        if (!window.Lampa || !Lampa.Component || !Lampa.Activity) return;
        if (window.__yoruser_summary_initialized) return;
        window.__yoruser_summary_initialized = true;

        Lampa.Component.add(COMPONENT, SummaryScreen);

        function addMenu() {
            var list = $('.menu .menu__list').eq(0);

            if (!list.length) { setTimeout(addMenu, 500); return; }
            if (list.find('.yoruser-summary-menu').length) return;

            var button = $(
                '<li class="menu__item selector yoruser-summary-menu">' +
                    '<div class="menu__ico">' +
                        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' +
                        '<path fill="none" stroke="currentColor" stroke-width="2" d="M4 6h16M4 12h16M4 18h10"/></svg>' +
                    '</div>' +
                    '<div class="menu__text">' + TITLE + '</div>' +
                '</li>'
            );

            // в Lampa клик по меню приходит как hover:enter (см. Controller.bindEvents)
            button.on('hover:enter', function () {
                Lampa.Activity.push({
                    url: '',
                    title: TITLE,
                    component: COMPONENT,
                    page: 1
                });
            });

            list.append(button);
        }

        if (window.appready || window.app_ready) {
            addMenu();
        } else if (Lampa.Listener && typeof Lampa.Listener.follow === 'function') {
            Lampa.Listener.follow('app', function (event) {
                if (event.type === 'ready') addMenu();
            });
        }
    }

    window.YoruserSummary = { init: init };
})();
