import type { Album, Genre } from './types/album.js';
import type { Review } from './types/review.js';

export interface AlbumService {
  getAlbums(signal?: AbortSignal): Promise<readonly Album[]>;
  getAlbum(id: string, signal?: AbortSignal): Promise<Album>;
  getAlbumsByGenre(genre: Genre, signal?: AbortSignal): Promise<readonly Album[]>;
  getAlbumsByArtist(artist: string, signal?: AbortSignal): Promise<readonly Album[]>;
  searchAlbums(query: string, signal?: AbortSignal): Promise<readonly Album[]>;
  getReviews(albumId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
