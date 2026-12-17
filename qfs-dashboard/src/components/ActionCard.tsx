interface ActionCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
  onClick: () => void;
}

const TONES: Record<string, string> = {
  green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  red: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  purple: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

export default function ActionCard({ title, description, icon: Icon, color, onClick }: ActionCardProps) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-left transition-all hover:border-blue-300 hover:shadow-sm dark:hover:border-blue-800"
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          TONES[color] || 'bg-surface2 text-ink'
        }`}
      >
        <Icon size={19} />
      </span>
      <span className="block w-full">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted line-clamp-2">{description}</span>
      </span>
    </button>
  );
}
