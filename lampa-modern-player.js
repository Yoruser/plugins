
(function () {
    'use strict';

    // Lampa Modern Player UI
    // Улучшение штатного плеера Lampa для браузера.
    // Не создаёт отдельный плеер и не заменяет штатные аудиодорожки.

    var PLUGIN_ID = 'lampa_modern_player_ui';

    if (window[PLUGIN_ID]) return;
    window[PLUGIN_ID] = true;

    var cssId = 'lmp-modern-player-style';
    var started = false;
    var playerActive = false;
    var keyHandler = null;

    function log() {
        var args = Array.prototype.slice.call(arguments);
        args.unshift('[LMP]');
        console.log.apply(console, args);
    }

    function addStyles() {
        if (document.getElementById(cssId)) return;

        var css = [
            '.player-panel {',
            '  background: linear-gradient(',
            '    180deg,',
            '    rgba(8,10,16,.08),',
            '    rgba(8,10,16,.88)',
            '  ) !important;',
            '  transition: opacity .22s ease, transform .22s ease;',
            '}',

            '.player-panel__button,',
            '.player-panel__item,',
            '.player-panel button {',
            '  border-radius: 12px;',
            '  transition: background .16s ease, transform .16s ease;',
            '}',

            '.player-panel__button:hover,',
            '.player-panel__item:hover,',
            '.player-panel__button.focus,',
            '.player-panel__item.focus,',
            '.player-panel__button:focus-visible,',
            '.player-panel__item:focus-visible {',
            '  background-color: rgba(255,255,255,.16) !important;',
            '  outline: 2px solid rgba(255,255,255,.82);',
            '  outline-offset: 2px;',
            '}',

            '.player-panel__timeline,',
            '.player-panel__timeline-line {',
            '  border-radius: 999px;',
            '}',

            '.player-panel__timeline-line {',
            '  overflow: hidden;',
            '}',

            '.player-panel__volume,',
            '.player-panel__pip {',
            '  transition: opacity .16s ease;',
            '}',

            '.lmp-seek-toast {',
            '  position: fixed;',
            '  left: 50%;',
            '  top: 50%;',
            '  z-index: 100000;',
            '  transform: translate(-50%, -50%);',
            '  padding: 14px 22px;',
            '  color: #fff;',
            '  background: rgba(12,14,20,.82);',
            '  border: 1px solid rgba(255,255,255,.18);',
            '  border-radius: 16px;',
            '  font: 600 20px/1.2 Arial,sans-serif;',
            '  pointer-events: none;',
            '  backdrop-filter: blur(12px);',
            '  -webkit-backdrop-filter: blur(12px);',
            '}'
        ].join('\n');

        var style = document.createElement('style');
        style.id = cssId;
        style.textContent = css;

        (document.head || document.documentElement)
            .appendChild(style);
    }

    function notifySeek(text) {
        var old = document.querySelector('.lmp-seek-toast');

        if (old) old.remove();

        var toast = document.createElement('div');
        toast.className = 'lmp-seek-toast';
        toast.textContent = text;

        document.body.appendChild(toast);

        window.setTimeout(function () {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 650);
    }

    function getVideo() {
        try {
            if (
                window.Lampa &&
                Lampa.PlayerVideo &&
                typeof Lampa.PlayerVideo.video === 'function'
            ) {
                return Lampa.PlayerVideo.video();
            }
        } catch (e) {
            log('Cannot access PlayerVideo.video()', e);
        }

        return (
            document.querySelector('.player-video__video') ||
            document.querySelector('.player video') ||
            document.querySelector('video')
        );
    }

    function seekBy(seconds) {
        var video = getVideo();

        if (!video) {
            log('Video element not found');
            return;
        }

        var duration = Number(video.duration);
        var current = Number(video.currentTime);

        if (!Number.isFinite(current)) current = 0;

        try {
            if (
                window.Lampa &&
                Lampa.PlayerVideo &&
                typeof Lampa.PlayerVideo.to === 'function' &&
                Number.isFinite(duration) &&
                duration > 0
            ) {
                Lampa.PlayerVideo.to(
                    Math.max(
                        0,
                        Math.min(duration, current + seconds)
                    )
                );
            } else if (
                Number.isFinite(duration) &&
                duration > 0
            ) {
                video.currentTime = Math.max(
                    0,
                    Math.min(duration, current + seconds)
                );
            } else {
                return;
            }

            notifySeek(
                (seconds < 0 ? '−' : '+') +
                Math.abs(seconds) +
                ' сек'
            );
        } catch (e) {
            log('Seek failed', e);
        }
    }

    function togglePlayback() {
        try {
            if (
                window.Lampa &&
                Lampa.PlayerVideo &&
                typeof Lampa.PlayerVideo.playpause === 'function'
            ) {
                Lampa.PlayerVideo.playpause();
                return;
            }

            var video = getVideo();

            if (!video) return;

            if (video.paused) {
                var result = video.play();

                if (result && typeof result.catch === 'function') {
                    result.catch(function (error) {
                        log('Playback rejected', error);
                    });
                }
            } else {
                video.pause();
            }
        } catch (e) {
            log('Play/pause failed', e);
        }
    }

    function seekToStart() {
        try {
            if (
                window.Lampa &&
                Lampa.PlayerVideo &&
                typeof Lampa.PlayerVideo.to === 'function'
            ) {
                Lampa.PlayerVideo.to(0);
                return;
            }

            var video = getVideo();

            if (video) video.currentTime = 0;
        } catch (e) {
            log('Seek to start failed', e);
        }
    }

    function onKeyDown(event) {
        if (
            !playerActive ||
            event.defaultPrevented ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        ) {
            return;
        }

        var target = event.target;

        if (
            target &&
            (
                target.isContentEditable ||
                /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(
                    target.tagName
                )
            )
        ) {
            return;
        }

        // Не перехватываем клавиши в открытых диалогах Lampa.
        var modal = document.querySelector(
            '.modal, .selectbox, .activity__loader, .keyboard'
        );

        if (modal && !modal.classList.contains('hide')) {
            return;
        }

        var handled = true;

        switch (event.key) {
            case 'ArrowLeft':
                seekBy(-10);
                break;

            case 'ArrowRight':
                seekBy(10);
                break;

            case ' ':
            case 'k':
            case 'K':
                togglePlayback();
                break;

            case 'Home':
                seekToStart();
                break;

            default:
                handled = false;
        }

        if (handled) {
            event.preventDefault();
            event.stopPropagation();
        }
    }

    function onPlayerStart(data) {
        playerActive = true;

        addStyles();

        if (keyHandler) {
            document.removeEventListener(
                'keydown',
                keyHandler,
                true
            );
        }

        keyHandler = onKeyDown;

        document.addEventListener(
            'keydown',
            keyHandler,
            true
        );

        log(
            'Player started',
            data && data.title ? data.title : ''
        );
    }

    function onPlayerDestroy() {
        playerActive = false;

        if (keyHandler) {
            document.removeEventListener(
                'keydown',
                keyHandler,
                true
            );

            keyHandler = null;
        }

        var toast = document.querySelector('.lmp-seek-toast');

        if (toast) toast.remove();
    }

    function init() {
        if (started) return;

        if (
            !window.Lampa ||
            !Lampa.Player ||
            !Lampa.Player.listener
        ) {
            log('Lampa Player API not available yet');
            return;
        }

        started = true;

        addStyles();

        Lampa.Player.listener.follow(
            'start',
            onPlayerStart
        );

        Lampa.Player.listener.follow(
            'destroy',
            onPlayerDestroy
        );

        log('Plugin initialized');
    }

    function boot() {
        if (window.appready) {
            init();
            return;
        }

        if (
            window.Lampa &&
            Lampa.Listener &&
            typeof Lampa.Listener.follow === 'function'
        ) {
            Lampa.Listener.follow('app', function (event) {
                if (event && event.type === 'ready') {
                    init();
                }
            });
        } else {
            document.addEventListener(
                'lampa-ready',
                init,
                { once: true }
            );
        }
    }

    boot();
})();
