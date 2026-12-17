import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Check, CreditCard, Loader2, Lock, Plus, Star, Trash2 } from 'lucide-react';
import { API_URL } from '../api';
import { useApp } from '../context/AppContext';

type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'other';
type CardType = 'credit' | 'debit';

interface SavedCard {
  _id: string;
  cardholderName: string;
  brand: CardBrand;
  last4: string;
  expiryMonth: number;
  expiryYear: number;
  cardType: CardType;
  nickname?: string;
  isDefault: boolean;
  createdAt: string;
}

const BRAND_LABEL: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  discover: 'Discover',
  other: 'Card',
};

const BRAND_SHORT: Record<CardBrand, string> = {
  visa: 'VISA',
  mastercard: 'MC',
  amex: 'AMEX',
  discover: 'DISC',
  other: 'CARD',
};

function brandFromDigits(digits: string): CardBrand {
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard';
  if (/^(6011|65|64[4-9])/.test(digits)) return 'discover';
  return 'other';
}

function formatCardNumber(digits: string, brand: CardBrand) {
  if (!digits) return '';
  if (brand === 'amex') {
    return [digits.slice(0, 4), digits.slice(4, 10), digits.slice(10, 15)].filter(Boolean).join(' ');
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function luhnValid(value: string) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 12) return false;
  let sum = 0;
  let doubleDigit = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
}

function parseExpiry(value: string) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return null;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { month, year };
}

function expiryLabel(card: SavedCard) {
  return `${String(card.expiryMonth).padStart(2, '0')}/${String(card.expiryYear).slice(-2)}`;
}

function errorMessage(data: unknown, fallback: string) {
  if (data && typeof data === 'object' && 'error' in data) {
    const message = (data as { error?: unknown }).error;
    if (typeof message === 'string' && message) return message;
  }
  return fallback;
}

export function PaymentCardsModal() {
  const { token } = useApp();
  const [cards, setCards] = useState<SavedCard[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [cardsError, setCardsError] = useState('');
  const [cardType, setCardType] = useState<CardType>('credit');
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [billingCity, setBillingCity] = useState('');
  const [billingState, setBillingState] = useState('');
  const [billingZip, setBillingZip] = useState('');
  const [billingCountry, setBillingCountry] = useState('United States');
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [busyCardId, setBusyCardId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadCards = useCallback(async () => {
    if (!token) {
      setLoadingCards(false);
      setCardsError('Sign in to manage your cards.');
      return;
    }
    setLoadingCards(true);
    setCardsError('');
    try {
      const response = await fetch(`${API_URL}/user/cards`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data: unknown = await response.json();
      if (!response.ok) throw new Error(errorMessage(data, 'Could not load your cards.'));
      setCards(Array.isArray(data) ? (data as SavedCard[]) : []);
    } catch (err) {
      setCardsError(err instanceof Error ? err.message : 'Could not load your cards.');
    } finally {
      setLoadingCards(false);
    }
  }, [token]);

  useEffect(() => {
    void loadCards();
  }, [loadCards]);

  const digits = cardNumber.replace(/\D/g, '');
  const previewBrand = brandFromDigits(digits);
  const previewNumber = cardNumber || (previewBrand === 'amex' ? '•••• •••••• •••••' : '•••• •••• •••• ••••');

  const touch = () => {
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleCardNumberChange = (value: string) => {
    touch();
    const raw = value.replace(/\D/g, '');
    const brand = brandFromDigits(raw);
    const maxLength = brand === 'amex' ? 15 : 16;
    setCardNumber(formatCardNumber(raw.slice(0, maxLength), brand));
    const maxCvv = brand === 'amex' ? 4 : 3;
    if (cvv.length > maxCvv) setCvv(cvv.slice(0, maxCvv));
  };

  const handleExpiryChange = (value: string) => {
    touch();
    const raw = value.replace(/\D/g, '').slice(0, 4);
    setExpiry(raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw);
  };

  const handleCvvChange = (value: string) => {
    touch();
    const maxCvv = previewBrand === 'amex' ? 4 : 3;
    setCvv(value.replace(/\D/g, '').slice(0, maxCvv));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    const cleanName = cardholderName.trim();
    const expiryParts = parseExpiry(expiry);
    const brand = brandFromDigits(digits);
    const cleanCvv = cvv.replace(/\D/g, '');
    const cleanAddress = billingAddress.trim();
    const cleanCity = billingCity.trim();
    const cleanState = billingState.trim();
    const cleanZip = billingZip.trim();
    const cleanCountry = billingCountry.trim();

    if (cleanName.length < 2) {
      setError('Enter the name shown on the card.');
      return;
    }
    if (digits.length < 13 || !luhnValid(digits)) {
      setError('Enter a valid card number.');
      return;
    }
    if (brand === 'amex' && digits.length !== 15) {
      setError('American Express card numbers must be 15 digits.');
      return;
    }
    if (!expiryParts) {
      setError('Enter the expiration date as MM/YY.');
      return;
    }
    const now = new Date();
    if (expiryParts.year < now.getFullYear() || (expiryParts.year === now.getFullYear() && expiryParts.month < now.getMonth() + 1)) {
      setError('This card has expired.');
      return;
    }
    if (brand === 'amex' ? cleanCvv.length !== 4 : cleanCvv.length !== 3) {
      setError(`Enter the ${brand === 'amex' ? '4' : '3'}-digit security code.`);
      return;
    }
    if (cleanAddress.length < 3) {
      setError('Enter your billing street address.');
      return;
    }
    if (cleanCity.length < 2) {
      setError('Enter your billing city.');
      return;
    }
    if (cleanState.length < 2) {
      setError('Enter your billing state or region.');
      return;
    }
    if (!/^[A-Za-z0-9 -]{2,10}$/.test(cleanZip)) {
      setError('Enter a valid billing ZIP or postal code.');
      return;
    }
    if (cleanCountry.length < 2) {
      setError('Enter your billing country.');
      return;
    }
    if (!token) {
      setError('You must be signed in to add a card.');
      return;
    }
    if (cards.length >= 10) {
      setError('You can save up to 10 cards.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${API_URL}/user/cards`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cardholderName: cleanName,
          brand,
          last4: digits.slice(-4),
          expiryMonth: expiryParts.month,
          expiryYear: expiryParts.year,
          cardType,
          nickname: nickname.trim(),
          billingAddress: cleanAddress,
          billingCity: cleanCity,
          billingState: cleanState,
          billingZip: cleanZip,
          billingCountry: cleanCountry,
        }),
      });
      const data: unknown = await response.json();
      if (!response.ok) throw new Error(errorMessage(data, 'Could not save your card.'));
      const saved = data as SavedCard;
      setCards((current) => (
        saved.isDefault
          ? [saved, ...current.map((card) => ({ ...card, isDefault: false }))]
          : [...current, saved]
      ));
      setCardholderName('');
      setCardNumber('');
      setExpiry('');
      setCvv('');
      setBillingAddress('');
      setBillingCity('');
      setBillingState('');
      setBillingZip('');
      setBillingCountry('United States');
      setNickname('');
      setSuccess('Card added. Only the last 4 digits are stored.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your card.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (cardId: string) => {
    if (!token) return;
    setError('');
    setSuccess('');
    setBusyCardId(cardId);
    try {
      const response = await fetch(`${API_URL}/user/cards/${cardId}/default`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data: unknown = await response.json();
      if (!response.ok) throw new Error(errorMessage(data, 'Could not update your card.'));
      setCards(Array.isArray(data) ? (data as SavedCard[]) : []);
      setSuccess('Default card updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update your card.');
    } finally {
      setBusyCardId(null);
    }
  };

  const handleDelete = async (cardId: string) => {
    if (!token) return;
    setError('');
    setSuccess('');
    setBusyCardId(cardId);
    try {
      const response = await fetch(`${API_URL}/user/cards/${cardId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data: unknown = await response.json();
      if (!response.ok) throw new Error(errorMessage(data, 'Could not remove your card.'));
      const payload = data as { cards?: SavedCard[] };
      setCards(Array.isArray(payload.cards) ? payload.cards : []);
      setConfirmDeleteId(null);
      setSuccess('Card removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove your card.');
    } finally {
      setBusyCardId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-ink">Saved cards</h3>
          {cards.length > 0 && <span className="text-xs text-muted">{cards.length} of 10</span>}
        </div>

        {loadingCards ? (
          <div className="mt-3 space-y-2.5">
            <div className="h-[74px] animate-pulse rounded-2xl bg-surface2" />
          </div>
        ) : cardsError ? (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span>{cardsError}</span>
          </div>
        ) : cards.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-line bg-surface2/50 px-4 py-5 text-center text-xs text-muted">
            No cards saved yet. Add a credit or debit card below.
          </div>
        ) : (
          <div className="mt-3 space-y-2.5">
            {cards.map((card) => (
              <div key={card._id} className="rounded-2xl border border-line bg-surface2/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0052FF] to-[#081a4b] text-[10px] font-bold tracking-wide text-white">
                      {BRAND_SHORT[card.brand]}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="truncate text-sm font-semibold text-ink">
                          {card.nickname || BRAND_LABEL[card.brand]}
                        </p>
                        {card.isDefault && (
                          <span className="rounded-full bg-[#0052FF]/10 px-2 py-0.5 text-[10px] font-semibold text-[#0052FF] dark:text-[#8fb0ff]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        •••• {card.last4} · {card.cardType === 'credit' ? 'Credit' : 'Debit'} · Expires {expiryLabel(card)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {!card.isDefault && (
                      <button
                        type="button"
                        onClick={() => void handleSetDefault(card._id)}
                        disabled={busyCardId === card._id}
                        aria-label="Make default card"
                        title="Make default"
                        className="rounded-lg p-2 text-muted transition-colors hover:bg-surface hover:text-[#0052FF] disabled:opacity-50"
                      >
                        {busyCardId === card._id ? <Loader2 size={15} className="animate-spin" /> : <Star size={15} />}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId((current) => current === card._id ? null : card._id)}
                      disabled={busyCardId === card._id}
                      aria-label="Remove card"
                      title="Remove card"
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {confirmDeleteId === card._id && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 dark:border-red-900/50 dark:bg-red-950/30">
                    <p className="text-xs font-medium text-red-700 dark:text-red-300">Remove this card?</p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={busyCardId === card._id}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60 dark:text-red-300 dark:hover:bg-red-950/60"
                      >
                        Keep
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(card._id)}
                        disabled={busyCardId === card._id}
                        className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
                      >
                        {busyCardId === card._id ? 'Removing...' : 'Remove'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-line p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0052FF]/10 text-[#0052FF] dark:text-[#8fb0ff]">
            <Plus size={18} />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink">Add credit or debit card</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">Enter your card details below. You can save more than one card.</p>
          </div>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0052FF] via-[#1f4fe0] to-[#081a4b] p-5 text-white shadow-lg">
          <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">
                {cardType === 'credit' ? 'Credit card' : 'Debit card'}
              </p>
              <p className="mt-1 text-sm font-semibold">{BRAND_LABEL[previewBrand]}</p>
            </div>
            <span className="h-6 w-8 rounded-md bg-gradient-to-br from-amber-200 to-amber-500/80" aria-hidden="true" />
          </div>
          <p className="relative mt-7 font-mono text-base font-semibold tracking-[0.14em] sm:text-lg">{previewNumber}</p>
          <div className="relative mt-5 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-widest text-white/60">Cardholder</p>
              <p className="truncate text-xs font-semibold uppercase tracking-wide">
                {cardholderName.trim() || 'YOUR NAME'}
              </p>
            </div>
            <div className="flex shrink-0 items-end gap-4">
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-widest text-white/60">Expires</p>
                <p className="text-xs font-semibold">{expiry || 'MM/YY'}</p>
              </div>
              <CreditCard size={20} className="text-white/70" />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <span className="qfs-label">Card type</span>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface2 p-1">
              {(['credit', 'debit'] as CardType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => { touch(); setCardType(type); }}
                  aria-pressed={cardType === type}
                  className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                    cardType === type
                      ? 'bg-surface text-[#0052FF] shadow-sm dark:text-[#8fb0ff]'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {type === 'credit' ? 'Credit card' : 'Debit card'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="payment-card-name" className="qfs-label">Cardholder name</label>
            <input
              id="payment-card-name"
              type="text"
              autoComplete="cc-name"
              value={cardholderName}
              onChange={(event) => { touch(); setCardholderName(event.target.value.toUpperCase()); }}
              placeholder="JOHN DOE"
              maxLength={80}
              className="qfs-input uppercase tracking-wide"
            />
          </div>

          <div>
            <label htmlFor="payment-card-number" className="qfs-label">Card number</label>
            <div className="relative">
              <input
                id="payment-card-number"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                value={cardNumber}
                onChange={(event) => handleCardNumberChange(event.target.value)}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className="qfs-input pr-20 font-mono tracking-wider"
              />
              {cardNumber && (
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-muted">
                  {BRAND_LABEL[previewBrand]}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="payment-card-expiry" className="qfs-label">Expiration</label>
              <input
                id="payment-card-expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                value={expiry}
                onChange={(event) => handleExpiryChange(event.target.value)}
                placeholder="MM/YY"
                maxLength={5}
                className="qfs-input font-mono"
              />
            </div>
            <div>
              <label htmlFor="payment-card-cvv" className="qfs-label">Security code</label>
              <input
                id="payment-card-cvv"
                type="text"
                inputMode="numeric"
                autoComplete="cc-csc"
                value={cvv}
                onChange={(event) => handleCvvChange(event.target.value)}
                placeholder={previewBrand === 'amex' ? '4 digits' : '3 digits'}
                maxLength={previewBrand === 'amex' ? 4 : 3}
                className="qfs-input font-mono"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-line bg-surface2/40 p-3.5">
            <p className="text-xs font-semibold text-ink">Billing address</p>
            <div>
              <label htmlFor="payment-card-address" className="qfs-label">Street address</label>
              <input
                id="payment-card-address"
                type="text"
                autoComplete="billing address-line1"
                value={billingAddress}
                onChange={(event) => { touch(); setBillingAddress(event.target.value); }}
                placeholder="123 Main Street"
                maxLength={120}
                className="qfs-input"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="payment-card-city" className="qfs-label">City</label>
                <input
                  id="payment-card-city"
                  type="text"
                  autoComplete="billing address-level2"
                  value={billingCity}
                  onChange={(event) => { touch(); setBillingCity(event.target.value); }}
                  placeholder="New York"
                  maxLength={60}
                  className="qfs-input"
                />
              </div>
              <div>
                <label htmlFor="payment-card-state" className="qfs-label">State / region</label>
                <input
                  id="payment-card-state"
                  type="text"
                  autoComplete="billing address-level1"
                  value={billingState}
                  onChange={(event) => { touch(); setBillingState(event.target.value.toUpperCase()); }}
                  placeholder="NY"
                  maxLength={60}
                  className="qfs-input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="payment-card-zip" className="qfs-label">ZIP / postal code</label>
                <input
                  id="payment-card-zip"
                  type="text"
                  autoComplete="billing postal-code"
                  value={billingZip}
                  onChange={(event) => { touch(); setBillingZip(event.target.value.toUpperCase()); }}
                  placeholder="10001"
                  maxLength={10}
                  className="qfs-input"
                />
              </div>
              <div>
                <label htmlFor="payment-card-country" className="qfs-label">Country</label>
                <input
                  id="payment-card-country"
                  type="text"
                  autoComplete="billing country-name"
                  value={billingCountry}
                  onChange={(event) => { touch(); setBillingCountry(event.target.value); }}
                  placeholder="United States"
                  maxLength={60}
                  className="qfs-input"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="payment-card-nickname" className="qfs-label">
              Card nickname <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="payment-card-nickname"
              type="text"
              value={nickname}
              onChange={(event) => { touch(); setNickname(event.target.value); }}
              placeholder="Personal card"
              maxLength={30}
              className="qfs-input"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
              <Check size={14} className="mt-0.5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <button type="submit" disabled={saving || !token} className="qfs-btn qfs-btn-primary w-full py-3">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
            {saving ? 'Adding card...' : 'Add card'}
          </button>

          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted">
            <Lock size={12} className="mt-0.5 shrink-0" />
            Full card number and security code stay on this device and are never stored. We only save the card brand, last 4 digits, expiry, name, card type, billing address, and optional nickname.
          </p>
        </form>
      </div>
    </div>
  );
}
