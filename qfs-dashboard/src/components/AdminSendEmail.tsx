import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { API_URL } from '../api';
const auth = (token: string | null) => ({ headers: { Authorization: `Bearer ${token || ''}` } });
const explain = (e: any, token: string | null) => {
  const s = e?.response?.status;
  if (!token) return 'You are not logged in. Log in as an admin first, then open this page again.';
  if (s === 401) return 'Your login has expired or is not valid. Log out, log in again as admin, then retry.';
  if (s === 403) return 'This account is not an admin. Only an admin can use this page.';
  if (s === 404) return 'The server does not have the email route yet. Check that adminEmail.js is added and server.js is updated.';
  if (!e?.response) return 'Cannot reach the server. Check that the backend is running and the API address is right.';
  return e.response?.data?.error || 'Something went wrong.';
};

const DESIGNS = [
  { id: 'promo', label: 'Promotion / Ad', color: '#6366f1', title: 'A special offer for you', message: "For a limited time, we're offering preferred rates on our services. Open your account to see the details.", button: 'View offer' },
  { id: 'alert', label: 'Emergency notice', color: '#f04438', title: 'Important notice', message: 'Please review this message carefully. It requires your attention as soon as possible.', button: '' },
  { id: 'maint', label: 'Maintenance alert', color: '#f79009', title: 'Planned maintenance', message: 'Our service will be briefly unavailable while we perform scheduled maintenance. We apologize for the inconvenience.', button: '' },
  { id: 'security', label: 'Security alert', color: '#0f766e', title: 'Security alert', message: 'We detected unusual activity on your account. If this was not you, secure your account and contact support immediately.', button: 'Review account' },
  { id: 'welcome', label: 'Welcome', color: '#2563eb', title: 'Welcome to your account', message: 'Your account is ready. If you need anything, our support team is available to help.', button: 'Get started' },
  { id: 'update', label: 'Product update', color: '#2563eb', title: "What's new", message: 'We have shipped improvements to make your experience faster and more reliable. Here is an overview of what changed.', button: 'See what’s new' },
  { id: 'custom', label: 'Custom message', color: '#0b1220', title: 'A message for you', message: '', button: '' },
];

type Found = { _id: string; email: string; fullName: string };
const field = 'w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 outline-none transition';
const label = 'block text-xs font-semibold text-slate-500 mb-1.5 mt-4';

export default function AdminSendEmail({ embedded = false }: { embedded?: boolean } = {}) {
  const { token } = useApp();
  const navigate = useNavigate();
  const [type, setType] = useState('promo');
  const [to, setTo] = useState('');
  const [name, setName] = useState('');
  const [title, setTitle] = useState(DESIGNS[0].title);
  const [message, setMessage] = useState(DESIGNS[0].message);
  const [button, setButton] = useState(DESIGNS[0].button);
  const [link, setLink] = useState('');
  const [found, setFound] = useState<Found[]>([]);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [customerLoading, setCustomerLoading] = useState(false);
  const [pickedEmail, setPickedEmail] = useState('');
  const [html, setHtml] = useState('');
  const [previewError, setPreviewError] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [logo, setLogo] = useState('');
  const [logoBusy, setLogoBusy] = useState(false);
  const [logoError, setLogoError] = useState('');
  const [logoUrlOpen, setLogoUrlOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState('');
  const [fullPreview, setFullPreview] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const customerRef = useRef<HTMLDivElement>(null);

  const pick = (id: string) => {
    const d = DESIGNS.find(x => x.id === id)!;
    setType(id); setTitle(d.title); setMessage(d.message); setButton(d.button); setStatus(null);
  };

  // Current brand logo
  useEffect(() => {
    axios.get(`${API_URL}/admin/email/logo`, auth(token))
      .then(r => setLogo(r.data.logo || ''))
      .catch(() => {});
  }, [token]);

  // Full screen preview: Esc to close, lock page scroll
  useEffect(() => {
    if (!fullPreview) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFullPreview(false); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [fullPreview]);

  const saveLogo = async (payload: FormData | { url: string }) => {
    setLogoBusy(true); setLogoError('');
    try {
      const r = await axios.post(`${API_URL}/admin/email/logo`, payload, auth(token));
      setLogo(r.data.logo || '');
      setStatus(null);
      return true;
    } catch (e: any) {
      setLogoError(e?.response?.data?.error || explain(e, token));
      return false;
    } finally { setLogoBusy(false); }
  };

  const onPickLogo = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) { setLogoError('Logo must be 1 MB or smaller.'); return; }
    const fd = new FormData();
    fd.append('logo', file);
    if (await saveLogo(fd)) setLogoUrl('');
  };

  const applyLogoUrl = async () => {
    const url = logoUrl.trim();
    if (!url) return;
    if (await saveLogo({ url })) setLogoUrlOpen(false);
  };

  const removeLogo = async () => {
    if (await saveLogo({ url: '' })) { setLogoUrl(''); setLogoUrlOpen(false); }
  };

  // Customer picker: opens with recent customers, then searches while typing
  useEffect(() => {
    if (!customerOpen) return;
    setCustomerLoading(true);
    const t = setTimeout(() => {
      axios.get(`${API_URL}/admin/email/users`, { ...auth(token), params: { q: to.trim() } })
        .then(r => setFound(r.data))
        .catch(() => setFound([]))
        .finally(() => setCustomerLoading(false));
    }, to.trim() ? 250 : 0);
    return () => { clearTimeout(t); setCustomerLoading(false); };
  }, [to, token, customerOpen]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (customerRef.current && !customerRef.current.contains(e.target as Node)) setCustomerOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  // Live preview, rendered by the server with the same template that gets sent
  useEffect(() => {
    const t = setTimeout(() => {
      axios.post(`${API_URL}/admin/email/preview`, { type, name, title, message, button, link }, auth(token))
        .then(r => { setHtml(r.data.html); setPreviewError(''); })
        .catch(e => setPreviewError(explain(e, token)));
    }, 400);
    return () => clearTimeout(t);
  }, [type, name, title, message, button, link, token, logo]);

  const send = async () => {
    setStatus(null); setSending(true);
    try {
      await axios.post(`${API_URL}/admin/email/send`, { type, to, name, title, message, button, link }, auth(token));
      setStatus({ ok: true, text: `Email sent to ${to}` });
    } catch (e: any) {
      setStatus({ ok: false, text: explain(e, token) });
    } finally { setSending(false); }
  };

  return (
    <div className={embedded ? 'text-slate-900' : 'min-h-screen bg-[#FAFAF7] text-slate-900 p-4 sm:p-6'}>
      <div className="max-w-6xl mx-auto">
        {!embedded && (
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 mb-1">Email Center</h1>
              <p className="text-sm text-slate-500">Pick a design, choose the customer, type your message, then send.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="shrink-0 text-sm font-semibold px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
            >
              ← Back to admin
            </button>
          </div>
        )}

        <div className="grid lg:grid-cols-[430px_1fr] gap-5 items-start">
          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5 sm:p-6">
            <div className="pb-5 mb-5 border-b border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-500">Brand logo</p>
                <span className="text-[10px] font-medium text-slate-400">Optional</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl border border-slate-200 bg-white flex items-center justify-center overflow-hidden flex-none p-1.5">
                  {logo ? (
                    <img src={logo} alt="Email logo" className="max-w-full max-h-full object-contain" />
                  ) : (
                    <span className="text-[10px] font-semibold text-slate-300">No logo</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => fileRef.current?.click()} disabled={logoBusy}
                      className="text-xs font-semibold px-3 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition disabled:opacity-50">
                      {logoBusy ? 'Saving...' : logo ? 'Change logo' : 'Upload logo'}
                    </button>
                    {logo && !logoBusy && (
                      <button type="button" onClick={removeLogo}
                        className="text-xs font-semibold px-2.5 py-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition">
                        Remove
                      </button>
                    )}
                    <button type="button" onClick={() => setLogoUrlOpen(v => !v)}
                      className="text-xs font-medium text-slate-400 hover:text-slate-600 underline underline-offset-2">
                      or use a URL
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-400 mt-1.5">PNG, JPG, GIF or WEBP, up to 1 MB. Hosted automatically and shown in every email.</p>
                </div>
              </div>
              {logoUrlOpen && (
                <div className="flex gap-2 mt-3">
                  <input value={logoUrl} onChange={e => setLogoUrl(e.target.value)} placeholder="https://your-site.com/logo.png"
                    className={`${field} flex-1 min-w-0`} aria-label="Logo image URL" />
                  <button type="button" onClick={applyLogoUrl} disabled={logoBusy || !logoUrl.trim()}
                    className="shrink-0 text-xs font-semibold px-3.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 transition">
                    Save
                  </button>
                </div>
              )}
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={onPickLogo} />
              {logoError && <p role="alert" className="mt-2 text-xs font-medium text-red-600">{logoError}</p>}
              {/^http:\/\/(localhost|127\.0\.0\.1)/i.test(logo) && (
                <p className="mt-2 text-[11px] leading-relaxed text-amber-600">Logo is hosted on your local backend, so it will not display in received emails until the backend is public. Set BACKEND_URL to your public backend URL for local testing.</p>
              )}
            </div>

            <p className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-500 mb-3">1. Choose a design</p>
            <div className="grid grid-cols-2 gap-2">
              {DESIGNS.map(d => (
                <button key={d.id} type="button" onClick={() => pick(d.id)}
                  className={`flex items-center gap-2.5 text-left text-[13px] font-semibold p-3 rounded-xl border transition ${type === d.id ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}`}>
                  <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: d.color }} />{d.label}
                </button>
              ))}
            </div>

            <p className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-500 mt-6 mb-1">2. Choose the customer</p>
            <label className={label} htmlFor="to">Customer's email or name</label>
            <div className="relative" ref={customerRef}>
              <input
                id="to"
                className={`${field} pr-10`}
                value={to}
                onChange={e => {
                  const value = e.target.value;
                  setTo(value);
                  setCustomerOpen(true);
                  if (value !== pickedEmail) { setName(''); setPickedEmail(''); }
                }}
                onFocus={() => setCustomerOpen(true)}
                placeholder="Select a customer or type any email"
                autoComplete="off"
                role="combobox"
                aria-expanded={customerOpen}
                aria-controls="customer-options"
                aria-autocomplete="list"
              />
              <ChevronDown
                size={16}
                className={`pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-transform ${customerOpen ? 'rotate-180' : ''}`}
              />
              {customerOpen && (
                <div id="customer-options" role="listbox" className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-3.5 py-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-[1.2px] text-slate-400">
                      {customerLoading ? 'Searching...' : 'Customers'}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">or type any email</span>
                  </div>
                  <div className="max-h-56 overflow-y-auto">
                    {found.length > 0 ? found.map(u => {
                      const initials = (u.fullName || u.email || '?')
                        .split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
                      return (
                        <button
                          key={u._id}
                          type="button"
                          role="option"
                          aria-selected={to === u.email}
                          onClick={() => {
                            setTo(u.email);
                            setName(u.fullName);
                            setPickedEmail(u.email);
                            setCustomerOpen(false);
                          }}
                          className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 ${to === u.email ? 'bg-blue-50/60' : ''}`}
                        >
                          <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-500">
                            {initials}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-slate-800">{u.fullName || 'Customer'}</span>
                            <span className="block truncate text-xs text-slate-400">{u.email}</span>
                          </span>
                        </button>
                      );
                    }) : !customerLoading && (
                      <div className="px-3.5 py-3 text-xs leading-relaxed text-slate-400">
                        No matching customers. You can still type any email address above.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <p className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-500 mt-6">3. Write the message</p>
            <label className={label} htmlFor="title">Headline</label>
            <input id="title" className={field} value={title} onChange={e => setTitle(e.target.value)} />
            <label className={label} htmlFor="msg">Your message</label>
            <textarea id="msg" className={`${field} min-h-[110px]`} value={message} onChange={e => setMessage(e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <div><label className={label} htmlFor="btn">Button text (optional)</label><input id="btn" className={field} value={button} onChange={e => setButton(e.target.value)} /></div>
              <div><label className={label} htmlFor="lnk">Button link (https)</label><input id="lnk" className={field} value={link} onChange={e => setLink(e.target.value)} placeholder="https://" /></div>
            </div>

            <button onClick={send} disabled={sending || !to || !message.trim()}
              className="w-full mt-6 py-3.5 bg-[#1E40AF] hover:bg-blue-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold rounded-xl transition">
              {sending ? 'Sending...' : 'Send email'}
            </button>
            {status && <p role="status" className={`mt-3 text-sm font-medium ${status.ok ? 'text-green-600' : 'text-red-600'}`}>{status.text}</p>}
          </div>

          <div className="bg-white border border-[#E5E5E0] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-500">Live preview</p>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-[11px] text-slate-400">Exactly what the customer receives</span>
                <button type="button" onClick={() => setFullPreview(true)}
                  className="text-[11px] font-semibold px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition">
                  Full screen
                </button>
              </div>
            </div>
            {previewError ? (
              <div role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-4">{previewError}</div>
            ) : (
              <iframe title="Email preview" sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={html} className="w-full h-[70vh] min-h-[560px] rounded-xl bg-white border border-slate-200" />
            )}
          </div>
        </div>
      </div>

      {fullPreview && (
        <div className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Email preview">
          <div className="h-full w-full max-w-5xl mx-auto flex flex-col bg-white rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3 border-b border-slate-200">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[1.6px] text-slate-500">Live preview</p>
                <p className="text-xs text-slate-400">Exactly what the customer receives</p>
              </div>
              <button type="button" onClick={() => setFullPreview(false)}
                className="shrink-0 text-sm font-semibold px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition">
                Close
              </button>
            </div>
            {previewError ? (
              <div role="alert" className="m-5 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-4">{previewError}</div>
            ) : (
              <iframe title="Email preview full screen" sandbox="allow-popups allow-popups-to-escape-sandbox" srcDoc={html} className="flex-1 w-full bg-white" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}