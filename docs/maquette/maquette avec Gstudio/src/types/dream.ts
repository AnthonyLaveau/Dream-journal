export type DreamType = 'Ordinaire' | 'Lucide' | 'Récurrent' | 'Cauchemar';

export type DreamTone = 'Positive' | 'Neutre' | 'Négative';

export type AppView = 'journal' | 'editor' | 'stats';

export type ThemeMode = 'dark' | 'light';

export interface DreamEntry {
  id: string;
  date: string; // YYYY-MM-DD
  recit: string;
  type: DreamType;
  tonalite: DreamTone;
  clarte: number; // 1 to 5
  personnages: string[];
  tags: string[];
  createdAt: number;
}

export interface DreamFilters {
  query: string;
  types: DreamType[];
  tonalites: DreamTone[];
  clarteMin: number;
  clarteMax: number;
  tag: string | null;
}

export const DREAM_TYPES: DreamType[] = ['Ordinaire', 'Lucide', 'Récurrent', 'Cauchemar'];

export const DREAM_TONES: DreamTone[] = ['Positive', 'Neutre', 'Négative'];

export const DEFAULT_FILTERS: DreamFilters = {
  query: '',
  types: [],
  tonalites: [],
  clarteMin: 1,
  clarteMax: 5,
  tag: null,
};
