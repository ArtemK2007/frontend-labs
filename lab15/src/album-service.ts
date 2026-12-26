import type { Album, Genre, NewAlbum } from './types/album.js';
import type { AlbumPatch } from './types/album-patch.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { Review } from './types/review.js';

export interface AlbumService {
  getAlbums(signal?: AbortSignal): Promise<readonly Album[]>;
  getPage(query: CatalogQuery, perPage?: number, signal?: AbortSignal): Promise<Page<Album>>;
  getAlbum(id: string, signal?: AbortSignal): Promise<Album>;
  getAlbumsByGenre(genre: Genre, signal?: AbortSignal): Promise<readonly Album[]>;
  getAlbumsByArtist(artist: string, signal?: AbortSignal): Promise<readonly Album[]>;
  searchAlbums(query: string, signal?: AbortSignal): Promise<readonly Album[]>;
  getReviews(albumId: string, signal?: AbortSignal): Promise<readonly Review[]>;
  createAlbum(item: NewAlbum, signal?: AbortSignal): Promise<Album>;
  updateAlbum(id: string, patch: AlbumPatch, signal?: AbortSignal): Promise<Album>;
  deleteAlbum(id: string, signal?: AbortSignal): Promise<void>;
}
