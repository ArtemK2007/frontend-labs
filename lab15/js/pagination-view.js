import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
function createPageLink(label, query, targetPage) {
    const link = document.createElement('a');
    link.className = 'pagination__link';
    link.href = `./index.html${writeCatalogQuery({ ...query, page: targetPage })}`;
    link.textContent = label;
    return link;
}
function createDisabledItem(label) {
    const span = document.createElement('span');
    span.className = 'pagination__disabled';
    span.setAttribute('aria-disabled', 'true');
    span.textContent = label;
    return span;
}
function createCurrentItem(page) {
    const span = document.createElement('span');
    span.className = 'pagination__current';
    span.setAttribute('aria-current', 'page');
    span.textContent = String(page);
    return span;
}
export function renderPagination(nav, page, pages, query) {
    if (pages <= 1) {
        nav.hidden = true;
        nav.replaceChildren();
        return;
    }
    const list = document.createElement('ul');
    list.className = 'pagination__list';
    const prevItem = document.createElement('li');
    prevItem.className = 'pagination__item';
    prevItem.append(page > 1
        ? createPageLink('Попередня', query, page - 1)
        : createDisabledItem('Попередня'));
    list.append(prevItem);
    for (let i = 1; i <= pages; i += 1) {
        const item = document.createElement('li');
        item.className = 'pagination__item';
        item.append(i === page ? createCurrentItem(i) : createPageLink(String(i), query, i));
        list.append(item);
    }
    const nextItem = document.createElement('li');
    nextItem.className = 'pagination__item';
    nextItem.append(page < pages
        ? createPageLink('Наступна', query, page + 1)
        : createDisabledItem('Наступна'));
    list.append(nextItem);
    nav.replaceChildren(list);
    nav.hidden = false;
}
export function readLinkTarget(event) {
    if (event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey) {
        return null;
    }
    if (!(event.target instanceof Element)) {
        return null;
    }
    const link = event.target.closest('a');
    if (!(link instanceof HTMLAnchorElement)) {
        return null;
    }
    const url = new URL(link.href, window.location.href);
    return readCatalogQuery(url.searchParams);
}
//# sourceMappingURL=pagination-view.js.map