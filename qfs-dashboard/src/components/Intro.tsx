import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export default function Intro() {
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const goToMarketing = () => {
      localStorage.setItem('hasSeenIntro', 'true');
      navigate('/marketing');
    };

    const t1 = setTimeout(() => setLeaving(true), 1250);
    const t2 = setTimeout(goToMarketing, 1650);

    const skip = () => goToMarketing();
    window.addEventListener('click', skip);
    window.addEventListener('keydown', skip);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('click', skip);
      window.removeEventListener('keydown', skip);
    };
  }, [navigate]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b1730] text-white transition-opacity duration-500 ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
      role="presentation"
    >
      <BrandMark className="h-14 w-14 rounded-2xl" />
      <p className="mt-5 text-2xl font-semibold tracking-tight">QFS World Vaults</p>
      <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.22em] text-slate-400">
        Digital Asset Vault
      </p>
      <div className="mt-8 h-0.5 w-28 overflow-hidden rounded-full bg-white/10">
        <div className="intro-bar h-full w-1/2 rounded-full bg-blue-400" />
      </div>
      <style>{`@keyframes introBar { from { transform: translateX(-100%); } to { transform: translateX(220%); } } .intro-bar { animation: introBar 1.3s ease-in-out forwards; }`}</style>
    </div>
  );
}
