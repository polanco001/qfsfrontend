import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';
import { ChevronRight, TrendingDown, TrendingUp } from 'lucide-react';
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

export function PortfolioPerformance({ total, hideValues = false }: { total: number; hideValues?: boolean }) {
  const { token } = useApp();
  const [period, setPeriod] = useState<Period>('1W');
  const [history, setHistory] = useState<PortfolioHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
        if (!cancelled) setError('Real history is unavailable right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [period, token]);

  const fallbackPoints = useMemo<HistoryPoint[]>(() => {
    const now = Date.now();
    return [
      { timestamp: now - 60 * 60 * 1000, value: total },
      { timestamp: now, value: total },
    ];
  }, [total]);

  const sourcePoints = history?.points?.length ? history.points : fallbackPoints;
  const data = sourcePoints.map((point, index) => ({ index, value: point.value }));

  const change = history?.change ?? 0;
  const changePct = history?.changePct ?? 0;
  const positive = change >= 0;

  return (
    <div>
      {loading ? (
        <div className="mt-2 h-5 w-48 animate-pulse rounded-md bg-surface2" />
      ) : error ? (
        <p className="mt-2 text-sm text-muted">{error}</p>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-medium">
          <span className={`inline-flex items-center gap-1 ${positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
            {positive ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
            {hideValues
              ? '••••••'
              : `${positive ? '+' : '-'}$${Math.abs(change).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${changePct.toFixed(2)}%)`}
          </span>
          <span className="text-muted">{period}</span>
          <ChevronRight size={14} className="text-muted" />
        </div>
      )}

      <div className="mt-3 h-[150px] w-full sm:h-[175px]">
        {loading ? (
          <div className="h-full w-full animate-pulse rounded-xl bg-surface2" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 2, left: 2, bottom: 0 }}>
              <defs>
                <pattern id="portfolio-dots" width="6" height="6" patternUnits="userSpaceOnUse">
                  <circle cx="1.5" cy="1.5" r="1.1" fill="#0052FF" fillOpacity="0.3" />
                </pattern>
              </defs>
              <YAxis hide domain={['dataMin', 'dataMax']} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#0052FF"
                strokeWidth={2.5}
                fill="url(#portfolio-dots)"
                baseValue="dataMin"
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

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
