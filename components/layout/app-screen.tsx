import { cn } from "@/lib/utils";

export function AppScreen({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col overflow-hidden rounded-[1.75rem] border bg-card/90 shadow-sm ring-1 ring-black/5 dark:ring-white/5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function AppScreenHeader({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <header
      className={cn(
        "shrink-0 border-b bg-muted/30 px-4 py-4 sm:px-5",
        className,
      )}
    >
      {children}
    </header>
  );
}

export function AppScreenBody({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <div
      className={cn(
        "app-scrollbar min-h-0 flex-1 overflow-auto p-4 sm:p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function AppPanel({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <section
      className={cn(
        "min-h-0 overflow-hidden rounded-2xl border bg-background/75 shadow-sm",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function AppPanelHeader({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <div className={cn("shrink-0 border-b bg-muted/25 px-4 py-3", className)}>
      {children}
    </div>
  );
}

export function AppPanelBody({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <div className={cn("app-scrollbar h-full min-h-0 overflow-auto p-4", className)}>
      {children}
    </div>
  );
}
