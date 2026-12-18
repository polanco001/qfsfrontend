import { useState } from 'react';
import {
  AlertTriangle, ArrowDownToLine, ArrowLeft, ArrowUpFromLine, Bell, CheckCheck,
  ChevronRight, Clock, KeyRound, ShieldCheck, Sparkles, Trash2, X,
} from 'lucide-react';

interface Notification {
  _id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface NotificationPanelProps {
  notifications: Notification[];
  onClose: () => void;
  onClearAll: () => void;
  onMarkRead: (id: string) => Promise<void>;
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'No date';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleString();
};

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  const diff = Date.now() - date.getTime();
  if (diff < 60_000) return 'Now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const getNoticeMeta = (message: string) => {
  const text = message.toLowerCase();
  if (message.includes('dY"`') || /(password|passcode)/.test(text)) {
    return {
      label: 'Security',
      heading: 'Account security',
      Icon: KeyRound,
      tone: 'border-violet-500/15 bg-violet-500/10 text-violet-600 dark:text-violet-300',
      glow: 'bg-violet-500/20',
    };
  }
  if (/(kyc|identity|verification)/.test(text)) {
    return {
      label: 'Identity',
      heading: 'Verification update',
      Icon: ShieldCheck,
      tone: 'border-sky-500/15 bg-sky-500/10 text-sky-600 dark:text-sky-300',
      glow: 'bg-sky-500/20',
    };
  }
  if (message.includes('�s��,?') || /(deduct|debited|failed|rejected|alert|warning)/.test(text)) {
    return {
      label: 'Alert',
      heading: 'Account alert',
      Icon: AlertTriangle,
      tone: 'border-amber-500/15 bg-amber-500/10 text-amber-600 dark:text-amber-300',
      glow: 'bg-amber-500/20',
    };
  }
  if (message.includes('�o.') || /(credit|credited|top-up|topup|deposit|payment received)/.test(text)) {
    return {
      label: 'Credit',
      heading: 'Funds credited',
      Icon: ArrowDownToLine,
      tone: 'border-emerald-500/15 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300',
      glow: 'bg-emerald-500/20',
    };
  }
  if (/(withdraw|withdrawal|sent|transfer)/.test(text)) {
    return {
      label: 'Transfer',
      heading: 'Transfer update',
      Icon: ArrowUpFromLine,
      tone: 'border-cyan-500/15 bg-cyan-500/10 text-cyan-600 dark:text-cyan-300',
      glow: 'bg-cyan-500/20',
    };
  }
  return {
    label: 'Update',
    heading: 'New notification',
    Icon: Sparkles,
    tone: 'border-primary/15 bg-primary/10 text-primary',
    glow: 'bg-primary/20',
  };
};

export function NotificationPanel({ notifications, onClose, onClearAll, onMarkRead }: NotificationPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = notifications.find((notification) => notification._id === selectedId) || null;
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const openNotification = (notification: Notification) => {
    setSelectedId(notification._id);
    if (!notification.read) void onMarkRead(notification._id);
  };

  return (
    <div className="absolute right-4 top-[68px] z-40 w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[24px] border border-line bg-surface text-ink shadow-[0_28px_80px_-24px_rgba(2,6,23,0.55)] sm:right-6">
      <div className="relative overflow-hidden border-b border-line px-4 pb-4 pt-4">
        <div className="pointer-events-none absolute -right-12 -top-24 h-48 w-48 rounded-full bg-primary/[0.12] blur-3xl" />
        <div className="pointer-events-none absolute -left-16 top-6 h-32 w-32 rounded-full bg-sky-400/[0.07] blur-3xl" />

        {selected ? (
          <div className="relative flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setSelectedId(null)}
                aria-label="Back to notifications"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface2 text-muted transition-colors hover:border-primary/25 hover:bg-primary/10 hover:text-primary"
              >
                <ArrowLeft size={17} />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Notification details</p>
                <h3 className="mt-0.5 truncate text-[15px] font-bold tracking-tight text-ink">Update</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close notifications"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface2 hover:text-ink"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="relative flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1e40af] via-[#2563eb] to-[#60a5fa] text-white shadow-lg shadow-blue-600/25">
                  <Bell size={18} />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[15px] font-bold tracking-tight text-ink">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold leading-none text-surface">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {notifications.length > 0
                      ? `${notifications.length} ${notifications.length === 1 ? 'update' : 'updates'} in your inbox`
                      : 'Your account activity'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Close notifications"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            {notifications.length > 0 && (
              <div className="relative mt-3 flex items-center justify-between border-t border-line/70 pt-3">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  <span className={`h-1.5 w-1.5 rounded-full ${unreadCount > 0 ? 'bg-primary' : 'bg-muted/40'}`} />
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                </span>
                <button
                  onClick={onClearAll}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 size={12} /> Clear all
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="max-h-[430px] overflow-y-auto">
        {selected ? (
          (() => {
            const meta = getNoticeMeta(selected.message);
            const Icon = meta.Icon;
            return (
              <div className="px-4 py-5">
                <div className="relative overflow-hidden rounded-2xl border border-line bg-surface2/60 p-4">
                  <div className={`pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-2xl ${meta.glow}`} />
                  <div className="relative flex items-start gap-3">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${meta.tone}`}>
                      <Icon size={21} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{meta.label}</p>
                      <h4 className="mt-1 text-base font-bold leading-tight text-ink">{meta.heading}</h4>
                    </div>
                  </div>

                  <div className="relative mt-4 rounded-xl border border-line bg-surface p-4 shadow-sm">
                    <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-ink/80">
                      {selected.message}
                    </p>
                  </div>

                  <div className="relative mt-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted">
                      <Clock size={11} /> {formatDate(selected.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-bold text-success">
                      <CheckCheck size={11} /> Read
                    </span>
                  </div>
                </div>
              </div>
            );
          })()
        ) : notifications.length === 0 ? (
          <div className="relative overflow-hidden px-6 py-14 text-center">
            <div className="pointer-events-none absolute left-1/2 top-6 h-32 w-32 -translate-x-1/2 rounded-full bg-primary/10 blur-2xl" />
            <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/15 bg-primary/[0.08] text-primary">
              <Bell size={22} />
            </span>
            <p className="relative mt-4 text-sm font-bold text-ink">You're all caught up</p>
            <p className="relative mx-auto mt-1 max-w-[220px] text-[11px] leading-relaxed text-muted">
              Deposits, security alerts and account updates will appear here.
            </p>
          </div>
        ) : (
          <div className="p-2">
            <p className="px-2 pb-1.5 pt-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
              Latest activity
            </p>
            <div className="space-y-1">
              {notifications.map((notification) => {
                const meta = getNoticeMeta(notification.message);
                const Icon = meta.Icon;
                return (
                  <button
                    key={notification._id}
                    type="button"
                    onClick={() => openNotification(notification)}
                    className={`group relative flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition-colors ${
                      notification.read
                        ? 'hover:bg-surface2/80'
                        : 'bg-primary/[0.055] hover:bg-primary/[0.09]'
                    }`}
                  >
                    {!notification.read && (
                      <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                    )}
                    <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.tone}`}>
                      <Icon size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] ${notification.read ? 'text-muted' : 'text-primary'}`}>
                          {!notification.read && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                          {meta.label}
                        </span>
                        <span className="shrink-0 text-[10px] font-medium text-muted/80">
                          {formatTimeAgo(notification.createdAt)}
                        </span>
                      </span>
                      <span className={`mt-1 line-clamp-2 block text-[12px] leading-relaxed ${notification.read ? 'text-muted' : 'text-ink/80'}`}>
                        {notification.message}
                      </span>
                    </span>
                    <ChevronRight
                      size={14}
                      className="mt-2 shrink-0 text-muted/35 transition-all group-hover:translate-x-0.5 group-hover:text-primary"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
