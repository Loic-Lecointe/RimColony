"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PlusCircle } from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/dashboard",
    label: "Colonies",
    description: "Vue globale",
    icon: Home,
  },
  {
    href: "/colonies/new",
    label: "Nouvelle",
    description: "Créer une run",
    icon: PlusCircle,
  },
] as const;

export function MainNavigation({ mode = "desktop" }: { mode?: "desktop" | "mobile" }) {
  const pathname = usePathname();

  if (mode === "mobile") {
    return (
      <nav
        className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-2 gap-2 rounded-2xl border bg-card/95 p-2 shadow-lg backdrop-blur lg:hidden"
        aria-label="Navigation mobile"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              className={cn(
                "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
              href={item.href as Route}
              key={item.href}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="space-y-1" aria-label="Navigation principale">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href ||
          (item.href === "/dashboard" && pathname.startsWith("/colonies/") && pathname !== "/colonies/new");

        return (
          <Link
            className={cn(
              "group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm transition",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
            href={item.href as Route}
            key={item.href}
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-xl border transition",
                isActive
                  ? "border-primary-foreground/20 bg-primary-foreground/10"
                  : "border-border bg-background group-hover:bg-background",
              )}
            >
              <Icon className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block font-semibold leading-tight">{item.label}</span>
              <span
                className={cn(
                  "block text-xs leading-tight",
                  isActive ? "text-primary-foreground/75" : "text-muted-foreground",
                )}
              >
                {item.description}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
