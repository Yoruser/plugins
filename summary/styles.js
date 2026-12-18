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

/* Горизонтальные карточки для блока рекомендаций (вертикальная раскладка) */
.yoruser-summary-line--wide .yoruser-summary-line__cards--wide {
    display: flex;
    flex-wrap: wrap;
    gap: 1em;
    padding: 0 1em;
}
.yoruser-summary-wide-card {
    width: calc(33.333% - 0.67em);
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
    width: 100%;
    height: 180px;
    overflow: hidden;
}
.yoruser-summary-wide-card__image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.yoruser-summary-wide-card__content {
    padding: 0.8em;
}
.yoruser-summary-wide-card__title {
    font-size: 1em;
    font-weight: 600;
    margin-bottom: 0.3em;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.yoruser-summary-wide-card__year {
    font-size: 0.85em;
    opacity: 0.7;
    margin-bottom: 0.5em;
}
.yoruser-summary-wide-card__description {
    font-size: 0.85em;
    line-height: 1.4;
    opacity: 0.8;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

/* Кнопка "Ещё" */
.yoruser-summary-more {
    width: calc(33.333% - 0.67em);
    height: 280px;
    background: rgba(255,255,255,0.08);
    border-radius: 0.5em;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s, transform 0.2s;
}
.yoruser-summary-more:hover,
.yoruser-summary-more.focus {
    background: rgba(255,255,255,0.15);
    transform: scale(1.02);
}
.yoruser-summary-more__icon {
    font-size: 3em;
    font-weight: 300;
    margin-bottom: 0.5em;
}
.yoruser-summary-more__text {
    font-size: 1.1em;
    opacity: 0.8;
}
`;
