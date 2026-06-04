"use client";

export function DatabaseUnavailable({
  title = "Service temporairement indisponible",
  message = "Impossible de se connecter à la base de données.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="flex h-full min-h-80 items-center justify-center">
      <div className="bg-card max-w-md rounded-2xl border p-6 text-center shadow-sm">
        <p className="text-muted-foreground text-sm font-medium">
          Base de données indisponible
        </p>

        <h1 className="mt-2 text-2xl font-semibold">{title}</h1>

        <p className="text-muted-foreground mt-3 text-sm">{message}</p>

        {process.env.NODE_ENV === "development" ? (
          <div className="bg-muted text-muted-foreground mt-4 rounded-md border p-3 text-left text-xs">
            <p className="font-medium">En développement :</p>
            <code>docker compose up -d</code>
          </div>
        ) : null}

        <button
          className="bg-primary text-primary-foreground mt-5 rounded-md px-4 py-2 text-sm font-medium"
          onClick={() => window.location.reload()}
          type="button"
        >
          Réessayer
        </button>
      </div>
    </div>
  );
}
