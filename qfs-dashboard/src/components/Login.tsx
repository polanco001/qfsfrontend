import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import axios from 'axios';
import { API_URL } from '../api';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }
    setIsLoading(true);

    try {
      const loggedInUser = await login(cleanEmail, password);
      navigate(loggedInUser.role === 'admin' ? '/admin' : '/');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Sign in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotMsg('');
    if (!forgotEmail) {
      setForgotError('Enter your email address.');
      return;
    }
    setForgotLoading(true);
    try {
      await axios.post(`${API_URL}/auth/forgot-password`, { email: forgotEmail });
      setForgotMsg('If that email exists, a reset link has been sent. Check your inbox and spam folder.');
    } catch {
      setForgotError('Something went wrong. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  if (showForgot) {
    return (
      <AuthLayout
        eyebrow="Account recovery"
        title="Forgot your password?"
        subtitle="Enter the email on your account and we'll send you a link to reset it."
        topRight={
          <button
            onClick={() => setShowForgot(false)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={15} /> Back to sign in
          </button>
        }
        footer={
          <>
            Remembered your password?{' '}
            <button onClick={() => setShowForgot(false)} className="font-semibold text-primary hover:underline">
              Sign in
            </button>
          </>
        }
      >
        <form onSubmit={handleForgotPassword} className="space-y-5">
          {forgotMsg && <FormAlert tone="success">{forgotMsg}</FormAlert>}
          {forgotError && <FormAlert tone="error">{forgotError}</FormAlert>}

          <div>
            <label htmlFor="forgot-email" className="qfs-label">
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="you@example.com"
              className="qfs-input"
            />
          </div>

          <button type="submit" disabled={forgotLoading} className="qfs-btn qfs-btn-primary w-full py-3">
            {forgotLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Sending link...
              </>
            ) : (
              'Send reset link'
            )}
          </button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to your account"
      subtitle="Enter your credentials to access your dashboard."
      topRight={
        <p className="text-sm text-muted">
          New here?{' '}
          <button
            onClick={() => navigate('/signup')}
            className="font-semibold text-primary hover:underline"
          >
            Create an account
          </button>
        </p>
      }
      footer={
        <>
          Don't have an account?{' '}
          <button onClick={() => navigate('/signup')} className="font-semibold text-primary hover:underline">
            Create one
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {errorMsg && <FormAlert tone="error">{errorMsg}</FormAlert>}

        <div>
          <label htmlFor="login-email" className="qfs-label">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="qfs-input"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="qfs-label !mb-0">
              Password
            </label>
            <button
              type="button"
              onClick={() => {
                setShowForgot(true);
                setForgotEmail(email);
              }}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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

        <button type="submit" disabled={isLoading} className="qfs-btn qfs-btn-primary w-full py-3">
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
