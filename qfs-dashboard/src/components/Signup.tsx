import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ChevronDown, Loader2, Check, X } from 'lucide-react';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { API_URL } from '../api';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

const COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Argentina","Armenia","Australia",
  "Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Belarus","Belgium","Belize",
  "Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei",
  "Bulgaria","Burkina Faso","Burundi","Cambodia","Cameroon","Canada","Chad","Chile",
  "China","Colombia","Congo","Costa Rica","Croatia","Cuba","Cyprus","Czech Republic",
  "Denmark","Dominican Republic","Ecuador","Egypt","El Salvador","Estonia","Ethiopia",
  "Finland","France","Gabon","Gambia","Georgia","Germany","Ghana","Greece","Guatemala",
  "Guinea","Haiti","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq",
  "Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kuwait",
  "Kyrgyzstan","Laos","Latvia","Lebanon","Libya","Liechtenstein","Lithuania","Luxembourg",
  "Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Mauritania","Mauritius",
  "Mexico","Moldova","Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar",
  "Namibia","Nepal","Netherlands","New Zealand","Nicaragua","Niger","Nigeria","Norway",
  "Oman","Pakistan","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland",
  "Portugal","Qatar","Romania","Russia","Rwanda","Saudi Arabia","Senegal","Serbia",
  "Sierra Leone","Singapore","Slovakia","Slovenia","Somalia","South Africa","South Korea",
  "South Sudan","Spain","Sri Lanka","Sudan","Sweden","Switzerland","Syria","Taiwan",
  "Tajikistan","Tanzania","Thailand","Togo","Trinidad and Tobago","Tunisia","Turkey",
  "Turkmenistan","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States",
  "Uruguay","Uzbekistan","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"
];

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useApp();

  const [step, setStep] = useState<'signup' | 'verify'>('signup');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [verifyError, setVerifyError] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resendMsg, setResendMsg] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [emailWarning, setEmailWarning] = useState(false);

  const getStrength = (p: string) => {
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };
  const strength = getStrength(password);
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColor = ['', '#dc2626', '#d97706', '#ca8a04', '#059669'];

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!fullName || !email || !password || !country) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please agree to the Terms of Service to continue.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/register`, { email, password, fullName, phone, country });
      setEmailWarning(res.data?.emailSent === false);
      setStep('verify');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.slice(-1);
    setCode(newCode);
    if (value && index < 5) {
      document.getElementById(`code-${index + 1}`)?.focus();
    }
  };

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      document.getElementById(`code-${index - 1}`)?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newCode = [...code];
    pasted.split('').forEach((char, i) => { newCode[i] = char; });
    setCode(newCode);
    document.getElementById(`code-${Math.min(pasted.length, 5)}`)?.focus();
  };

  const handleVerify = async () => {
    setVerifyError('');
    const fullCode = code.join('');
    if (fullCode.length < 6) {
      setVerifyError('Enter the full 6-digit code.');
      return;
    }
    setVerifyLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/verify-email`, { email, code: fullCode });
      const { user } = res.data;
      await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err: any) {
      setVerifyError(err?.response?.data?.error || err?.message || 'Invalid or expired code.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleResend = async () => {
    setResendMsg('');
    setResendLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/resend-code`, { email });
      setResendMsg(res.data?.emailSent === false ? 'Could not send the email. Try again shortly.' : 'New code sent. Check your inbox and spam folder.');
      if (res.data?.emailSent !== false) setEmailWarning(false);
    } catch (err: any) {
      setResendMsg(err.response?.data?.error || 'Failed to resend. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  if (step === 'verify') {
    return (
      <AuthLayout
        eyebrow="Verify your email"
        title="Check your inbox"
        subtitle={
          <>
            We sent a 6-digit verification code to{' '}
            <span className="font-semibold text-ink">{email}</span>
          </>
        }
        footer={
          <>
            Wrong email?{' '}
            <button onClick={() => setStep('signup')} className="font-semibold text-primary hover:underline">
              Go back
            </button>
          </>
        }
      >
        <div className="space-y-5">
          {emailWarning && (
            <FormAlert tone="info">
              We couldn't send the verification email. Tap "Resend code" below, or check that your email address is correct.
            </FormAlert>
          )}
          {verifyError && <FormAlert tone="error">{verifyError}</FormAlert>}
          {resendMsg && <FormAlert tone="success">{resendMsg}</FormAlert>}

          <div>
            <label className="qfs-label">Verification code</label>
            <div className="flex justify-between gap-2" onPaste={handlePaste}>
              {code.map((digit, i) => (
                <input
                  key={i}
                  id={`code-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeChange(i, e.target.value)}
                  onKeyDown={(e) => handleCodeKeyDown(i, e)}
                  className="h-14 w-full min-w-0 rounded-xl border border-line bg-surface text-center text-xl font-semibold text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-blue-600/15"
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">Didn't receive it? Check your spam or junk folder.</p>
          </div>

          <button
            onClick={handleVerify}
            disabled={verifyLoading || code.join('').length < 6}
            className="qfs-btn qfs-btn-primary w-full py-3"
          >
            {verifyLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Verifying...
              </>
            ) : (
              'Verify & continue'
            )}
          </button>

          <p className="text-center text-sm text-muted">
            Didn't get a code?{' '}
            <button
              onClick={handleResend}
              disabled={resendLoading}
              className="font-semibold text-primary hover:underline disabled:opacity-50"
            >
              {resendLoading ? 'Sending...' : 'Resend code'}
            </button>
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your account"
      subtitle="A few details and you'll be inside your dashboard."
      topRight={
        <p className="text-sm text-muted">
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="font-semibold text-primary hover:underline">
            Sign in
          </button>
        </p>
      }
      footer={
        <>
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="font-semibold text-primary hover:underline">
            Sign in
          </button>
        </>
      }
    >
      <form onSubmit={handleSignup} className="space-y-4">
        {errorMsg && <FormAlert tone="error">{errorMsg}</FormAlert>}

        <div>
          <label htmlFor="signup-name" className="qfs-label">
            Full name <span className="text-red-500">*</span>
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Jane Doe"
            className="qfs-input"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className="qfs-label">
            Email address <span className="text-red-500">*</span>
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="qfs-input"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="signup-phone" className="qfs-label">
              Phone number
            </label>
            <input
              id="signup-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 000 0000"
              className="qfs-input"
            />
          </div>
          <div>
            <label htmlFor="signup-country" className="qfs-label">
              Country <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="signup-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="qfs-input cursor-pointer appearance-none pr-9"
              >
                <option value="">Select country</option>
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="signup-password" className="qfs-label">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="qfs-input pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted transition-colors hover:text-ink"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {password.length > 0 && (
            <div className="mt-2">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-1 flex-1 rounded-full transition-colors"
                    style={{ backgroundColor: i <= strength ? strengthColor[strength] : 'var(--border)' }}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-xs text-muted">
                Password strength: <span className="font-medium" style={{ color: strengthColor[strength] }}>{strengthLabel[strength]}</span>
              </p>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="signup-confirm" className="qfs-label">
            Confirm password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              id="signup-confirm"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="qfs-input pr-16"
            />
            {confirmPassword && (
              <span className="absolute right-10 top-1/2 -translate-y-1/2">
                {password === confirmPassword ? (
                  <Check size={16} className="text-emerald-600" />
                ) : (
                  <X size={16} className="text-red-500" />
                )}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              aria-label={showConfirm ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted transition-colors hover:text-ink"
            >
              {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div className="flex items-start gap-3 pt-1">
          <button
            type="button"
            role="checkbox"
            aria-checked={agreeTerms}
            aria-label="Agree to Terms of Service and Privacy Policy"
            onClick={() => setAgreeTerms(!agreeTerms)}
            className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-colors ${
              agreeTerms ? 'border-primary bg-primary text-white dark:text-[#0a0b0d]' : 'border-line bg-surface'
            }`}
          >
            {agreeTerms && <Check size={12} strokeWidth={3} />}
          </button>
          <p className="text-xs leading-relaxed text-muted">
            I agree to the{' '}
            <button type="button" className="font-semibold text-primary hover:underline">Terms of Service</button> and{' '}
            <button type="button" className="font-semibold text-primary hover:underline">Privacy Policy</button>.
          </p>
        </div>

        <button type="submit" disabled={isLoading} className="qfs-btn qfs-btn-primary w-full py-3">
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Creating account...
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
