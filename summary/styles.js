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

/* Горизонтальные карточки для блока рекомендаций */
.yoruser-summary-line--wide .yoruser-summary-line__cards--wide {
    display: flex;
    flex-direction: column;
    gap: 1em;
    padding: 0 1em;
}
.yoruser-summary-wide-card {
    display: flex;
    background: rgba(255,255,255,0.05);
    border-radius: 0.5em;
    overflow: hidden;
    transition: transform 0.2s, background 0.2s;
    cursor: pointer;
}
.yoruser-summary-wide-card:hover,
.yoruser-summary-wide-card.focus {
    background: rgba(255,255,255,0.1);
    transform: scale(1.02);
}
.yoruser-summary-wide-card__image {
    width: 280px;
    min-height: 158px;
    flex-shrink: 0;
    overflow: hidden;
}
.yoruser-summary-wide-card__image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.yoruser-summary-wide-card__content {
    padding: 1em;
    flex: 1;
    display: flex;
    flex-direction: column;
}
.yoruser-summary-wide-card__title {
    font-size: 1.2em;
    font-weight: 600;
    margin-bottom: 0.3em;
    line-height: 1.3;
}
.yoruser-summary-wide-card__year {
    font-size: 0.9em;
    opacity: 0.7;
    margin-bottom: 0.5em;
}
.yoruser-summary-wide-card__description {
    font-size: 0.9em;
    line-height: 1.5;
    opacity: 0.8;
    flex: 1;
}
`;
