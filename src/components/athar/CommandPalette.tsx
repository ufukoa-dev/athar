import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { nav } from "./nav";

export function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const navigate = useNavigate();
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, setOpen]);
  const go = (to: string) => {
    setOpen(false);
    void navigate({ to });
  };
  const quick = [
    { label: "مصروف أو دخل", to: "/app/finance" },
    { label: "جلسة تركيز", to: "/app/craft" },
    { label: "متعاون أو دفعة", to: "/app/team" },
    { label: "اشتراك أداة", to: "/app/stack" },
    { label: "مشروع جديد", to: "/app/ventures" },
    { label: "محطة حياة", to: "/app/life" },
  ];
  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="اكتب أي شيء… مصروف، جلسة، دفعة، فكرة" />
      <CommandList>
        <CommandEmpty>لا شيء هنا.</CommandEmpty>
        <CommandGroup heading="إدخال سريع">
          {quick.map((q) => (
            <CommandItem key={q.label} onSelect={() => go(q.to)}>+ {q.label}</CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="انتقال">
          {nav.flatMap((g) => g.items).map((i) => (
            <CommandItem key={i.to} onSelect={() => go(i.to as string)}>
              <i.icon className="ml-2 h-4 w-4" /> {i.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
