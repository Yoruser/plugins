
(function () {
    'use strict';

    var BASE = 'https://yoruser.github.io/plugins/summary/';
    var FILES = [
        'styles.js',
        'blocks.js',
        'core.js'
    ];

    var LOADER_KEY = '__yoruser_summary_loader_v1';

    if (window[LOADER_KEY]) return;
    window[LOADER_KEY] = true;

    function loadFile(index) {
        if (index >= FILES.length) {
            if (window.YoruserSummary &&
                window.YoruserSummary.init) {
                window.YoruserSummary.init();
            }
            return;
        }

        var script = document.createElement('script');

        script.src = BASE + FILES[index];

        script.onload = function () {
            loadFile(index + 1);
        };

        script.onerror = function () {
            console.error(
                '[Сводка] Ошибка загрузки: ' +
                FILES[index]
            );
        };

        document.head.appendChild(script);
    }

    loadFile(0);
})();
