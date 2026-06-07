"use client";

import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  colonyEventSeverities,
  colonyEventSeverityLabels,
  colonyEventTypes,
  colonyEventTypeLabels,
} from "../constants";

type ColonistOption = {
  id: string;
  name: string;
  status: string;
};

export function TimelineFilters({
  colonists,
}: {
  colonists: ColonistOption[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const queryString = params.toString();
    const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(nextUrl as Route, {
      scroll: false,
    });
  }

  function resetFilters() {
    router.replace(pathname as Route, {
      scroll: false,
    });
  }

  const type = searchParams.get("type") ?? "";
  const severity = searchParams.get("severity") ?? "";
  const colonist = searchParams.get("colonist") ?? "";
  const hasFilters = Boolean(type || severity || colonist);

  return (
    <div className="bg-card grid gap-3 rounded-2xl border p-4 shadow-sm md:grid-cols-[1fr_1fr_1fr_auto]">
      <div className="space-y-1">
        <label className="text-muted-foreground text-xs font-medium">
          Type
        </label>
        <select
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          onChange={(event) => updateFilter("type", event.target.value)}
          value={type}
        >
          <option value="">Tous les types</option>
          {colonyEventTypes.map((eventType) => (
            <option key={eventType} value={eventType}>
              {colonyEventTypeLabels[eventType]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-muted-foreground text-xs font-medium">
          Importance
        </label>
        <select
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          onChange={(event) => updateFilter("severity", event.target.value)}
          value={severity}
        >
          <option value="">Toutes les importances</option>
          {colonyEventSeverities.map((eventSeverity) => (
            <option key={eventSeverity} value={eventSeverity}>
              {colonyEventSeverityLabels[eventSeverity]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-muted-foreground text-xs font-medium">
          Colon lié
        </label>
        <select
          className="bg-background w-full rounded-md border px-3 py-2 text-sm"
          onChange={(event) => updateFilter("colonist", event.target.value)}
          value={colonist}
        >
          <option value="">Tous les colons</option>
          {colonists.map((colonistOption) => (
            <option key={colonistOption.id} value={colonistOption.id}>
              {colonistOption.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-end">
        <button
          className="hover:bg-accent w-full rounded-md border px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!hasFilters}
          onClick={resetFilters}
          type="button"
        >
          Réinitialiser
        </button>
      </div>
    </div>
  );
}
