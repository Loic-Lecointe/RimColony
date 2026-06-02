"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const themes = [
  {
    value: "light",
    label: "Clair",
  },
  {
    value: "dark",
    label: "Sombre",
  },
  {
    value: "system",
    label: "Système",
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
    return <div className="bg-muted/40 h-9 w-[188px] rounded-md border" />;
  }

  return (
    <div className="bg-background inline-flex rounded-md border p-1">
      {themes.map((item) => {
        const isActive = (theme ?? "system") === item.value;

        return (
          <button
            aria-pressed={isActive}
            className={
              isActive
                ? "bg-primary text-primary-foreground rounded-sm px-3 py-1.5 text-xs font-medium"
                : "text-muted-foreground hover:bg-accent hover:text-foreground rounded-sm px-3 py-1.5 text-xs font-medium"
            }
            key={item.value}
            onClick={() => setTheme(item.value)}
            type="button"
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
