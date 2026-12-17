import {
  ShoppingCart, Calendar, Activity, Sparkles,
  Stethoscope, ClipboardList, Heart, ArrowLeft, AlertCircle
} from 'lucide-react';
import { useState } from 'react';
import PaymentMethodModal from './PaymentMethodModal';

interface MedbedModalProps {
  onClose: () => void;
}

type SessionType = 'fullbody' | 'postsurgical' | 'consultation' | 'customize';

const SESSIONS: { id: SessionType; name: string; description: string; icon: typeof Heart }[] = [
  { id: 'fullbody', name: 'Full Body Therapy', description: 'Complete relaxation & energy alignment', icon: Heart },
  { id: 'postsurgical', name: 'Post-Surgical Therapy', description: 'Accelerate recovery & reduce scar tissue', icon: Stethoscope },
  { id: 'consultation', name: 'Consultation', description: 'Discuss personalized healing plan', icon: ClipboardList },
  { id: 'customize', name: 'Customize Plan', description: 'Tailored to your specific needs', icon: Sparkles },
];

export function MedbedModal({ onClose }: MedbedModalProps) {
  const [selectedAction, setSelectedAction] = useState<'buy' | 'book' | null>(null);
  const [selectedSession, setSelectedSession] = useState<SessionType | null>(null);
  const [cardholderName, setCardholderName] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [sessionDate, setSessionDate] = useState('');
  const [sessionTime, setSessionTime] = useState('');
  const [medbedCardId, setMedbedCardId] = useState('');
  const [cardIdError, setCardIdError] = useState('');
  const [formError, setFormError] = useState('');

  const medbedCardPreview = (name: string) => (
    <div className="relative flex h-40 w-full flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-4 text-white shadow-md">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium tracking-wide text-white/70">MEDBED</span>
        <Activity size={18} className="text-white/70" />
      </div>
      <div>
        <p className="text-sm font-semibold tracking-[0.18em]">•••• •••• •••• 6624</p>
        <p className="mt-1 text-[10px] text-white/60">VALID THRU 12/29</p>
        {name && <p className="mt-2 truncate text-xs font-semibold uppercase tracking-wide">{name}</p>}
      </div>
      <div className="flex items-end justify-between">
        <span className="text-[11px] font-semibold tracking-wide text-white/80">HEALING ACCESS</span>
        <span className="font-mono text-[11px] text-white/60">MED</span>
      </div>
    </div>
  );

  const validateCardId = (id: string): boolean => {
    const cleaned = id.replace(/\s/g, '');
    if (cleaned.length !== 11) return false;
    if (!/^\d{11}$/.test(cleaned)) return false;
    if (!cleaned.endsWith('042')) return false;
    return true;
  };

  const handleCardIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 11);
    setMedbedCardId(value);
    setFormError('');

    if (value.length === 0) {
      setCardIdError('');
    } else if (value.length < 11) {
      setCardIdError('Card ID must be exactly 11 digits');
    } else if (value.length === 11 && !validateCardId(value)) {
      setCardIdError('Invalid Card ID');
    } else {
      setCardIdError('');
    }
  };

  const isValidCardId = medbedCardId.length === 11 && validateCardId(medbedCardId);

  const handleProceedToPayment = () => {
    if (!cardholderName.trim()) {
      setFormError('Please enter the cardholder name.');
      return;
    }
    setFormError('');
    setShowPayment(true);
  };

  const handleBookProceedToPayment = () => {
    if (!selectedSession) {
      setFormError('Please select a session type.');
      return;
    }
    if (!sessionDate || !sessionTime) {
      setFormError('Please select both date and time.');
      return;
    }
    if (!isValidCardId) {
      setFormError('Please enter a valid 11-digit Medbed Card ID.');
      return;
    }
    setFormError('');
    setShowPayment(true);
  };

  const handlePaymentComplete = () => {
    onClose();
  };

  if (showPayment) {
    return <PaymentMethodModal onClose={onClose} onComplete={handlePaymentComplete} />;
  }

  const backButton = (onClick: () => void) => (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
    >
      <ArrowLeft size={15} /> Back
    </button>
  );

  const errorBanner = formError ? (
    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
      <AlertCircle size={14} className="mt-0.5 shrink-0" />
      <span>{formError}</span>
    </div>
  ) : null;

  if (selectedAction === 'buy') {
    return (
      <div className="space-y-4">
        {backButton(() => { setSelectedAction(null); setFormError(''); })}
        <div className="qfs-card p-5">
          <div className="mx-auto max-w-xs">{medbedCardPreview(cardholderName)}</div>
          <div className="mt-5">
            <h3 className="text-base font-semibold text-ink">Medbed Machine</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Advanced healing technology for home use — includes Medbed access card.
            </p>
            <div className="mt-4">
              <label htmlFor="medbed-cardholder" className="qfs-label">Cardholder name</label>
              <input
                id="medbed-cardholder"
                type="text"
                value={cardholderName}
                onChange={(e) => { setCardholderName(e.target.value.toUpperCase()); setFormError(''); }}
                placeholder="JOHN DOE"
                className="qfs-input uppercase tracking-wide"
              />
            </div>
            {formError && <div className="mt-4">{errorBanner}</div>}
            <button
              onClick={handleProceedToPayment}
              disabled={!cardholderName.trim()}
              className="qfs-btn qfs-btn-primary mt-4 w-full py-3"
            >
              Proceed to Payment
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (selectedAction === 'book' && !selectedSession) {
    return (
      <div className="space-y-4">
        {backButton(() => { setSelectedAction(null); setFormError(''); })}
        <div>
          <h3 className="text-base font-semibold text-ink">Select session type</h3>
          <p className="mt-0.5 text-xs text-muted">Choose the type of session you would like to book.</p>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {SESSIONS.map((session) => {
            const Icon = session.icon;
            return (
              <button
                key={session.id}
                onClick={() => { setSelectedSession(session.id); setFormError(''); }}
                className="qfs-card p-4 text-left transition-colors hover:border-primary"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-primary dark:bg-blue-950/50">
                  <Icon size={20} />
                </span>
                <span className="mt-3 block text-sm font-semibold text-ink">{session.name}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted">{session.description}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (selectedAction === 'book' && selectedSession) {
    const sessionName = SESSIONS.find(s => s.id === selectedSession)?.name || '';
    return (
      <div className="space-y-4">
        {backButton(() => { setSelectedSession(null); setFormError(''); })}
        <div className="qfs-card p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-ink">{sessionName}</h3>
            <p className="mt-0.5 text-xs text-muted">Provide your booking details below.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="medbed-card-id" className="qfs-label">
                Medbed Card ID <span className="text-red-500">*</span>
              </label>
              <input
                id="medbed-card-id"
                type="text"
                value={medbedCardId}
                onChange={handleCardIdChange}
                placeholder="Enter your 11-digit Card ID"
                inputMode="numeric"
                maxLength={11}
                className={`qfs-input ${
                  medbedCardId.length === 0
                    ? ''
                    : isValidCardId
                    ? '!border-emerald-500'
                    : '!border-red-400'
                }`}
              />
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <p className={`text-xs ${cardIdError ? 'text-red-600 dark:text-red-400' : 'text-muted'}`}>
                  {cardIdError || 'Enter your 11-digit Medbed Card ID.'}
                </p>
                <p className="shrink-0 text-xs tabular-nums text-muted">{medbedCardId.length}/11 digits</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="medbed-date" className="qfs-label">Session date</label>
                <input
                  id="medbed-date"
                  type="date"
                  value={sessionDate}
                  onChange={(e) => { setSessionDate(e.target.value); setFormError(''); }}
                  className="qfs-input"
                />
              </div>
              <div>
                <label htmlFor="medbed-time" className="qfs-label">Session time</label>
                <input
                  id="medbed-time"
                  type="time"
                  value={sessionTime}
                  onChange={(e) => { setSessionTime(e.target.value); setFormError(''); }}
                  className="qfs-input"
                />
              </div>
            </div>

            {formError && errorBanner}

            <button
              onClick={handleBookProceedToPayment}
              disabled={!sessionDate || !sessionTime || !isValidCardId}
              className="qfs-btn qfs-btn-primary w-full py-3"
            >
              Proceed to Payment
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-ink">Choose an action</h3>
        <p className="mt-0.5 text-xs text-muted">Purchase a Medbed machine or book a healing session.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => { setSelectedAction('buy'); setFormError(''); }}
          className="qfs-card p-5 text-left transition-colors hover:border-primary"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/50">
            <ShoppingCart size={21} />
          </span>
          <span className="mt-4 block text-sm font-semibold text-ink">Buy Machine</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-muted">Purchase a Medbed device</span>
        </button>
        <button
          onClick={() => { setSelectedAction('book'); setFormError(''); }}
          className="qfs-card p-5 text-left transition-colors hover:border-primary"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/50">
            <Calendar size={21} />
          </span>
          <span className="mt-4 block text-sm font-semibold text-ink">Book Session</span>
          <span className="mt-0.5 block text-xs leading-relaxed text-muted">Schedule a healing session</span>
        </button>
      </div>
    </div>
  );
}
