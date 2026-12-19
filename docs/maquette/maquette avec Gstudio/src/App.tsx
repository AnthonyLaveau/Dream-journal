import { useEffect, useMemo, useState } from 'react';
import { DreamDetailModal } from './components/DreamDetailModal';
import { DreamEditorView } from './components/DreamEditorView';
import { FilterDrawer } from './components/FilterDrawer';
import { JournalView } from './components/JournalView';
import { SkyCanvas } from './components/SkyCanvas';
import { StatsView } from './components/StatsView';
import {
  loadDreams,
  loadTheme,
  saveDreams,
  saveTheme,
  sortDreamsDesc,
} from './data/dreams';
import {
  AppView,
  DEFAULT_FILTERS,
  DreamEntry,
  DreamFilters,
  ThemeMode,
} from './types/dream';

interface ToastState {
  message: string;
  undoDream?: DreamEntry;
}

const NAV_ITEMS: { view: AppView; label: string; icon: string }[] = [
  { view: 'editor', label: 'Nouveau rêve', icon: 'add_circle' },
  { view: 'journal', label: 'Journal', icon: 'book_2' },
  { view: 'stats', label: 'Statistiques', icon: 'bar_chart' },
];

export default function App() {
  const [dreams, setDreams] = useState<DreamEntry[]>(() =>
    sortDreamsDesc(loadDreams())
  );
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeView, setActiveView] = useState<AppView>('journal');
  const [filters, setFilters] = useState<DreamFilters>(DEFAULT_FILTERS);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [editingDream, setEditingDream] = useState<DreamEntry | null>(null);
  const [selectedDream, setSelectedDream] = useState<DreamEntry | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveDreams(dreams);
  }, [dreams]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredDreams = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return dreams.filter((d) => {
      const matchQuery =
        !q ||
        d.recit.toLowerCase().includes(q) ||
        d.personnages.some((p) => p.toLowerCase().includes(q)) ||
        d.tags.some((t) => t.toLowerCase().includes(q));
      const matchType =
        filters.types.length === 0 || filters.types.includes(d.type);
      const matchTone =
        filters.tonalites.length === 0 || filters.tonalites.includes(d.tonalite);
      const matchClarity =
        d.clarte >= filters.clarteMin && d.clarte <= filters.clarteMax;
      const matchTag =
        !filters.tag ||
        d.tags.some((t) => t.toLowerCase() === filters.tag!.toLowerCase());
      return matchQuery && matchType && matchTone && matchClarity && matchTag;
    });
  }, [dreams, filters]);

  const hasActiveFilters =
    Boolean(filters.query.trim()) ||
    filters.types.length > 0 ||
    filters.tonalites.length > 0 ||
    filters.clarteMin > 1 ||
    filters.clarteMax < 5 ||
    Boolean(filters.tag);

  function handleNavigate(view: AppView) {
    if (view === 'editor' && activeView !== 'editor') {
      setEditingDream(null);
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSaveDream(
    payload: Omit<DreamEntry, 'id' | 'createdAt'>,
    existingId?: string
  ) {
    if (existingId) {
      setDreams((prev) =>
        sortDreamsDesc(
          prev.map((d) =>
            d.id === existingId ? { ...d, ...payload } : d
          )
        )
      );
      setToast({ message: 'Rêve mis à jour.' });
    } else {
      const newDream: DreamEntry = {
        ...payload,
        id: `dream-${Date.now()}`,
        createdAt: Date.now(),
      };
      setDreams((prev) => sortDreamsDesc([newDream, ...prev]));
      setToast({ message: 'Rêve enregistré dans votre journal.' });
    }
    setEditingDream(null);
    setActiveView('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleEditDream(dream: DreamEntry) {
    setEditingDream(dream);
    setActiveView('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleDeleteDream(dream: DreamEntry) {
    setDreams((prev) => prev.filter((d) => d.id !== dream.id));
    if (editingDream?.id === dream.id) {
      setEditingDream(null);
      setActiveView('journal');
    }
    setToast({ message: 'Rêve supprimé.', undoDream: dream });
  }

  function handleUndoDelete(dream: DreamEntry) {
    setDreams((prev) => sortDreamsDesc([dream, ...prev]));
    setToast({ message: 'Rêve restauré.' });
  }

  function handleTagSelectFromStats(tag: string) {
    setFilters({ ...DEFAULT_FILTERS, tag });
    setActiveView('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden bg-gradient-to-b from-[#BFCBF7] via-[#D8D3F5] to-[#F1E6F8] dark:from-[#090B14] dark:via-[#111424] dark:to-[#161722] text-light-on-surface dark:text-dark-on-surface">
      <SkyCanvas theme={theme} />

      {/* Desktop Header Bar */}
      <header className="relative z-20 hidden md:block border-b border-white/60 dark:border-white/10 bg-white/45 dark:bg-[#0F121F]/55 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavigate('journal')}
            className="font-display text-[22px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dream Journal
          </button>

          <nav aria-label="Navigation principale" className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNavigate(item.view)}
                  className={`inline-flex items-center gap-2 py-1 text-[14px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    style={
                      active
                        ? { fontVariationSettings: "'FILL' 1" }
                        : undefined
                    }
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={
              theme === 'dark'
                ? 'Passer au thème clair'
                : 'Passer au thème sombre'
            }
            className="journal-btn-glass inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/75 dark:border-white/15 text-[13px] font-bold text-light-on-surface dark:text-dark-on-surface transition-transform duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
            {theme === 'dark' ? 'Clair' : 'Sombre'}
          </button>
        </div>
      </header>

      {/* Mobile Compact Brand & Theme Row */}
      <div className="relative z-20 flex md:hidden items-center justify-between px-4 pt-4 pb-1">
        <button
          type="button"
          onClick={() => handleNavigate('journal')}
          className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0 cursor-pointer"
        >
          Dream Journal
        </button>
        <button
          type="button"
          onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          aria-label={
            theme === 'dark'
              ? 'Passer au thème clair'
              : 'Passer au thème sombre'
          }
          className="journal-btn-glass inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/75 dark:border-white/15 text-light-on-surface dark:text-dark-on-surface transition-transform duration-150 active:scale-95 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-3 md:pt-8 pb-28 md:pb-14">
        {activeView === 'journal' && (
          <JournalView
            dreams={filteredDreams}
            totalCount={dreams.length}
            filters={filters}
            hasActiveFilters={hasActiveFilters}
            onFiltersChange={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onOpenFilterDrawer={() => setFilterDrawerOpen(true)}
            onSelectDream={setSelectedDream}
            onEditDream={handleEditDream}
            onDeleteDream={handleDeleteDream}
            onCreateNew={() => handleNavigate('editor')}
          />
        )}

        {activeView === 'editor' && (
          <DreamEditorView
            editingDream={editingDream}
            onSave={handleSaveDream}
            onDelete={handleDeleteDream}
            onCancel={() => {
              setEditingDream(null);
              setActiveView('journal');
            }}
          />
        )}

        {activeView === 'stats' && (
          <StatsView
            dreams={dreams}
            theme={theme}
            onTagSelect={handleTagSelectFromStats}
          />
        )}
      </div>

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Navigation principale"
        className="fixed md:hidden bottom-0 left-0 right-0 z-30 bg-white/75 dark:bg-dark-surface-container-low/80 backdrop-blur-md border-t border-white/80 dark:border-white/15 px-4 py-2"
      >
        <div className="grid grid-cols-3 items-center gap-1 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNavigate(item.view)}
                className={`flex flex-col items-center gap-1 py-1.5 rounded-[14px] transition-colors cursor-pointer ${
                  active
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={
                    active
                      ? { fontVariationSettings: "'FILL' 1" }
                      : undefined
                  }
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-[12px] font-bold leading-4 whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Filter Drawer */}
      <FilterDrawer
        open={filterDrawerOpen}
        filters={filters}
        matchCount={filteredDreams.length}
        onClose={() => setFilterDrawerOpen(false)}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {/* Dream Detail Reader Modal */}
      <DreamDetailModal
        dream={selectedDream}
        onClose={() => setSelectedDream(null)}
        onEdit={handleEditDream}
        onDelete={handleDeleteDream}
        onTagClick={(tag) =>
          setFilters({ ...filters, tag: filters.tag === tag ? null : tag })
        }
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#1B1D2C]/95 dark:bg-[#E4E1E7]/95 text-white dark:text-[#172357] shadow-xl backdrop-blur-md text-[13px] font-bold whitespace-nowrap"
        >
          <span>{toast.message}</span>
          {toast.undoDream && (
            <button
              type="button"
              onClick={() => handleUndoDelete(toast.undoDream!)}
              className="underline text-[#F1BF5F] dark:text-[#3D4EB0] cursor-pointer"
            >
              Annuler
            </button>
          )}
        </div>
      )}
    </div>
  );
}
