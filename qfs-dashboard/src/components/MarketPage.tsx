export function MarketPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Market</h1>
        <p className="mt-1 text-sm text-muted">Live trading chart for BTC/USDT, powered by TradingView.</p>
      </div>
      <div className="qfs-card overflow-hidden">
        <iframe
          src="https://www.tradingview.com/widgetembed/?frameElementId=tradingview_widget&symbol=BINANCE%3ABTCUSDT&interval=D&hidesidetoolbar=0&symboledit=1&saveimage=1&toolbarbg=f1f3f6&studies=%5B%5D&theme=light&style=1&timezone=Etc%2FUTC&withdateranges=1&studies_overrides=%7B%7D&overrides=%7B%7D&enabled_features=%5B%5D&disabled_features=%5B%5D&locale=en&utm_source=&utm_medium=widget_new&utm_campaign=chart&utm_term=BINANCE%3ABTCUSDT"
          className="h-[600px] w-full"
          frameBorder="0"
          allowFullScreen
          title="TradingView Chart"
        />
      </div>
    </div>
  );
}
