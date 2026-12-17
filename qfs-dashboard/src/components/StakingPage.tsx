import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Loader2, RefreshCw, Lock, TrendingUp, AlertCircle } from 'lucide-react';
import { API_URL } from '../api';

interface Stake {
  _id: string;
  asset: string;
  amount: number;
  startDate: string;
  apy: number;
  stakingPeriod: string;
  status: string;
}

const PERIODS = [
  { value: '30', label: '30 days', apy: 5 },
  { value: '90', label: '90 days', apy: 7 },
  { value: '180', label: '180 days', apy: 10 },
  { value: '365', label: '365 days', apy: 15 },
];

export function StakingPage() {
  const { assets, livePrices, fetchAssets, fetchLivePrices } = useApp();
  const [stakes, setStakes] = useState<Stake[]>([]);
  const [selectedAsset, setSelectedAsset] = useState('BTC');
  const [amount, setAmount] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [staking, setStaking] = useState(false);
  const [unstakingId, setUnstakingId] = useState<string | null>(null);

  const assetKeys = Object.keys(assets).filter(key => assets[key] > 0);

  const fetchStakes = async () => {
    try {
      const res = await fetch(`${API_URL}/user/staking`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setStakes(data);
      }
    } catch (err) {
      console.error('Failed to fetch stakes:', err);
    }
  };

  useEffect(() => {
    fetchAssets();
    fetchLivePrices();
    fetchStakes();
  }, []);

  const handleStake = async () => {
    setNotice('');
    if (!amount || parseFloat(amount) <= 0) {
      setError('Enter a valid amount');
      return;
    }
    if (!selectedAsset || (assets[selectedAsset] || 0) < parseFloat(amount)) {
      setError('Insufficient balance');
      return;
    }

    setStaking(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/user/stake`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ asset: selectedAsset, amount: parseFloat(amount), stakingPeriod: selectedPeriod })
      });
      const data = await res.json();
      if (data.success) {
        setNotice('Staked successfully.');
        setAmount('');
        fetchAssets();
        fetchStakes();
      } else {
        setError(data.error || 'Staking failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setStaking(false);
    }
  };

  const handleUnstake = async (stakeId: string) => {
    if (!confirm('Are you sure you want to unstake? You will receive your asset plus any earned interest.')) return;
    setUnstakingId(stakeId);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`${API_URL}/user/unstake/${stakeId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotice('Unstaked successfully.');
        fetchAssets();
        fetchStakes();
      } else {
        setError(data.error || 'Unstaking failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setUnstakingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Staking &amp; Earnings</h1>
          <p className="mt-1 text-sm text-muted">Earn passive income by staking your crypto assets.</p>
        </div>
        <button onClick={fetchStakes} className="qfs-btn qfs-btn-secondary !py-2">
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="qfs-card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">Stake Asset</h2>
          <p className="mt-0.5 text-xs text-muted">Choose an asset, amount, and lock period.</p>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="stake-asset" className="qfs-label">Asset</label>
              <select
                id="stake-asset"
                value={selectedAsset}
                onChange={(e) => setSelectedAsset(e.target.value)}
                className="qfs-input cursor-pointer"
              >
                {assetKeys.length === 0 ? (
                  <option>No assets available</option>
                ) : (
                  assetKeys.map(key => <option key={key}>{key}</option>)
                )}
              </select>
              {selectedAsset && (
                <p className="mt-1.5 text-xs text-muted">
                  Available: <span className="font-medium text-ink">{(assets[selectedAsset] || 0).toFixed(6)} {selectedAsset}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="stake-amount" className="qfs-label">Amount</label>
              <input
                id="stake-amount"
                type="number"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setError(''); }}
                placeholder={(assets[selectedAsset] || 0).toFixed(6)}
                className="qfs-input"
              />
            </div>

            <div>
              <span className="qfs-label">Staking period</span>
              <div className="grid grid-cols-2 gap-2.5">
                {PERIODS.map(period => (
                  <button
                    key={period.value}
                    type="button"
                    onClick={() => setSelectedPeriod(period.value)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selectedPeriod === period.value
                        ? 'border-primary bg-blue-50/70 dark:bg-blue-950/30'
                        : 'border-line bg-surface hover:bg-surface2'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-ink">{period.label}</span>
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{period.apy}% APY</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStake}
              disabled={staking || !amount || parseFloat(amount) <= 0 || assetKeys.length === 0}
              className="qfs-btn qfs-btn-primary w-full py-3"
            >
              {staking ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
              {staking ? 'Staking...' : 'Stake Now'}
            </button>
          </div>
        </section>

        <section className="qfs-card flex flex-col p-5 sm:p-6">
          <h2 className="text-base font-semibold text-ink">Active Stakes</h2>
          <p className="mt-0.5 text-xs text-muted">Your current staking positions.</p>

          {stakes.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface2 text-muted">
                <Lock size={18} />
              </span>
              <p className="mt-3 text-sm font-medium text-ink">No active stakes</p>
              <p className="mt-1 text-xs text-muted">Start staking to earn rewards on your assets.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {stakes.map(stake => (
                <div key={stake._id} className="rounded-xl border border-line bg-surface2 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold tabular-nums text-ink">
                        {stake.amount.toFixed(6)} {stake.asset}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {stake.stakingPeriod} days · {stake.apy}% APY
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        Started {new Date(stake.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleUnstake(stake._id)}
                      disabled={unstakingId === stake._id}
                      className="qfs-btn !px-3 !py-1.5 text-xs border border-line bg-surface text-ink hover:bg-line/40"
                    >
                      {unstakingId === stake._id ? <Loader2 size={13} className="animate-spin" /> : null}
                      {unstakingId === stake._id ? 'Unstaking...' : 'Unstake'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-line bg-surface2 px-3.5 py-3">
            <TrendingUp size={15} className="mt-0.5 shrink-0 text-muted" />
            <p className="text-xs leading-relaxed text-muted">
              Rewards are calculated daily and added to your stake. You can unstake anytime to receive your assets plus any accrued interest.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
