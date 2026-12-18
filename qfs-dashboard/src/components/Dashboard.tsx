import { useState, useEffect } from 'react';
import {
  ArrowUpRight, ChevronRight, CreditCard, Eye, EyeOff, Gem, Percent, Repeat,
  ShieldAlert, TrendingDown, Wallet, X
} from 'lucide-react';
import { Modal } from './Modal';
import { BuyCryptoModal } from './BuyCryptoModal';
import { ConnectWalletModal } from './ConnectWalletModal';
import { WithdrawModal } from './WithdrawModal';
import { SwapPage } from './SwapPage';
import { SellCryptoModal } from './SellCryptoModal';
import { LivePriceChart } from './LivePriceChart';
import { StakingPage } from './StakingPage';
import { PaymentCardsModal } from './PaymentCardsModal';
import { PortfolioPerformance } from './PortfolioPerformance';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const ASSET_ICONS: Record<string, string> = {
  BTC: '₿', ETH: 'Ξ', SOL: '◎', USDT: '₮', ADA: '₳', XRP: '✕',
  DOGE: 'Ð', BNB: 'BNB', LTC: 'Ł', DOT: '●', TRX: 'T', LINK: '⬡', MATIC: 'M', SHIB: 'SHIB'
};

const ASSET_NAMES: Record<string, string> = {
  BTC: 'Bitcoin', ETH: 'Ethereum', SOL: 'Solana', USDT: 'Tether', ADA: 'Cardano',
  XRP: 'Ripple', DOGE: 'Dogecoin', BNB: 'BNB', LTC: 'Litecoin', DOT: 'Polkadot',
  TRX: 'TRON', LINK: 'Chainlink', MATIC: 'Polygon', SHIB: 'Shiba Inu'
};

const ASSET_TONES: Record<string, string> = {
  BTC: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
  ETH: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400',
  SOL: 'bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400',
  USDT: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
  XRP: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  DOGE: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-950/40 dark:text-yellow-400',
};

const WATCHLIST = ['BTC', 'ETH', 'SOL', 'XRP', 'DOGE'];

export function Dashboard() {
  const { user, fetchUser, assets, livePrices, fetchLivePrices, fetchStakes } = useApp();
  const navigate = useNavigate();
  const [showBuyCrypto, setShowBuyCrypto] = useState(false);
  const [showConnectWallet, setShowConnectWallet] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showKYCAlert, setShowKYCAlert] = useState(false);
  const [showSwap, setShowSwap] = useState(false);
  const [showSell, setShowSell] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [chartSymbol, setChartSymbol] = useState('BTC');
  const [showStaking, setShowStaking] = useState(false);
  const [showCards, setShowCards] = useState(false);
  const [showPromo, setShowPromo] = useState(true);
  const [hideBalances, setHideBalances] = useState(false);
  const [pricesLoading, setPricesLoading] = useState(true);
  const [stakeSummary, setStakeSummary] = useState({ count: 0, totalValue: 0, assetCount: 0 });

  useEffect(() => {
    if (user) fetchUser();
    fetchLivePrices().finally(() => setPricesLoading(false));
  }, []);

  useEffect(() => {
    if (Object.keys(livePrices).length > 0) loadStakeSummary();
  }, [livePrices]);

  const loadStakeSummary = async () => {
    const stakes = await fetchStakes();
    let totalValue = 0;
    const assetSet = new Set<string>();
    stakes.forEach(stake => {
      totalValue += stake.amount * (livePrices[stake.asset] || 0);
      assetSet.add(stake.asset);
    });
    setStakeSummary({
      count: stakes.length,
      totalValue,
      assetCount: assetSet.size
    });
  };

  const handleActionClick = (actionId: string) => {
    if (actionId === 'sell') setShowSell(true);
    else if (actionId === 'swap') setShowSwap(true);
    else if (actionId === 'connect') setShowConnectWallet(true);
    else if (actionId === 'card') setShowCards(true);
    else if (actionId === 'withdraw') {
      if (!user?.kycCompleted) setShowKYCAlert(true);
      else setShowWithdraw(true);
    }
  };

  const handleAssetClick = (asset: string) => {
    setChartSymbol(asset);
    setShowChart(true);
  };

  const cashBalance = Number(user?.balance ?? 0);
  const totalAssetValue = Object.keys(assets).reduce((total, asset) => {
    return total + (assets[asset as keyof typeof assets] || 0) * (livePrices[asset] || 0);
  }, 0);
  const totalPortfolioValue = cashBalance + totalAssetValue + stakeSummary.totalValue;

  const watchlist = (WATCHLIST.filter(symbol => livePrices[symbol] != null).length
    ? WATCHLIST.filter(symbol => livePrices[symbol] != null)
    : Object.keys(livePrices)
  ).slice(0, 5);

  const moreActions = [
    { id: 'sell', label: 'Sell', icon: TrendingDown },
    { id: 'swap', label: 'Swap', icon: Repeat },
    { id: 'withdraw', label: 'Withdraw', icon: ArrowUpRight },
    { id: 'connect', label: 'Connect', icon: Wallet },
    { id: 'card', label: 'Add card', icon: CreditCard },
  ];

  const fmt = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const mask = (n: number) => hideBalances ? '••••••' : `$${fmt(n)}`;

  return (
    <>
      <div className="mx-auto max-w-3xl rounded-[28px] border border-line bg-surface p-5 sm:p-7 lg:p-9">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm text-muted">Total portfolio value</p>
              <button
                onClick={() => setHideBalances((value) => !value)}
                aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
                aria-pressed={hideBalances}
                className="rounded-full p-1 text-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                {hideBalances ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <p className="mt-1 text-[38px] font-semibold leading-none tracking-[-0.045em] tabular-nums text-ink sm:text-[52px]">
              {hideBalances ? '••••••' : `$${fmt(totalPortfolioValue)}`}
            </p>
          </div>
          <button
            onClick={() => setShowStaking(true)}
            className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0052FF]/10 px-3 py-2 text-xs font-semibold text-[#0052FF] transition-colors hover:bg-[#0052FF]/15 dark:text-[#8fb0ff] sm:text-sm"
          >
            <Percent size={15} /> Earn 3.75%
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 divide-x divide-line border-y border-line py-3.5">
          <div className="pr-3">
            <p className="text-[11px] text-muted">Available in cash</p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-ink">{mask(cashBalance)}</p>
          </div>
          <div className="px-3">
            <p className="text-[11px] text-muted">In crypto</p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-ink">{mask(totalAssetValue)}</p>
          </div>
          <div className="pl-3">
            <p className="text-[11px] text-muted">In stake</p>
            <p className="mt-1 text-sm font-semibold tabular-nums text-ink">{mask(stakeSummary.totalValue)}</p>
          </div>
        </div>

        <PortfolioPerformance hideValues={hideBalances} />

        {showPromo && (
          <div className="relative mt-7 overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-[0_20px_45px_-38px_rgba(0,0,0,0.5)]">
            <button
              onClick={() => setShowPromo(false)}
              aria-label="Dismiss promotion"
              className="absolute right-3.5 top-3.5 rounded-full p-1.5 text-ink/70 transition-colors hover:bg-surface2 hover:text-ink"
            >
              <X size={18} />
            </button>
            <div className="flex items-center justify-between gap-3 pr-6">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold tracking-tight text-ink">Trade AI, China, & more</h2>
                <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted">
                  Access top market themes with our newest assets.
                </p>
              </div>
              <div className="relative h-20 w-24 shrink-0" aria-hidden="true">
                <span className="absolute left-2 top-6 h-12 w-12 rotate-12 rounded-xl bg-blue-100 dark:bg-blue-950/60" />
                <span className="absolute left-7 top-2 h-12 w-12 rotate-45 rounded-xl bg-blue-200/80 dark:bg-blue-900/60" />
                <span className="absolute left-10 top-8 h-10 w-10 rotate-[18deg] rounded-xl bg-[#0052FF]/80" />
                <Gem className="absolute inset-0 m-auto h-8 w-8 text-white drop-shadow" />
              </div>
            </div>
            <div className="pointer-events-none absolute inset-x-4 -bottom-2 h-3 rounded-b-2xl border border-line bg-surface2/60" />
          </div>
        )}

        <div className="mt-7">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface2 text-ink">
                <Wallet size={18} />
              </span>
              <h2 className="text-lg font-semibold text-ink">Crypto</h2>
            </div>
            <p className="text-lg font-semibold tabular-nums text-ink">{mask(totalAssetValue)}</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowStaking(true)}
              className="rounded-2xl bg-surface2 p-4 text-left transition-colors hover:bg-line/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">Earning</span>
                <span className="h-5 w-5 rounded-full border-[2.5px] border-emerald-600 border-r-transparent" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm text-emerald-600 dark:text-emerald-400">
                {stakeSummary.count > 0
                  ? `${hideBalances ? '••••••' : `$${fmt(stakeSummary.totalValue)}`} staked`
                  : '<$0.01/mo'}
              </p>
            </button>

            <button
              onClick={() => {
                if (!user?.kycCompleted) setShowKYCAlert(true);
                else setShowWithdraw(true);
              }}
              className="rounded-2xl bg-surface2 p-4 text-left transition-colors hover:bg-line/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">Borrow</span>
                <span className="h-5 w-5 rounded-full border-[2.5px] border-line bg-surface" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm text-muted">Get cash</p>
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-line pt-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-muted">Watchlist</h2>
            <button
              onClick={() => setShowChart(true)}
              aria-label="Open market chart"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-surface2 text-ink transition-colors hover:bg-line/50"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowBuyCrypto(true)}
              className="rounded-full bg-[#0052FF]/10 py-3.5 text-sm font-semibold text-[#0052FF] transition-colors hover:bg-[#0052FF]/15 dark:text-[#8fb0ff]"
            >
              Deposit
            </button>
            <button
              onClick={() => setShowBuyCrypto(true)}
              className="rounded-full bg-[#0052FF] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0043d1]"
            >
              Buy & sell
            </button>
          </div>

          <div className="mt-3 divide-y divide-line">
            {watchlist.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted">
                {pricesLoading ? 'Market prices are loading...' : 'Market prices are unavailable right now.'}
              </p>
            ) : (
              watchlist.map(symbol => (
                <button
                  key={symbol}
                  onClick={() => handleAssetClick(symbol)}
                  className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-surface2"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        ASSET_TONES[symbol] || 'bg-[#0052FF]/10 text-[#0052FF] dark:text-[#8fb0ff]'
                      }`}
                    >
                      {ASSET_ICONS[symbol] || symbol[0]}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{ASSET_NAMES[symbol] || symbol}</p>
                      <p className="text-xs text-muted">{symbol}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold tabular-nums text-ink">
                      ${fmt(livePrices[symbol] || 0)}
                    </p>
                    <p className="text-xs text-muted">Market price</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <nav
        aria-label="Quick actions"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur lg:left-[260px]"
      >
        <div className="mx-auto grid w-full max-w-3xl grid-cols-5 gap-1 px-2 py-2 sm:px-4">
          {moreActions.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => handleActionClick(action.id)}
                className="flex flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 text-ink/70 transition-colors hover:bg-surface2 hover:text-ink"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface2 text-ink">
                  <Icon size={17} />
                </span>
                <span className="text-[10px] font-medium sm:text-[11px]">{action.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <Modal isOpen={showBuyCrypto} onClose={() => setShowBuyCrypto(false)} title="Buy Cryptocurrency"><BuyCryptoModal onClose={() => setShowBuyCrypto(false)} /></Modal>
      <Modal isOpen={showConnectWallet} onClose={() => setShowConnectWallet(false)} title="Connect Wallet"><ConnectWalletModal onClose={() => setShowConnectWallet(false)} /></Modal>
      <Modal isOpen={showWithdraw} onClose={() => setShowWithdraw(false)} title="Withdraw Funds"><WithdrawModal onClose={() => setShowWithdraw(false)} /></Modal>
      <Modal isOpen={showSwap} onClose={() => setShowSwap(false)} title="Swap Tokens"><SwapPage /></Modal>
      <Modal isOpen={showSell} onClose={() => setShowSell(false)} title="Sell Crypto"><SellCryptoModal onClose={() => setShowSell(false)} /></Modal>
      <Modal isOpen={showChart} onClose={() => setShowChart(false)} title="Live Price Chart"><LivePriceChart onClose={() => setShowChart(false)} defaultSymbol={chartSymbol} /></Modal>
      <Modal isOpen={showStaking} onClose={() => setShowStaking(false)} title="Staking"><StakingPage /></Modal>
      <Modal isOpen={showCards} onClose={() => setShowCards(false)} title="Payment Cards"><PaymentCardsModal /></Modal>

      <Modal isOpen={showKYCAlert} onClose={() => setShowKYCAlert(false)} title="KYC Required">
        <div className="flex flex-col items-center space-y-4 py-2 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
            <ShieldAlert size={22} />
          </span>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            You must complete KYC verification before you can withdraw funds.
          </p>
          <div className="flex w-full gap-3 pt-1">
            <button
              onClick={() => setShowKYCAlert(false)}
              className="qfs-btn qfs-btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              onClick={() => { setShowKYCAlert(false); navigate('/kyc'); }}
              className="qfs-btn qfs-btn-primary flex-1"
            >
              Go to KYC
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
