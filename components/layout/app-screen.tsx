import { cn } from "@/lib/utils";

export function AppScreen({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <div className={cn("flex h-full min-h-0 flex-col overflow-hidden", className)}>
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
    <header className={cn("shrink-0 border-b pb-3", className)}>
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
    <div className={cn("min-h-0 flex-1 overflow-hidden pt-3", className)}>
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
        "min-h-0 overflow-hidden rounded-2xl border bg-card shadow-sm",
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
  return <div className={cn("shrink-0 border-b p-4", className)}>{children}</div>;
}

export function AppPanelBody({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return <div className={cn("h-full min-h-0 overflow-auto p-4", className)}>{children}</div>;
}
