import { useState, useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PasscodeModal } from './PasscodeModal';
import { WalletBackupModal } from './WalletBackupModal';
import { VerifiedBadge } from './VerifiedBadge';
import { Modal } from './Modal';
import axios from 'axios';
import { API_URL } from '../api';
import {
  AlertCircle, Bell, CheckCircle2, Eye, EyeOff, Key, Loader2, Lock,
  LogOut, ShieldCheck, Upload, UserRound
} from 'lucide-react';

function SettingsCard({ icon: Icon, title, description, children }: {
  icon: typeof Lock;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="qfs-card flex flex-col overflow-hidden">
      <div className="flex items-start gap-3 border-b border-line px-5 py-4 sm:px-6">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface2 text-muted">
          <Icon size={17} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">{children}</div>
    </section>
  );
}

export function SettingsPage() {
  const { user, token, logout, hasPasscode, getWalletBackup, updateProfile } = useApp();
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [showPasscodeModal, setShowPasscodeModal] = useState<null | 'create' | 'change' | 'verify'>(null);
  const [showWalletBackup, setShowWalletBackup] = useState(false);
  const [hasBackup, setHasBackup] = useState(false);
  const [emailNotifs, setEmailNotifs] = useState(user?.emailNotifications !== false);
  const [notifError, setNotifError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passcodeNotice, setPasscodeNotice] = useState('');

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getWalletBackup().then(phrase => setHasBackup(phrase !== ''));
  }, []);

  const handlePasswordChange = async () => {
    setPasswordError('');
    setPasswordSuccess('');
    if (!oldPassword) { setPasswordError('Enter your current password'); return; }
    if (!newPassword || newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match'); return;
    }
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters'); return;
    }
    setIsLoading(true);
    try {
      await axios.post(
        `${API_URL}/auth/change-password`,
        { oldPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPasswordSuccess('Password changed successfully.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSuccess(''), 4000);
    } catch (err: any) {
      setPasswordError(err.response?.data?.error || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handlePasscodeSuccess = () => {
    setShowPasscodeModal(null);
    setPasscodeNotice('Passcode saved successfully.');
    setTimeout(() => setPasscodeNotice(''), 4000);
  };

  const passcodeSet = hasPasscode();

  const toggleEmailNotifs = async () => {
    const newVal = !emailNotifs;
    setEmailNotifs(newVal);
    setNotifError('');
    try {
      await axios.put(
        `${API_URL}/user/notifications/settings`,
        { emailEnabled: newVal },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error('Failed to update notification settings:', err);
      setEmailNotifs(!newVal);
      setNotifError('Could not save notification setting. Please try again.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAvatarFile(e.target.files[0]);
      setAvatarError('');
      setAvatarMessage('');
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    setAvatarUploading(true);
    setAvatarError('');
    setAvatarMessage('');
    const success = await updateProfile(user?.fullName || '', avatarFile);
    setAvatarUploading(false);
    if (success) {
      setAvatarFile(null);
      setAvatarPreview('');
      setAvatarMessage('Avatar updated successfully.');
    } else {
      setAvatarError('Failed to upload avatar. Please try again.');
    }
  };

  const passwordFields = [
    { label: 'Current password', id: 'current-password', value: oldPassword, setter: setOldPassword, show: showOldPassword, toggle: () => setShowOldPassword(!showOldPassword), placeholder: '••••••••' },
    { label: 'New password', id: 'new-password', value: newPassword, setter: setNewPassword, show: showNewPassword, toggle: () => setShowNewPassword(!showNewPassword), placeholder: 'Min. 8 characters' },
    { label: 'Confirm new password', id: 'confirm-password', value: confirmPassword, setter: setConfirmPassword, show: showConfirmPassword, toggle: () => setShowConfirmPassword(!showConfirmPassword), placeholder: 'Repeat new password' },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Settings</h1>
        <p className="mt-1 text-sm text-muted">Manage your profile, security, and account preferences.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SettingsCard icon={UserRound} title="Profile" description="Your personal information and avatar.">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface2 text-lg font-semibold text-ink">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar preview" className="h-full w-full object-cover" />
              ) : user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                user?.fullName?.[0]?.toUpperCase() || 'U'
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{user?.fullName}</p>
              <p className="truncate text-xs text-muted">{user?.email}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="qfs-btn qfs-btn-secondary !px-3 !py-1.5 text-xs"
                >
                  <Upload size={13} /> Upload photo
                </button>
                {avatarFile && (
                  <button
                    type="button"
                    onClick={handleAvatarUpload}
                    disabled={avatarUploading}
                    className="qfs-btn qfs-btn-primary !px-3 !py-1.5 text-xs"
                  >
                    {avatarUploading ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
                    {avatarUploading ? 'Saving...' : 'Save photo'}
                  </button>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </div>
          </div>

          {avatarError && <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">{avatarError}</p>}
          {avatarMessage && <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">{avatarMessage}</p>}

          <div className="mt-5 space-y-3 border-t border-line pt-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted">Full name</p>
              <div className="mt-0.5 flex items-center gap-1.5">
                <p className="text-sm font-medium text-ink">{user?.fullName}</p>
                {user?.kycCompleted && <VerifiedBadge size={14} showText={false} />}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted">Role</p>
                <p className="mt-0.5 text-sm font-medium capitalize text-ink">{user?.role}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted">KYC status</p>
                <p className="mt-0.5 text-sm font-medium text-ink">
                  {user?.kycCompleted ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 size={14} /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                      <AlertCircle size={14} /> Pending
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard icon={Lock} title="Change password" description="Use at least 8 characters for your new password.">
          <div className="space-y-4">
            {passwordFields.map(({ label, id, value, setter, show, toggle, placeholder }) => (
              <div key={id}>
                <label htmlFor={id} className="qfs-label">{label}</label>
                <div className="relative">
                  <input
                    id={id}
                    type={show ? 'text' : 'password'}
                    value={value}
                    onChange={e => setter(e.target.value)}
                    placeholder={placeholder}
                    className="qfs-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={toggle}
                    aria-label={show ? `Hide ${label}` : `Show ${label}`}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
                  >
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            ))}

            {passwordError && <p className="text-xs font-medium text-red-600 dark:text-red-400">{passwordError}</p>}
            {passwordSuccess && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">{passwordSuccess}</p>}

            <button
              onClick={handlePasswordChange}
              disabled={isLoading}
              className="qfs-btn qfs-btn-primary mt-auto w-full"
            >
              {isLoading ? <Loader2 size={15} className="animate-spin" /> : null}
              {isLoading ? 'Updating...' : 'Update password'}
            </button>
          </div>
        </SettingsCard>

        <SettingsCard icon={ShieldCheck} title="App passcode" description="Add a 6-digit passcode to protect access to your dashboard.">
          <div className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-medium ${
            passcodeSet
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300'
          }`}>
            {passcodeSet ? <ShieldCheck size={16} /> : <AlertCircle size={16} />}
            <span>{passcodeSet ? 'Passcode is active' : 'No passcode set'}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {passcodeSet
              ? 'Your passcode protects your account. You can change it anytime.'
              : 'Set a 6-digit passcode to add an extra layer of security to your account.'}
          </p>
          {passcodeNotice && <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">{passcodeNotice}</p>}
          <button
            onClick={() => setShowPasscodeModal(passcodeSet ? 'change' : 'create')}
            className="qfs-btn qfs-btn-secondary mt-auto w-full"
          >
            {passcodeSet ? 'Change passcode' : 'Create passcode'}
          </button>
        </SettingsCard>

        <SettingsCard icon={Bell} title="Notifications" description="Choose how we contact you about your account.">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-ink">Email notifications</p>
              <p className="mt-0.5 text-xs text-muted">Transaction updates, KYC status, and security alerts.</p>
            </div>
            <button
              onClick={toggleEmailNotifs}
              role="switch"
              aria-checked={emailNotifs}
              aria-label="Toggle email notifications"
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                emailNotifs ? 'bg-primary' : 'bg-line'
              }`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                emailNotifs ? 'translate-x-[22px]' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
          {notifError && <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">{notifError}</p>}
        </SettingsCard>

        <SettingsCard icon={Key} title="Wallet backup" description="Secure your recovery phrase so you never lose access.">
          <div className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-sm font-medium ${
            hasBackup
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300'
          }`}>
            {hasBackup ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{hasBackup ? 'Wallet backed up' : 'Wallet backup required'}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Store your 12-word recovery phrase somewhere safe and offline.
          </p>
          <button onClick={() => setShowWalletBackup(true)} className="qfs-btn qfs-btn-secondary mt-auto w-full">
            {hasBackup ? 'View backup' : 'Back up now'}
          </button>
        </SettingsCard>

        <SettingsCard icon={LogOut} title="Session" description="Sign out of your account on this device.">
          <p className="text-sm text-muted">
            Signed in as <span className="font-medium text-ink">{user?.email}</span>
          </p>
          <button onClick={handleLogout} className="qfs-btn mt-auto w-full border-red-200 bg-red-50 text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50">
            <LogOut size={15} />
            Log out
          </button>
        </SettingsCard>
      </div>

      {showPasscodeModal && (
        <PasscodeModal
          mode={showPasscodeModal}
          onSuccess={handlePasscodeSuccess}
          onCancel={() => setShowPasscodeModal(null)}
        />
      )}
      <Modal isOpen={showWalletBackup} onClose={() => setShowWalletBackup(false)} title="Wallet Backup">
        <WalletBackupModal onClose={() => setShowWalletBackup(false)} />
      </Modal>
    </div>
  );
}
