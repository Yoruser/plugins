
(function () {
    'use strict';

    if (window.lampa_modern_player_loaded) return;
    window.lampa_modern_player_loaded = true;

    var styleId = 'lmp-style';
    var rootId = 'lmp-controls';
    var video = null;
    var root = null;
    var hideTimer = null;
    var lastPlayerData = null;

    function addStyles() {
        if (document.getElementById(styleId)) return;

        var css = `
        #${rootId} {
            position: absolute;
            inset: 0;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            padding: 28px;
            box-sizing: border-box;
            color: #fff;
            font-family: Arial, sans-serif;
            background: linear-gradient(
                transparent 45%,
                rgba(0,0,0,.25) 65%,
                rgba(0,0,0,.88) 100%
            );
            opacity: 1;
            transition: opacity .25s ease;
        }
        #${rootId}.lmp-hidden {
            opacity: 0;
            pointer-events: none;
        }
        #${rootId} .lmp-row {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-wrap: wrap;
            gap: 12px;
        }
        #${rootId} .lmp-title {
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 18px;
        }
        #${rootId} button {
            color: #fff;
            border: 1px solid rgba(255,255,255,.2);
            background: rgba(35,35,40,.8);
            border-radius: 14px;
            padding: 12px 17px;
            font-size: 15px;
            cursor: pointer;
            backdrop-filter: blur(12px);
        }
        #${rootId} button:hover,
        #${rootId} button:focus {
            background: rgba(255,255,255,.22);
            outline: 2px solid white;
        }
        #${rootId} .lmp-progress {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 18px;
            font-size: 13px;
            font-variant-numeric: tabular-nums;
        }
        #${rootId} input[type=range] {
            flex: 1;
            min-width: 50px;
            accent-color: #fff;
            cursor: pointer;
        }
        #${rootId} .lmp-secondary {
            margin-top: 14px;
        }
        #${rootId} select {
            max-width: 45%;
            padding: 10px;
            border-radius: 10px;
            color: white;
            background: #24242a;
            border: 1px solid #666;
        }
        `;

        var style = document.createElement('style');
        style.id = styleId;
        style.textContent = css;
        document.head.appendChild(style);
    }

    function formatTime(seconds) {
        if (!Number.isFinite(seconds)) return '00:00';

        seconds = Math.max(0, Math.floor(seconds));

        var h = Math.floor(seconds / 3600);
        var m = Math.floor((seconds % 3600) / 60);
        var s = seconds % 60;

        return (h ? String(h).padStart(2, '0') + ':' : '') +
            String(m).padStart(2, '0') + ':' +
            String(s).padStart(2, '0');
    }

    function seek(offset) {
        if (!video || !Number.isFinite(video.duration)) return;

        try {
            video.currentTime = Math.max(
                0,
                Math.min(video.duration, video.currentTime + offset)
            );
        } catch (e) {
            console.warn('[LMP] Seek failed', e);
        }

        showControls();
    }

    function showControls() {
        if (!root) return;

        root.classList.remove('lmp-hidden');
        clearTimeout(hideTimer);

        if (video && !video.paused) {
            hideTimer = setTimeout(function () {
                if (root) root.classList.add('lmp-hidden');
            }, 3500);
        }
    }

    function makeButton(label, action, title) {
        var button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.title = title || label;

        button.addEventListener('click', function (event) {
            event.stopPropagation();
            action();
        });

        return button;
    }

    function makeSelect(label, tracks, current, onChange) {
        var select = document.createElement('select');
        select.setAttribute('aria-label', label);
        select.appendChild(new Option(label, ''));

        tracks.forEach(function (track, index) {
            var option = new Option(track.label, String(index));
            option.selected = index === current;
            select.appendChild(option);
        });

        select.addEventListener('change', function () {
            if (select.value !== '') onChange(Number(select.value));
        });

        return select;
    }

    function removeControls() {
        clearTimeout(hideTimer);

        if (root) root.remove();

        root = null;
        video = null;
    }

    function mountControls() {
        removeControls();

        // Стандартный HTML5 video, если он доступен в текущем плеере.
        video = document.querySelector('.player video');

        if (!video) video = document.querySelector('video');

        if (!video) {
            console.warn('[LMP] HTMLVideoElement not found');
            return;
        }

        addStyles();

        var host = video.parentElement;
        if (!host) return;

        if (getComputedStyle(host).position === 'static') {
            host.style.position = 'relative';
        }

        root = document.createElement('div');
        root.id = rootId;

        var title = document.createElement('div');
        title.className = 'lmp-title';
        title.textContent =
            (lastPlayerData && lastPlayerData.title) || 'Сейчас воспроизводится';

        var progress = document.createElement('div');
        progress.className = 'lmp-progress';

        var current = document.createElement('span');
        var range = document.createElement('input');
        range.type = 'range';
        range.min = '0';
        range.max = '1000';
        range.value = '0';

        var duration = document.createElement('span');

        progress.appendChild(current);
        progress.appendChild(range);
        progress.appendChild(duration);

        var row = document.createElement('div');
        row.className = 'lmp-row';

        row.appendChild(makeButton('−10 сек', function () {
            seek(-10);
        }));

        row.appendChild(makeButton('⏯', function () {
            if (!video) return;

            if (video.paused) {
                var result = video.play();
                if (result && result.catch) result.catch(function () {});
            } else {
                video.pause();
            }

            showControls();
        }, 'Пауза / воспроизведение'));

        row.appendChild(makeButton('+10 сек', function () {
            seek(10);
        }));

        var secondary = document.createElement('div');
        secondary.className = 'lmp-row lmp-secondary';

        var audioTracks = [];
        var textTracks = [];

        // audioTracks поддерживается не всеми браузерами и форматами.
        try {
            if (video.audioTracks) {
                for (var i = 0; i < video.audioTracks.length; i++) {
                    (function (track, index) {
                        audioTracks.push({
                            label: track.label ||
                                track.language || ('Дорожка ' + (index + 1)),
                            enabled: track.enabled
                        });
                    })(video.audioTracks[i], i);
                }
            }
        } catch (e) {}

        if (audioTracks.length) {
            var activeAudio = audioTracks.findIndex(function (t) {
                return t.enabled;
            });

            secondary.appendChild(makeSelect(
                'Аудио',
                audioTracks,
                activeAudio,
                function (index) {
                    if (!video || !video.audioTracks) return;

                    for (var i = 0; i < video.audioTracks.length; i++) {
                        video.audioTracks[i].enabled = i === index;
                    }
                }
            ));
        } else {
            secondary.appendChild(makeButton('Аудиодорожки', function () {
                openLampaTracks('audio');
            }));
        }

        try {
            for (var j = 0; j < video.textTracks.length; j++) {
                (function (track, index) {
                    textTracks.push({
                        label: track.label ||
                            track.language || ('Субтитры ' + (index + 1)),
                        mode: track.mode
                    });
                })(video.textTracks[j], j);
            }
        } catch (e) {}

        if (textTracks.length) {
            var options = [{
                label: 'Выключены',
                mode: 'disabled'
            }].concat(textTracks);

            var activeText = textTracks.findIndex(function (t) {
                return t.mode === 'showing';
            });

            secondary.appendChild(makeSelect(
                'Субтитры',
                options,
                activeText < 0 ? 0 : activeText + 1,
                function (index) {
                    if (!video) return;

                    for (var i = 0; i < video.textTracks.length; i++) {
                        video.textTracks[i].mode =
                            index === 0 ? 'disabled' :
                            (i === index - 1 ? 'showing' : 'disabled');
                    }
                }
            ));
        } else {
            secondary.appendChild(makeButton('Субтитры', function () {
                openLampaTracks('subs');
            }));
        }

        root.appendChild(title);
        root.appendChild(progress);
        root.appendChild(row);
        root.appendChild(secondary);

        root.addEventListener('mousemove', showControls);
        root.addEventListener('touchstart', showControls);

        host.appendChild(root);

        range.addEventListener('input', function () {
            if (!video || !Number.isFinite(video.duration)) return;
            video.currentTime = (Number(range.value) / 1000) * video.duration;
            showControls();
        });

        function updateProgress() {
            if (!video || !root || !root.isConnected) return;

            current.textContent = formatTime(video.currentTime);
            duration.textContent = formatTime(video.duration);

            if (!range.matches(':active') && Number.isFinite(video.duration)) {
                range.value = String(
                    video.duration ? video.currentTime / video.duration * 1000 : 0
                );
            }
        }

        video.addEventListener('timeupdate', updateProgress);
        video.addEventListener('durationchange', updateProgress);
        video.addEventListener('play', showControls);
        video.addEventListener('pause', showControls);

        // Сохраняем функции для очистки при закрытии плеера.
        root._lmpCleanup = function () {
            video.removeEventListener('timeupdate', updateProgress);
            video.removeEventListener('durationchange', updateProgress);
            video.removeEventListener('play', showControls);
            video.removeEventListener('pause', showControls);
        };

        updateProgress();
    }

    function openLampaTracks(type) {
        // Не подменяем внутреннее API Lampa догадками.
        // Оставляем управление штатной панели доступным.
        if (window.Lampa && Lampa.Noty) {
            Lampa.Noty.show(
                type === 'audio'
                    ? 'Выбор аудио откройте в штатной панели Lampa'
                    : 'Выбор субтитров откройте в штатной панели Lampa'
            );
        }
    }

    function cleanup() {
        if (root && root._lmpCleanup) root._lmpCleanup();
        removeControls();
    }

    function init() {
        if (!window.Lampa || !Lampa.Player || !Lampa.Player.listener) {
            console.warn('[LMP] Player API not available');
            return;
        }

        Lampa.Player.listener.follow('start', function (data) {
            lastPlayerData = data || {};

            // В некоторых сборках DOM появляется не сразу.
            setTimeout(mountControls, 300);
        });

        Lampa.Player.listener.follow('destroy', cleanup);
    }

    if (window.appready) {
        init();
    } else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (event) {
            if (event.type === 'ready') init();
        });
    }
})();
