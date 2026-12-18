import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import { ChevronRight, Minus, RotateCw, TrendingDown, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { API_URL } from '../api';

const PERIODS = ['1H', '24H', '1W', '1M', '1Y', 'All'] as const;
type Period = typeof PERIODS[number];

interface HistoryPoint {
  timestamp: number;
  value: number;
}

interface PortfolioHistory {
  period: Period;
  points: HistoryPoint[];
  startValue: number;
  endValue: number;
  currentValue: number;
  change: number;
  changePct: number;
}

interface ChartPoint extends HistoryPoint {
  index: number;
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload?: ChartPoint }> }) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 shadow-lg">
      <p className="text-[10px] font-medium uppercase tracking-wide text-muted">
        {new Date(point.timestamp).toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        })}
      </p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-ink">
        ${Number(point.value).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </p>
    </div>
  );
}

export function PortfolioPerformance({ hideValues = false }: { hideValues?: boolean }) {
  const { token } = useApp();
  const [period, setPeriod] = useState<Period>('1W');
  const [history, setHistory] = useState<PortfolioHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError('');
    setHistory(null);

    fetch(`${API_URL}/user/portfolio-history?period=${period}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to load history');
        return data as PortfolioHistory;
      })
      .then((data) => {
        if (cancelled) return;
        if (!Array.isArray(data.points) || data.points.length === 0) {
          throw new Error('No history returned');
        }
        setHistory(data);
      })
      .catch(() => {
        if (!cancelled) setError('Portfolio history is unavailable right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [period, token, reloadKey]);

  const points = history?.points ?? [];
  const data = useMemo<ChartPoint[]>(
    () => points.map((point, index) => ({ ...point, index })),
    [points],
  );

  const values = data.map((point) => point.value);
  const minValue = values.length ? Math.min(...values) : 0;
  const maxValue = values.length ? Math.max(...values) : 0;
  const isFlat = values.length > 0 && maxValue - minValue < 0.01;
  const padding = isFlat
    ? Math.max(1, Math.abs(maxValue) * 0.01)
    : Math.max(0.01, (maxValue - minValue) * 0.12);
  const yDomain: [number, number] = [Math.max(0, minValue - padding), maxValue + padding];

  const change = history?.change ?? 0;
  const changePct = history?.changePct ?? 0;
  const isPositive = change > 0;
  const isNegative = change < 0;
  const ChangeIcon = isPositive ? TrendingUp : isNegative ? TrendingDown : Minus;
  const changeColor = isPositive
    ? 'text-emerald-600 dark:text-emerald-400'
    : isNegative
      ? 'text-red-600 dark:text-red-400'
      : 'text-muted';

  const formatPointDate = (timestamp: number) => {
    const date = new Date(timestamp);
    if (period === '1H' || period === '24H') {
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    if (period === '1Y' || period === 'All') {
      return date.toLocaleDateString([], { month: 'short', year: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const startLabel = data.length ? formatPointDate(data[0].timestamp) : '';
  const endLabel = data.length ? formatPointDate(data[data.length - 1].timestamp) : '';

  return (
    <div>
      {loading ? (
        <div className="mt-2 h-5 w-48 animate-pulse rounded-md bg-surface2" />
      ) : error ? (
        <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-line bg-surface2/60 px-3 py-2.5">
          <p className="text-xs text-muted">{error}</p>
          <button
            onClick={() => setReloadKey((value) => value + 1)}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <RotateCw size={13} /> Retry
          </button>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-medium">
          <span className={`inline-flex items-center gap-1 ${changeColor}`}>
            <ChangeIcon size={15} />
            {hideValues
              ? '••••••'
              : `${isPositive ? '+' : isNegative ? '-' : ''}$${Math.abs(change).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${changePct.toFixed(2)}%)`}
          </span>
          <span className="text-muted">{period}</span>
          <ChevronRight size={14} className="text-muted" />
        </div>
      )}

      <div className="mt-3 h-[150px] w-full sm:h-[175px]">
        {loading ? (
          <div className="h-full w-full animate-pulse rounded-xl bg-surface2" />
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line bg-surface2/40 px-4 text-center">
            <p className="text-sm font-medium text-ink">Chart unavailable</p>
            <p className="max-w-xs text-xs text-muted">We couldn't load portfolio history for this period.</p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-line bg-surface2/40 px-4 text-center">
            <p className="text-sm font-medium text-ink">No history yet</p>
            <p className="max-w-xs text-xs text-muted">Portfolio history will appear after account activity.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="portfolio-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0052FF" stopOpacity={0.24} />
                  <stop offset="100%" stopColor="#0052FF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis hide domain={yDomain} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--border)', strokeWidth: 1 }} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0052FF"
                strokeWidth={2.5}
                fill={isFlat ? 'transparent' : 'url(#portfolio-fill)'}
                baseValue={yDomain[0]}
                dot={false}
                activeDot={{ r: 4, stroke: '#ffffff', strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {!loading && !error && data.length > 0 && (
        <div className="mt-1 flex items-center justify-between gap-2 text-[10px] font-medium text-muted">
          <span>{startLabel}</span>
          <span>{isFlat ? 'No change in this period' : endLabel}</span>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-1">
        {PERIODS.map((item) => (
          <button
            key={item}
            onClick={() => setPeriod(item)}
            className={`min-w-11 rounded-full px-3 py-2 text-sm font-semibold transition-colors ${
              period === item
                ? 'bg-[#0052FF]/10 text-[#0052FF] dark:text-[#8fb0ff]'
                : 'text-ink/70 hover:bg-surface2 hover:text-ink'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
