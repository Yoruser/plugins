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

/* Блок рекомендаций — фон из постера */
.yoruser-summary-line--rec {
    border-radius: 0.8em;
    overflow: hidden;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    padding: 1.2em 0 1.4em;
    margin: 0 1em 1.6em;
    transition: background-image 0.4s ease;
}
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
    gap: 0.8em;
}
.yoruser-rec-nav__btn {
    width: 40px;
    height: 40px;
    background: rgba(74, 158, 255, 0.25);
    color: #cfe4ff;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1em;
    cursor: pointer;
    transition: background 0.2s;
}
.yoruser-rec-nav__btn:hover,
.yoruser-rec-nav__btn.focus {
    background: rgba(74, 158, 255, 0.5);
}
.yoruser-rec-nav__counter {
    font-size: 0.95em;
    opacity: 0.9;
    min-width: 70px;
    text-align: center;
    color: #fff;
}

/* Слайдер */
.yoruser-rec-slider {
    display: flex;
    gap: 1.5em;
    padding: 0 1em;
    align-items: flex-start;
}
/* Вертикальный постер 2:3 */
.yoruser-rec-slider__poster {
    width: 300px;
    flex-shrink: 0;
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: 0.5em;
    background: #1c1c22;
    cursor: pointer;
    transition: transform 0.2s;
    box-shadow: 0 8px 24px rgba(0,0,0,0.5);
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
    padding: 0.3em 0.5em;
    cursor: pointer;
    border-radius: 0.5em;
    transition: background 0.2s;
}
.yoruser-rec-slider__info:hover,
.yoruser-rec-slider__info.focus {
    background: rgba(255,255,255,0.06);
}
.yoruser-rec-slider__title {
    font-size: 1.7em;
    font-weight: 700;
    margin-bottom: 0.4em;
    line-height: 1.25;
    color: #fff;
}
.yoruser-rec-slider__genres {
    font-size: 1em;
    opacity: 0.8;
    margin-bottom: 0.3em;
    font-style: italic;
    color: #d8d8e0;
}
.yoruser-rec-slider__year {
    font-size: 1em;
    opacity: 0.7;
    margin-bottom: 1em;
    color: #d8d8e0;
}
.yoruser-rec-slider__description {
    font-size: 1.05em;
    line-height: 1.55;
    opacity: 0.92;
    color: #f0f0f4;
}
`;
