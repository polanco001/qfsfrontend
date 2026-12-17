import { useState } from 'react';
import { Upload, Camera, AlertCircle, Sparkles, ArrowLeft, ShieldCheck, Lock, CheckCircle2, Loader2 } from 'lucide-react';
import { API_URL } from '../api';

interface GiftCardRedeemModalProps {
  onClose: () => void;
}

/* ─── Real-life card definitions ──────────────────────────────────────────── */
const giftCards = [
  {
    id: 'itunes',
    name: 'Apple iTunes',
    shortName: 'iTunes',
    number: '•••• •••• •••• 4821',
    expiry: '12/26',
    // Real iTunes card: white card, colorful music note swirl on left, Apple logo
    render: (small?: boolean) => {
      const h = small ? 80 : 160;
      const w = small ? 128 : '100%';
      return (
        <div style={{ width: w, height: h, borderRadius: small ? 8 : 16, background: '#fff', position: 'relative', overflow: 'hidden', boxShadow: small ? '0 4px 12px rgba(0,0,0,0.4)' : '0 20px 50px rgba(0,0,0,0.5)', border: '1px solid rgba(0,0,0,0.08)', flexShrink: 0 }}>
          {/* Colorful gradient swirl left half */}
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '55%', background: 'linear-gradient(160deg,#fa5af2 0%,#fc3c44 25%,#ff7a30 50%,#ffbe00 75%,#32d74b 100%)' }} />
          {/* White right section */}
          <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '48%', background: '#fff' }} />
          {/* Diagonal cut */}
          <div style={{ position: 'absolute', left: '40%', top: 0, bottom: 0, width: '20%', background: 'linear-gradient(to bottom right,#fa5af2,#ff7a30)', clipPath: 'polygon(0 0,100% 0,0 100%)' }} />
          {/* Music note */}
          <div style={{ position: 'absolute', left: small ? 8 : 16, top: '50%', transform: 'translateY(-50%)', fontSize: small ? 22 : 48, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>🎵</div>
          {/* iTunes text */}
          <div style={{ position: 'absolute', right: small ? 6 : 12, top: small ? 8 : 16 }}>
            <div style={{ fontSize: small ? 7 : 13, fontWeight: 900, color: '#1d1d1f', fontFamily: '-apple-system,sans-serif', letterSpacing: '-0.02em' }}>iTunes</div>
            <div style={{ fontSize: small ? 5 : 9, color: '#555', fontFamily: '-apple-system,sans-serif' }}>Gift Card</div>
          </div>
          {/* Apple logo */}
          <div style={{ position: 'absolute', right: small ? 6 : 12, bottom: small ? 6 : 14, fontSize: small ? 12 : 22 }}>🍎</div>
          {!small && (
            <div style={{ position: 'absolute', left: 16, bottom: 14, fontFamily: 'monospace', fontSize: 10, color: 'rgba(255,255,255,0.9)', letterSpacing: '0.12em', textShadow: '0 1px 3px rgba(0,0,0,0.5)' }}>•••• •••• •••• 4821</div>
          )}
          {/* Shine */}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(255,255,255,0.3) 0%,transparent 50%)', pointerEvents: 'none' }} />
        </div>
      );
    },
  },
  {
    id: 'amazon',
    name: 'Amazon',
    shortName: 'Amazon',
    number: '•••• •••• •••• 3391',
    expiry: '11/27',
    render: (small?: boolean) => {
      const h = small ? 80 : 160;
      const w = small ? 128 : '100%';
      return (
        <div style={{ width: w, height: h, borderRadius: small ? 8 : 16, background: 'linear-gradient(135deg,#131921 0%,#232f3e 100%)', position: 'relative', overflow: 'hidden', boxShadow: small ? '0 4px 12px rgba(0,0,0,0.5)' : '0 20px 50px rgba(0,0,0,0.6)', flexShrink: 0 }}>
          {/* Amazon orange wave */}
          <div style={{ position: 'absolute', bottom: -20, left: -20, right: -20, height: '60%', background: 'rgba(255,153,0,0.12)', borderRadius: '60% 60% 0 0', transform: 'rotate(-3deg)' }} />
          {/* Amazon smile arrow */}
          <div style={{ position: 'absolute', left: small ? 8 : 16, top: '50%', transform: 'translateY(-60%)', fontSize: small ? 24 : 52, filter: 'drop-shadow(0 2px 8px rgba(255,153,0,0.5))' }}>📦</div>
          {/* Logo text */}
          <div style={{ position: 'absolute', right: small ? 6 : 14, top: small ? 8 : 16 }}>
            <div style={{ fontSize: small ? 9 : 18, fontWeight: 900, color: '#ff9900', fontFamily: 'Georgia,serif', letterSpacing: '-0.02em' }}>amazon</div>
            <div style={{ width: small ? 28 : 52, height: small ? 2 : 3, background: 'linear-gradient(90deg,#ff9900,#ff6600)', borderRadius: 2, marginTop: 1 }} />
            <div style={{ fontSize: small ? 5 : 9, color: '#aaa', marginTop: 2 }}>Gift Card</div>
          </div>
          {/* Barcode */}
          {!small && (
            <div style={{ position: 'absolute', left: 16, bottom: 14, right: 14 }}>
              <div style={{ height: 16, background: 'repeating-linear-gradient(90deg,rgba(255,255,255,0.8) 0px,rgba(255,255,255,0.8) 2px,transparent 2px,transparent 4px)', borderRadius: 2, marginBottom: 4 }} />
              <div style={{ fontFamily: 'monospace', fontSize: 9, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.1em' }}>•••• •••• •••• 3391</div>
            </div>
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(255,255,255,0.06) 0%,transparent 60%)', pointerEvents: 'none' }} />
        </div>
      );
    },
  },
  {
    id: 'google',
    name: 'Google Play',
    shortName: 'Play',
    number: '•••• •••• •••• 7702',
    expiry: '09/27',
    render: (small?: boolean) => {
      const h = small ? 80 : 160;
      const w = small ? 128 : '100%';
      return (
        <div style={{ width: w, height: h, borderRadius: small ? 8 : 16, background: '#fff', position: 'relative', overflow: 'hidden', boxShadow: small ? '0 4px 12px rgba(0,0,0,0.3)' : '0 20px 50px rgba(0,0,0,0.4)', border: '1px solid #e8e8e8', flexShrink: 0 }}>
          {/* Colorful diagonal quadrants */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: '50%', height: '50%', background: '#4285f4', opacity: 0.12 }} />
          <div style={{ position: 'absolute', top: 0, right: 0, width: '50%', height: '50%', background: '#ea4335', opacity: 0.12 }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, width: '50%', height: '50%', background: '#34a853', opacity: 0.12 }} />
          <div style={{ position: 'absolute', bottom: 0, right: 0, width: '50%', height: '50%', background: '#fbbc05', opacity: 0.12 }} />
          {/* Play triangle */}
          <div style={{ position: 'absolute', left: small ? 10 : 20, top: '50%', transform: 'translateY(-50%)', fontSize: small ? 26 : 56, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}>▶️</div>
          {/* Google Play text */}
          <div style={{ position: 'absolute', right: small ? 6 : 14, top: small ? 8 : 16 }}>
            <div style={{ fontSize: small ? 6 : 10, fontWeight: 700, color: '#555', letterSpacing: '0.05em' }}>GOOGLE</div>
            <div style={{ fontSize: small ? 8 : 16, fontWeight: 900, color: '#1a73e8', letterSpacing: '-0.01em' }}>Play</div>
            <div style={{ fontSize: small ? 5 : 9, color: '#888' }}>Gift Card</div>
          </div>
          {/* G colors bar */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: small ? 4 : 6, display: 'flex' }}>
            {['#4285f4','#ea4335','#fbbc05','#34a853'].map(c => <div key={c} style={{ flex: 1, background: c }} />)}
          </div>
          {!small && (
            <div style={{ position: 'absolute', left: 16, bottom: 18, fontFamily: 'monospace', fontSize: 10, color: '#333', letterSpacing: '0.12em' }}>•••• •••• •••• 7702</div>
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(255,255,255,0.5) 0%,transparent 50%)', pointerEvents: 'none' }} />
        </div>
      );
    },
  },
  {
    id: 'steam',
    name: 'Steam',
    shortName: 'Steam',
    number: '•••• •••• •••• 5509',
    expiry: '06/28',
    render: (small?: boolean) => {
      const h = small ? 80 : 160;
      const w = small ? 128 : '100%';
      return (
        <div style={{ width: w, height: h, borderRadius: small ? 8 : 16, background: 'linear-gradient(135deg,#1b2838 0%,#2a475e 50%,#1b2838 100%)', position: 'relative', overflow: 'hidden', boxShadow: small ? '0 4px 12px rgba(0,0,0,0.6)' : '0 20px 50px rgba(0,0,0,0.7)', flexShrink: 0 }}>
          {/* Steam blue glow */}
          <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: 'radial-gradient(circle,rgba(102,192,234,0.25),transparent 70%)' }} />
          {/* Steam logo */}
          <div style={{ position: 'absolute', left: small ? 8 : 16, top: '50%', transform: 'translateY(-60%)', fontSize: small ? 24 : 52, filter: 'drop-shadow(0 0 8px rgba(102,192,234,0.6))' }}>🎮</div>
          {/* Steam text */}
          <div style={{ position: 'absolute', right: small ? 6 : 14, top: small ? 8 : 16 }}>
            <div style={{ fontSize: small ? 9 : 18, fontWeight: 900, color: '#66c0ea', fontFamily: 'Arial Black,sans-serif', letterSpacing: '0.05em' }}>STEAM</div>
            <div style={{ fontSize: small ? 5 : 9, color: '#4a90b8' }}>Wallet Gift Card</div>
          </div>
          {/* Circuit lines */}
          <div style={{ position: 'absolute', bottom: small ? 10 : 20, left: small ? 8 : 14, right: small ? 8 : 14 }}>
            <div style={{ height: 1, background: 'rgba(102,192,234,0.2)', marginBottom: small ? 3 : 5 }} />
            {!small && <div style={{ fontFamily: 'monospace', fontSize: 10, color: 'rgba(102,192,234,0.6)', letterSpacing: '0.12em' }}>•••• •••• •••• 5509</div>}
          </div>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(102,192,234,0.08) 0%,transparent 60%)', pointerEvents: 'none' }} />
        </div>
      );
    },
  },
  {
    id: 'ebay',
    name: 'eBay',
    shortName: 'eBay',
    number: '•••• •••• •••• 9174',
    expiry: '03/27',
    render: (small?: boolean) => {
      const h = small ? 80 : 160;
      const w = small ? 128 : '100%';
      return (
        <div style={{ width: w, height: h, borderRadius: small ? 8 : 16, background: '#fff', position: 'relative', overflow: 'hidden', boxShadow: small ? '0 4px 12px rgba(0,0,0,0.3)' : '0 20px 50px rgba(0,0,0,0.4)', border: '1px solid #e8e8e8', flexShrink: 0 }}>
          {/* White bg with subtle pattern */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle,rgba(0,0,0,0.04) 1px,transparent 1px)', backgroundSize: '12px 12px' }} />
          {/* eBay colorful letters */}
          <div style={{ position: 'absolute', left: small ? 6 : 14, top: '50%', transform: 'translateY(-60%)' }}>
            {['e','B','a','y'].map((l, i) => (
              <span key={i} style={{ fontSize: small ? 16 : 36, fontWeight: 900, fontFamily: 'Arial Black,sans-serif', color: ['#e53238','#0064d2','#f5af02','#86b817'][i], lineHeight: 1, marginRight: small ? -1 : -2, display: 'inline-block', transform: i % 2 === 0 ? 'translateY(2px)' : 'translateY(-2px)' }}>{l}</span>
            ))}
          </div>
          {/* Gift */}
          <div style={{ position: 'absolute', right: small ? 8 : 18, top: '50%', transform: 'translateY(-60%)', fontSize: small ? 22 : 46 }}>🛒</div>
          {/* Bottom */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: small ? 5 : 8, display: 'flex' }}>
            {['#e53238','#0064d2','#f5af02','#86b817'].map(c => <div key={c} style={{ flex: 1, background: c }} />)}
          </div>
          {!small && (
            <div style={{ position: 'absolute', left: 14, bottom: 18, fontFamily: 'monospace', fontSize: 10, color: '#555', letterSpacing: '0.12em' }}>•••• •••• •••• 9174</div>
          )}
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(255,255,255,0.6) 0%,transparent 50%)', pointerEvents: 'none' }} />
        </div>
      );
    },
  },
  {
    id: 'razer',
    name: 'Razer Gold',
    shortName: 'Razer',
    number: '•••• •••• •••• 6623',
    expiry: '08/26',
    render: (small?: boolean) => {
      const h = small ? 80 : 160;
      const w = small ? 128 : '100%';
      return (
        <div style={{ width: w, height: h, borderRadius: small ? 8 : 16, background: 'linear-gradient(135deg,#000 0%,#0d1a00 60%,#000 100%)', position: 'relative', overflow: 'hidden', boxShadow: small ? '0 4px 12px rgba(0,0,0,0.7)' : '0 20px 50px rgba(0,0,0,0.8)', flexShrink: 0 }}>
          {/* Green glow */}
          <div style={{ position: 'absolute', top: -20, left: -20, width: 100, height: 100, borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,255,0,0.2),transparent 70%)' }} />
          <div style={{ position: 'absolute', bottom: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,255,0,0.15),transparent 70%)' }} />
          {/* Snake logo */}
          <div style={{ position: 'absolute', left: small ? 8 : 16, top: '50%', transform: 'translateY(-60%)', fontSize: small ? 24 : 52, filter: 'drop-shadow(0 0 8px rgba(0,255,0,0.8))' }}>🐍</div>
          {/* Razer text */}
          <div style={{ position: 'absolute', right: small ? 6 : 14, top: small ? 8 : 14 }}>
            <div style={{ fontSize: small ? 9 : 18, fontWeight: 900, color: '#00ff00', fontFamily: 'Arial Black,sans-serif', letterSpacing: '0.1em', textShadow: '0 0 10px rgba(0,255,0,0.8)' }}>RAZER</div>
            <div style={{ fontSize: small ? 5 : 9, color: 'rgba(0,255,0,0.6)', letterSpacing: '0.06em' }}>GOLD GIFT CARD</div>
          </div>
          {/* Grid pattern */}
          <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(0,255,0,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,0,0.03) 1px,transparent 1px)', backgroundSize: '16px 16px', pointerEvents: 'none' }} />
          {!small && (
            <div style={{ position: 'absolute', left: 16, bottom: 14, fontFamily: 'monospace', fontSize: 10, color: 'rgba(0,255,0,0.6)', letterSpacing: '0.12em', textShadow: '0 0 6px rgba(0,255,0,0.5)' }}>•••• •••• •••• 6623</div>
          )}
        </div>
      );
    },
  },
];

/* ─── Flip animation CSS ─────────────────────────────────────────────────── */
const CSS = `
@keyframes cardFlipIn {
  0%   { transform: rotateY(90deg) scale(0.85); opacity: 0; }
  60%  { transform: rotateY(-8deg) scale(1.02); opacity: 1; }
  100% { transform: rotateY(0deg) scale(1);    opacity: 1; }
}
@keyframes cardSpin {
  0%   { transform: rotateY(0deg); }
  100% { transform: rotateY(360deg); }
}
@keyframes shimmer {
  0%   { transform: translateX(-150%) skewX(-20deg); }
  100% { transform: translateX(250%)  skewX(-20deg); }
}
.card-flip-in  { animation: cardFlipIn 0.55s cubic-bezier(0.23,1,0.32,1) both; }
.card-spin     { animation: cardSpin  0.7s cubic-bezier(0.4,0,0.2,1) both; }
.card-shimmer::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.15) 50%, transparent 100%);
  animation: shimmer 2.5s infinite;
  pointer-events: none;
  z-index: 10;
}
`;

/* ─── Main Component (black text version) ───────────────────────────────── */
export function GiftCardRedeemModal({ onClose }: GiftCardRedeemModalProps) {
  const [selectedId, setSelectedId] = useState<string>('');
  const [code, setCode] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [inputMethod, setInputMethod] = useState<'image' | 'code'>('image');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [spinning, setSpinning] = useState(false);

  const selectedCard = giftCards.find(c => c.id === selectedId);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setSpinning(true);
    setError('');
    setTimeout(() => setSpinning(false), 750);
  };

  const handleBack = () => {
    setSelectedId('');
    setCode('');
    setImage(null);
    setPreview('');
    setError('');
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setError('');
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!selectedId) { setError('Please select a gift card type.'); return; }
    if (inputMethod === 'image' && !image) { setError('Please upload a photo of your scratched gift card.'); return; }
    if (inputMethod === 'code' && !code.trim()) { setError('Please enter the gift card code.'); return; }

    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    const formData = new FormData();
    formData.append('cardType', selectedId);
    formData.append('inputMethod', inputMethod);
    if (inputMethod === 'code') formData.append('code', code);
    if (inputMethod === 'image' && image) formData.append('image', image);

    try {
      const res = await fetch(`${API_URL}/user/giftcard/submit`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        onClose();
      } else {
        setError(data.msg || 'Submission failed. Please try again.');
      }
    } catch {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <style>{CSS}</style>

      {!selectedId && (
        <div>
          <h3 className="mb-4 text-center text-sm font-semibold text-ink">Select a gift card brand</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {giftCards.map(card => (
              <button
                key={card.id}
                onClick={() => handleSelect(card.id)}
                className="group overflow-hidden rounded-2xl border border-line bg-surface text-left transition-colors hover:border-primary"
              >
                <div className="p-2.5 pb-0">
                  <div className="overflow-hidden rounded-xl transition-transform duration-150 group-active:scale-[0.97]">
                    {card.render(false)}
                  </div>
                </div>
                <p className="px-4 py-3 text-sm font-semibold text-ink">{card.name}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedCard && (
        <div>
          <button onClick={handleBack} className="qfs-btn qfs-btn-ghost mb-3 !px-0 !py-1">
            <ArrowLeft size={16} /> Back to cards
          </button>

          <div className="mb-4 [perspective:1000px]">
            <div className={`${spinning ? 'card-spin' : 'card-flip-in'} relative`} style={{ transformStyle: 'preserve-3d' }}>
              <div className="relative overflow-hidden rounded-2xl">
                {selectedCard.render(false)}
              </div>
            </div>
          </div>

          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-base font-semibold text-ink">{selectedCard.name}</p>
              <p className="mt-0.5 font-mono text-xs text-muted">{selectedCard.number}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
              <ShieldCheck size={13} /> Secure
            </span>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface2 p-1">
            {[
              { id: 'image', label: 'Upload photo', icon: <Camera size={16} /> },
              { id: 'code', label: 'Enter code', icon: <Sparkles size={16} /> },
            ].map(m => (
              <button
                key={m.id}
                onClick={() => { setInputMethod(m.id as any); setError(''); }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold transition-colors ${
                  inputMethod === m.id
                    ? 'bg-surface text-ink shadow-sm'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {m.icon} {m.label}
              </button>
            ))}
          </div>

          {inputMethod === 'image' && (
            <div className="mb-5">
              <div className="mb-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/25">
                <AlertCircle size={17} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                  Scratch the silver panel on your card first, then take a <strong>clear close-up photo</strong> of the code.
                </p>
              </div>

              <label className="block cursor-pointer">
                <div className={`relative flex min-h-[130px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-4 transition-colors ${
                  preview ? 'border-emerald-400 bg-emerald-50/50 dark:border-emerald-700 dark:bg-emerald-950/20' : 'border-line bg-surface2 hover:border-primary'
                }`}>
                  {preview ? (
                    <>
                      <img src={preview} alt="Gift card code preview" className="max-h-44 w-full rounded-xl object-cover" />
                      <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                        <CheckCircle2 size={12} /> Photo ready
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload size={26} className="mb-2 text-muted" />
                      <p className="text-sm font-semibold text-ink">Tap to upload photo</p>
                      <p className="mt-0.5 text-xs text-muted">JPG, PNG or HEIC</p>
                    </>
                  )}
                </div>
                <input type="file" accept="image/*" capture="environment" onChange={handleImageChange} className="hidden" />
              </label>
            </div>
          )}

          {inputMethod === 'code' && (
            <div className="mb-5">
              <label htmlFor="gift-card-code" className="qfs-label">Gift card code</label>
              <div className="relative">
                <Lock size={16} className="pointer-events-none absolute left-3.5 top-3.5 text-muted" />
                <textarea
                  id="gift-card-code"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  rows={3}
                  className="qfs-input resize-none pl-10 font-mono text-sm uppercase tracking-[0.12em]"
                />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                <Lock size={12} /> Your code is encrypted and secure.
              </p>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="mb-4 flex items-center gap-2 rounded-xl border border-line bg-surface2 px-3.5 py-2.5 text-xs text-muted">
            <ShieldCheck size={15} className="shrink-0" />
            <p>256-bit encrypted · Reviewed by admin · Never auto-processed</p>
          </div>

          <button onClick={handleSubmit} disabled={loading} className="qfs-btn qfs-btn-primary w-full py-3">
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" /> Submitting securely…
              </>
            ) : (
              <>
                <ShieldCheck size={17} /> Submit for Review
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
