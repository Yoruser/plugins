window.YoruserSummaryStyles = `
.yoruser-summary-page {
    padding: 1em 0 2em;
    max-height: calc(100vh - 120px);
    overflow-y: auto;
}
.yoruser-summary-line { margin-bottom: 1.6em; }
.yoruser-summary-line__title {
    font-size: 1.4em;
    font-weight: 600;
    margin: 0 1.3em .7em;
}
.yoruser-summary-line__cards {
    display: flex;
    flex-wrap: wrap;
    gap: .6em;
    padding: 0 1em;
}
.yoruser-summary-empty { padding: 3em; text-align: center; opacity: .6; }

/* Блок рекомендаций — слайдер */
.yoruser-summary-line--rec .yoruser-summary-line__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 1em;
    margin-bottom: 1em;
}
.yoruser-summary-line--rec .yoruser-summary-line__title {
    margin: 0;
}
.yoruser-rec-nav {
    display: flex;
    align-items: center;
    gap: 1em;
}
.yoruser-rec-nav__btn {
    width: 40px;
    height: 40px;
    background: rgba(74, 158, 255, 0.2);
    color: #4a9eff;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2em;
    cursor: pointer;
    transition: background 0.2s;
}
.yoruser-rec-nav__btn:hover,
.yoruser-rec-nav__btn.focus {
    background: rgba(74, 158, 255, 0.4);
}
.yoruser-rec-nav__counter {
    font-size: 0.9em;
    opacity: 0.7;
    min-width: 60px;
    text-align: center;
}

/* Слайдер */
.yoruser-rec-slider {
    display: flex;
    gap: 1.5em;
    padding: 0 1em;
    align-items: stretch;
}
.yoruser-rec-slider__poster {
    width: 560px;
    flex-shrink: 0;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: 0.5em;
    background: #2a2a2a;
    cursor: pointer;
    transition: transform 0.2s;
}
.yoruser-rec-slider__poster:hover,
.yoruser-rec-slider__poster.focus {
    transform: scale(1.02);
    outline: 2px solid #4a9eff;
}
.yoruser-rec-slider__poster-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}
.yoruser-rec-slider__info {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 0.5em 0;
    cursor: pointer;
    min-height: 315px;
}
.yoruser-rec-slider__info:hover,
.yoruser-rec-slider__info.focus {
    background: rgba(255,255,255,0.03);
    border-radius: 0.5em;
    padding: 0.5em 1em;
}
.yoruser-rec-slider__title {
    font-size: 1.6em;
    font-weight: 600;
    margin-bottom: 0.5em;
    line-height: 1.3;
}
.yoruser-rec-slider__genres {
    font-size: 1em;
    opacity: 0.7;
    margin-bottom: 0.3em;
    font-style: italic;
}
.yoruser-rec-slider__year {
    font-size: 1em;
    opacity: 0.6;
    margin-bottom: 1em;
}
.yoruser-rec-slider__description {
    font-size: 1em;
    line-height: 1.5;
    opacity: 0.85;
    flex: 1;
}

/* Обычные блоки */
`;
