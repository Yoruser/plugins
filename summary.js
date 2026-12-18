
(function () {
    'use strict';

    var PLUGIN_ID = 'yoruser_summary_page';
    var COMPONENT_ID = 'yoruser_summary_screen';
    var MENU_ID = 'yoruser-summary-menu';

    if (window[PLUGIN_ID]) return;
    window[PLUGIN_ID] = true;

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function SummaryScreen() {
        var html = $(
            '<div class="yoruser-summary-page">' +
                '<div class="yoruser-summary-inner">' +
                    '<div class="yoruser-summary-heading">Сводка</div>' +
                    '<div class="yoruser-summary-subtitle">' +
                        'Твоя история и коллекция' +
                    '</div>' +
                    '<div class="yoruser-summary-sections"></div>' +
                '</div>' +
            '</div>'
        );

        var sections = [
            {
                title: 'Смотрю',
                description: 'Продолжить просмотр',
                type: 'wath'
            },
            {
                title: 'Просмотрено',
                description: 'Уже просмотренные фильмы и сериалы',
                type: 'view'
            },
            {
                title: 'История',
                description: 'Недавно открытые карточки',
                type: 'hist'
            },
            {
                title: 'Избранное',
                description: 'Сохранённые фильмы и сериалы',
                type: 'like'
            },
            {
                title: 'Буду смотреть',
                description: 'Список на будущее',
                type: 'book'
            }
        ];

        function openSection(section) {
            Lampa.Activity.push({
                url: '',
                title: section.title,
                component: 'favorite',
                type: section.type,
                page: 1
            });
        }

        function renderSections() {
            var container = html.find('.yoruser-summary-sections');

            sections.forEach(function (section) {
                var item = $(
                    '<div class="yoruser-summary-item selector">' +
                        '<div class="yoruser-summary-item-copy">' +
                            '<div class="yoruser-summary-item-title">' +
                                escapeHtml(section.title) +
                            '</div>' +
                            '<div class="yoruser-summary-item-description">' +
                                escapeHtml(section.description) +
                            '</div>' +
                        '</div>' +
                        '<div class="yoruser-summary-arrow">›</div>' +
                    '</div>'
                );

                item.on('hover:enter', function () {
                    openSection(section);
                });

                item.on('click', function () {
                    openSection(section);
                });

                container.append(item);
            });
        }

        this.create = function () {
            renderSections();
            return this.render();
        };

        this.render = function () {
            return html;
        };

        this.start = function () {};

        this.stop = function () {};

        this.destroy = function () {
            html.remove();
        };
    }

    function addStyles() {
        if ($('#' + MENU_ID + '-style').length) return;

        $('head').append(
            '<style id="' + MENU_ID + '-style">' +
                '.yoruser-summary-page{' +
                    'width:100%;box-sizing:border-box;' +
                    'padding:2em 3em 4em;' +
                '}' +
                '.yoruser-summary-inner{' +
                    'width:100%;max-width:1400px;' +
                    'margin:0 auto;box-sizing:border-box;' +
                '}' +
                '.yoruser-summary-heading{' +
                    'font-size:2.4em;font-weight:600;' +
                    'margin-bottom:.25em;' +
                '}' +
                '.yoruser-summary-subtitle{' +
                    'font-size:1.05em;opacity:.65;' +
                    'margin-bottom:2em;' +
                '}' +
                '.yoruser-summary-sections{' +
                    'display:flex;flex-direction:column;' +
                    'gap:.65em;width:100%;' +
                '}' +
                '.yoruser-summary-item{' +
                    'display:flex;align-items:center;' +
                    'justify-content:space-between;' +
                    'gap:1em;width:100%;box-sizing:border-box;' +
                    'padding:1.15em 1.3em;' +
                    'border-radius:.5em;' +
                    'background:rgba(127,127,127,.10);' +
                    'cursor:pointer;' +
                '}' +
                '.yoruser-summary-item-title{' +
                    'font-size:1.2em;font-weight:600;' +
                '}' +
                '.yoruser-summary-item-description{' +
                    'font-size:.9em;opacity:.65;margin-top:.35em;' +
                '}' +
                '.yoruser-summary-arrow{' +
                    'font-size:2em;opacity:.6;flex-shrink:0;' +
                '}' +
                '.yoruser-summary-item.focus,' +
                '.yoruser-summary-item:hover{' +
                    'background:rgba(127,127,127,.22);' +
                '}' +
                '@media(max-width:700px){' +
                    '.yoruser-summary-page{padding:1.2em;}' +
                    '.yoruser-summary-heading{font-size:1.8em;}' +
                '}' +
            '</style>'
        );
    }

    function init() {
        if (!window.Lampa ||
            !Lampa.Component ||
            !Lampa.Activity ||
            !Lampa.Menu) return;

        if (!Lampa.Component.get(COMPONENT_ID)) {
            Lampa.Component.add(COMPONENT_ID, SummaryScreen);
        }

        addStyles();

        if (Lampa.Menu.addButton) {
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
    }

    if (window.appready) {
        init();
    } else if (Lampa.Listener && Lampa.Listener.follow) {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    }
})();
