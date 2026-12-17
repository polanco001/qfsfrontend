import { ArrowLeft, ArrowRight, ExternalLink, MessageCircle, ShieldCheck, Smartphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from './BrandMark';

const SIGNAL_LINK = 'https://signal.me/#eu/ehC-awXtMJMFTlLxkiINBuUxy2P749qR4matJGPuhyZDibc18I5Mja_u2XZ9t6NB';

export function SupportPage() {
  const navigate = useNavigate();

  const handleOpenChatWidget = () => {
    navigate('/');
    setTimeout(() => {
      const chatButton = document.querySelector('[aria-label="Open chat"]') as HTMLButtonElement;
      if (chatButton) {
        chatButton.click();
      }
    }, 400);
  };

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-8 w-8" />
            <span className="text-sm font-semibold tracking-tight">QFS World Vaults</span>
          </div>
          <button onClick={() => navigate('/')} className="qfs-btn qfs-btn-ghost !px-3 !py-2 text-xs">
            <ArrowLeft size={15} />
            Back to dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Help &amp; support</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">How can we help?</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
          Choose a channel below and our team will pick up the conversation.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <button
            onClick={handleOpenChatWidget}
            className="qfs-card group p-5 text-left transition-colors hover:border-primary"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/50">
              <MessageCircle size={21} />
            </span>
            <span className="mt-4 flex items-center justify-between gap-2">
              <span className="text-base font-semibold text-ink">Live chat</span>
              <ArrowRight size={16} className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-muted">
              Chat with our team directly from your dashboard.
            </span>
            <span className="mt-4 block text-xs font-medium text-muted">Opens in-app chat</span>
          </button>

          <a
            href={SIGNAL_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="qfs-card group p-5 transition-colors hover:border-primary"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface2 text-ink">
              <Smartphone size={21} />
            </span>
            <span className="mt-4 flex items-center justify-between gap-2">
              <span className="text-base font-semibold text-ink">Signal</span>
              <ExternalLink size={16} className="text-muted transition-colors group-hover:text-primary" />
            </span>
            <span className="mt-1 block text-sm leading-relaxed text-muted">
              Message us on Signal for a direct conversation.
            </span>
            <span className="mt-4 block text-xs font-medium text-muted">Opens Signal</span>
          </a>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-surface p-4">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-muted" />
          <p className="text-xs leading-relaxed text-muted">
            All conversations are recorded for quality assurance. Our support team typically responds within a few minutes.
          </p>
        </div>
      </main>
    </div>
  );
}
