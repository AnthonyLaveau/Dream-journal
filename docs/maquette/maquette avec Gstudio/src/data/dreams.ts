import { DreamEntry, ThemeMode } from '../types/dream';

export const DREAMS_STORAGE_KEY = 'journal.dreams.v1';
export const THEME_STORAGE_KEY = 'journal.theme.v1';

export const INITIAL_DREAMS: DreamEntry[] = [
  {
    id: 'dream-1',
    date: '2026-12-11',
    recit:
      "Je survolais une bibliothèque suspendue au-dessus d'une forêt de cèdres, en sachant exactement que je rêvais.",
    type: 'Lucide',
    tonalite: 'Positive',
    clarte: 4,
    personnages: ['Claire'],
    tags: ['vol', 'forêt'],
    createdAt: 1765440000000,
  },
  {
    id: 'dream-2',
    date: '2026-12-09',
    recit:
      "Le train de nuit s'arrêtait devant mon ancien lycée sans quai, et Thomas me tendait un carnet bleu.",
    type: 'Récurrent',
    tonalite: 'Neutre',
    clarte: 3,
    personnages: ['Thomas'],
    tags: ['train', 'lycée'],
    createdAt: 1765267200000,
  },
  {
    id: 'dream-3',
    date: '2026-12-06',
    recit:
      "Une houle sombre montait dans les escaliers d'un phare fermé tandis que je cherchais la sortie.",
    type: 'Cauchemar',
    tonalite: 'Négative',
    clarte: 5,
    personnages: [],
    tags: ['océan', 'phare'],
    createdAt: 1765008000000,
  },
  {
    id: 'dream-4',
    date: '2026-12-03',
    recit:
      "Nous marchions sur un sentier côtier bordé de pins maritimes avec Camille, sous une lumière d'aube.",
    type: 'Ordinaire',
    tonalite: 'Positive',
    clarte: 2,
    personnages: ['Camille'],
    tags: ['forêt', 'océan'],
    createdAt: 1764748800000,
  },
];

function readStoredValue(key: string): string | null {
  const storage = window.localStorage;
  const saved = storage.getItem(key);
  if (saved !== null) return saved;

  // Les anciennes versions du prototype partageaient les mêmes suffixes de stockage.
  const suffix = key.slice(key.indexOf('.'));
  const previousKeys = Object.keys(storage).filter((candidate) => candidate.endsWith(suffix));
  return previousKeys.length === 1 ? storage.getItem(previousKeys[0]) : null;
}

export function loadDreams(): DreamEntry[] {
  try {
    const raw = readStoredValue(DREAMS_STORAGE_KEY);
    if (!raw) return INITIAL_DREAMS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_DREAMS;
    return parsed;
  } catch {
    return INITIAL_DREAMS;
  }
}

export function saveDreams(dreams: DreamEntry[]): void {
  try {
    window.localStorage.setItem(DREAMS_STORAGE_KEY, JSON.stringify(dreams));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = readStoredValue(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'dark';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function formatFrenchDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const d = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatShortFrenchDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const [year, month, day] = parts;
  const d = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
  }).format(d);
}

export function parseCsvList(raw: string, stripHash = false): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(',')) {
    const cleaned = stripHash
      ? part.trim().replace(/^#+/, '').trim()
      : part.trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cleaned);
    }
  }
  return out;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function sortDreamsDesc(dreams: DreamEntry[]): DreamEntry[] {
  return [...dreams].sort((a, b) => {
    const cmp = b.date.localeCompare(a.date);
    if (cmp !== 0) return cmp;
    return b.createdAt - a.createdAt;
  });
}
