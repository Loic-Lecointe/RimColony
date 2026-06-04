"use client";

import { useEffect } from "react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="bg-background flex h-dvh items-center justify-center px-6">
      <section className="bg-card max-w-md rounded-2xl border p-6 text-center shadow-sm">
        <p className="text-muted-foreground text-sm font-medium">
          Erreur application
        </p>

        <h1 className="mt-2 text-2xl font-semibold">Une erreur est survenue</h1>

        <p className="text-muted-foreground mt-3 text-sm">
          L’application a rencontré un problème inattendu. Tu peux réessayer ou
          revenir plus tard.
        </p>

        <button
          className="bg-primary text-primary-foreground mt-5 rounded-md px-4 py-2 text-sm font-medium"
          onClick={() => reset()}
          type="button"
        >
          Réessayer
        </button>
      </section>
    </main>
  );
}
