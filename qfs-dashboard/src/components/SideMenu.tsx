import { useNavigate } from 'react-router-dom';
import {
  CreditCard, Repeat, Settings, History, ShieldCheck, HeadphonesIcon,
  TrendingUp, Newspaper, Tag, LayoutDashboard, X, BarChart3, Lock, Key, Heart, LogOut
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './BrandMark';

interface SideMenuProps {
  activeItem: string;
  onItemClick: (item: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const SECTIONS = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'market', label: 'Market', icon: BarChart3 },
      { id: 'transactions', label: 'Transactions', icon: History },
    ],
  },
  {
    title: 'Products',
    items: [
      { id: 'swap', label: 'Swap', icon: Repeat },
      { id: 'staking', label: 'Staking', icon: Lock },
      { id: 'card', label: 'Card', icon: CreditCard },
      { id: 'medbed', label: 'Medbed', icon: Heart },
      { id: 'giftcard', label: 'Redeem Giftcard', icon: Tag },
    ],
  },
  {
    title: 'Account',
    items: [
      { id: 'kyc', label: 'KYC Verification', icon: ShieldCheck },
      { id: 'walletbackup', label: 'Wallet Backup', icon: Key },
      { id: 'news', label: 'Crypto News', icon: Newspaper },
      { id: 'settings', label: 'Settings', icon: Settings },
      { id: 'support', label: 'Support', icon: HeadphonesIcon },
    ],
  },
];

export function SideMenu({ activeItem, onItemClick, isOpen = false, onClose }: SideMenuProps) {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';
  const initials = (user?.fullName || user?.email || 'U').trim().charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    onClose?.();
    navigate('/login');
  };

  const renderNav = () => (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {[...SECTIONS, ...(isAdmin ? [{ title: 'Admin', items: [{ id: 'admin', label: 'Admin Panel', icon: TrendingUp }] }] : [])].map((section) => (
        <div key={section.title}>
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/80">
            {section.title}
          </p>
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = activeItem === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onItemClick(item.id);
                    onClose?.();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'bg-blue-50 font-semibold text-blue-800 dark:bg-blue-950/50 dark:text-blue-200'
                      : 'font-medium text-muted hover:bg-surface2 hover:text-ink'
                  }`}
                >
                  <Icon size={18} className={active ? 'text-primary' : ''} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const renderFooter = () => (
    <div className="border-t border-line p-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface2 text-sm font-semibold text-ink">
          {user?.avatar ? <img src={user.avatar} alt="" className="h-full w-full object-cover" /> : initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">{user?.fullName || 'Account'}</p>
          <p className="truncate text-xs text-muted">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
          className="rounded-lg p-2 text-muted transition-colors hover:bg-surface2 hover:text-ink"
        >
          <LogOut size={17} />
        </button>
      </div>
    </div>
  );

  const brand = (
    <div className="flex items-center gap-2.5 px-5 pb-4 pt-5">
      <BrandMark className="h-9 w-9" />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold leading-tight tracking-tight text-ink">QFS World Vaults</p>
        <p className="text-[11px] text-muted">Digital Asset Vault</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-line bg-surface lg:flex">
        {brand}
        {renderNav()}
        {renderFooter()}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col border-r border-line bg-surface shadow-xl">
            <div className="flex items-center justify-between pr-3">
              {brand}
              <button
                onClick={onClose}
                aria-label="Close menu"
                className="rounded-lg p-2 text-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            {renderNav()}
            {renderFooter()}
          </aside>
        </div>
      )}
    </>
  );
}
