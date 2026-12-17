import { useState } from 'react';

interface LivePriceChartProps {
  onClose: () => void;
  defaultSymbol?: string;
}

const ASSETS = [
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'USDT', name: 'Tether' },
  { symbol: 'ADA', name: 'Cardano' },
  { symbol: 'XRP', name: 'Ripple' },
  { symbol: 'DOGE', name: 'Dogecoin' },
  { symbol: 'BNB', name: 'BNB' },
  { symbol: 'LTC', name: 'Litecoin' },
  { symbol: 'DOT', name: 'Polkadot' },
  { symbol: 'TRX', name: 'TRON' },
  { symbol: 'LINK', name: 'Chainlink' },
  { symbol: 'MATIC', name: 'Polygon' },
  { symbol: 'SHIB', name: 'Shiba Inu' },
];

export function LivePriceChart({ defaultSymbol = 'BTC' }: LivePriceChartProps) {
  const [selectedSymbol, setSelectedSymbol] = useState(defaultSymbol);

  const asset = ASSETS.find(a => a.symbol === selectedSymbol) || ASSETS[0];

  const getChartSrc = (symbol: string) => {
    const symbolMap: Record<string, string> = {
      BTC: 'BINANCE:BTCUSDT',
      ETH: 'BINANCE:ETHUSDT',
      SOL: 'BINANCE:SOLUSDT',
      USDT: 'BINANCE:USDTUSDT',
      ADA: 'BINANCE:ADAUSDT',
      XRP: 'BINANCE:XRPUSDT',
      DOGE: 'BINANCE:DOGEUSDT',
      BNB: 'BINANCE:BNBUSDT',
      LTC: 'BINANCE:LTCUSDT',
      DOT: 'BINANCE:DOTUSDT',
      TRX: 'BINANCE:TRXUSDT',
      LINK: 'BINANCE:LINKUSDT',
      MATIC: 'BINANCE:MATICUSDT',
      SHIB: 'BINANCE:SHIBUSDT',
    };

    const tradingViewSymbol = symbolMap[symbol] || 'BINANCE:BTCUSDT';
    return `https://www.tradingview.com/widgetembed/?frameElementId=tradingview_widget&symbol=${tradingViewSymbol}&interval=D&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=fafaf7&studies=%5B%5D&theme=light&style=1&timezone=Etc%2FUTC&withdateranges=1&studies_overrides=%7B%7D&overrides=%7B%7D&enabled_features=%5B%5D&disabled_features=%5B%5D&locale=en&utm_source=&utm_medium=widget_new&utm_campaign=chart&utm_term=${tradingViewSymbol}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {ASSETS.map(a => (
          <button
            key={a.symbol}
            onClick={() => setSelectedSymbol(a.symbol)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedSymbol === a.symbol
                ? 'bg-primary text-white dark:text-[#0a0b0d]'
                : 'bg-surface2 text-muted hover:text-ink'
            }`}
          >
            {a.symbol}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <iframe
          src={getChartSrc(selectedSymbol)}
          className="h-[460px] w-full"
          frameBorder="0"
          allowFullScreen
          title={`${selectedSymbol} Price Chart`}
        />
      </div>

      <p className="text-center text-xs text-muted">
        Live chart for {asset.name} ({asset.symbol}) · Powered by TradingView
      </p>
    </div>
  );
}
