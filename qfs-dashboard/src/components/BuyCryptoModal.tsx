import { useState, useEffect } from 'react';
import { ShieldCheck, ExternalLink, Copy, Check, RefreshCw, CreditCard } from 'lucide-react';

interface BuyCryptoModalProps {
  onClose: () => void;
  userEmail?: string;
}

const WALLETS = {
  btc: 'bc1qq8h0yqzt3r7543wnjr63va77pd3lyfqdmt9zmz',
  eth: '0x79152da483747c96f9c7c375117abe3461368800',
  sol: 'Er7AH3YPnncoTY3DrD793hRGNZHeEr2BGHQtL4erPqah',
  ada: '0x79152da483747c96f9c7c375117abe3461368800',
  xrp: 'rQHrmfjM96NkenhQ9YeL24hUBZznCMZ356',
};

const CRYPTOS = [
  { id: 'btc', name: 'Bitcoin', symbol: 'BTC', icon: '₿', price: 67234.56, color: '#f7931a' },
  { id: 'eth', name: 'Ethereum', symbol: 'ETH', icon: 'Ξ', price: 3456.78, color: '#627eea' },
  { id: 'sol', name: 'Solana', symbol: 'SOL', icon: '◎', price: 142.34, color: '#9945ff' },
  { id: 'ada', name: 'Cardano', symbol: 'ADA', icon: '₳', price: 0.58, color: '#0033ad' },
  { id: 'xrp', name: 'XRP', symbol: 'XRP', icon: '✕', price: 0.52, color: '#23292f' },
];

const PROVIDERS = [
  { id: 'exolix', name: 'Exolix', icon: ShieldCheck, desc: 'Anonymous' },
  { id: 'changenow', name: 'ChangeNOW', icon: RefreshCw, desc: 'Card' },
  { id: 'moonpay', name: 'MoonPay', icon: CreditCard, desc: 'Card / Bank' },
];

export function BuyCryptoModal({ onClose }: BuyCryptoModalProps) {
  const [selectedCrypto, setSelectedCrypto] = useState('btc');
  const [amount, setAmount] = useState('');
  const [provider, setProvider] = useState('exolix');
  const [estimatedCrypto, setEstimatedCrypto] = useState('0');
  const [copied, setCopied] = useState(false);

  const crypto = CRYPTOS.find(c => c.id === selectedCrypto)!;
  const walletAddress = WALLETS[selectedCrypto as keyof typeof WALLETS];

  useEffect(() => {
    if (amount && crypto) {
      setEstimatedCrypto((parseFloat(amount) / crypto.price).toFixed(6));
    } else {
      setEstimatedCrypto('0');
    }
  }, [amount, selectedCrypto]);

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleBuy = () => {
    if (provider === 'moonpay') {
      navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      window.open('https://buy.moonpay.com', '_blank');
      return;
    }

    let url = '';
    switch (provider) {
      case 'exolix':
        url = `https://exolix.com/?to=${selectedCrypto.toUpperCase()}&address=${walletAddress}&amount=${amount}`;
        break;
      case 'changenow':
        url = `https://changenow.io/?to=${selectedCrypto.toLowerCase()}&address=${walletAddress}&amount=${amount}&from=usd`;
        break;
    }
    if (url) window.open(url, '_blank');
  };

  return (
    <div className="space-y-5">
      <p className="-mt-1 text-xs text-muted">No KYC · Funds are sent directly to your wallet</p>

      <div>
        <label className="qfs-label">Coin</label>
        <div className="grid grid-cols-5 gap-2">
          {CRYPTOS.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedCrypto(c.id)}
              className={`rounded-xl border px-2 py-2.5 text-center transition-colors ${
                selectedCrypto === c.id
                  ? 'border-primary bg-blue-50 dark:bg-blue-950/40'
                  : 'border-line bg-surface hover:bg-surface2'
              }`}
            >
              <div className="text-lg font-semibold leading-none" style={{ color: c.color }}>{c.icon}</div>
              <div className="mt-1.5 text-[11px] font-semibold text-ink">{c.symbol}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="buy-amount" className="qfs-label">
          Amount in USD <span className="font-normal text-muted/70">(optional)</span>
        </label>
        <input
          id="buy-amount"
          type="number"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="100"
          inputMode="decimal"
          className="qfs-input"
        />
        {amount && parseFloat(amount) > 0 && (
          <p className="mt-2 text-xs text-muted">
            Estimated: <span className="font-semibold text-ink">{estimatedCrypto} {crypto.symbol}</span>
          </p>
        )}
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          {['50', '100', '250', '500'].map(a => (
            <button
              key={a}
              onClick={() => setAmount(a)}
              className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                amount === a
                  ? 'border-primary bg-blue-50 text-primary dark:bg-blue-950/40'
                  : 'border-line text-muted hover:bg-surface2 hover:text-ink'
              }`}
            >
              ${a}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="qfs-label">Provider</label>
        <div className="grid grid-cols-3 gap-2">
          {PROVIDERS.map(p => {
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                onClick={() => setProvider(p.id)}
                className={`rounded-xl border px-2 py-3 text-center transition-colors ${
                  provider === p.id
                    ? 'border-primary bg-blue-50 dark:bg-blue-950/40'
                    : 'border-line bg-surface hover:bg-surface2'
                }`}
              >
                <Icon size={17} className="mx-auto text-muted" />
                <div className="mt-1.5 text-xs font-semibold text-ink">{p.name}</div>
                <div className="mt-0.5 text-[10px] text-muted">{p.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-3.5">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-xs font-semibold text-ink">{crypto.symbol} wallet address</p>
          <button
            onClick={copyAddress}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <p className="break-all font-mono text-[11px] leading-relaxed text-muted">{walletAddress}</p>
      </div>

      {provider === 'moonpay' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
          The address above is copied automatically — paste it on MoonPay to complete your purchase.
        </div>
      )}

      <button onClick={handleBuy} className="qfs-btn qfs-btn-primary w-full py-3">
        {provider === 'moonpay' ? 'Copy address & open MoonPay' : `Buy ${crypto.symbol} via ${PROVIDERS.find(p => p.id === provider)?.name}`}
        <ExternalLink size={15} />
      </button>

      <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted">
        <ShieldCheck size={13} /> No KYC · Direct to your wallet
      </p>
    </div>
  );
}
