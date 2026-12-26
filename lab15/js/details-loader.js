export async function loadDetails(service, id, signal) {
    const [albumResult, reviewsResult] = await Promise.allSettled([
        service.getAlbum(id, signal),
        service.getReviews(id, signal),
    ]);
    if (albumResult.status === 'rejected') {
        throw albumResult.reason;
    }
    const album = albumResult.value;
    const sameArtist = await service.getAlbumsByArtist(album.artist, signal);
    return {
        album,
        reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
        related: sameArtist.filter((other) => other.id !== album.id).slice(0, 3),
    };
}
//# sourceMappingURL=details-loader.js.map