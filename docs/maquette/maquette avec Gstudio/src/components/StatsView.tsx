import { useMemo, useState } from 'react';
import { formatShortFrenchDate } from '../data/dreams';
import { DREAM_TYPES, DreamEntry, DreamType, ThemeMode } from '../types/dream';
import { DreamTypeIcon } from './DreamTypeIcon';

type PeriodKey = 30 | 60 | 'all';

interface StatsViewProps {
  dreams: DreamEntry[];
  theme: ThemeMode;
  onTagSelect: (tag: string) => void;
}

const PERIOD_OPTIONS: { key: PeriodKey; label: string; caption: string }[] = [
  { key: 30, label: '30 j', caption: '30 derniers jours' },
  { key: 60, label: '60 j', caption: '60 derniers jours' },
  { key: 'all', label: 'Tout', caption: 'Toutes les entrées' },
];

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function StatsView({ dreams, theme, onTagSelect }: StatsViewProps) {
  const [period, setPeriod] = useState<PeriodKey>(60);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const isDark = theme === 'dark';

  const filteredDreams = useMemo(() => {
    if (period === 'all') return dreams;
    const reference = new Date();
    const cutoff = new Date(
      reference.getFullYear(),
      reference.getMonth(),
      reference.getDate() - period
    );
    const cutoffIso = `${cutoff.getFullYear()}-${String(
      cutoff.getMonth() + 1
    ).padStart(2, '0')}-${String(cutoff.getDate()).padStart(2, '0')}`;
    return dreams.filter((d) => d.date >= cutoffIso);
  }, [dreams, period]);

  const sortedAsc = useMemo(
    () =>
      [...filteredDreams].sort((a, b) => {
        const cmp = a.date.localeCompare(b.date);
        return cmp !== 0 ? cmp : a.createdAt - b.createdAt;
      }),
    [filteredDreams]
  );

  const totalCount = filteredDreams.length;

  const avgClarity = useMemo(() => {
    if (totalCount === 0) return 0;
    const sum = filteredDreams.reduce((acc, d) => acc + d.clarte, 0);
    return sum / totalCount;
  }, [filteredDreams, totalCount]);

  const typeDistribution = useMemo(() => {
    const counts: Record<DreamType, number> = {
      Ordinaire: 0,
      Lucide: 0,
      Récurrent: 0,
      Cauchemar: 0,
    };
    for (const d of filteredDreams) {
      counts[d.type] = (counts[d.type] || 0) + 1;
    }
    return DREAM_TYPES.map((type) => ({
      type,
      count: counts[type],
      pct: totalCount > 0 ? Math.round((counts[type] / totalCount) * 100) : 0,
    }));
  }, [filteredDreams, totalCount]);

  const lucidPct = useMemo(() => {
    const lucid = typeDistribution.find((x) => x.type === 'Lucide');
    return lucid ? lucid.pct : 0;
  }, [typeDistribution]);

  const dominantType = useMemo(() => {
    if (totalCount === 0) return typeDistribution[0];
    return [...typeDistribution].sort((a, b) => b.count - a.count)[0];
  }, [typeDistribution, totalCount]);

  const topTags = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of filteredDreams) {
      for (const raw of d.tags) {
        const key = raw.toLowerCase();
        map.set(key, (map.get(key) || 0) + 1);
      }
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 6)
      .map(([tag, count]) => ({ tag, count }));
  }, [filteredDreams]);

  const clarityDelta = useMemo(() => {
    if (sortedAsc.length < 2) return null;
    const delta = sortedAsc[sortedAsc.length - 1].clarte - sortedAsc[0].clarte;
    return delta;
  }, [sortedAsc]);

  // Line chart geometry
  const chartPoints = useMemo(() => {
    const left = 32;
    const right = 308;
    const top = 16;
    const bottom = 100;
    if (sortedAsc.length === 0) return [];
    return sortedAsc.map((d, idx) => {
      const x =
        sortedAsc.length === 1
          ? (left + right) / 2
          : left + (idx / (sortedAsc.length - 1)) * (right - left);
      const ratio = (d.clarte - 1) / 4; // 1 -> 0, 5 -> 1
      const y = bottom - ratio * (bottom - top);
      return { x, y, dream: d };
    });
  }, [sortedAsc]);

  const linePath = buildSmoothPath(chartPoints);
  const areaPath =
    chartPoints.length >= 2
      ? `${linePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(1)} 100 L ${chartPoints[0].x.toFixed(1)} 100 Z`
      : '';

  // Donut chart math
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const donutColors: Record<DreamType, string> = isDark
    ? {
        Ordinaire: '#B8C3FF',
        Lucide: '#F1BF5F',
        Récurrent: '#D2BDF3',
        Cauchemar: '#FFB4AB',
      }
    : {
        Ordinaire: '#4D60C8',
        Lucide: '#E5A93B',
        Récurrent: '#8C6FD1',
        Cauchemar: '#E26476',
      };

  const legendDotClass: Record<DreamType, string> = {
    Ordinaire: 'bg-[#4D60C8] dark:bg-dark-primary',
    Lucide: 'bg-[#E5A93B] dark:bg-dark-secondary',
    Récurrent: 'bg-[#8C6FD1] dark:bg-dark-tertiary',
    Cauchemar: 'bg-[#E26476] dark:bg-dark-error',
  };

  let runningOffset = 0;
  const donutSegments = typeDistribution
    .filter((item) => item.count > 0)
    .map((item) => {
      const length = (item.count / totalCount) * circumference;
      const seg = {
        ...item,
        dashArray: `${length.toFixed(1)} ${circumference.toFixed(1)}`,
        dashOffset: -runningOffset,
        color: donutColors[item.type],
      };
      runningOffset += length;
      return seg;
    });

  const periodCaption =
    PERIOD_OPTIONS.find((p) => p.key === period)?.caption ?? '60 derniers jours';

  const maxTagCount = Math.max(1, ...topTags.map((t) => t.count));

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-[28px] md:text-[36px] leading-[34px] md:leading-[42px] tracking-[-0.25px] font-semibold text-light-on-surface dark:text-dark-on-surface text-balance">
            Statistiques
          </h1>
          <p className="font-mono text-[12px] font-medium tabular-nums text-light-on-surface/80 dark:text-dark-on-surface-variant">
            {periodCaption}
          </p>
        </div>

        {/* Period Segmented Control */}
        <div
          role="group"
          aria-label="Période d'analyse"
          className="journal-btn-glass inline-flex items-center gap-1 p-1 rounded-full border border-white/75 dark:border-dark-outline-variant/60 backdrop-blur-md"
        >
          {PERIOD_OPTIONS.map((opt) => {
            const active = period === opt.key;
            return (
              <button
                key={String(opt.key)}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPeriod(opt.key);
                  setHoveredIdx(null);
                }}
                className={`px-3 py-1.5 rounded-full font-label text-[12px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#4D60C8] text-white dark:bg-[#B8C3FF] dark:text-[#172357]'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-3 gap-2.5 md:gap-4" aria-label="Indicateurs clés">
        <div className="flex flex-col gap-1 p-3.5 md:p-4 rounded-[16px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
          <span className="font-mono text-[20px] md:text-[26px] leading-tight tabular-nums text-[#3D4EB0] dark:text-dark-primary">
            {totalCount}
          </span>
          <span className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Rêves
          </span>
        </div>

        <div className="flex flex-col gap-1 p-3.5 md:p-4 rounded-[16px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
          <span className="font-mono text-[20px] md:text-[26px] leading-tight tabular-nums text-[#C48214] dark:text-dark-secondary">
            {totalCount > 0 ? avgClarity.toFixed(1).replace('.', ',') : '—'}/5
          </span>
          <span className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Clarté moy.
          </span>
        </div>

        <div className="flex flex-col gap-1 p-3.5 md:p-4 rounded-[16px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
          <span className="font-mono text-[20px] md:text-[26px] leading-tight tabular-nums text-[#7456B8] dark:text-dark-on-surface">
            {lucidPct} %
          </span>
          <span className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Lucides
          </span>
        </div>
      </section>

      {totalCount === 0 ? (
        <div className="flex flex-col items-center justify-center text-center gap-3 p-10 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
          <span
            className="material-symbols-outlined text-[36px] text-light-on-surface-variant dark:text-dark-primary/70"
            aria-hidden="true"
          >
            insights
          </span>
          <p className="font-body text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Aucun rêve enregistré sur cette période. Changez la période ou ajoutez un nouveau rêve.
          </p>
        </div>
      ) : (
        <main className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Chart 1: Smooth Bezier Clarity Line Chart */}
          <article className="lg:col-span-2 flex flex-col gap-4 p-4 md:p-5 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
            <header className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-headline text-[20px] leading-[26px] font-medium text-light-on-surface dark:text-dark-on-surface">
                  Lucidité sur {period === 'all' ? 'tout le journal' : `${period} jours`}
                </h2>
                <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {hoveredIdx !== null && chartPoints[hoveredIdx]
                    ? `${formatShortFrenchDate(chartPoints[hoveredIdx].dream.date)} · ${chartPoints[hoveredIdx].dream.type} · Clarté ${chartPoints[hoveredIdx].dream.clarte}/5`
                    : "Courbe lissée et halo d'intensité"}
                </p>
              </div>
              {clarityDelta !== null && (
                <span className="px-2.5 py-1 rounded-full bg-[#FFF0CC] text-[#8E5B00] dark:bg-dark-secondary-container dark:text-dark-on-secondary-container font-mono text-[12px] font-medium tabular-nums shrink-0">
                  {clarityDelta > 0 ? `+${clarityDelta}` : clarityDelta} pt
                </span>
              )}
            </header>

            <div className="w-full">
              <svg
                viewBox="0 0 320 136"
                className="w-full h-auto max-h-[260px] overflow-visible"
                role="img"
                aria-label="Courbe de clarté des rêves"
              >
                <defs>
                  <linearGradient id="journal-line-grad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor={isDark ? '#828EC7' : '#6B7CE3'} />
                    <stop offset="60%" stopColor={isDark ? '#B8C3FF' : '#4355B9'} />
                    <stop offset="100%" stopColor={isDark ? '#F1BF5F' : '#E5A229'} />
                  </linearGradient>
                  <linearGradient id="journal-area-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={isDark ? '#B8C3FF' : '#6B7CE3'}
                      stopOpacity="0.32"
                    />
                    <stop
                      offset="100%"
                      stopColor={isDark ? '#B8C3FF' : '#6B7CE3'}
                      stopOpacity="0"
                    />
                  </linearGradient>
                  <filter id="journal-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation={isDark ? '3' : '2.2'} result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {[
                  { y: 16, label: '5' },
                  { y: 37, label: '4' },
                  { y: 58, label: '3' },
                  { y: 79, label: '2' },
                  { y: 100, label: '1' },
                ].map((line) => (
                  <g key={line.label}>
                    <line
                      x1="28"
                      y1={line.y}
                      x2="312"
                      y2={line.y}
                      stroke={isDark ? '#45464F' : '#B4B8D8'}
                      strokeOpacity={line.label === '1' ? '0.8' : '0.5'}
                      strokeDasharray={line.label === '1' ? undefined : '3 3'}
                      strokeWidth="1"
                    />
                    <text
                      x="18"
                      y={line.y + 3}
                      textAnchor="end"
                      className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
                    >
                      {line.label}
                    </text>
                  </g>
                ))}

                {areaPath && <path d={areaPath} fill="url(#journal-area-grad)" />}

                {linePath && chartPoints.length >= 2 && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="url(#journal-line-grad)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    filter="url(#journal-glow)"
                  />
                )}

                {chartPoints.map((pt, idx) => {
                  const isLast = idx === chartPoints.length - 1;
                  const isHovered = hoveredIdx === idx;
                  return (
                    <g
                      key={pt.dream.id}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx(null)}
                      tabIndex={0}
                      className="cursor-pointer focus:outline-none"
                    >
                      <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                      {(isLast || isHovered) && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 8 : 7}
                          fill={isDark ? '#F1BF5F' : '#FFE7AD'}
                          fillOpacity={isDark ? 0.28 : 0.9}
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isLast || isHovered ? 4 : 3.5}
                        fill={
                          isLast
                            ? isDark
                              ? '#F1BF5F'
                              : '#D9961E'
                            : isDark
                            ? '#B8C3FF'
                            : '#4355B9'
                        }
                      />
                    </g>
                  );
                })}

                {chartPoints.length > 0 && (
                  <>
                    <text
                      x={chartPoints[0].x}
                      y="122"
                      textAnchor={chartPoints.length === 1 ? 'middle' : 'start'}
                      className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
                    >
                      {formatShortFrenchDate(chartPoints[0].dream.date)}
                    </text>
                    {chartPoints.length >= 3 && (
                      <text
                        x={chartPoints[Math.floor(chartPoints.length / 2)].x}
                        y="122"
                        textAnchor="middle"
                        className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
                      >
                        {formatShortFrenchDate(
                          chartPoints[Math.floor(chartPoints.length / 2)].dream.date
                        )}
                      </text>
                    )}
                    {chartPoints.length >= 2 && (
                      <text
                        x={chartPoints[chartPoints.length - 1].x}
                        y="122"
                        textAnchor="end"
                        className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
                      >
                        {formatShortFrenchDate(
                          chartPoints[chartPoints.length - 1].dream.date
                        )}
                      </text>
                    )}
                  </>
                )}
              </svg>
            </div>
          </article>

          {/* Chart 2: Types de rêves Donut */}
          <article className="flex flex-col gap-4 p-4 md:p-5 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
            <header>
              <h2 className="font-headline text-[20px] leading-[26px] font-medium text-light-on-surface dark:text-dark-on-surface">
                Types de rêves
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Type majoritaire : {dominantType.type} ({dominantType.pct} %)
              </p>
            </header>

            <div className="grid grid-cols-2 items-center gap-4">
              <div className="relative flex items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className="w-32 h-32 -rotate-90"
                  role="img"
                  aria-label="Répartition des types de rêves"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={isDark ? '#1F1F23' : '#EAE8F4'}
                    strokeWidth="18"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.type}
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      strokeLinecap={donutSegments.length > 1 ? 'butt' : 'round'}
                    />
                  ))}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <DreamTypeIcon
                    type={dominantType.type}
                    className="w-7 h-7 text-[#3D4EB0] dark:text-dark-primary"
                  />
                  <span className="font-mono text-[11px] tabular-nums text-[#3D4EB0] dark:text-dark-primary font-medium mt-0.5">
                    {dominantType.pct} %
                  </span>
                </div>
              </div>

              <ul className="flex flex-col gap-2.5">
                {typeDistribution.map((item) => {
                  const isDominant = item.type === dominantType.type;
                  return (
                    <li
                      key={item.type}
                      className="flex items-center justify-between gap-2"
                    >
                      <span
                        className={`flex items-center gap-2 font-body text-[13px] text-light-on-surface dark:text-dark-on-surface ${
                          isDominant ? 'font-bold' : ''
                        }`}
                      >
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${legendDotClass[item.type]}`}
                        />
                        {item.type}
                      </span>
                      <span
                        className={`font-mono text-[12px] font-medium tabular-nums ${
                          isDominant
                            ? 'text-[#3D4EB0] dark:text-dark-primary'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {item.pct} %
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>

          {/* Chart 3: Top Tags Gradient Column Chart */}
          <article className="flex flex-col gap-4 p-4 md:p-5 rounded-[20px] bg-white/58 dark:bg-[#1B1D2C]/58 backdrop-blur-md border border-white/75 dark:border-white/15 shadow-sm">
            <header>
              <h2 className="font-headline text-[20px] leading-[26px] font-medium text-light-on-surface dark:text-dark-on-surface">
                Thèmes récurrents
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Touchez un thème pour filtrer le journal
              </p>
            </header>

            <div className="w-full">
              <svg
                viewBox="0 0 320 140"
                className="w-full h-auto"
                role="img"
                aria-label="Graphique en colonnes des tags les plus utilisés"
              >
                <defs>
                  <linearGradient id="bar-indigo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isDark ? '#B8C3FF' : '#6B7CE3'} />
                    <stop offset="100%" stopColor={isDark ? '#4F5B91' : '#3D4EB0'} />
                  </linearGradient>
                  <linearGradient id="bar-gold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isDark ? '#F1BF5F' : '#F2BC52'} />
                    <stop offset="100%" stopColor={isDark ? '#855F00' : '#C98916'} />
                  </linearGradient>
                </defs>

                <line
                  x1="8"
                  y1="108"
                  x2="312"
                  y2="108"
                  stroke={isDark ? '#45464F' : '#B4B8D8'}
                  strokeWidth="1"
                />

                {topTags.map((item, idx) => {
                  const slot = 304 / Math.max(topTags.length, 1);
                  const cx = 8 + slot * idx + slot / 2;
                  const barWidth = Math.min(34, slot * 0.58);
                  const barHeight = Math.max(
                    18,
                    (item.count / maxTagCount) * 80
                  );
                  const y = 108 - barHeight;
                  const fill =
                    idx < 2
                      ? 'url(#bar-indigo)'
                      : idx === 2
                      ? 'url(#bar-gold)'
                      : idx < 5
                      ? isDark
                        ? '#D2BDF3'
                        : '#8C6FD1'
                      : isDark
                      ? '#90909A'
                      : '#767680';
                  return (
                    <g
                      key={item.tag}
                      onClick={() => onTagSelect(item.tag)}
                      className="cursor-pointer group"
                    >
                      <text
                        x={cx}
                        y={y - 6}
                        textAnchor="middle"
                        className="fill-light-on-surface dark:fill-dark-on-surface font-mono text-[10px] tabular-nums"
                      >
                        {item.count}
                      </text>
                      <rect
                        x={cx - barWidth / 2}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx="8"
                        fill={fill}
                        className="transition-opacity duration-150 group-hover:opacity-85"
                      />
                      <text
                        x={cx}
                        y="126"
                        textAnchor="middle"
                        className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-label text-[11px]"
                      >
                        {item.tag.length > 9 ? `${item.tag.slice(0, 8)}…` : item.tag}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </article>
        </main>
      )}
    </div>
  );
}
