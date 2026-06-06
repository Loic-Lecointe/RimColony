import type { Route } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { MainNavigation } from "@/components/layout/main-navigation";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login" as Route);
  }

  return (
    <div className="grid h-dvh grid-rows-[auto_1fr] overflow-hidden bg-background text-foreground">
      <header className="z-30 border-b bg-card/90 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/75">
        <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-5">
          <Link className="group flex items-center gap-3" href={"/dashboard" as Route}>
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary text-base font-black text-primary-foreground shadow-sm transition group-hover:scale-105">
              RC
            </span>
            <span className="min-w-0">
              <span className="block text-base font-bold leading-tight tracking-tight">
                RimColony
              </span>
              <span className="hidden text-xs leading-tight text-muted-foreground sm:block">
                Manager de colonie
              </span>
            </span>
          </Link>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <div className="hidden min-w-0 rounded-xl border bg-background px-3 py-1.5 sm:block">
              <p className="max-w-56 truncate text-xs font-medium text-muted-foreground">
                {session.user.email}
              </p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="grid min-h-0 grid-cols-1 overflow-hidden lg:grid-cols-[280px_1fr]">
        <aside className="hidden min-h-0 border-r bg-card/55 p-4 lg:flex lg:flex-col">
          <MainNavigation mode="desktop" />

          <div className="mt-auto rounded-2xl border bg-background/70 p-4 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Mode application</p>
            <p className="mt-1 leading-relaxed">
              Les vues principales utilisent des panneaux internes pour limiter
              le scroll global et garder les actions importantes visibles.
            </p>
          </div>
        </aside>

        <main className="min-h-0 overflow-hidden p-3 pb-24 sm:p-4 lg:p-5 lg:pb-5">
          <div className="h-full min-h-0 overflow-hidden">{children}</div>
        </main>
      </div>

      <MainNavigation mode="mobile" />
    </div>
  );
}
