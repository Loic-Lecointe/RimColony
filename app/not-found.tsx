import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold">Page introuvable</h1>
      <p className="text-muted-foreground">
        La page demandée n’existe pas ou a été déplacée.
      </p>
      <Link className="underline underline-offset-4" href="/">
        Retour à l’accueil
      </Link>
    </main>
  );
}
