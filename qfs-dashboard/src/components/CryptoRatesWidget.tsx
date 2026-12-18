import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CryptoRate {
  symbol: string;
  name: string;
  price: number;
  change: number;
  trending: boolean;
}

const SYMBOL_NAMES: Record<string, string> = {
  BTC: 'Bitcoin',
  ETH: 'Ethereum',
  SOL: 'Solana',
  USDT: 'Tether',
  ADA: 'Cardano',
  XRP: 'Ripple',
  DOGE: 'Dogecoin',
  BNB: 'BNB',
  LTC: 'Litecoin',
  DOT: 'Polkadot',
  TRX: 'TRON',
  LINK: 'Chainlink',
  MATIC: 'Polygon',
  SHIB: 'Shiba Inu',
};

export function CryptoRatesWidget() {
  const { livePrices, fetchLivePrices } = useApp();
  const [rates, setRates] = useState<CryptoRate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchLivePrices().finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (Object.keys(livePrices).length > 0) {
      const newRates: CryptoRate[] = Object.keys(livePrices).map(symbol => ({
        symbol,
        name: SYMBOL_NAMES[symbol] || symbol,
        price: livePrices[symbol] || 0,
        change: 0,
        trending: true
      }));

      setRates(newRates);
      setLoading(false);
    }
  }, [livePrices]);

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Live market</h2>
          <p className="mt-0.5 text-xs text-muted">Spot prices for supported assets</p>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Live
          </span>
          <button
            onClick={() => fetchLivePrices()}
            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-surface2"
          >
            <RefreshCw size={12} /> Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-1 sm:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="flex animate-pulse items-center justify-between px-3 py-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-surface2" />
                <div className="space-y-1.5">
                  <div className="h-3 w-14 rounded bg-surface2" />
                  <div className="h-2.5 w-20 rounded bg-surface2" />
                </div>
              </div>
              <div className="h-3 w-20 rounded bg-surface2" />
            </div>
          ))}
        </div>
      ) : rates.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          Market prices are unavailable right now. Try refreshing in a moment.
        </p>
      ) : (
        <div className="grid gap-1 sm:grid-cols-2">
          {rates.map((rate) => (
            <div
              key={rate.symbol}
              className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-surface2"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0052FF]/10 text-[11px] font-semibold text-[#0052FF] dark:text-[#8fb0ff]">
                  {rate.symbol.slice(0, 3)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{rate.symbol}</p>
                  <p className="truncate text-xs text-muted">{rate.name}</p>
                </div>
              </div>
              <p className="text-sm font-semibold tabular-nums text-ink">
                ${rate.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
