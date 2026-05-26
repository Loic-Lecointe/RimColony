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
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold">Une erreur est survenue</h1>

      <p className="text-muted-foreground">
        Désolé, quelque chose s’est mal passé. Tu peux réessayer.
      </p>

      <button
        className="hover:bg-accent hover:text-accent-foreground rounded-md border px-4 py-2 text-sm font-medium transition-colors"
        onClick={() => reset()}
        type="button"
      >
        Réessayer
      </button>
    </main>
  );
}
