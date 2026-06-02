import { LoginForm } from "@/features/auth/components/login-form";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>
      <section className="bg-card w-full max-w-md space-y-6 rounded-2xl border p-6 shadow-sm">
        <div className="space-y-2 text-center">
          <p className="text-muted-foreground text-sm font-medium">
            RimColony Manager
          </p>
          <h1 className="text-2xl font-semibold">Connexion</h1>
          <p className="text-muted-foreground text-sm">
            Accède à ton tableau de bord de colonies.
          </p>
        </div>

        <LoginForm />
      </section>
    </main>
  );
}
