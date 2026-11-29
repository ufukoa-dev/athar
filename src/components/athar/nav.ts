import { LayoutGrid, Hourglass, Flame, Rocket, Users, Cpu, Wallet, ShieldCheck } from "lucide-react";

import type { LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";

type NavGroup = { group: string; items: { to: NonNullable<LinkProps["to"]>; label: string; icon: LucideIcon }[] };

export const nav: NavGroup[] = [
  { group: "اليوم", items: [{ to: "/app", label: "اللوحة", icon: LayoutGrid }] },
  {
    group: "الحياة",
    items: [
      { to: "/app/life", label: "الزمان والجذور", icon: Hourglass },
      { to: "/app/craft", label: "الجسد والإتقان", icon: Flame },
    ],
  },
  {
    group: "الأعمال والثروة",
    items: [
      { to: "/app/ventures", label: "المشاريع", icon: Rocket },
      { to: "/app/team", label: "الفريق والأرباح", icon: Users },
      { to: "/app/stack", label: "الأدوات والتقنية", icon: Cpu },
      { to: "/app/finance", label: "المالية", icon: Wallet },
    ],
  },
];

export const masterNav: NavGroup[] = [{ group: "الإدارة", items: [{ to: "/admin", label: "الحسابات والاشتراكات", icon: ShieldCheck }] }];
