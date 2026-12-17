import { useState } from 'react';
import {
  Activity, AlertTriangle, ArrowRight, BarChart3, CheckCircle2, ChevronDown,
  Coins, CreditCard, Globe, Headphones, HeartPulse, Landmark, Layers, Lock,
  Menu, Play, Rocket, Search, ShieldCheck, Star, TrendingDown, TrendingUp,
  Wallet, X, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from './BrandMark';

const FEATURES = [
  { icon: Wallet, title: 'Connect to wallet', desc: 'Connect decentralized apps to mobile wallets and enable full DAPP functionality with one click.' },
  { icon: Search, title: 'Missing Funds', desc: 'Lost access to your funds or experiencing missing balances? Our recovery system traces and secures your assets.' },
  { icon: CreditCard, title: 'High Fee Solutions', desc: 'Transaction fees too high? QFS routes your transfers through low-cost quantum channels for maximum savings.' },
  { icon: Headphones, title: '24/7 Support', desc: 'Count on us for round-the-clock support — help whenever you need it, wherever you are in the world.' },
  { icon: ShieldCheck, title: 'Trusted & Secure', desc: 'Your assets. On your terms. At your fingertips. Military-grade quantum encryption protects every transaction.' },
  { icon: Globe, title: 'Explore Web3', desc: 'It is the easiest, safest, and fastest way to secure & back up your crypto asset portfolio in the Web3 era.' },
];

const SERVICES = [
  { icon: BarChart3, title: 'Spot Trading', desc: 'Trade crypto with a comprehensive set of powerful tools to maximize your profits.' },
  { icon: TrendingUp, title: 'Margin Trading', desc: 'Borrow, trade, and repay. Leverage your assets with professional margin trading.' },
  { icon: Zap, title: 'Crypto Derivatives', desc: 'We are the best crypto exchange for trading crypto futures and derivatives.' },
  { icon: Coins, title: 'Web3 Earn', desc: 'Invest and earn steady income with the help of a professional asset manager.' },
  { icon: CreditCard, title: 'Buy Crypto', desc: 'Purchase crypto quickly and easily on our popular industry-leading platform.' },
  { icon: Activity, title: 'Advanced Trading', desc: 'Borrow, trade, and repay using advanced strategies with full leverage control.' },
  { icon: Layers, title: 'NFT Trading', desc: 'Discover, buy, and sell unique digital assets in our exclusive NFT marketplace.' },
  { icon: Rocket, title: 'Launchpad', desc: 'Get early access to promising new crypto projects and tokens before public listing.' },
];

const BANK_STATS = [
  { value: '563', label: 'US bank failures since 2000' },
  { value: '$19T', label: 'Global banking losses 2007–2023' },
  { value: '48%', label: 'Of adults distrust banks (2024 survey)' },
  { value: '300M+', label: 'People globally unbanked or underbanked' },
];

const BANK_NEWS = [
  { icon: Landmark, title: 'Silicon Valley Bank Collapses — $175B in Customer Deposits at Risk', desc: 'One of the largest US bank failures in history shocked depositors who found their accounts frozen overnight with no warning.', date: 'March 2023' },
  { icon: AlertTriangle, title: 'Credit Suisse Rescued in Emergency $3.2B Deal', desc: 'The 166-year-old Swiss banking giant required emergency government-backed acquisition after a catastrophic loss of depositor confidence.', date: 'March 2023' },
  { icon: Lock, title: 'Multiple Regional Banks Freeze Withdrawals', desc: 'First Republic, Signature Bank and others froze customer withdrawals amid liquidity crises — leaving account holders unable to access their own money.', date: '2023–2024' },
  { icon: TrendingDown, title: 'Global Inflation Erodes Bank Savings at 40-Year High', desc: 'With inflation outpacing interest rates in most countries, money sitting in traditional bank accounts is losing real value every single day.', date: '2022–2024' },
  { icon: Globe, title: 'USA, Lebanon & Argentina: Bank Runs Leave Millions Stranded', desc: 'Citizens in multiple developing nations were unable to access their savings as local currencies collapsed and banks imposed withdrawal caps.', date: 'Ongoing' },
];

const MEDBED_FEATURES = [
  { title: 'Quantum Healing Technology', desc: 'Med-Beds are described as advanced devices capable of cellular regeneration and full-body restoration — part of the same technological revolution that underpins the QFS.' },
  { title: 'Humanitarian Wealth Projects', desc: 'QFS is believed to hold vast humanitarian funds — including prosperity packages and restitution funds — that will be distributed globally as the new financial system activates.' },
  { title: 'NESARA / GESARA Alignment', desc: 'Many believe QFS operates in alignment with NESARA/GESARA — a global debt jubilee and economic reset designed to end financial slavery and restore prosperity to all nations.' },
  { title: 'Secure Your Position Now', desc: 'By securing your wallet on QFS today, you position yourself to receive and hold wealth that is protected from the collapse of the old financial order.' },
];

const STEPS = [
  { num: '01', title: 'Connect Wallet', desc: 'Click the connect wallet button to begin the registration and onboarding process on the QFS network.' },
  { num: '02', title: 'Select Wallet', desc: 'Choose your preferred wallet to back up. We support all major wallets including MetaMask, Trust Wallet, Ledger, and more.' },
  { num: '03', title: 'Back Up Your Wallet', desc: 'Your wallet backup — also known as your seed phrase, recovery phrase, or BIP-39 mnemonic — is encrypted and secured on QFS.' },
  { num: '04', title: 'Start Your Journey', desc: 'A safe wallet backup means you can recover your assets in case of hardware failure, loss, or theft — anytime, from anywhere.' },
];

const TESTIMONIALS = [
  { quote: 'After my bank froze my account for 3 weeks with no explanation, I moved everything to QFS. I sleep better knowing my crypto is in my control, not theirs.', author: 'Marcus R.', loc: 'United States', initial: 'MR' },
  { quote: "J'ai perdu confiance dans les banques depuis 2023. QFS m'a donné une vraie alternative. Mon portefeuille est sécurisé, et j'ai le contrôle total.", author: 'Amélie L.', loc: 'France', initial: 'AL' },
  { quote: 'QFS gave me access to the new financial system before most people even know it exists. My assets are backed up, secured, and ready for whatever comes next.', author: 'Chukwuemeka K.', loc: 'Nigeria', initial: 'CK' },
];

const FAQS = [
  { q: 'What is QFS World Vaults?', a: 'QFS World Vaults is a quantum-powered digital asset security platform. It protects your cryptocurrency wallets and digital assets from cyber attacks, market manipulation, and the instability of the traditional financial system.' },
  { q: 'Is registration free?', a: 'Yes — completely free. Create your account today and begin securing your crypto wallet and digital assets with no obligations.' },
  { q: 'How do I connect my wallet?', a: 'Register your free account, verify your identity, log in to your dashboard, and click "Secure Wallet/Asset" to follow the step-by-step instructions. Our team is available 24/7 to help.' },
  { q: 'What wallets are supported?', a: "QFS supports all major crypto wallets including MetaMask, Trust Wallet, Coinbase Wallet, Ledger, Trezor, Exodus, and many more. If you're unsure, contact our support team." },
  { q: 'What is a Med-Bed and how does it relate to QFS?', a: 'Med-Beds are advanced healing technologies that many believe are part of the same quantum technological revolution as the QFS. Holders of secured QFS wallets are believed to be positioned to participate in the broader new economy, including access to humanitarian programs and advanced technologies as they roll out globally.' },
  { q: 'What is NESARA / GESARA?', a: 'NESARA (National Economic Security and Recovery Act) and GESARA (Global Economic Security and Recovery Act) refer to proposed global economic reforms including debt cancellation, gold-backed currencies, and wealth redistribution. Many believe the QFS is the backbone infrastructure for implementing these changes.' },
  { q: 'How are payouts and withdrawals processed?', a: 'All withdrawals are submitted through your secure dashboard and reviewed by our team. Approved withdrawals are processed promptly. You will receive confirmation and notification at each stage.' },
];

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#services', label: 'Services' },
  { href: '#banking', label: 'Why QFS' },
  { href: '#how', label: 'Get Started' },
  { href: '#faq', label: 'FAQ' },
];

export default function MarketingPage() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(prev => (prev === index ? null : index));
  };

  const closeVideo = () => setIsVideoOpen(false);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-2.5">
            <BrandMark className="h-8 w-8" />
            <span className="text-sm font-semibold tracking-tight text-ink">QFS World Vaults</span>
          </a>

          <nav className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map(link => (
              <a key={link.href} href={link.href} className="text-sm font-medium text-muted transition-colors hover:text-ink">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <button onClick={() => navigate('/login')} className="qfs-btn qfs-btn-ghost !py-2">Login</button>
            <button onClick={() => navigate('/signup')} className="qfs-btn qfs-btn-primary !py-2">Register Free</button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-muted lg:hidden"
          >
            <Menu size={19} />
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="ml-auto flex h-full w-[280px] max-w-[85vw] flex-col bg-surface p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">Menu</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-2 text-muted hover:bg-surface2 hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex flex-col">
              {NAV_LINKS.map(link => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="border-b border-line py-3 text-sm font-medium text-ink"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-auto space-y-2.5 pt-6">
              <button onClick={() => { setMobileMenuOpen(false); navigate('/login'); }} className="qfs-btn qfs-btn-secondary w-full">Login</button>
              <button onClick={() => { setMobileMenuOpen(false); navigate('/signup'); }} className="qfs-btn qfs-btn-primary w-full">Register Free</button>
            </div>
          </div>
        </div>
      )}

      <main>
        <section className="border-b border-line">
          <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Powered by Quantum Financial System
            </span>
            <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Gateway to Encrypt, Back Up &amp; Secure Your Assets
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              The easiest, safest, and fastest way to secure &amp; back up your crypto assets — protected by quantum-grade encryption.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button onClick={() => navigate('/signup')} className="qfs-btn qfs-btn-primary px-6 py-3">
                Register Free
                <ArrowRight size={16} />
              </button>
              <button onClick={() => navigate('/login')} className="qfs-btn qfs-btn-secondary px-6 py-3">
                Login
              </button>
            </div>
            <div className="mx-auto mt-10 flex max-w-xl flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600" /> Free registration</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600" /> Quantum-grade encryption</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600" /> 24/7 support</span>
            </div>
          </div>
        </section>

        <section id="features" className="border-b border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Our Platform</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-ink">Find &amp; Secure Your Crypto Now</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              Our comprehensive cybersecurity platform, driven by artificial intelligence, not only safeguards your organization — it empowers your financial future.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="qfs-card p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-primary dark:bg-blue-950/50">
                      <Icon size={19} />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-ink">{feat.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{feat.desc}</p>
                    <a href="/signup" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                      Get Started <ArrowRight size={14} />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="services" className="border-b border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Services</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-ink">Everything You Need in One Platform</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              From spot trading to NFTs — QFS gives you access to a full suite of financial tools, all secured by quantum infrastructure.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SERVICES.map((service) => {
                const Icon = service.icon;
                return (
                  <div key={service.title} className="qfs-card flex flex-col p-5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface2 text-ink">
                      <Icon size={18} />
                    </span>
                    <h3 className="mt-3.5 text-sm font-semibold text-ink">{service.title}</h3>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{service.desc}</p>
                    <a href="/login" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                      View Details <ArrowRight size={13} />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="banking" className="border-b border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Why QFS Matters Now</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-ink">The Global Banking System Is Under Pressure</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
              Millions of people worldwide have experienced lost savings, frozen accounts, and bank failures. QFS was built for exactly this moment — to give individuals full control over their wealth, outside of traditional banking.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div>
                <button
                  onClick={() => setIsVideoOpen(true)}
                  className="group relative flex h-56 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-line bg-[#0b1730] text-center text-white transition-colors hover:border-primary"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0b1730] transition-transform group-hover:scale-105">
                    <Play size={20} className="ml-0.5" />
                  </span>
                  <span className="max-w-xs px-4 text-sm font-medium leading-relaxed text-white/90">
                    Watch: Why People Are Moving Away from Traditional Banks
                  </span>
                </button>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  {BANK_STATS.map((stat) => (
                    <div key={stat.label} className="rounded-xl border border-line bg-surface2 p-4">
                      <p className="text-2xl font-semibold tracking-tight text-ink">{stat.value}</p>
                      <p className="mt-1 text-xs leading-snug text-muted">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-2xl border border-line bg-surface2 p-5">
                  <h3 className="text-base font-semibold text-ink">Protect Your Wealth Before It's Too Late</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    When banks fail, account holders can lose access to their funds for weeks — or permanently. QFS keeps your assets in your control, always.
                  </p>
                  <button onClick={() => navigate('/signup')} className="qfs-btn qfs-btn-primary mt-4 w-full sm:w-auto">
                    Secure My Assets Now <ArrowRight size={15} />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Recent Banking Concerns</h3>
                <div className="mt-4 space-y-3">
                  {BANK_NEWS.map((news) => {
                    const Icon = news.icon;
                    return (
                      <div key={news.title} className="qfs-card p-4">
                        <div className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface2 text-muted">
                            <Icon size={17} />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold leading-snug text-ink">{news.title}</h4>
                            <p className="mt-1 text-xs leading-relaxed text-muted">{news.desc}</p>
                            <p className="mt-2 text-[11px] font-medium text-muted">{news.date}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="medbed" className="border-b border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">QFS &amp; The New Economy</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-ink">Med-Beds &amp; the Quantum Financial Future</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
              The Quantum Financial System is more than banking — it is part of a broader vision of a new global economy that includes advanced healing technologies, humanitarian wealth redistribution, and sovereign financial freedom for every individual on earth.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
              <div className="flex items-center justify-center rounded-2xl border border-line bg-surface p-8">
                <div className="flex h-28 w-28 items-center justify-center rounded-full bg-blue-50 text-primary dark:bg-blue-950/50">
                  <HeartPulse size={44} />
                </div>
              </div>
              <div>
                <p className="text-sm leading-relaxed text-muted">
                  Med-Beds are widely discussed as part of an emerging wave of quantum-based healing and regenerative technologies. Proponents believe these technologies — along with the QFS — represent a fundamental shift away from existing systems of control toward individual sovereignty, health, and financial freedom.
                </p>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {MEDBED_FEATURES.map((item) => (
                    <div key={item.title} className="rounded-xl border border-line bg-surface p-4">
                      <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="border-b border-line bg-surface">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">How To Get Started</p>
            <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight text-ink">Up and Running in 4 Simple Steps</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              Getting your assets protected on QFS is fast and free. Follow these steps to secure your financial future today.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, idx) => (
                <div key={step.num} className="qfs-card p-5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface2 text-sm font-semibold tabular-nums text-ink">
                    {step.num}
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.desc}</p>
                  {idx === 0 && (
                    <a href="/signup" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
                      Connect Wallet <ArrowRight size={14} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Community</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Trusted by Investors Worldwide</h2>
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
              {TESTIMONIALS.map((test) => (
                <figure key={test.author} className="qfs-card flex flex-col p-5">
                  <div className="flex gap-0.5 text-amber-500">
                    {[0, 1, 2, 3, 4].map(i => <Star key={i} size={14} fill="currentColor" />)}
                  </div>
                  <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink">"{test.quote}"</blockquote>
                  <figcaption className="mt-5 flex items-center gap-2.5 border-t border-line pt-4">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface2 text-xs font-semibold text-ink">
                      {test.initial}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-ink">{test.author}</span>
                      <span className="block text-xs text-muted">{test.loc}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-line py-4 sm:py-8">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-[#0b1730] px-6 py-12 text-center text-white sm:px-10 sm:py-14">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">Don't Wait</p>
              <h2 className="mx-auto mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Secure Your Wealth Before the Next Bank Crisis
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                Join 30 million global investors who are already protecting their assets on the Quantum Financial System.
              </p>
              <button
                onClick={() => navigate('/signup')}
                className="qfs-btn mt-6 bg-white px-6 py-3 text-[#0b1730] hover:bg-slate-100"
              >
                Connect Wallet — It's Free <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </section>

        <section id="faq" className="border-b border-line bg-surface">
          <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">FAQ</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink">Frequently Asked Questions</h2>
              <p className="mt-3 text-sm text-muted">Have more questions? Email us at support@qfsworldvaults.com</p>
            </div>

            <div className="mt-8 space-y-2.5">
              {FAQS.map((faq, idx) => {
                const open = openFaqIndex === idx;
                return (
                  <div key={faq.q} className="qfs-card overflow-hidden">
                    <button
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left text-sm font-semibold text-ink transition-colors hover:bg-surface2 sm:px-5"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        size={17}
                        className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {open && (
                      <div className="border-t border-line px-4 py-4 text-sm leading-relaxed text-muted sm:px-5">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <a href="#" className="flex items-center gap-2.5">
                <BrandMark className="h-8 w-8" />
                <span className="text-sm font-semibold tracking-tight text-ink">QFS World Vaults</span>
              </a>
              <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted">
                The Quantum Financial System — redefining global finance with transparency, security, and speed.
              </p>
            </div>
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Platform</h5>
              <ul className="mt-3 space-y-2 text-sm">
                <li><a href="#features" className="text-muted hover:text-ink">Features</a></li>
                <li><a href="#services" className="text-muted hover:text-ink">Services</a></li>
                <li><a href="#banking" className="text-muted hover:text-ink">Why QFS</a></li>
                <li><a href="#how" className="text-muted hover:text-ink">Get Started</a></li>
                <li><a href="/signup" className="text-muted hover:text-ink">Register</a></li>
                <li><a href="/login" className="text-muted hover:text-ink">Login</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Services</h5>
              <ul className="mt-3 space-y-2 text-sm">
                <li><a href="/login" className="text-muted hover:text-ink">Spot Trading</a></li>
                <li><a href="/login" className="text-muted hover:text-ink">Margin Trading</a></li>
                <li><a href="/login" className="text-muted hover:text-ink">Crypto Derivatives</a></li>
                <li><a href="/login" className="text-muted hover:text-ink">Web3 Earn</a></li>
                <li><a href="/login" className="text-muted hover:text-ink">NFT Trading</a></li>
                <li><a href="/login" className="text-muted hover:text-ink">Launchpad</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Support</h5>
              <ul className="mt-3 space-y-2 text-sm">
                <li><a href="mailto:support@qfsworldvaults.com" className="text-muted hover:text-ink">support@qfsworldvaults.com</a></li>
                <li><a href="#faq" className="text-muted hover:text-ink">FAQ</a></li>
                <li><a href="/login" className="text-muted hover:text-ink">Live Chat</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col justify-between gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row">
            <span>© 2018–2026 QFS World Vaults. All rights reserved.</span>
            <span>Powered by Quantum Financial System</span>
          </div>
        </div>
      </footer>

      {isVideoOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={closeVideo}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-ink">
                <AlertTriangle size={16} className="text-amber-500" /> System Crisis Coverage
              </h4>
              <button
                onClick={closeVideo}
                aria-label="Close video"
                className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                <X size={17} />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                title="Broadcast Player"
                src="https://www.youtube.com/embed/videoseries?list=PLFs4vir_WsTwEd-nJgVJCZPNL3HALHHpF&autoplay=1"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
