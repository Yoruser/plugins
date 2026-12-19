window.YoruserSummaryStyles = `
.yoruser-summary-page { padding: 1em 0 2em; max-height: calc(100vh - 120px); overflow-y: auto; }
.yoruser-summary-line { margin-bottom: 1.6em; }
.yoruser-summary-line__title { font-size: 1.4em; font-weight: 600; margin: 0 1.3em .7em; }
.yoruser-summary-line__cards { display: flex; flex-wrap: wrap; gap: .6em; padding: 0 1em; }
.yoruser-summary-empty { padding: 3em; text-align: center; opacity: .6; }

/* Блок рекомендаций — 1400px, по левому краю */
.yoruser-summary-line--rec {
    position: relative;
    width: 1400px;
    max-width: 100%;
    margin: 0 0 1.6em 1em;
    border-radius: 0.8em;
    overflow: hidden;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    padding: 1.5em 0;
    transition: background-image 0.4s ease;
}
.yoruser-summary-line--rec::before {
    content: ''; position: absolute; inset: 0;
    background: inherit; filter: blur(20px) brightness(1.3); z-index: 0;
}
.yoruser-summary-line--rec::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(to right, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 40%, rgba(255,255,255,0.3) 100%);
    z-index: 1;
}
.yoruser-summary-line--rec.focus { outline: 2px solid #4a9eff; }

/* Футер: < Рекомендации 7 / 12 > в правом нижнем углу */
.yoruser-rec-footer {
    position: absolute;
    bottom: 15px;
    right: 20px;
    display: flex;
    align-items: center;
    gap: 0.8em;
    z-index: 10;
}
.yoruser-rec-footer__title {
    font-size: 1.5em;
    font-weight: 600;
    color: #000;
    line-height: 1.2;
}
.yoruser-rec-footer__counter {
    font-size: 1.5em;
    font-weight: 600;
    color: #000;
    line-height: 1.2;
}

/* Кнопки вокруг футера (только мышь, без class selector) */
.yoruser-rec-btn {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: rgba(0,0,0,0.35);
    color: #fff;
    font-size: 1.4em;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s, transform 0.2s;
    user-select: none;
    flex-shrink: 0;
}
.yoruser-rec-btn:hover {
    background: rgba(0,0,0,0.6);
    transform: scale(1.08);
}

/* Слайдер */
.yoruser-rec-slider { position: relative; z-index: 5; }
.yoruser-rec-slider__content {
    display: flex;
    gap: 2em;
    align-items: flex-start;
    padding: 0 120px;
}
.yoruser-rec-slider__poster {
    width: 300px;
    flex-shrink: 0;
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: 0.5em;
    background: #1c1c22;
    cursor: pointer;
    transition: transform 0.2s;
    box-shadow: 0 8px 24px rgba(0,0,0,0.3);
}
.yoruser-rec-slider__poster:hover { transform: scale(1.02); }
.yoruser-rec-slider__poster-img { width: 100%; height: 100%; object-fit: cover; display: block; }
.yoruser-rec-slider__info { flex: 1; display: flex; flex-direction: column; padding: 0.5em 0; cursor: pointer; }
.yoruser-rec-slider__title { font-size: 2.6em; font-weight: 700; margin-bottom: 0.5em; line-height: 1.25; color: #1a1a1a; }
.yoruser-rec-slider__year { font-size: 1.6em; color: #000; margin-bottom: 1em; }
.yoruser-rec-slider__description { font-size: 1.5em; line-height: 1.55; color: #222; margin-bottom: 1em; }
.yoruser-rec-slider__genres { font-size: 1.4em; color: #333; font-style: italic; }
`;
