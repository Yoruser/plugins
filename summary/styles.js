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

/* Блок рекомендаций — фон из постера без затемнения */
.yoruser-summary-line--rec {
    border-radius: 0.8em;
    overflow: hidden;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    padding: 1em 0;
    margin: 0 auto 1.6em;
    max-width: 1000px;
    width: 100%;
    transition: background-image 0.4s ease;
    position: relative;
}
.yoruser-rec-nav {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.8em;
    padding: 0 1em 1em;
}
.yoruser-rec-nav__btn {
    width: 40px;
    height: 40px;
    background: rgba(74, 158, 255, 0.25);
    color: #4a9eff;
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
    text-shadow: 0 1px 3px rgba(0,0,0,0.8);
}

/* Слайдер с боковыми зонами навигации */
.yoruser-rec-slider {
    display: flex;
    gap: 1.5em;
    padding: 0 1em;
    align-items: flex-start;
    position: relative;
}

/* Кликабельные зоны по бокам */
.yoruser-rec-slider::before,
.yoruser-rec-slider::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    width: 60px;
    cursor: pointer;
    z-index: 10;
}
.yoruser-rec-slider::before {
    left: 0;
}
.yoruser-rec-slider::after {
    right: 0;
}

/* Вертикальный постер 2:3, уменьшен на 50px */
.yoruser-rec-slider__poster {
    width: 250px;
    flex-shrink: 0;
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: 0.5em;
    background: #1c1c22;
    cursor: pointer;
    transition: transform 0.2s;
    box-shadow: 0 8px 24px rgba(0,0,0,0.5);
    position: relative;
    z-index: 5;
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

/* Инфо-блок с полупрозрачной подложкой для читаемости */
.yoruser-rec-slider__info {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 0.5em 1em;
    cursor: pointer;
    border-radius: 0.5em;
    background: rgba(0,0,0,0.4);
    transition: background 0.2s;
    position: relative;
    z-index: 5;
}
.yoruser-rec-slider__info:hover,
.yoruser-rec-slider__info.focus {
    background: rgba(0,0,0,0.5);
}
.yoruser-rec-slider__title {
    font-size: 1.7em;
    font-weight: 700;
    margin-bottom: 0.4em;
    line-height: 1.25;
    color: #fff;
    text-shadow: 0 2px 4px rgba(0,0,0,0.8);
}
.yoruser-rec-slider__year {
    font-size: 1em;
    opacity: 0.85;
    margin-bottom: 1em;
    color: #e0e0e0;
    text-shadow: 0 1px 3px rgba(0,0,0,0.8);
}
.yoruser-rec-slider__description {
    font-size: 1.05em;
    line-height: 1.55;
    opacity: 0.95;
    color: #f0f0f4;
    text-shadow: 0 1px 3px rgba(0,0,0,0.7);
    margin-bottom: 1em;
}
.yoruser-rec-slider__genres {
    font-size: 0.95em;
    opacity: 0.8;
    font-style: italic;
    color: #d0d0d8;
    text-shadow: 0 1px 3px rgba(0,0,0,0.8);
}
`;
