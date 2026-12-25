import type { AlbumService } from './album-service.js';
import type { Album } from './types/album.js';
import type { Review } from './types/review.js';

export interface DetailsData {
  readonly album: Album;
  readonly reviews: readonly Review[] | null;
  readonly related: readonly Album[];
}

export async function loadDetails(
  service: AlbumService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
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
