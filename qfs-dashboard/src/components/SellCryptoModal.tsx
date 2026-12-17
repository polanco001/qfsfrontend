import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function SellCryptoModal({ onClose }: { onClose: () => void }) {
  const { assets, sellAsset } = useApp();
  const [asset, setAsset] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const assetKeys = Object.keys(assets).filter(key => assets[key] > 0);

  const handleSell = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    setLoading(true);
    setError('');
    const success = await sellAsset(asset, parseFloat(amount));
    setLoading(false);
    if (success) {
      onClose();
    } else {
      setError('Failed to sell. Please try again.');
    }
  };

  return (
    <div className="space-y-5">
      {assetKeys.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          You have no crypto assets to sell yet.
        </p>
      ) : (
        <>
          <div>
            <label htmlFor="sell-asset" className="qfs-label">Asset</label>
            <select
              id="sell-asset"
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              className="qfs-input cursor-pointer"
            >
              {assetKeys.map(key => <option key={key}>{key}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="sell-amount" className="qfs-label">Amount to sell</label>
            <input
              id="sell-amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="qfs-input"
            />
            <p className="mt-1.5 text-xs text-muted">
              Available: <span className="font-semibold text-ink">{assets[asset as keyof typeof assets]} {asset}</span>
            </p>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            onClick={handleSell}
            disabled={loading || !amount || parseFloat(amount) <= 0}
            className="qfs-btn qfs-btn-primary w-full py-3"
          >
            {loading && <Loader2 size={15} className="animate-spin" />}
            {loading ? 'Selling...' : `Sell ${asset}`}
          </button>
        </>
      )}
    </div>
  );
}
