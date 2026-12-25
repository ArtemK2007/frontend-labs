export interface Review {
  readonly id: string;
  readonly albumId: string;
  readonly author: string;
  readonly rating: number;
  readonly date: string;
  readonly text: string;
}
