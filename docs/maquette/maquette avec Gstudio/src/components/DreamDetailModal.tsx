import { useEffect } from 'react';
import { formatFrenchDate } from '../data/dreams';
import { DreamEntry } from '../types/dream';
import { DreamTypeIcon, getDreamTypeBadgeClass } from './DreamTypeIcon';

interface DreamDetailModalProps {
  dream: DreamEntry | null;
  onClose: () => void;
  onEdit: (dream: DreamEntry) => void;
  onDelete: (dream: DreamEntry) => void;
  onTagClick: (tag: string) => void;
}

export function DreamDetailModal({
  dream,
  onClose,
  onEdit,
  onDelete,
  onTagClick,
}: DreamDetailModalProps) {
  useEffect(() => {
    if (!dream) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dream, onClose]);

  if (!dream) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 bg-[#172357]/35 dark:bg-black/60 backdrop-blur-xs"
      />
      <article
        role="dialog"
        aria-modal="true"
        aria-label="Détail du rêve"
        className="relative z-10 w-full max-w-lg rounded-[24px] bg-[#FAF8FE]/96 dark:bg-[#181A28]/95 backdrop-blur-xl border border-white dark:border-white/15 shadow-2xl p-6 flex flex-col gap-5"
      >
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {formatFrenchDate(dream.date)}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-[12px] font-bold ${getDreamTypeBadgeClass(
                dream.type
              )}`}
            >
              <DreamTypeIcon type={dream.type} className="w-3.5 h-3.5" />
              {dream.type}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex items-center gap-4 text-[13px] font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant border-y border-light-outline-variant/40 dark:border-white/10 py-2.5">
          <span>
            Clarté :{' '}
            <strong className="text-[#3D4EB0] dark:text-dark-primary">
              {dream.clarte}/5
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Tonalité :{' '}
            <strong className="text-light-on-surface dark:text-dark-on-surface">
              {dream.tonalite}
            </strong>
          </span>
        </div>

        <p className="font-body text-[16px] leading-[26px] text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap">
          {dream.recit}
        </p>

        {dream.personnages.length > 0 && (
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-bold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Personnages
            </span>
            <p className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
              {dream.personnages.join(' · ')}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {dream.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                onTagClick(tag);
                onClose();
              }}
              className="px-2.5 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container/90 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-[#3D4EB0] dark:hover:text-dark-primary font-label text-[12px] font-bold transition-colors cursor-pointer"
            >
              #{tag}
            </button>
          ))}
        </div>

        <footer className="flex items-center justify-end gap-2.5 pt-2 border-t border-light-outline-variant/40 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              onDelete(dream);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container text-[13px] font-bold transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              delete
            </span>
            Supprimer
          </button>
          <button
            type="button"
            onClick={() => {
              onEdit(dream);
              onClose();
            }}
            className="journal-btn-primary inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-[13px] font-bold transition-transform duration-150 active:scale-[0.98] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              edit
            </span>
            Modifier
          </button>
        </footer>
      </article>
    </div>
  );
}
