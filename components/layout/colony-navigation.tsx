"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  CalendarDays,
  ClipboardList,
  FlaskConical,
  Settings,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";

export function ColonyNavigation({ colonyId }: { colonyId: string }) {
  const pathname = usePathname();
  const base = `/colonies/${colonyId}`;
  const items = [
    {
      href: base,
      label: "Vue d'ensemble",
      shortLabel: "Vue",
      icon: BarChart3,
      exact: true,
    },
    {
      href: `${base}/objectives`,
      label: `Objectifs`,
      shortLabel: "Objectifs",
      icon: BarChart3,
    },
    {
      href: `${base}/colonists`,
      label: "Colons",
      shortLabel: "Colons",
      icon: Users,
    },
    {
      href: `${base}/work-priorities`,
      label: "Priorités",
      shortLabel: "Priorités",
      icon: ClipboardList,
    },
    {
      href: `${base}/resources`,
      label: "Ressources",
      shortLabel: "Stocks",
      icon: Boxes,
    },
    {
      href: `${base}/research`,
      label: "Recherches",
      shortLabel: "Recherche",
      icon: FlaskConical,
    },
    {
      href: `${base}/timeline`,
      label: "Timeline",
      shortLabel: "Timeline",
      icon: CalendarDays,
    },
    {
      href: `${base}/settings`,
      label: "Paramètres",
      shortLabel: "Réglages",
      icon: Settings,
    },
  ];

  return (
    <nav
      className="bg-background/60 shrink-0 border-b px-3 py-2"
      aria-label="Modules colonie"
    >
      <div className="app-scrollbar flex gap-2 overflow-x-auto pb-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              className={cn(
                "inline-flex min-w-fit items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition",
                isActive
                  ? "border-primary/30 bg-primary text-primary-foreground shadow-sm"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
              href={item.href as Route}
              key={item.href}
            >
              <Icon className="size-4" />
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">{item.shortLabel}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
