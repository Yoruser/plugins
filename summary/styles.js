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

/* Блок рекомендаций */
.yoruser-summary-line--rec {
    position: relative;
    border-radius: 0.8em;
    overflow: hidden;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    padding: 1.5em 0;
    margin: 0 1em 1.6em;
    transition: background-image 0.4s ease;
}
.yoruser-summary-line--rec::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: inherit;
    filter: blur(20px) brightness(1.3);
    z-index: 0;
}
.yoruser-summary-line--rec::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(to right, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 40%, rgba(255,255,255,0.3) 100%);
    z-index: 1;
}

/* Заголовок и счётчик в правом нижнем углу */
.yoruser-rec-footer {
    position: absolute;
    bottom: 15px;
    right: 20px;
    display: flex;
    align-items: baseline;
    gap: 1em;
    z-index: 10;
}
.yoruser-rec-footer__title {
    font-size: 1.5em;
    font-weight: 600;
    color: #1a1a1a;
}
.yoruser-rec-footer__counter {
    font-size: 1.3em;
    color: #666;
}

/* Слайдер */
.yoruser-rec-slider {
    display: flex;
    align-items: center;
    position: relative;
    z-index: 5;
}

/* Боковые зоны навигации — фиксированная высота, без фона */
.yoruser-rec-slider__nav {
    width: 80px;
    height: 80px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: opacity 0.2s;
    background: transparent;
}
.yoruser-rec-slider__nav:hover,
.yoruser-rec-slider__nav.focus {
    background: transparent;
    opacity: 0.8;
}
.yoruser-rec-slider__nav-arrow {
    font-size: 2em;
    color: #4a9eff;
    opacity: 0.7;
    transition: opacity 0.2s;
}
.yoruser-rec-slider__nav:hover .yoruser-rec-slider__nav-arrow,
.yoruser-rec-slider__nav.focus .yoruser-rec-slider__nav-arrow {
    opacity: 1;
}

/* Контент слайдера (постер + инфо) */
.yoruser-rec-slider__content {
    flex: 1;
    display: flex;
    gap: 1.5em;
    align-items: flex-start;
    padding: 0 1em;
}

/* Вертикальный постер 2:3 */
.yoruser-rec-slider__poster {
    width: 250px;
    flex-shrink: 0;
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: 0.5em;
    background: #1c1c22;
    cursor: pointer;
    transition: transform 0.2s;
    box-shadow: 0 8px 24px rgba(0,0,0,0.3);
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

/* Инфо-блок */
.yoruser-rec-slider__info {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 0.5em 0;
    cursor: pointer;
}
.yoruser-rec-slider__title {
    font-size: 2.5em;
    font-weight: 700;
    margin-bottom: 0.5em;
    line-height: 1.25;
    color: #1a1a1a;
}
.yoruser-rec-slider__year {
    font-size: 1.5em;
    color: #666;
    margin-bottom: 1em;
}
.yoruser-rec-slider__description {
    font-size: 1.4em;
    line-height: 1.55;
    color: #333;
    margin-bottom: 1em;
}
.yoruser-rec-slider__genres {
    font-size: 1.3em;
    color: #555;
    font-style: italic;
}
`;
