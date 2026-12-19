/**
 * Interface Fix — DIAGNOSTIC v2 (ждёт загрузки блока, потом показывает DOM)
 * Подключи как плагин → зайди на экран с блоком → подожди пару секунд →
 * появится зелёное окно. Скринь его и пришли мне. Клик по окну — закрыть.
 */
(function () {
  'use strict';
  if (typeof Lampa === 'undefined') return;

  var RE  = /выходы|эпизодов/i;                       // заголовок блока
  var RE2 = /выходы|эпизод|расписан|недавн|ближайш/i; // запасной список

  function findHeading() {
    var all = document.querySelectorAll('*'), best = null;
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (!RE.test(el.textContent)) continue;
      var childHas = false;
      for (var j = 0; j < el.children.length; j++)
        if (RE.test(el.children[j].textContent)) { childHas = true; break; }
      if (!childHas) { best = el; break; }   // самый глубокий = сам заголовок
    }
    return best;
  }

  function candidates() {
    var out = [], all = document.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i], t = (el.textContent || '').trim();
      if (t.length >= 5 && t.length <= 80 && RE2.test(t) && el.children.length === 0)
        out.push('<' + el.tagName.toLowerCase() + ' class="' + (el.className || '') + '"> ' + t);
    }
    return out.slice(0, 25);
  }

  function show(text) {
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#000;color:#0f0;' +
      'font:12px/1.4 monospace;white-space:pre-wrap;overflow:auto;padding:1em;';
    box.textContent = text;
    box.onclick = function () { box.remove(); };
    document.body.appendChild(box);
  }

  function run() {
    var h = findHeading();
    if (!h) return false;
    var p1 = h.parentElement || h, p2 = p1.parentElement || p1;
    show('=== HEAD ===\n' + h.outerHTML +
         '\n\n=== PARENT ===\n' + p1.outerHTML.slice(0, 3000) +
         '\n\n=== PARENT^2 ===\n' + p2.outerHTML.slice(0, 3000));
    return true;
  }

  var tries = 0, max = 150;
  var iv = setInterval(function () {
    tries++;
    if (run() || tries >= max) {
      clearInterval(iv);
      if (!findHeading())
        show('Заголовок не найден за 60с.\n\n=== КАНДИДАТЫ (листай) ===\n' + candidates().join('\n'));
    }
  }, 400);

  var mo = new MutationObserver(function () { if (run()) { clearInterval(iv); mo.disconnect(); } });
  mo.observe(document.body, { childList: true, subtree: true });
})();
