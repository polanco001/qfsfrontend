import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp, TrendingDown, RefreshCw, ArrowLeftRight, Wallet, CreditCard,
  Gift, FileText, Search, ArrowDownToLine, ArrowUpFromLine, Lock, Unlock
} from 'lucide-react';

interface Transaction {
  _id: string;
  type: string;
  amount: number;
  currency?: string;
  details?: string;
  timestamp: string;
}

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'topup', label: 'Top up' },
  { id: 'withdraw', label: 'Withdraw' },
  { id: 'buy', label: 'Buy' },
  { id: 'sell', label: 'Sell' },
  { id: 'swap', label: 'Swap' },
  { id: 'stake', label: 'Stake' },
  { id: 'unstake', label: 'Unstake' },
  { id: 'card', label: 'Card' },
  { id: 'medbed', label: 'Medbed' },
  { id: 'giftcard', label: 'Giftcard' },
];

const TYPE_LABELS: Record<string, string> = {
  topup: 'Top Up',
  withdraw: 'Withdrawal',
  buy: 'Crypto Purchase',
  sell: 'Crypto Sale',
  swap: 'Token Swap',
  stake: 'Stake',
  unstake: 'Unstake',
  card: 'Card Purchase',
  medbed: 'Medbed Session',
  giftcard: 'Gift Card Redeem',
};

export function TransactionHistoryPage() {
  const { transactions, fetchTransactions } = useApp();
  const [filter, setFilter] = useState<'all' | 'buy' | 'sell' | 'swap' | 'card' | 'medbed' | 'giftcard' | 'topup' | 'withdraw' | 'stake' | 'unstake'>('all');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const filteredTransactions = transactions.filter((tx) => {
    if (filter !== 'all' && tx.type !== filter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      if (!tx.type.toLowerCase().includes(term) && !tx.details?.toLowerCase().includes(term)) return false;
    }
    return true;
  });

  const getAmountDisplay = (tx: Transaction) => {
    if (tx.type === 'topup' || tx.type === 'sell' || tx.type === 'unstake') {
      return { sign: '+', color: 'text-emerald-600 dark:text-emerald-400' };
    }
    if (tx.type === 'withdraw' || tx.type === 'buy' || tx.type === 'card' || tx.type === 'medbed' || tx.type === 'giftcard' || tx.type === 'stake') {
      return { sign: '-', color: 'text-red-600 dark:text-red-400' };
    }
    return { sign: '', color: 'text-muted' };
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'topup': return <ArrowDownToLine size={17} />;
      case 'withdraw': return <ArrowUpFromLine size={17} />;
      case 'buy': return <TrendingUp size={17} />;
      case 'sell': return <TrendingDown size={17} />;
      case 'swap': return <ArrowLeftRight size={17} />;
      case 'card': return <CreditCard size={17} />;
      case 'medbed': return <Wallet size={17} />;
      case 'giftcard': return <Gift size={17} />;
      case 'stake': return <Lock size={17} />;
      case 'unstake': return <Unlock size={17} />;
      default: return <FileText size={17} />;
    }
  };

  const getDetailsDisplay = (tx: Transaction) => {
    const details = tx.details || '';
    if (tx.type === 'topup') {
      if (/^Admin top-up via panel/i.test(details)) return 'Account top-up completed';
      if (/^Admin top-up of\s+/i.test(details)) return details.replace(/^Admin top-up of\s+(.+?)\s+via panel/i, 'Top-up of $1 completed');
    }
    return details;
  };

  const handleRefresh = async () => {
    setLoading(true);
    await fetchTransactions();
    setLoading(false);
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Transactions</h1>
          <p className="mt-1 text-sm text-muted">Every movement on your account, with date and time.</p>
        </div>
        <button onClick={handleRefresh} disabled={loading} className="qfs-btn qfs-btn-secondary !py-2">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      <div className="qfs-card mb-4 p-4 sm:p-5">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-primary text-white dark:text-[#0a0b0d]'
                  : 'bg-surface2 text-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative mt-4">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transactions..."
            className="qfs-input !pl-10"
          />
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="qfs-card flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface2 text-muted">
            <FileText size={19} />
          </span>
          <p className="mt-3 text-sm font-medium text-ink">No transactions found</p>
          <p className="mt-1 text-xs text-muted">Try a different filter or search term.</p>
        </div>
      ) : (
        <div className="qfs-card divide-y divide-line overflow-hidden">
          {filteredTransactions.map((tx) => {
            const amountDisplay = getAmountDisplay(tx);
            const isCryptoTopup = tx.type === 'topup' && tx.currency && tx.currency !== 'USD';
            const detailsDisplay = getDetailsDisplay(tx);
            return (
              <div key={tx._id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-4 sm:flex-nowrap sm:px-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface2 text-muted">
                    {getIcon(tx.type)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {TYPE_LABELS[tx.type] || tx.type}
                    </p>
                    {detailsDisplay && <p className="mt-0.5 break-words text-xs text-muted">{detailsDisplay}</p>}
                    {tx.currency && <p className="mt-0.5 text-[11px] text-muted">Currency: {tx.currency}</p>}
                  </div>
                </div>
                <div className="ml-12 text-left sm:ml-0 sm:text-right">
                  <p className={`text-sm font-semibold tabular-nums ${amountDisplay.color}`}>
                    {isCryptoTopup
                      ? `${amountDisplay.sign}${tx.amount.toLocaleString('en-US', { maximumFractionDigits: 8 })} ${tx.currency}`
                      : `${amountDisplay.sign}$${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">{new Date(tx.timestamp).toLocaleString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
