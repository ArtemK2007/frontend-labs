export function createLatestRequest() {
    let current = null;
    return () => {
        current?.abort();
        current = new AbortController();
        return current.signal;
    };
}
export function withTimeout(signal, ms) {
    return AbortSignal.any([signal, AbortSignal.timeout(ms)]);
}
//# sourceMappingURL=latest-request.js.map