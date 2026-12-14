"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const themes = [
  {
    value: "light",
    label: "Clair",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Sombre",
    icon: Moon,
  },
  {
    value: "system",
    label: "Système",
    icon: Monitor,
  },
] as const;

function subscribe() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function ThemeToggle() {
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  const { theme, setTheme } = useTheme();

  if (!mounted) {
    return <div className="bg-muted/40 h-10 w-[132px] rounded-xl border" />;
  }

  return (
    <div className="bg-background inline-flex rounded-xl border p-1 shadow-xs">
      {themes.map((item) => {
        const Icon = item.icon;
        const isActive = (theme ?? "system") === item.value;

        return (
          <button
            aria-label={`Thème ${item.label}`}
            aria-pressed={isActive}
            className={
              isActive
                ? "bg-primary text-primary-foreground rounded-lg px-2.5 py-2"
                : "text-muted-foreground hover:bg-accent hover:text-foreground rounded-lg px-2.5 py-2 transition"
            }
            key={item.value}
            onClick={() => setTheme(item.value)}
            title={item.label}
            type="button"
          >
            <Icon className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
