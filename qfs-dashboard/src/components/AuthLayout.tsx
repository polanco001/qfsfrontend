import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Globe } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface AuthLayoutProps {
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  topRight?: ReactNode;
}

const highlights = [
  { icon: ShieldCheck, text: 'Identity verification built into every account' },
  { icon: Lock, text: 'Passcode protection and session controls' },
  { icon: Globe, text: 'Crypto, swaps, and staking in one dashboard' },
];

export function AuthLayout({ eyebrow, title, subtitle, children, footer, topRight }: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh bg-bg lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0b1730] p-12 text-white lg:flex xl:p-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse 70% 60% at 30% 30%, black, transparent)',
            WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 30% 30%, black, transparent)',
          }}
        />
        <Link to="/marketing" className="relative flex items-center gap-2.5 self-start">
          <BrandMark className="h-9 w-9" />
          <span className="text-[15px] font-semibold tracking-tight">QFS World Vaults</span>
        </Link>

        <div className="relative max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-blue-300">Client portal</p>
          <h1 className="mt-4 text-[2.5rem] font-semibold leading-[1.1] tracking-tight">
            Your assets, held to a higher standard.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Manage your portfolio, move funds, and verify your identity from one secure dashboard.
          </p>
          <ul className="mt-9 space-y-3.5">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-slate-300">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5">
                  <Icon size={15} className="text-blue-300" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">© {new Date().getFullYear()} QFS World Vaults</p>
      </aside>

      <main className="flex min-h-dvh flex-col">
        <header className="flex items-center justify-between px-5 pb-2 pt-4 sm:px-8 sm:pt-6 lg:px-12 lg:py-5">
          <Link to="/marketing" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap lg:hidden">
            <BrandMark className="h-8 w-8 shrink-0" />
            <span className="text-[15px] font-semibold tracking-tight text-ink">QFS World Vaults</span>
          </Link>
          <div className="hidden lg:block" />
          {topRight && <div className="hidden shrink-0 lg:block">{topRight}</div>}
        </header>

        <div className="flex flex-1 items-start justify-center px-5 pb-12 pt-4 sm:px-8 sm:pt-6 lg:items-center lg:px-12 lg:pb-14 lg:pt-2">
          <div className="w-full max-w-[420px]">
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
            )}
            <h2 className="mt-2 text-[1.65rem] font-semibold leading-tight tracking-tight text-ink">{title}</h2>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-7 border-t border-line pt-6 text-center text-sm text-muted">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  );
}
