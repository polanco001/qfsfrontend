import { useState, useEffect } from 'react';
import { AlertTriangle, Check, Copy, QrCode } from 'lucide-react';
import { API_URL } from '../api';

interface ReceiveCryptoModalProps {
  onClose: () => void;
}

const COIN_META = [
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'SOL', name: 'Solana' },
  { symbol: 'ADA', name: 'Cardano' },
  { symbol: 'XRP', name: 'Ripple' },
  { symbol: 'USDT', name: 'Tether' },
];

export function ReceiveCryptoModal({ onClose }: ReceiveCryptoModalProps) {
  const [wallets, setWallets] = useState<Record<string, string>>({});
  const [selectedSymbol, setSelectedSymbol] = useState('BTC');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/settings`)
      .then(r => r.json())
      .then(d => setWallets(d.wallets || {}))
      .catch(() => {});
  }, []);

  const cryptos = COIN_META.map(c => ({ ...c, address: wallets[c.symbol] || '' }));
  const selectedCrypto = cryptos.find(c => c.symbol === selectedSymbol) || cryptos[0];

  const handleCopy = () => {
    if (!selectedCrypto.address) return;
    navigator.clipboard.writeText(selectedCrypto.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Select a coin to get your receive address.</p>

      <div className="grid grid-cols-3 gap-2">
        {cryptos.map((c) => (
          <button
            key={c.symbol}
            onClick={() => { setSelectedSymbol(c.symbol); setCopied(false); }}
            className={`rounded-xl border p-2.5 text-center transition-colors ${
              selectedSymbol === c.symbol
                ? 'border-primary bg-blue-50/70 dark:bg-blue-950/30'
                : 'border-line bg-surface hover:bg-surface2'
            }`}
          >
            <span className="block text-sm font-semibold text-ink">{c.symbol}</span>
            <span className="mt-0.5 block truncate text-[11px] text-muted">{c.name}</span>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-line bg-surface2 p-4">
        <div className="mx-auto flex h-28 w-28 flex-col items-center justify-center gap-1 rounded-xl border border-line bg-surface text-muted">
          <QrCode size={38} />
          <span className="text-[10px] font-medium">Scan or copy address</span>
        </div>

        <div className="mt-4 text-center">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
            {selectedCrypto.name} ({selectedCrypto.symbol}) address
          </p>
          <p className="mt-1.5 break-all font-mono text-xs leading-5 text-ink">
            {selectedCrypto.address || 'Not configured — please contact support'}
          </p>
        </div>

        <button
          onClick={handleCopy}
          disabled={!selectedCrypto.address}
          className="qfs-btn qfs-btn-primary mt-4 w-full"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'Copied' : 'Copy address'}
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300">
        <AlertTriangle size={15} className="mt-0.5 shrink-0" />
        <p>Only send {selectedCrypto.symbol} to this address. Sending other assets may result in permanent loss.</p>
      </div>
    </div>
  );
}

export default ReceiveCryptoModal;
