import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { AlertCircle, Check, CheckCircle2, Loader2, Pencil, Upload, X, XCircle } from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  const { user, updateProfile } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen || !user) return null;

  const startEditing = () => {
    setNameInput(user.fullName);
    setError('');
    setAvatarFile(null);
    setAvatarPreview('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setError('');
    setAvatarFile(null);
    setAvatarPreview('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAvatarFile(e.target.files[0]);
      const reader = new FileReader();
      reader.onloadend = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const saveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setError('Name cannot be empty');
      return;
    }
    setSaving(true);
    setError('');
    const ok = await updateProfile(trimmed, avatarFile || undefined);
    setSaving(false);
    if (ok) {
      setIsEditing(false);
      setAvatarFile(null);
      setAvatarPreview('');
    } else {
      setError('Failed to update. Try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold tracking-tight text-ink">Profile</h2>
          <button
            onClick={onClose}
            aria-label="Close profile"
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface2 hover:text-ink"
          >
            <X size={17} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface2 text-xl font-semibold text-ink">
            {avatarPreview ? (
              <img src={avatarPreview} alt="Avatar preview" className="h-full w-full object-cover" />
            ) : user.avatar ? (
              <img src={user.avatar} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              user.fullName?.[0]?.toUpperCase()
            )}
          </div>
          {isEditing && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="qfs-btn qfs-btn-secondary !px-3 !py-1.5 text-xs"
            >
              <Upload size={13} /> Upload photo
            </button>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </div>

        <div className="mt-5 space-y-4 border-t border-line pt-5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted">Full name</p>
            {isEditing ? (
              <div className="mt-1.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveName()}
                    autoFocus
                    disabled={saving}
                    aria-label="Full name"
                    className="qfs-input flex-1 !py-1.5"
                  />
                  <button
                    onClick={saveName}
                    disabled={saving}
                    aria-label="Save name"
                    className="qfs-btn qfs-btn-primary !p-2"
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  </button>
                  <button
                    onClick={cancelEditing}
                    disabled={saving}
                    aria-label="Cancel editing"
                    className="qfs-btn qfs-btn-secondary !p-2"
                  >
                    <X size={14} />
                  </button>
                </div>
                {error && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    <AlertCircle size={13} /> {error}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-0.5 flex items-center gap-2">
                <p className="text-sm font-medium text-ink">{user.fullName}</p>
                <button
                  onClick={startEditing}
                  aria-label="Edit name"
                  className="rounded-lg p-1 text-muted transition-colors hover:bg-surface2 hover:text-ink"
                >
                  <Pencil size={13} />
                </button>
              </div>
            )}
          </div>

          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted">Email</p>
            <p className="mt-0.5 text-sm font-medium text-ink">{user.email}</p>
          </div>

          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted">KYC status</p>
            <div className="mt-1">
              {user.kycCompleted ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 size={15} /> Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 dark:text-amber-400">
                  <XCircle size={15} /> Not verified
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
