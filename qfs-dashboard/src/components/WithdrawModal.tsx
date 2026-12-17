import { useState } from 'react';
import {
  ArrowRight, Loader2, AlertCircle, ShieldCheck, Wallet, Smartphone,
  Mail, Send, CreditCard, Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

interface WithdrawModalProps {
  onClose: () => void;
}

const METHODS = [
  { id: 'crypto', label: 'Crypto', icon: Wallet },
  { id: 'bank', label: 'Bank', icon: CreditCard },
  { id: 'cashapp', label: 'Cash App', icon: Smartphone },
  { id: 'paypal', label: 'PayPal', icon: Mail },
  { id: 'applepay', label: 'Apple Pay', icon: Smartphone },
  { id: 'zelle', label: 'Zelle', icon: Send },
];

export function WithdrawModal({ onClose }: WithdrawModalProps) {
  const { user } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState<'form' | 'loading' | 'limit'>('form');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'crypto' | 'bank' | 'cashapp' | 'paypal' | 'applepay' | 'zelle'>('crypto');
  const [cryptoType, setCryptoType] = useState('BTC');
  const [walletAddress, setWalletAddress] = useState('');
  const [bankDetails, setBankDetails] = useState({
    accountName: '',
    accountNumber: '',
    routingNumber: ''
  });
  const [cashAppTag, setCashAppTag] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');
  const [applePayEmail, setApplePayEmail] = useState('');
  const [zelleEmail, setZelleEmail] = useState('');
  const [error, setError] = useState('');

  const cryptos = ['BTC', 'ETH', 'SOL', 'USDT', 'XRP', 'ADA'];

  const isAmountValid = () => {
    const amt = parseFloat(amount);
    return amt > 0 && amt <= (user?.balance || 0);
  };

  const isFormValid = () => {
    if (!isAmountValid()) return false;
    switch (method) {
      case 'crypto':
        return !!walletAddress.trim();
      case 'bank':
        return !!bankDetails.accountName && !!bankDetails.accountNumber && !!bankDetails.routingNumber;
      case 'cashapp':
        return !!cashAppTag.trim();
      case 'paypal':
        return !!paypalEmail.trim();
      case 'applepay':
        return !!applePayEmail.trim();
      case 'zelle':
        return !!zelleEmail.trim();
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    setError('');
    setStep('loading');

    setTimeout(() => {
      setStep('limit');
    }, 5000);
  };

  if (step === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-10">
        <Loader2 size={32} className="animate-spin text-primary" />
        <p className="text-sm text-muted">Processing your withdrawal...</p>
      </div>
    );
  }

  if (step === 'limit') {
    return (
      <div className="flex flex-col items-center space-y-4 py-4 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
          <AlertCircle size={22} />
        </span>
        <div>
          <p className="text-base font-semibold text-ink">You haven't reached the withdrawal limit.</p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Please contact support to increase your withdrawal limit or for further assistance.
          </p>
        </div>
        <div className="flex w-full gap-2.5 pt-2">
          <button onClick={onClose} className="qfs-btn qfs-btn-secondary flex-1">
            Close
          </button>
          <button
            onClick={() => {
              onClose();
              navigate('/support');
            }}
            className="qfs-btn qfs-btn-primary flex-1"
          >
            Contact support
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="withdraw-amount" className="qfs-label">Amount (USD)</label>
        <input
          id="withdraw-amount"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          min="0"
          className="qfs-input"
        />
        <div className="mt-1.5 flex items-center justify-between text-xs">
          <span className="text-muted">Available: ${(user?.balance || 0).toFixed(2)}</span>
          {amount && !isAmountValid() && <span className="text-red-500">Amount exceeds balance or is invalid.</span>}
        </div>
      </div>

      <div>
        <label className="qfs-label">Method</label>
        <div className="grid grid-cols-3 gap-2">
          {METHODS.map((m) => {
            const Icon = m.icon;
            const active = method === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMethod(m.id as typeof method)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 transition-colors ${
                  active
                    ? 'border-primary bg-blue-50 dark:bg-blue-950/40'
                    : 'border-line bg-surface hover:bg-surface2'
                }`}
              >
                <Icon size={17} className={active ? 'text-primary' : 'text-muted'} />
                <span className="text-xs font-semibold text-ink">{m.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {method === 'crypto' && (
        <div className="space-y-3">
          <div>
            <label htmlFor="withdraw-crypto" className="qfs-label">Crypto type</label>
            <select
              id="withdraw-crypto"
              value={cryptoType}
              onChange={(e) => setCryptoType(e.target.value)}
              className="qfs-input cursor-pointer"
            >
              {cryptos.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="withdraw-address" className="qfs-label">Wallet address</label>
            <input
              id="withdraw-address"
              type="text"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              placeholder={`Enter your ${cryptoType} address`}
              className="qfs-input font-mono text-xs"
            />
          </div>
          <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            Double-check the address. Sending to the wrong address may cause permanent loss.
          </p>
        </div>
      )}

      {method === 'bank' && (
        <div className="space-y-3">
          <div>
            <label htmlFor="bank-name" className="qfs-label">Account name</label>
            <input
              id="bank-name"
              type="text"
              value={bankDetails.accountName}
              onChange={(e) => setBankDetails({ ...bankDetails, accountName: e.target.value })}
              placeholder="Full name on account"
              className="qfs-input"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="bank-account" className="qfs-label">Account number</label>
              <input
                id="bank-account"
                type="text"
                value={bankDetails.accountNumber}
                onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                placeholder="1234567890"
                className="qfs-input"
              />
            </div>
            <div>
              <label htmlFor="bank-routing" className="qfs-label">Routing number</label>
              <input
                id="bank-routing"
                type="text"
                value={bankDetails.routingNumber}
                onChange={(e) => setBankDetails({ ...bankDetails, routingNumber: e.target.value })}
                placeholder="123456789"
                className="qfs-input"
              />
            </div>
          </div>
        </div>
      )}

      {method === 'cashapp' && (
        <div>
          <label htmlFor="withdraw-cashapp" className="qfs-label">Cash App $Cashtag</label>
          <input
            id="withdraw-cashapp"
            type="text"
            value={cashAppTag}
            onChange={(e) => setCashAppTag(e.target.value)}
            placeholder="$yourcashtag"
            className="qfs-input"
          />
        </div>
      )}

      {method === 'paypal' && (
        <div>
          <label htmlFor="withdraw-paypal" className="qfs-label">PayPal email</label>
          <input
            id="withdraw-paypal"
            type="email"
            value={paypalEmail}
            onChange={(e) => setPaypalEmail(e.target.value)}
            placeholder="you@example.com"
            className="qfs-input"
          />
        </div>
      )}

      {method === 'applepay' && (
        <div>
          <label htmlFor="withdraw-applepay" className="qfs-label">Apple Pay email or phone</label>
          <input
            id="withdraw-applepay"
            type="text"
            value={applePayEmail}
            onChange={(e) => setApplePayEmail(e.target.value)}
            placeholder="you@example.com or +1234567890"
            className="qfs-input"
          />
        </div>
      )}

      {method === 'zelle' && (
        <div>
          <label htmlFor="withdraw-zelle" className="qfs-label">Zelle email or phone</label>
          <input
            id="withdraw-zelle"
            type="text"
            value={zelleEmail}
            onChange={(e) => setZelleEmail(e.target.value)}
            placeholder="you@example.com or +1234567890"
            className="qfs-input"
          />
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!isFormValid()}
        className="qfs-btn qfs-btn-primary w-full py-3"
      >
        Request withdrawal <ArrowRight size={15} />
      </button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
        <Lock size={12} /> Your details are encrypted. Withdrawals are reviewed manually.
      </p>
    </div>
  );
}
