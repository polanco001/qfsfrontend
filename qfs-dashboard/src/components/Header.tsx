import { useState, useEffect } from 'react';
import { Bell, Menu, Moon, Sun, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserProfileModal } from './UserProfileModal';

interface HeaderProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  notificationCount?: number;
  onNotificationClick: () => void;
  isMobileMenuOpen?: boolean;
  onMobileMenuToggle?: () => void;
}

export function Header({
  isDarkMode,
  toggleDarkMode,
  onNotificationClick,
  onMobileMenuToggle,
}: HeaderProps) {
  const { user, notifications, fetchNotifications } = useApp();
  const [showProfileModal, setShowProfileModal] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const iconBtn =
    'relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-muted transition-colors hover:bg-surface2 hover:text-ink';

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur sm:px-6 lg:px-8">
        {onMobileMenuToggle && (
          <button onClick={onMobileMenuToggle} aria-label="Open menu" className={`${iconBtn} lg:hidden`}>
            <Menu size={18} />
          </button>
        )}

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className={iconBtn}
          >
            {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button onClick={onNotificationClick} aria-label="Notifications" className={iconBtn}>
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <button onClick={() => setShowProfileModal(true)} aria-label="Open profile" className={iconBtn}>
            <User size={17} />
          </button>
        </div>
      </header>

      <UserProfileModal isOpen={showProfileModal} onClose={() => setShowProfileModal(false)} />
    </>
  );
}
