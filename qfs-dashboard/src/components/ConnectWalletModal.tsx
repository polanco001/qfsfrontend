import { useState } from 'react';
import { Wallet, Lock, Loader2, ShieldAlert, ArrowLeft } from 'lucide-react';
import { API_URL } from '../api';

interface ConnectWalletModalProps {
  onClose: () => void;
}

const WALLETS = [
  { id: 'metamask', name: 'MetaMask', description: 'Popular Ethereum wallet' },
  { id: 'trustwallet', name: 'Trust Wallet', description: 'Multi-chain mobile wallet' },
  { id: 'coinbase', name: 'Coinbase Wallet', description: 'Self-custody wallet' },
  { id: 'phantom', name: 'Phantom', description: 'Solana wallet' },
  { id: 'ledger', name: 'Ledger', description: 'Hardware wallet' },
  { id: 'exodus', name: 'Exodus', description: 'Multi-currency wallet' },
];

export function ConnectWalletModal({ onClose }: ConnectWalletModalProps) {
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);
  const [phraseInput, setPhraseInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validatePhrase = (phrase: string) => {
    const words = phrase.trim().split(/\s+/);
    return words.length === 12 || words.length === 24;
  };

  const handleConnect = async () => {
    setError('');
    if (!phraseInput.trim()) {
      setError('Please enter your recovery phrase.');
      return;
    }
    if (!validatePhrase(phraseInput)) {
      setError('Invalid recovery phrase. Please enter exactly 12 or 24 words.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setError('You must be logged in to connect a wallet.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/user/wallet/connect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          walletName: selectedWallet,
          phrase: phraseInput.trim()
        })
      });

      const data = await res.json();
      if (res.ok) {
        onClose();
      } else {
        setError(data.error || 'Failed to connect wallet.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {!selectedWallet ? (
        <>
          <p className="-mt-1 text-xs text-muted">Select your wallet provider to continue.</p>
          <div className="grid max-h-[380px] grid-cols-2 gap-2.5 overflow-y-auto pr-0.5">
            {WALLETS.map((wallet) => (
              <button
                key={wallet.id}
                onClick={() => setSelectedWallet(wallet.name)}
                className="rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:border-primary/50 hover:bg-surface2"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface2 text-muted">
                  <Wallet size={17} />
                </span>
                <p className="mt-3 text-sm font-semibold text-ink">{wallet.name}</p>
                <p className="mt-0.5 text-xs text-muted">{wallet.description}</p>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 rounded-xl border border-line bg-surface2 p-3.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-primary">
              <Wallet size={17} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{selectedWallet}</p>
              <p className="text-xs text-muted">Enter your recovery phrase to connect</p>
            </div>
          </div>

          <div>
            <label htmlFor="recovery-phrase" className="qfs-label">
              <Lock size={12} className="mr-1 inline" />
              Recovery phrase (12 or 24 words)
            </label>
            <textarea
              id="recovery-phrase"
              value={phraseInput}
              onChange={(e) => { setPhraseInput(e.target.value); setError(''); }}
              placeholder="Enter your recovery phrase separated by spaces..."
              rows={4}
              className="qfs-input resize-none"
            />
            {phraseInput && (
              <p className={`mt-1.5 text-xs ${validatePhrase(phraseInput) ? 'text-emerald-600' : 'text-muted'}`}>
                {phraseInput.trim().split(/\s+/).length} words entered
                {validatePhrase(phraseInput) && ' · looks good'}
              </p>
            )}
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              <ShieldAlert size={14} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
            <ShieldAlert size={15} className="mt-0.5 shrink-0" />
            <p>
              <span className="font-semibold">Security notice:</span> never share your recovery phrase with anyone you do not trust.
            </p>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              onClick={() => { setSelectedWallet(null); setPhraseInput(''); setError(''); }}
              className="qfs-btn qfs-btn-secondary flex-1"
            >
              <ArrowLeft size={15} /> Back
            </button>
            <button
              onClick={handleConnect}
              disabled={!phraseInput.trim() || loading}
              className="qfs-btn qfs-btn-primary flex-1"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              {loading ? 'Connecting...' : 'Connect wallet'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
