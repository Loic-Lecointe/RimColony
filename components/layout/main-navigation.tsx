"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PlusCircle, Map, AlertTriangle } from "lucide-react";

import { cn } from "@/lib/utils";

type SidebarColony = {
  id: string;
  name: string;
  biome: string | null;
  status: string;
};

const primaryItems = [
  {
    href: "/dashboard",
    label: "Vue globale",
    description: "Toutes les runs",
    icon: Home,
  },
  {
    href: "/colonies/new",
    label: "Créer une run",
    description: "Nouvelle colonie",
    icon: PlusCircle,
  },
] as const;

export function MainNavigation({
  colonies = [],
  coloniesUnavailable = false,
  mode = "desktop",
}: {
  colonies?: SidebarColony[];
  coloniesUnavailable?: boolean;
  mode?: "desktop" | "mobile";
}) {
  const pathname = usePathname();

  if (mode === "mobile") {
    return (
      <nav
        aria-label="Navigation mobile"
        className="bg-card/95 fixed inset-x-3 bottom-3 z-40 grid grid-cols-3 gap-2 rounded-2xl border p-2 shadow-lg backdrop-blur lg:hidden"
      >
        <Link
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
            pathname === "/dashboard"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
          href={"/dashboard" as Route}
        >
          <Home className="size-4" />
          Vue
        </Link>

        <Link
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
            pathname.startsWith("/colonies/") && pathname !== "/colonies/new"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
          href={"/dashboard" as Route}
        >
          <Map className="size-4" />
          Runs
        </Link>

        <Link
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
            pathname === "/colonies/new"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
          href={"/colonies/new" as Route}
        >
          <PlusCircle className="size-4" />
          Créer
        </Link>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navigation principale"
      className="flex h-full min-h-0 flex-col gap-5"
    >
      <div className="space-y-1">
        <p className="text-muted-foreground px-3 text-xs font-semibold tracking-wide uppercase">
          Général
        </p>

        {primaryItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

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
                <span className="block leading-tight font-semibold">
                  {item.label}
                </span>
                <span
                  className={cn(
                    "block text-xs leading-tight",
                    isActive
                      ? "text-primary-foreground/75"
                      : "text-muted-foreground",
                  )}
                >
                  {item.description}
                </span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <div className="mb-2 flex items-center justify-between px-3">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Mes colonies
          </p>
          <span className="text-muted-foreground rounded-full border px-2 py-0.5 text-[11px]">
            {colonies.length}
          </span>
        </div>

        {coloniesUnavailable ? (
          <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-2xl border p-3 text-xs">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="size-4" />
              Colonies indisponibles
            </div>
            <p className="text-destructive/80 mt-1">
              Impossible de charger la liste. Vérifie la base de données.
            </p>
          </div>
        ) : (
          <div className="app-scrollbar min-h-0 space-y-1 overflow-auto pr-1">
            {colonies.length > 0 ? (
              colonies.map((colony) => {
                const href = `/colonies/${colony.id}` as Route;
                const isActive = pathname.startsWith(`/colonies/${colony.id}`);

                return (
                  <Link
                    className={cn(
                      "group block rounded-2xl border px-3 py-3 transition",
                      isActive
                        ? "border-primary/30 bg-accent text-foreground shadow-sm"
                        : "text-muted-foreground hover:border-border hover:bg-accent hover:text-foreground border-transparent",
                    )}
                    href={href}
                    key={colony.id}
                  >
                    <span className="block truncate text-sm leading-tight font-semibold">
                      {colony.name}
                    </span>
                    <span className="text-muted-foreground mt-1 block truncate text-xs">
                      {colony.biome ?? "Biome non renseigné"}
                    </span>
                  </Link>
                );
              })
            ) : (
              <div className="text-muted-foreground rounded-2xl border border-dashed p-3 text-xs">
                Aucune colonie active. Crée une run pour l’ajouter ici.
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
