export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden>
        <rect width="32" height="32" rx="7" className="fill-foreground" />
        <circle cx="16" cy="19" r="5" className="fill-background" />
        <circle cx="16" cy="9" r="1.6" className="fill-background" />
      </svg>
      <span className="font-display text-2xl leading-none">أَثَر</span>
    </span>
  );
}
