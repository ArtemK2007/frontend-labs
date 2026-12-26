export function paginate(items, page, perPage) {
    const safePerPage = Math.max(1, Math.trunc(perPage));
    const total = items.length;
    if (total === 0) {
        return {
            data: [],
            page: 1,
            pages: 0,
            total: 0,
        };
    }
    const pages = Math.ceil(total / safePerPage);
    const rawPage = Number.isFinite(page) ? Math.trunc(page) : 1;
    const clampedPage = Math.min(Math.max(1, rawPage), pages);
    const start = (clampedPage - 1) * safePerPage;
    return {
        data: items.slice(start, start + safePerPage),
        page: clampedPage,
        pages,
        total,
    };
}
//# sourceMappingURL=paginate.js.map