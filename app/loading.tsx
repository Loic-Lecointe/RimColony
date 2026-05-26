export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <div
        aria-label="Chargement"
        className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent"
        role="status"
      />

      <p className="text-muted-foreground text-sm">Chargement...</p>
    </main>
  );
}
