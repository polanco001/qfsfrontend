import { useState } from 'react';
import {
  AlertTriangle, ArrowDownToLine, ArrowLeft, ArrowUpFromLine, Bell,
  KeyRound, ShieldCheck, Sparkles, X,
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
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h`;
  if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)}d`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const getNoticeMeta = (message: string) => {
  const text = message.toLowerCase();
  if (message.includes('🔑') || /(password|passcode)/.test(text)) {
    return { label: 'Security', heading: 'Account security', Icon: KeyRound, tone: 'border-violet-400/20 bg-violet-500/10 text-violet-300' };
  }
  if (/(kyc|identity|verification)/.test(text)) {
    return { label: 'Identity', heading: 'Verification update', Icon: ShieldCheck, tone: 'border-sky-400/20 bg-sky-500/10 text-sky-300' };
  }
  if (message.includes('⚠️') || /(deduct|debited|failed|rejected|alert|warning)/.test(text)) {
    return { label: 'Alert', heading: 'Account alert', Icon: AlertTriangle, tone: 'border-amber-400/20 bg-amber-500/10 text-amber-300' };
  }
  if (message.includes('✅') || /(credit|credited|top-up|topup|deposit|payment received)/.test(text)) {
    return { label: 'Credit', heading: 'Funds credited', Icon: ArrowDownToLine, tone: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300' };
  }
  if (/(withdraw|withdrawal|sent|transfer)/.test(text)) {
    return { label: 'Transfer', heading: 'Transfer update', Icon: ArrowUpFromLine, tone: 'border-cyan-400/20 bg-cyan-500/10 text-cyan-300' };
  }
  return { label: 'Update', heading: 'New notification', Icon: Sparkles, tone: 'border-[#0052FF]/25 bg-[#0052FF]/10 text-[#8fb0ff]' };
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
    <div className="absolute right-4 top-[68px] z-40 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d12] text-white shadow-2xl sm:right-6">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] px-4 py-3">
        {selected ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedId(null)}
              aria-label="Back to notifications"
              className="-ml-1 flex h-8 w-8 items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <ArrowLeft size={16} />
            </button>
            <h3 className="text-sm font-semibold text-white">Notification</h3>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-white">Notifications</h3>
            {unreadCount > 0 && (
              <span className="rounded-full bg-white/[0.07] px-1.5 py-0.5 text-[10px] font-medium text-white/50">
                {unreadCount}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center gap-1">
          {!selected && notifications.length > 0 && (
            <button
              onClick={onClearAll}
              className="rounded-lg px-2 py-1 text-[11px] font-medium text-white/35 transition-colors hover:bg-white/[0.06] hover:text-white/70"
            >
              Clear all
            </button>
          )}
          <button
            onClick={onClose}
            aria-label="Close notifications"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/40 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="max-h-[420px] overflow-y-auto">
        {selected ? (
          (() => {
            const meta = getNoticeMeta(selected.message);
            const Icon = meta.Icon;
            return (
              <div className="px-4 py-5">
                <div className="flex items-center gap-3">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${meta.tone}`}>
                    <Icon size={19} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/35">{meta.label}</p>
                    <h4 className="mt-0.5 text-sm font-semibold text-white">{meta.heading}</h4>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-white/80">
                    {selected.message}
                  </p>
                </div>

                <p className="mt-3 text-[11px] text-white/35">{formatDate(selected.createdAt)}</p>
              </div>
            );
          })()
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-white/35">
              <Bell size={19} />
            </span>
            <p className="mt-3 text-sm font-medium text-white">You're all caught up</p>
            <p className="mt-1 text-xs text-white/35">New updates will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {notifications.map((notification) => {
              const meta = getNoticeMeta(notification.message);
              const Icon = meta.Icon;
              return (
                <button
                  key={notification._id}
                  type="button"
                  onClick={() => openNotification(notification)}
                  className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.035]"
                >
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${meta.tone}`}>
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`text-xs font-semibold ${notification.read ? 'text-white/50' : 'text-white'}`}>
                        {meta.label}
                      </span>
                      <span className="shrink-0 text-[10px] text-white/30">{formatTimeAgo(notification.createdAt)}</span>
                    </span>
                    <span className={`mt-1 line-clamp-2 block text-xs leading-relaxed ${notification.read ? 'text-white/35' : 'text-white/55'}`}>
                      {notification.message}
                    </span>
                  </span>
                  {!notification.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4d8dff]" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
