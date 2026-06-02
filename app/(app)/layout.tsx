import type { Route } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
  },
] as const;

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
    <div className="bg-background grid h-dvh grid-rows-[auto_1fr] overflow-hidden">
      <header className="bg-background/95 z-20 border-b backdrop-blur">
        <div className="flex h-12 items-center justify-between px-4">
          <Link
            className="font-semibold tracking-tight"
            href={"/dashboard" as Route}
          >
            RimColony Manager
          </Link>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <p className="text-muted-foreground hidden max-w-60 truncate text-sm sm:block">
              {session.user.email}
            </p>

            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="grid min-h-0 grid-cols-1 overflow-hidden lg:grid-cols-[220px_1fr]">
        <aside className="bg-card/50 hidden border-r p-3 lg:block">
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                className="text-muted-foreground hover:bg-accent hover:text-foreground block rounded-md px-3 py-2 text-sm font-medium"
                href={item.href as Route}
                key={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="text-muted-foreground mt-6 rounded-xl border border-dashed p-3 text-xs">
            Application compagnon non officielle. Aucun asset propriétaire du
            jeu n’est utilisé.
          </div>
        </aside>

        <main className="min-h-0 overflow-hidden">
          <div className="h-full min-h-0 overflow-hidden p-3 lg:p-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
