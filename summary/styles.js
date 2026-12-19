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

/* Заголовок с кнопкой "Ещё" */
.yoruser-summary-line--wide .yoruser-summary-line__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 1em;
    margin-bottom: 0.7em;
}
.yoruser-summary-line--wide .yoruser-summary-line__title {
    margin: 0;
}
.yoruser-summary-more-btn {
    background: rgba(74, 158, 255, 0.2);
    color: #4a9eff;
    padding: 0.4em 1em;
    border-radius: 0.4em;
    font-size: 0.9em;
    cursor: pointer;
    transition: background 0.2s;
}
.yoruser-summary-more-btn:hover,
.yoruser-summary-more-btn.focus {
    background: rgba(74, 158, 255, 0.3);
}

/* Сетка карточек */
.yoruser-summary-line--wide .yoruser-summary-line__cards--wide {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 1em;
    padding: 0 1em;
}
.yoruser-summary-wide-card {
    background: rgba(255,255,255,0.05);
    border-radius: 0.5em;
    overflow: hidden;
    transition: transform 0.2s, background 0.2s;
    cursor: pointer;
    display: flex;
    flex-direction: column;
}
.yoruser-summary-wide-card:hover,
.yoruser-summary-wide-card.focus {
    background: rgba(255,255,255,0.1);
    transform: scale(1.02);
}
.yoruser-summary-wide-card__image {
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: #2a2a2a;
    flex-shrink: 0;
}
.yoruser-summary-wide-card__image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
}
.yoruser-summary-wide-card__content {
    padding: 0.8em;
    flex: 1;
    display: flex;
    flex-direction: column;
}
.yoruser-summary-wide-card__header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5em;
    margin-bottom: 0.5em;
}
.yoruser-summary-wide-card__title {
    font-size: 1em;
    font-weight: 600;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
}
.yoruser-summary-wide-card__year {
    font-size: 0.9em;
    opacity: 0.7;
    flex-shrink: 0;
}
.yoruser-summary-wide-card__description {
    font-size: 0.85em;
    line-height: 1.4;
    opacity: 0.8;
    flex: 1;
}
`;
