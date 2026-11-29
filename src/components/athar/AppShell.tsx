import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Search, Moon, Sun, Menu } from "lucide-react";
import { Logo } from "./Logo";
import { nav, masterNav } from "./nav";
import { SignOutButton } from "./SignOutButton";
import { CommandPalette } from "./CommandPalette";
import { cn } from "@/lib/utils";

function SideNav({ onNavigate, groups }: { onNavigate?: () => void; groups: typeof nav }) {
  return (
    <nav className="flex flex-1 flex-col gap-7 px-4">
      {groups.map((g) => (
        <div key={g.group}>
          <p className="mb-2 px-3 text-[11px] tracking-widest text-muted-foreground">{g.group}</p>
          <ul className="space-y-0.5">
            {g.items.map((i) => (
              <li key={i.to}>
                <Link
                  to={i.to}
                  onClick={onNavigate}
                  activeOptions={{ exact: i.to === "/app" || i.to === "/admin" }}
                  className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  activeProps={{ className: "bg-sidebar-accent !text-sidebar-foreground font-medium" }}
                >
                  <i.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AppShell({ children, mode, name }: { children: ReactNode; mode: "master" | "subscriber"; name: string }) {
  const groups = mode === "master" ? masterNav : nav;
  const home = mode === "master" ? "/admin" : "/app";
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [dark, setDark] = useState(false);
  const toggleDark = () => {
    document.documentElement.classList.toggle("dark");
    setDark((d) => !d);
  };
  const aside = (
    <>
      <div className="flex h-16 items-center px-7">
        <Link to={home}><Logo /></Link>
      </div>
      {mode === "subscriber" && <button
        onClick={() => setOpen(true)}
        className="mx-4 mb-7 flex items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <Search className="h-4 w-4" strokeWidth={1.5} />
        <span className="flex-1 text-right">إدخال سريع…</span>
        <kbd className="num rounded border px-1.5 text-[10px]">⌘K</kbd>
      </button>}
      <SideNav groups={groups} onNavigate={() => setMenu(false)} />
      <div className="mt-6 flex items-center gap-3 border-t px-6 py-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm text-primary-foreground">{name.trim().charAt(0) || "؟"}</div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm">{name}</p>
          <p className="text-[11px] text-muted-foreground">{mode === "master" ? "المالك · Master" : "مساحة خاصة"}</p>
        </div>
        <button onClick={toggleDark} aria-label="تبديل الوضع" className="text-muted-foreground hover:text-foreground">
          {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <SignOutButton iconOnly />
      </div>
    </>
  );
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 right-0 hidden w-64 flex-col border-l bg-sidebar lg:flex">{aside}</aside>
      <div className={cn("fixed inset-0 z-40 lg:hidden", menu ? "block" : "hidden")}>
        <div className="absolute inset-0 bg-foreground/20" onClick={() => setMenu(false)} />
        <aside className="absolute inset-y-0 right-0 flex w-72 flex-col overflow-y-auto border-l bg-sidebar">{aside}</aside>
      </div>
      <div className="lg:mr-64">
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/80 px-5 backdrop-blur lg:hidden">
          <Logo />
          <button onClick={() => setMenu(true)} aria-label="القائمة"><Menu className="h-5 w-5" /></button>
        </div>
        <main className="mx-auto max-w-6xl px-5 py-10 md:px-10 md:py-14">{children}</main>
      </div>
      {mode === "subscriber" && <CommandPalette open={open} setOpen={setOpen} />}
    </div>
  );
}
