import { FormEvent, useEffect, useMemo, useState } from 'react';
import { getTodayIso, parseCsvList } from '../data/dreams';
import {
  DREAM_TONES,
  DREAM_TYPES,
  DreamEntry,
  DreamTone,
  DreamType,
} from '../types/dream';
import { DreamTypeIcon } from './DreamTypeIcon';

interface DreamEditorViewProps {
  editingDream: DreamEntry | null;
  onSave: (entry: Omit<DreamEntry, 'id' | 'createdAt'>, existingId?: string) => void;
  onDelete: (dream: DreamEntry) => void;
  onCancel: () => void;
}

export function DreamEditorView({
  editingDream,
  onSave,
  onDelete,
  onCancel,
}: DreamEditorViewProps) {
  const [recit, setRecit] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [type, setType] = useState<DreamType>('Lucide');
  const [tonalite, setTonalite] = useState<DreamTone>('Positive');
  const [clarte, setClarte] = useState<number>(4);
  const [charsRaw, setCharsRaw] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingDream) {
      setRecit(editingDream.recit);
      setDate(editingDream.date);
      setType(editingDream.type);
      setTonalite(editingDream.tonalite);
      setClarte(editingDream.clarte);
      setCharsRaw(editingDream.personnages.join(', '));
      setTagsRaw(editingDream.tags.join(', '));
    } else {
      setRecit('');
      setDate(getTodayIso());
      setType('Lucide');
      setTonalite('Positive');
      setClarte(4);
      setCharsRaw('');
      setTagsRaw('');
    }
    setError(null);
  }, [editingDream]);

  const parsedTags = useMemo(() => parseCsvList(tagsRaw, true), [tagsRaw]);
  const parsedChars = useMemo(() => parseCsvList(charsRaw, false), [charsRaw]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedRecit = recit.trim();
    if (!trimmedRecit) {
      setError('Veuillez saisir le récit de votre rêve.');
      return;
    }
    if (parsedTags.length < 2) {
      setError('Ajoutez au moins 2 tags distincts séparés par des virgules.');
      return;
    }
    setError(null);
    onSave(
      {
        date: date || getTodayIso(),
        recit: trimmedRecit,
        type,
        tonalite,
        clarte,
        personnages: parsedChars,
        tags: parsedTags,
      },
      editingDream?.id
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[28px] md:text-[36px] leading-[34px] md:leading-[42px] tracking-[-0.25px] font-semibold text-light-on-surface dark:text-dark-on-surface text-balance">
            {editingDream ? 'Modifier le rêve' : 'Nouveau rêve'}
          </h1>
          <p className="font-body text-[13px] leading-[18px] text-light-on-surface/80 dark:text-dark-on-surface-variant">
            {editingDream
              ? 'Ajuster les détails de cette entrée enregistrée'
              : 'Consigner au réveil ou modifier une entrée'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {editingDream && (
            <>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Annuler la modification"
                className="journal-btn-glass inline-flex items-center justify-center px-3.5 h-10 rounded-full text-light-on-surface dark:text-dark-on-surface border border-white/75 dark:border-white/15 backdrop-blur-md text-[13px] font-bold transition-transform duration-150 active:scale-95 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => onDelete(editingDream)}
                aria-label="Supprimer ce rêve"
                className="journal-btn-glass inline-flex items-center justify-center w-10 h-10 rounded-full text-light-error dark:text-dark-error border border-white/75 dark:border-white/15 backdrop-blur-md transition-transform duration-150 active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                  delete
                </span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left column on desktop */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Récit */}
          <section className="flex flex-col gap-2 p-4 md:p-5 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
            <label
              htmlFor="dream-recit"
              className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface"
            >
              Récit *
            </label>
            <textarea
              id="dream-recit"
              rows={6}
              value={recit}
              onChange={(e) => {
                setRecit(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Décrivez votre rêve dès le réveil…"
              className="w-full p-3.5 rounded-[14px] bg-white/70 dark:bg-[#111320]/70 border border-white/80 dark:border-white/15 font-body text-[15px] leading-[22px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-[#4D60C8] dark:focus:border-dark-primary focus:outline-none focus:ring-0 resize-y"
            />
          </section>

          {/* Personnages & Tags */}
          <section className="flex flex-col gap-4 p-4 md:p-5 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="dream-chars"
                className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface"
              >
                Personnages
              </label>
              <input
                id="dream-chars"
                type="text"
                value={charsRaw}
                onChange={(e) => setCharsRaw(e.target.value)}
                placeholder="Ex : Claire, Thomas (séparés par des virgules)"
                className="w-full px-3.5 py-2.5 rounded-[14px] bg-white/70 dark:bg-[#111320]/70 border border-white/80 dark:border-white/15 font-body text-[15px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-[#4D60C8] dark:focus:border-dark-primary focus:outline-none focus:ring-0"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="dream-tags"
                  className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface"
                >
                  Tags *
                </label>
                <span className="font-body text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {parsedTags.length}/2 min. distincts
                </span>
              </div>
              <input
                id="dream-tags"
                type="text"
                value={tagsRaw}
                onChange={(e) => {
                  setTagsRaw(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Ex : vol, forêt, océan"
                className="w-full px-3.5 py-2.5 rounded-[14px] bg-white/70 dark:bg-[#111320]/70 border border-white/80 dark:border-white/15 font-body text-[15px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-[#4D60C8] dark:focus:border-dark-primary focus:outline-none focus:ring-0"
              />
              {parsedTags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {parsedTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-full bg-[#4D60C8]/12 text-[#3D4EB0] border border-[#4D60C8]/25 dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container dark:border-transparent font-label text-[12px] font-bold"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right column on desktop */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Date */}
          <section className="flex flex-col gap-2 p-4 md:p-5 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
            <label
              htmlFor="dream-date"
              className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface"
            >
              Date du rêve
            </label>
            <input
              id="dream-date"
              type="date"
              value={date}
              max={getTodayIso()}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[14px] bg-white/70 dark:bg-[#111320]/70 border border-white/80 dark:border-white/15 font-mono text-[13px] font-medium tabular-nums text-light-on-surface dark:text-dark-on-surface focus:border-[#4D60C8] dark:focus:border-dark-primary focus:outline-none focus:ring-0"
            />
          </section>

          {/* Type, Tonalité & Clarté */}
          <section className="flex flex-col gap-4 p-4 md:p-5 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
            {/* Type */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Type
              </span>
              <div
                className="grid grid-cols-2 gap-2"
                role="radiogroup"
                aria-label="Type de rêve"
              >
                {DREAM_TYPES.map((t) => {
                  const active = type === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setType(t)}
                      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full border font-label text-[12px] font-bold transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                        active
                          ? 'journal-pill-active'
                          : 'journal-btn-glass border-white/80 dark:border-white/15 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <DreamTypeIcon type={t} className="w-4 h-4 shrink-0" />
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tonalité */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Tonalité
              </span>
              <div
                className="grid grid-cols-3 gap-2"
                role="radiogroup"
                aria-label="Tonalité"
              >
                {DREAM_TONES.map((tone) => {
                  const active = tonalite === tone;
                  return (
                    <button
                      key={tone}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTonalite(tone)}
                      className={`px-2 py-2.5 rounded-full border font-label text-[12px] font-bold transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                        active
                          ? 'journal-pill-active'
                          : 'journal-btn-glass border-white/80 dark:border-white/15 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {tone}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clarté */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-[14px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  Clarté
                </span>
                <span className="font-mono text-[12px] font-medium tabular-nums text-[#3D4EB0] dark:text-dark-primary">
                  {clarte} / 5
                </span>
              </div>
              <div
                className="grid grid-cols-5 gap-2"
                role="radiogroup"
                aria-label="Clarté de 1 à 5"
              >
                {[1, 2, 3, 4, 5].map((level) => {
                  const active = clarte === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setClarte(level)}
                      className={`py-2.5 rounded-[14px] border font-mono text-[13px] font-medium tabular-nums transition-all duration-150 active:scale-[0.96] cursor-pointer ${
                        active
                          ? 'journal-pill-active'
                          : 'journal-btn-glass border-white/80 dark:border-white/15 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="px-4 py-3 rounded-[14px] bg-light-error-container text-light-on-error-container dark:bg-dark-error-container/90 dark:text-dark-on-error-container text-[13px] font-bold"
            >
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="journal-btn-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full transition-transform duration-150 active:scale-[0.98] cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-label text-[14px] font-bold">
              {editingDream ? 'Mettre à jour le rêve' : 'Enregistrer le rêve'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
