(function () {
    'use strict';

    var BASE = 'https://yoruser.github.io/plugins/summary/';
    var FILES = ['styles.js', 'blocks.js', 'core.js'];
    var LOADER_KEY = '__yoruser_summary_loader_v1';
    var VERSION = '20'; // бампайте при каждом обновлении файлов

    if (window[LOADER_KEY]) return;
    window[LOADER_KEY] = true;

    function loadFile(index) {
        if (index >= FILES.length) {
            // init вызываем ВСЕГДА — компонент умеет работать в деградированном режиме
            if (window.YoruserSummary &&
                typeof window.YoruserSummary.init === 'function') {
                window.YoruserSummary.init();
            }
            return;
        }

        var script = document.createElement('script');

        script.src = BASE + FILES[index] + '?v=' + VERSION; // антикэш

        // идём дальше и при ошибке — один битый файл не должен ронять всё
        script.onload = function () { loadFile(index + 1); };
        script.onerror = function () {
            console.error('[Сводка] Ошибка загрузки: ' + FILES[index]);
            loadFile(index + 1);
        };

        document.head.appendChild(script);
    }

    loadFile(0);
})();
