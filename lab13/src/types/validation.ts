import type { Album } from './album.js';

export interface ValidationContext {
  items: readonly Album[];
  currentId: string | null;
  today: string;
  currentYear: number;
  releaseYear?: string;
}

export type Validator = (value: string, context: ValidationContext) => string;
