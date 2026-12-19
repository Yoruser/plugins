/**
 * Interface Fix — DIAGNOSTIC (временный, для сбора DOM блока «выходы эпизодов»)
 * Показывает HTML секции на экране. Скринь это окно и пришли мне.
 */
(function () {
    'use strict';
    if (typeof Lampa === 'undefined') return;

    function dump() {
        var re = /выходы\s+эпизодов/i;
        var heading = null;
        var all = document.querySelectorAll('*');
        for (var i = 0; i < all.length; i++) {
            var el = all[i];
            if (!re.test(el.textContent)) continue;
            // самый глубокий элемент, содержащий фразу
            var deeper = false;
            for (var j = 0; j < el.children.length; j++) {
                if (re.test(el.children[j].textContent)) { deeper = true; break; }
            }
            if (!deeper) { heading = el; break; }
        }
        if (!heading) { alert('[IFACE-FIX] Заголовок «выходы эпизодов» не найден'); return; }

        // поднимаемся до контейнера, внутри которого реально есть карточки/картинки
        var node = heading;
        while (node && node !== document.body) {
            if (node.querySelector('[class*="card"], img, [class*="poster"], [class*="image"]')) break;
            node = node.parentElement;
        }

        var html = (node || heading.parentElement).outerHTML;
        var box = document.createElement('div');
        box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;color:#0f0;' +
            'font:12px monospace;white-space:pre-wrap;overflow:auto;padding:1em;';
        box.textContent = html.slice(0, 4000);
        box.onclick = function () { box.remove(); };
        document.body.appendChild(box);
    }

    setTimeout(dump, 1500);
})();
