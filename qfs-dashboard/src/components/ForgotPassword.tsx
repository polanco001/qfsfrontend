import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Loader2, ArrowLeft } from 'lucide-react';
import { API_URL } from '../api';
import { AuthLayout } from './AuthLayout';
import { FormAlert } from './FormAlert';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await axios.post(`${API_URL}/auth/forgot-password`, { email });
      setMessage('If that email exists, a reset link has been sent. Check your inbox and spam folder.');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send the reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Forgot your password?"
      subtitle="Enter the email on your account and we'll send you a link to reset it."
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
          Remembered your password?{' '}
          <button onClick={() => navigate('/login')} className="font-semibold text-primary hover:underline">
            Sign in
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {message && <FormAlert tone="success">{message}</FormAlert>}
        {error && <FormAlert tone="error">{error}</FormAlert>}

        <div>
          <label htmlFor="forgot-email" className="qfs-label">
            Email address
          </label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="qfs-input"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="qfs-btn qfs-btn-primary w-full py-3">
          {loading ? (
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
