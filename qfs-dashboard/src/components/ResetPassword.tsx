import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../api';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

export default function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!token || !email) {
      setErrorMsg('This reset link is invalid. Please request a new one.');
    }
  }, [token, email]);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!password || !confirmPassword) {
      setErrorMsg('Please fill in both fields.');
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

    setIsLoading(true);
    try {
      await axios.post(`${API_URL}/auth/reset-password`, { email, token, newPassword: password });
      setSuccessMsg('Your password has been reset. Redirecting you to sign in...');
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Reset failed. The link may have expired.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Reset password"
      title="Create a new password"
      subtitle={
        email ? (
          <>
            For <span className="font-semibold text-ink">{email}</span>
          </>
        ) : (
          'Choose a strong password you have not used before.'
        )
      }
      topRight={
        <button
          onClick={() => navigate('/login')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} /> Back to sign in
        </button>
      }
      footer={
        <>
          <button onClick={() => navigate('/login')} className="font-semibold text-primary hover:underline">
            Back to sign in
          </button>
        </>
      }
    >
      <form onSubmit={handleReset} className="space-y-5">
        {successMsg && <FormAlert tone="success">{successMsg}</FormAlert>}
        {errorMsg && <FormAlert tone="error">{errorMsg}</FormAlert>}

        {!successMsg && (
          <>
            <div>
              <label htmlFor="reset-password" className="qfs-label">
                New password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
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
            </div>

            <div>
              <label htmlFor="reset-confirm" className="qfs-label">
                Confirm new password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="qfs-input pr-11"
                />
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

            <button
              type="submit"
              disabled={isLoading || !token || !email}
              className="qfs-btn qfs-btn-primary w-full py-3"
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Resetting...
                </>
              ) : (
                'Reset password'
              )}
            </button>
          </>
        )}
      </form>
    </AuthLayout>
  );
}
