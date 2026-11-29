import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow: string; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="mb-10 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 border-b pb-8">
      <div className="min-w-0">
        <p className="mb-2 text-xs tracking-[0.2em] text-muted-foreground uppercase">{eyebrow}</p>
        <h1 className="font-display text-4xl leading-tight text-foreground md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}

export function Stat({ label, value, hint, className }: { label: string; value: ReactNode; hint?: ReactNode; className?: string }) {
  return (
    <div className={cn("bg-card p-6", className)}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="num mt-3 text-right text-3xl font-light text-foreground">{value}</p>
      {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function StatGrid({ children, cols = 4 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const c = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }[cols];
  return <div className={cn("grid gap-px overflow-hidden rounded-lg border bg-border", c)}>{children}</div>;
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-lg border bg-card", className)}>
      {title && (
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-sm font-medium text-foreground">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-6">{children}</div>
    </section>
  );
}

export function Tag({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "solid" | "gain" | "gold" | "danger" }) {
  const t = {
    muted: "bg-muted text-muted-foreground",
    solid: "bg-primary text-primary-foreground",
    gain: "bg-gain/10 text-gain",
    gold: "bg-gold/15 text-gold",
    danger: "bg-destructive/10 text-destructive",
  }[tone];
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px]", t)}>{children}</span>;
}

export function Bar({ value, max = 100 }: { value: number; max?: number }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
      <div className="h-full bg-foreground" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}
