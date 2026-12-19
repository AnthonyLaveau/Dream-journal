import { useEffect } from 'react';
import {
  DREAM_TONES,
  DREAM_TYPES,
  DreamFilters,
  DreamTone,
  DreamType,
} from '../types/dream';

interface FilterDrawerProps {
  open: boolean;
  filters: DreamFilters;
  matchCount: number;
  onClose: () => void;
  onChange: (next: DreamFilters) => void;
  onReset: () => void;
}

export function FilterDrawer({
  open,
  filters,
  matchCount,
  onClose,
  onChange,
  onReset,
}: FilterDrawerProps) {
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const leftPct = ((filters.clarteMin - 1) / 4) * 100;
  const rightPct = ((5 - filters.clarteMax) / 4) * 100;

  function toggleType(val: DreamType) {
    const exists = filters.types.includes(val);
    onChange({
      ...filters,
      types: exists
        ? filters.types.filter((t) => t !== val)
        : [...filters.types, val],
    });
  }

  function toggleTone(val: DreamTone) {
    const exists = filters.tonalites.includes(val);
    onChange({
      ...filters,
      tonalites: exists
        ? filters.tonalites.filter((t) => t !== val)
        : [...filters.tonalites, val],
    });
  }

  function handleMinChange(nextMin: number) {
    const clampedMin = Math.min(nextMin, 5);
    const nextMax = Math.max(clampedMin, filters.clarteMax);
    onChange({ ...filters, clarteMin: clampedMin, clarteMax: nextMax });
  }

  function handleMaxChange(nextMax: number) {
    const clampedMax = Math.max(nextMax, 1);
    const nextMin = Math.min(filters.clarteMin, clampedMax);
    onChange({ ...filters, clarteMin: nextMin, clarteMax: clampedMax });
  }

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#172357]/30 dark:bg-black/55 backdrop-blur-[2px] transition-opacity duration-200"
      />

      {/* Right-Side Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Filtres des rêves"
        className="fixed inset-y-0 right-0 z-10 w-80 max-w-[86vw] flex flex-col justify-between bg-[#FAF8FE]/96 dark:bg-[#151726]/95 backdrop-blur-xl border-l border-white dark:border-white/15 shadow-2xl p-6"
      >
        <div className="flex flex-col gap-6 overflow-y-auto">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-[20px] leading-[26px] font-medium text-light-on-surface dark:text-dark-on-surface">
                Filtres
              </h2>
              <p className="font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                {matchCount} résultat{matchCount > 1 ? 's' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer les filtres"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          {/* Type de rêve */}
          <fieldset className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <legend className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Type de rêve
              </legend>
              {filters.types.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChange({ ...filters, types: [] })}
                  className="text-[12px] font-bold text-[#3D4EB0] dark:text-dark-primary hover:underline cursor-pointer"
                >
                  Effacer
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {DREAM_TYPES.map((type) => {
                const active = filters.types.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleType(type)}
                    className={`px-3.5 py-2 rounded-full border text-[12px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#4D60C8] border-[#4D60C8] text-white dark:bg-[#B8C3FF] dark:border-[#B8C3FF] dark:text-[#172357]'
                        : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-[#4D60C8]/50 dark:hover:border-[#B8C3FF]/50'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Tonalité */}
          <fieldset className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <legend className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Tonalité
              </legend>
              {filters.tonalites.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChange({ ...filters, tonalites: [] })}
                  className="text-[12px] font-bold text-[#3D4EB0] dark:text-dark-primary hover:underline cursor-pointer"
                >
                  Effacer
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {DREAM_TONES.map((tone) => {
                const active = filters.tonalites.includes(tone);
                return (
                  <button
                    key={tone}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTone(tone)}
                    className={`px-3.5 py-2 rounded-full border text-[12px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#4D60C8] border-[#4D60C8] text-white dark:bg-[#B8C3FF] dark:border-[#B8C3FF] dark:text-[#172357]'
                        : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-[#4D60C8]/50 dark:hover:border-[#B8C3FF]/50'
                    }`}
                  >
                    {tone}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Clarté Dual-Thumb Range Slider */}
          <fieldset className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <legend className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Clarté
              </legend>
              <span className="font-mono text-[12px] font-medium tabular-nums text-[#3D4EB0] dark:text-dark-primary">
                {filters.clarteMin}/5 – {filters.clarteMax}/5
              </span>
            </div>

            <div className="relative h-7 flex items-center">
              <div className="w-full h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high relative overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#4D60C8] to-[#E5A93B] dark:from-[#B8C3FF] dark:to-[#F1BF5F]"
                  style={{ left: `${leftPct}%`, right: `${rightPct}%` }}
                />
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={filters.clarteMin}
                onChange={(e) => handleMinChange(Number(e.target.value))}
                aria-label="Clarté minimum"
                className="dual-range dual-range-min absolute inset-0 w-full m-0 z-10"
              />
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={filters.clarteMax}
                onChange={(e) => handleMaxChange(Number(e.target.value))}
                aria-label="Clarté maximum"
                className="dual-range dual-range-max absolute inset-0 w-full m-0 z-20"
              />
            </div>

            <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant px-0.5">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
              <span>5</span>
            </div>

            <div className="flex items-center justify-between font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
              <span>
                Min :{' '}
                <strong className="text-[#3D4EB0] dark:text-dark-primary">
                  {filters.clarteMin}
                </strong>
                /5
              </span>
              <span>
                Max :{' '}
                <strong className="text-[#C48214] dark:text-dark-secondary">
                  {filters.clarteMax}
                </strong>
                /5
              </span>
            </div>
          </fieldset>

          {filters.tag && (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40 dark:border-white/10">
              <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tag actif : <strong className="text-light-on-surface dark:text-dark-on-surface">#{filters.tag}</strong>
              </span>
              <button
                type="button"
                onClick={() => onChange({ ...filters, tag: null })}
                className="text-[12px] font-bold text-[#3D4EB0] dark:text-dark-primary hover:underline cursor-pointer"
              >
                Retirer
              </button>
            </div>
          )}
        </div>

        <footer className="flex items-center gap-3 pt-4 border-t border-light-outline-variant/60 dark:border-white/15">
          <button
            type="button"
            onClick={onReset}
            className="journal-btn-glass flex-1 py-2.5 px-4 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-[14px] font-bold transition-transform duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            Réinitialiser
          </button>
          <button
            type="button"
            onClick={onClose}
            className="journal-btn-primary flex-1 py-2.5 px-4 rounded-full font-label text-[14px] font-bold transition-transform duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer"
          >
            Appliquer
          </button>
        </footer>
      </aside>
    </div>
  );
}
