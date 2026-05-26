export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-muted-foreground text-sm font-medium">
        Next.js · TypeScript · Tailwind CSS
      </p>

      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight">
        Base projet prête à développer
      </h1>

      <p className="text-muted-foreground max-w-xl">
        Une base propre avec lint, format, tests unitaires, tests end-to-end et
        composants UI.
      </p>
    </main>
  );
}
