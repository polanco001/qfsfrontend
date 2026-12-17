import { useCallback, useEffect, useState } from 'react';
import { Newspaper, ExternalLink, RefreshCw } from 'lucide-react';
import { API_URL } from '../api';

interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  sourceId: string;
  time: string;
  url: string;
}

interface ApiNewsItem {
  id: string;
  title: string;
  description?: string;
  source: string;
  sourceId: string;
  url: string;
  publishedAt?: string;
}

const newsSources = [
  { id: 'all', name: 'All Sources', feedUrl: null as string | null },
  { id: 'cointelegraph', name: 'CoinTelegraph', feedUrl: null },
  { id: 'decrypt', name: 'Decrypt', feedUrl: null },
  { id: 'theblock', name: 'The Block', feedUrl: null },
  { id: 'cryptopotato', name: 'CryptoPotato', feedUrl: null },
  { id: 'utoday', name: 'U.Today', feedUrl: null },
  { id: 'bitcoinmagazine', name: 'Bitcoin Magazine', feedUrl: null },
];

const getRelativeTime = (pubDate?: string) => {
  if (!pubDate) return '';
  const published = new Date(pubDate);
  if (Number.isNaN(published.getTime())) return '';

  const diffMs = Math.max(0, Date.now() - published.getTime());
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
};

export function CryptoNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [error, setError] = useState<string | null>(null);
  const [activeSource, setActiveSource] = useState('all');

  const fetchAllNews = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/news`);
      if (!response.ok) throw new Error(`News request failed (${response.status})`);
      const data = await response.json();
      const items: NewsItem[] = (Array.isArray(data.items) ? data.items : []).map((item: ApiNewsItem) => ({
        id: item.id,
        title: item.title,
        description: item.description || '',
        source: item.source,
        sourceId: item.sourceId,
        time: getRelativeTime(item.publishedAt),
        url: item.url,
      }));

      if (items.length === 0) {
        setError('No live stories returned. Try refreshing in a moment.');
      }
      setNews(items);
      setLastUpdate(data.updatedAt ? new Date(data.updatedAt) : new Date());
    } catch (err) {
      console.error('News fetch error:', err);
      setError('Unable to load live news right now. Try refreshing in a moment.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllNews();
    const interval = setInterval(fetchAllNews, 120000);
    return () => clearInterval(interval);
  }, [fetchAllNews]);

  const filteredNews = news
    .filter((item) => activeSource === 'all' || item.sourceId === activeSource)
    .slice(0, 18);

  if (loading && news.length === 0) {
    return (
      <div className="qfs-card flex items-center justify-center px-6 py-20">
        <p className="text-sm text-muted">Loading crypto market news...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Crypto Market Insights</h1>
          <p className="mt-1 text-sm text-muted">
            Live headlines from CoinTelegraph, Decrypt, The Block and more · Updated {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {newsSources.map(source => (
              <button
                key={source.id}
                onClick={() => setActiveSource(source.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeSource === source.id
                    ? 'bg-primary text-white dark:text-[#0a0b0d]'
                    : 'bg-surface2 text-muted hover:text-ink'
                }`}
              >
                {source.name}
              </button>
            ))}
          </div>
          <button onClick={fetchAllNews} className="qfs-btn qfs-btn-secondary !px-3 !py-1.5 text-xs">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
          {error}
        </div>
      )}

      {filteredNews.length === 0 ? (
        <div className="qfs-card flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface2 text-muted">
            <Newspaper size={19} />
          </span>
          <p className="mt-3 text-sm font-medium text-ink">No news available</p>
          <p className="mt-1 text-xs text-muted">
            {activeSource === 'all' ? 'Check back soon for market insights.' : 'No stories from this source right now.'}
          </p>
        </div>
      ) : (
        <div className="qfs-card divide-y divide-line overflow-hidden">
          {filteredNews.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3.5 px-4 py-4 transition-colors hover:bg-surface2 sm:px-5"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary dark:bg-blue-950/50">
                <Newspaper size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-3">
                  <span className="text-sm font-semibold leading-snug text-ink">{item.title}</span>
                  <ExternalLink size={14} className="mt-0.5 shrink-0 text-muted" />
                </span>
                {item.description && (
                  <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-muted">
                    {item.description}
                  </span>
                )}
                <span className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                  <span className="font-medium text-primary">{item.source}</span>
                  {item.time && (
                    <>
                      <span>·</span>
                      <span>{item.time}</span>
                    </>
                  )}
                </span>
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
