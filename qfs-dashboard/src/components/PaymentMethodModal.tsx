import { useState, useEffect } from 'react';
import { AlertCircle, Check, Copy, Loader2, Upload } from 'lucide-react';
import { API_URL } from '../api';

interface PaymentMethodModalProps {
  amount?: number;
  onClose: () => void;
  onComplete: () => void;
}

interface PaymentMethod {
  id: string;
  name: string;
  symbol: string;
  address: string;
  icon: string;
}

const METHOD_META = [
  { id: 'btc', name: 'Bitcoin', symbol: 'BTC', icon: '₿' },
  { id: 'eth', name: 'Ethereum', symbol: 'ETH', icon: 'Ξ' },
  { id: 'xrp', name: 'Ripple', symbol: 'XRP', icon: '✕' },
  { id: 'xlm', name: 'Stellar', symbol: 'XLM', icon: 'X' },
  { id: 'sol', name: 'Solana', symbol: 'SOL', icon: '◎' },
  { id: 'rave', name: 'Rave', symbol: 'RAVE', icon: 'R' },
];

export function PaymentMethodModal({ amount, onClose, onComplete }: PaymentMethodModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);
  const [wallets, setWallets] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/settings`)
      .then(r => r.json())
      .then(d => setWallets(d.wallets || {}))
      .catch(() => {});
  }, []);

  const paymentMethods: PaymentMethod[] = METHOD_META.map(m => ({
    ...m,
    address: wallets[m.symbol] || '',
  }));

  const handleCopyAddress = () => {
    if (selectedMethod?.address) {
      navigator.clipboard.writeText(selectedMethod.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setScreenshot(e.target.files[0]);
      setError('');
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (!selectedMethod || !screenshot) {
      setError('Please select a method and upload a screenshot.');
      return;
    }
    const token = localStorage.getItem('token');
    if (!token) {
      setError('You must be logged in.');
      return;
    }
    setSubmitting(true);
    const formData = new FormData();
    formData.append('screenshot', screenshot);
    formData.append('method', selectedMethod.symbol);
    formData.append('amount', amount?.toString() || '0');

    try {
      const res = await fetch(`${API_URL}/user/payment/submit`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        onComplete();
      } else {
        setError(data.error || 'Payment submission failed.');
      }
    } catch (err) {
      setError('Network error. Check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedMethod) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted">
          Select your preferred payment method{amount ? ` for $${amount.toLocaleString()}` : ''}.
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {paymentMethods.map((method) => (
            <button
              key={method.id}
              onClick={() => { setSelectedMethod(method); setError(''); }}
              disabled={!method.address}
              className="qfs-card p-4 text-left transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface2 text-base font-semibold text-ink">
                {method.icon}
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">{method.symbol}</p>
              <p className="text-xs text-muted">{method.name}</p>
            </button>
          ))}
        </div>
        {paymentMethods.every(m => !m.address) && (
          <p className="text-center text-xs text-muted">No payment methods are available right now.</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-xl border border-line bg-surface2 p-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-base font-semibold text-ink">
          {selectedMethod.icon}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{selectedMethod.name}</p>
          {amount ? <p className="text-xs text-muted">Amount due: ${amount.toLocaleString()}</p> : null}
        </div>
      </div>

      <div>
        <label htmlFor="payment-wallet-address" className="qfs-label">Wallet address</label>
        <div className="flex gap-2">
          <input
            id="payment-wallet-address"
            type="text"
            value={selectedMethod.address}
            readOnly
            className="qfs-input flex-1 font-mono text-xs"
          />
          <button onClick={handleCopyAddress} className="qfs-btn qfs-btn-secondary shrink-0 !px-3.5">
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <p className="mt-1.5 text-xs text-muted">Send the exact amount to this address.</p>
      </div>

      <div>
        <span className="qfs-label">Payment screenshot</span>
        <label className={`flex h-28 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 text-center transition-colors ${
          screenshot
            ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/20'
            : 'border-line bg-surface2 hover:border-primary'
        }`}>
          <Upload size={19} className="text-muted" />
          <span className="max-w-full truncate text-sm font-medium text-ink">
            {screenshot ? screenshot.name : 'Click to upload screenshot'}
          </span>
          <span className="text-xs text-muted">{screenshot ? 'Click to change' : 'PNG or JPG'}</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <AlertCircle size={14} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex gap-2.5">
        <button
          onClick={() => { setSelectedMethod(null); setError(''); }}
          disabled={submitting}
          className="qfs-btn qfs-btn-secondary flex-1"
        >
          Change method
        </button>
        <button
          onClick={handleSubmit}
          disabled={!screenshot || submitting}
          className="qfs-btn qfs-btn-primary flex-1"
        >
          {submitting && <Loader2 size={15} className="animate-spin" />}
          {submitting ? 'Submitting...' : 'Submit payment'}
        </button>
      </div>
    </div>
  );
}

export default PaymentMethodModal;
