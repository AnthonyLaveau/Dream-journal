import { formatShortFrenchDate } from '../data/dreams';
import { DreamEntry, DreamFilters } from '../types/dream';
import { DreamTypeIcon, getDreamTypeBadgeClass } from './DreamTypeIcon';

interface JournalViewProps {
  dreams: DreamEntry[];
  totalCount: number;
  filters: DreamFilters;
  hasActiveFilters: boolean;
  onFiltersChange: (next: DreamFilters) => void;
  onResetFilters: () => void;
  onOpenFilterDrawer: () => void;
  onSelectDream: (dream: DreamEntry) => void;
  onEditDream: (dream: DreamEntry) => void;
  onDeleteDream: (dream: DreamEntry) => void;
  onCreateNew: () => void;
}

export function JournalView({
  dreams,
  totalCount,
  filters,
  hasActiveFilters,
  onFiltersChange,
  onResetFilters,
  onOpenFilterDrawer,
  onSelectDream,
  onEditDream,
  onDeleteDream,
  onCreateNew,
}: JournalViewProps) {
  const activeFilterCount =
    filters.types.length +
    filters.tonalites.length +
    (filters.clarteMin > 1 || filters.clarteMax < 5 ? 1 : 0) +
    (filters.tag ? 1 : 0);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <h1 className="font-display text-[28px] md:text-[36px] leading-[34px] md:leading-[42px] tracking-[-0.25px] font-semibold text-light-on-surface dark:text-dark-on-surface text-balance">
            Journal
          </h1>
          <p className="font-mono text-[12px] font-medium tabular-nums text-light-on-surface/80 dark:text-dark-on-surface-variant">
            {dreams.length} rêve{dreams.length > 1 ? 's' : ''} enregistré
            {dreams.length > 1 ? 's' : ''}
            {hasActiveFilters && totalCount !== dreams.length
              ? ` sur ${totalCount}`
              : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onResetFilters}
            disabled={!hasActiveFilters}
            aria-label="Réinitialiser recherche et filtres"
            title="Réinitialiser"
            className={`journal-btn-glass inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/70 dark:border-dark-outline-variant/60 backdrop-blur-md transition-all duration-150 ${
              hasActiveFilters
                ? 'text-light-on-surface dark:text-dark-on-surface active:scale-95 cursor-pointer'
                : 'text-light-on-surface-variant/50 dark:text-dark-on-surface-variant/40 cursor-default'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              restart_alt
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenFilterDrawer}
            aria-haspopup="dialog"
            className="journal-btn-glass inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-light-on-surface dark:text-dark-on-surface border border-white/70 dark:border-dark-outline-variant/60 backdrop-blur-md transition-transform duration-150 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </span>
            <span className="font-label text-[14px] font-bold">Filtres</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#4D60C8] dark:bg-[#B8C3FF] text-white dark:text-[#172357] font-mono text-[11px] font-medium tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <section aria-label="Recherche" className="flex flex-col gap-2.5">
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center gap-2.5 w-full px-4 py-2.5 rounded-[16px] bg-white/60 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm focus-within:border-[#4D60C8]/60 dark:focus-within:border-dark-primary/60 transition-colors"
        >
          <span
            className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={filters.query}
            onChange={(e) =>
              onFiltersChange({ ...filters, query: e.target.value })
            }
            aria-label="Rechercher par récit, personnage ou tag"
            placeholder="Rechercher par récit, personnage, tag…"
            className="w-full bg-transparent border-none p-0 font-body text-[15px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-0"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onFiltersChange({ ...filters, query: '' })}
              aria-label="Effacer la recherche"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </form>

        {/* Active filter summary */}
        {activeFilterCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            {filters.types.map((selectedType) => (
              <button
                key={`type-${selectedType}`}
                type="button"
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    types: filters.types.filter((t) => t !== selectedType),
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/70 dark:bg-[#1F2235]/80 border border-white/80 dark:border-white/15 text-light-on-surface dark:text-dark-on-surface font-bold cursor-pointer"
              >
                {selectedType}
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            ))}
            {filters.tonalites.map((selectedTone) => (
              <button
                key={`tone-${selectedTone}`}
                type="button"
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    tonalites: filters.tonalites.filter((t) => t !== selectedTone),
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/70 dark:bg-[#1F2235]/80 border border-white/80 dark:border-white/15 text-light-on-surface dark:text-dark-on-surface font-bold cursor-pointer"
              >
                {selectedTone}
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            ))}
            {(filters.clarteMin > 1 || filters.clarteMax < 5) && (
              <button
                type="button"
                onClick={() =>
                  onFiltersChange({ ...filters, clarteMin: 1, clarteMax: 5 })
                }
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/70 dark:bg-[#1F2235]/80 border border-white/80 dark:border-white/15 text-light-on-surface dark:text-dark-on-surface font-mono font-medium tabular-nums cursor-pointer"
              >
                Clarté {filters.clarteMin}–{filters.clarteMax}/5
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            )}
            {filters.tag && (
              <button
                type="button"
                onClick={() => onFiltersChange({ ...filters, tag: null })}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/70 dark:bg-[#1F2235]/80 border border-white/80 dark:border-white/15 text-[#3D4EB0] dark:text-dark-primary font-bold cursor-pointer"
              >
                #{filters.tag}
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Dream List */}
      <main aria-label="Liste des rêves">
        {dreams.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center gap-4 p-10 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
            <span
              className="material-symbols-outlined text-[36px] text-light-on-surface-variant dark:text-dark-primary/70"
              aria-hidden="true"
            >
              bedtime_off
            </span>
            <div className="flex flex-col gap-1 max-w-sm">
              <h2 className="font-headline text-[20px] text-light-on-surface dark:text-dark-on-surface">
                {totalCount === 0
                  ? 'Aucun rêve pour le moment'
                  : 'Aucun rêve ne correspond'}
              </h2>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {totalCount === 0
                  ? 'Consignez votre premier rêve au réveil pour commencer votre journal.'
                  : 'Essayez de modifier votre recherche ou de réinitialiser les filtres.'}
              </p>
            </div>
            {totalCount === 0 ? (
              <button
                type="button"
                onClick={onCreateNew}
                className="journal-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-label text-[14px] font-bold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  add_circle
                </span>
                Nouveau rêve
              </button>
            ) : (
              <button
                type="button"
                onClick={onResetFilters}
                className="journal-btn-glass inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/70 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface font-label text-[14px] font-bold cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  restart_alt
                </span>
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4">
            {dreams.map((dream) => (
              <article
                key={dream.id}
                onClick={() => onSelectDream(dream)}
                className="group flex flex-col justify-between gap-3.5 p-4 md:p-5 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 hover:bg-white/72 dark:hover:bg-[#1F2235]/72 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm transition-colors duration-150 cursor-pointer"
              >
                <div className="flex flex-col gap-3">
                  <header className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[12px] font-medium tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                        {formatShortFrenchDate(dream.date)}{' '}
                        <span className="hidden sm:inline">
                          {dream.date.slice(0, 4)}
                        </span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-[12px] font-bold whitespace-nowrap shrink-0 ${getDreamTypeBadgeClass(
                          dream.type
                        )}`}
                      >
                        <DreamTypeIcon type={dream.type} className="w-3.5 h-3.5" />
                        {dream.type}
                      </span>
                    </div>
                    <span className="font-mono text-[12px] font-medium tabular-nums text-light-primary dark:text-dark-primary whitespace-nowrap shrink-0">
                      Clarté {dream.clarte}/5
                    </span>
                  </header>

                  <p className="font-body text-[15px] leading-[22px] text-light-on-surface dark:text-dark-on-surface line-clamp-2">
                    {dream.recit}
                  </p>
                </div>

                <footer className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    {dream.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFiltersChange({
                            ...filters,
                            tag: filters.tag === tag ? null : tag,
                          });
                        }}
                        className={`px-2.5 py-1 rounded-full font-label text-[12px] font-bold transition-colors cursor-pointer ${
                          filters.tag === tag
                            ? 'bg-[#4D60C8] text-white dark:bg-[#B8C3FF] dark:text-[#172357]'
                            : 'bg-light-surface-container/85 dark:bg-dark-surface-container/85 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-[#3D4EB0] dark:hover:text-dark-primary'
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditDream(dream);
                      }}
                      aria-label="Modifier le rêve"
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDream(dream);
                      }}
                      aria-label="Supprimer le rêve"
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </footer>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
