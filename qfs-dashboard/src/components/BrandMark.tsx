export function BrandMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[10px] bg-primary text-white dark:text-[#0a0b0d] ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-[70%] w-[70%]" fill="none">
        <text
          x="12"
          y="17.5"
          textAnchor="middle"
          fontSize="18"
          fontWeight="800"
          fontFamily="Inter, Arial, sans-serif"
          fill="currentColor"
        >
          Q
        </text>
      </svg>
    </span>
  );
}
