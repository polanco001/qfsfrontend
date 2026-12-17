import { useState, useEffect } from 'react';
import { X, Delete } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface PasscodeModalProps {
  mode: 'create' | 'verify' | 'change';
  onSuccess: () => void;
  onCancel?: () => void;
}

export function PasscodeModal({ mode, onSuccess, onCancel }: PasscodeModalProps) {
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [oldPasscode, setOldPasscode] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState<'entry' | 'confirm'>('entry');
  const [enteredCode, setEnteredCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { setPasscode: setUserPasscode, verifyPasscode, changePasscode } = useApp();

  const handleDigit = (digit: string) => {
    if (error) setError('');
    if (mode === 'verify') {
      if (enteredCode.length < 6) setEnteredCode(prev => prev + digit);
    } else if (mode === 'create' || mode === 'change') {
      if (step === 'entry') {
        if (passcode.length < 6) setPasscode(prev => prev + digit);
      } else {
        if (confirmPasscode.length < 6) setConfirmPasscode(prev => prev + digit);
      }
    }
  };

  const handleDelete = () => {
    if (mode === 'verify') {
      setEnteredCode(prev => prev.slice(0, -1));
    } else if (mode === 'create' || mode === 'change') {
      if (step === 'entry') setPasscode(prev => prev.slice(0, -1));
      else setConfirmPasscode(prev => prev.slice(0, -1));
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      if (mode === 'create') {
        if (step === 'entry') {
          if (passcode.length === 6) {
            setStep('confirm');
          } else {
            setError('Enter 6 digits');
          }
        } else {
          if (confirmPasscode.length === 6) {
            if (passcode === confirmPasscode) {
              const success = await setUserPasscode(passcode);
              if (success) onSuccess();
              else setError('Failed to save passcode. Try again.');
            } else {
              setError('Passcodes do not match');
              setConfirmPasscode('');
            }
          } else {
            setError('Enter 6 digits');
          }
        }
      } else if (mode === 'verify') {
        if (enteredCode.length === 6) {
          const verified = await verifyPasscode(enteredCode);
          if (verified) {
            onSuccess();
          } else {
            setError('Incorrect passcode. Try again.');
            setEnteredCode('');
          }
        } else {
          setError('Enter 6 digits');
        }
      } else if (mode === 'change') {
        if (step === 'entry') {
          if (passcode.length === 6) {
            setStep('confirm');
          } else {
            setError('Enter 6 digits');
          }
        } else {
          if (confirmPasscode.length === 6) {
            if (passcode === confirmPasscode) {
              const success = await changePasscode(oldPasscode, passcode);
              if (success) onSuccess();
              else setError('Failed to change passcode. Check current passcode.');
            } else {
              setError('New passcodes do not match');
              setConfirmPasscode('');
            }
          } else {
            setError('Enter 6 digits');
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const currentCode = mode === 'verify'
      ? enteredCode
      : (step === 'entry' ? passcode : confirmPasscode);
    if (currentCode.length === 6) {
      handleSubmit();
    }
  }, [passcode, confirmPasscode, enteredCode]);

  const displayCode = mode === 'verify'
    ? enteredCode
    : (step === 'entry' ? passcode : confirmPasscode);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-6 shadow-2xl">
        <div className="mb-1.5 flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight text-ink">
            {mode === 'create' ? 'Create passcode' : mode === 'change' ? 'Change passcode' : 'Enter passcode'}
          </h2>
          {onCancel && (
            <button
              onClick={onCancel}
              aria-label="Close"
              className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface2 hover:text-ink"
            >
              <X size={17} />
            </button>
          )}
        </div>
        <p className="mb-6 text-xs leading-relaxed text-muted">
          {mode === 'create'
            ? 'Choose a 6-digit passcode for extra account security.'
            : mode === 'change'
            ? 'Enter your current passcode, then choose a new one.'
            : 'Enter your 6-digit passcode to continue.'}
        </p>

        {mode === 'change' && step === 'entry' && (
          <div className="mb-4">
            <label htmlFor="current-passcode" className="qfs-label">Current passcode</label>
            <input
              id="current-passcode"
              type="password"
              inputMode="numeric"
              value={oldPasscode}
              onChange={(e) => setOldPasscode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="••••••"
              className="qfs-input text-center font-mono text-xl tracking-[0.4em]"
            />
          </div>
        )}

        <div className="mb-6 flex justify-center gap-2.5">
          {[0, 1, 2, 3, 4, 5].map(i => (
            <div
              key={i}
              className={`h-3 w-3 rounded-full transition-colors ${
                displayCode.length > i ? 'bg-primary' : 'bg-line'
              }`}
            />
          ))}
        </div>

        {error && <p className="mb-4 text-center text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
        {loading && <p className="mb-4 text-center text-xs text-muted">Verifying...</p>}

        <div className="grid grid-cols-3 gap-2.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => (
            <button
              key={d}
              onClick={() => handleDigit(d.toString())}
              className="rounded-xl border border-line bg-surface2 py-3 text-xl font-semibold text-ink transition-colors hover:bg-line/60 active:scale-[0.97]"
            >
              {d}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleDigit('0')}
            className="rounded-xl border border-line bg-surface2 py-3 text-xl font-semibold text-ink transition-colors hover:bg-line/60 active:scale-[0.97]"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            aria-label="Delete digit"
            className="flex items-center justify-center rounded-xl border border-line bg-surface2 py-3 text-ink transition-colors hover:bg-line/60 active:scale-[0.97]"
          >
            <Delete size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
