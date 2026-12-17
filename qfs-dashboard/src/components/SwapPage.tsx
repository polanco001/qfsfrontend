import { useState, useEffect } from 'react';
import { ArrowDownUp, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { API_URL } from '../api';

export function SwapPage() {
  const { user, assets, swapAssets, convertToAsset, fetchAssets } = useApp();
  const [fromToken, setFromToken] = useState<string>('USD');
  const [toToken, setToToken] = useState<string>('BTC');
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [livePrices, setLivePrices] = useState<Record<string, number>>({});
  const [pricesLoading, setPricesLoading] = useState(false);

  const tokens = [
    { symbol: 'USD', name: 'US Dollar' },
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

  useEffect(() => {
    fetchAssets();
    fetchLivePrices();
  }, []);

  const fetchLivePrices = async () => {
    setPricesLoading(true);
    try {
      const res = await fetch(`${API_URL}/user/prices`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLivePrices(data);
      }
    } catch (err) {
      console.error('Failed to fetch prices:', err);
    } finally {
      setPricesLoading(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(fetchLivePrices, 60000);
    return () => clearInterval(interval);
  }, []);

  const getPrice = (symbol: string) => {
    if (symbol === 'USD') return 1;
    return livePrices[symbol] || 1;
  };

  const getBalance = (symbol: string) => {
    if (symbol === 'USD') return user?.balance || 0;
    return assets[symbol as keyof typeof assets] || 0;
  };

  useEffect(() => {
    if (fromAmount && !isNaN(parseFloat(fromAmount))) {
      const fromPrice = getPrice(fromToken);
      const toPrice = getPrice(toToken);
      const rate = fromPrice / toPrice;
      setToAmount((parseFloat(fromAmount) * rate).toFixed(8));
    } else {
      setToAmount('');
    }
  }, [fromAmount, fromToken, toToken, livePrices]);

  const swapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount('');
    setToAmount('');
    setError('');
    setNotice('');
  };

  const handleSwap = async () => {
    setNotice('');
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    const amount = parseFloat(fromAmount);

    if (fromToken === 'USD') {
      if ((user?.balance || 0) < amount) {
        setError('Insufficient USD balance.');
        return;
      }
      setLoading(true);
      setError('');
      const success = await convertToAsset(toToken, amount);
      setLoading(false);
      if (success) {
        setNotice('Conversion completed successfully.');
        setFromAmount('');
        setToAmount('');
        fetchLivePrices();
      } else {
        setError('Conversion failed. Please try again.');
      }
    } else {
      if ((assets[fromToken as keyof typeof assets] || 0) < amount) {
        setError(`Insufficient ${fromToken} balance.`);
        return;
      }
      setLoading(true);
      setError('');
      const success = await swapAssets(fromToken, toToken, amount);
      setLoading(false);
      if (success) {
        setNotice('Swap completed successfully.');
        setFromAmount('');
        setToAmount('');
        fetchLivePrices();
      } else {
        setError('Swap failed. Please try again.');
      }
    }
  };

  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink">Swap / Convert</h2>
            <p className="mt-0.5 text-xs text-muted">Exchange between cash and crypto at live rates</p>
          </div>
          <button
            onClick={fetchLivePrices}
            disabled={pricesLoading}
            aria-label="Refresh prices"
            className="rounded-lg border border-line p-2 text-muted transition-colors hover:bg-surface2 hover:text-ink"
          >
            <RefreshCw size={15} className={pricesLoading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="rounded-xl border border-line bg-surface2 p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-muted">From</span>
            <span className="text-muted">
              {fromToken === 'USD' ? `Balance: $${(user?.balance || 0).toFixed(2)}` : `Balance: ${getBalance(fromToken).toFixed(6)} ${fromToken}`}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <select
              value={fromToken}
              onChange={(e) => setFromToken(e.target.value)}
              className="qfs-input !w-[92px] !cursor-pointer !px-2.5 !py-2 !text-sm !font-semibold"
            >
              {tokens.map(t => <option key={t.symbol} value={t.symbol}>{t.symbol}</option>)}
            </select>
            <input
              type="number"
              value={fromAmount}
              onChange={(e) => { setFromAmount(e.target.value); setError(''); setNotice(''); }}
              placeholder="0.0"
              className="min-w-0 flex-1 bg-transparent text-right text-2xl font-semibold tabular-nums text-ink outline-none placeholder:text-muted/50"
            />
          </div>
          <p className="mt-2 text-right text-[11px] text-muted">1 {fromToken} ≈ ${fmt(getPrice(fromToken))}</p>
        </div>

        <div className="relative z-10 -my-2.5 flex justify-center">
          <button
            onClick={swapTokens}
            aria-label="Swap direction"
            className="rounded-full border border-line bg-surface p-2 text-muted shadow-sm transition-colors hover:text-ink"
          >
            <ArrowDownUp size={16} />
          </button>
        </div>

        <div className="rounded-xl border border-line bg-surface2 p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-muted">To</span>
            <span className="text-muted">Balance: {getBalance(toToken).toFixed(6)} {toToken}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <select
              value={toToken}
              onChange={(e) => setToToken(e.target.value)}
              className="qfs-input !w-[92px] !cursor-pointer !px-2.5 !py-2 !text-sm !font-semibold"
            >
              {tokens.map(t => <option key={t.symbol} value={t.symbol}>{t.symbol}</option>)}
            </select>
            <input
              type="number"
              value={toAmount}
              readOnly
              placeholder="0.0"
              className="min-w-0 flex-1 bg-transparent text-right text-2xl font-semibold tabular-nums text-ink outline-none placeholder:text-muted/50"
            />
          </div>
          <p className="mt-2 text-right text-[11px] text-muted">1 {toToken} ≈ ${fmt(getPrice(toToken))}</p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}
        {notice && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
            {notice}
          </div>
        )}

        <button
          onClick={handleSwap}
          disabled={loading || !fromAmount || parseFloat(fromAmount) <= 0}
          className="qfs-btn qfs-btn-primary mt-5 w-full py-3"
        >
          {loading ? 'Processing...' : fromToken === 'USD' ? 'Convert to crypto' : 'Swap tokens'}
        </button>
      </div>
    </div>
  );
}
